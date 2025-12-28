import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource, In } from 'typeorm';
import { UserProfile } from './entities/user-profile.entity';
import { UserLocation } from './entities/user-location.entity';
import { UserPhoto } from './entities/user-photo.entity';
import { UserAstro } from './entities/user-astro.entity';
import { UserVibe } from './entities/user-vibe.entity';
import { UserVibeAnswer } from './entities/user-vibe-answer.entity';
import { VibeQuestion } from './entities/vibe-question.entity';
import { CreateBasicProfileDto } from './dto/create-basic-profile.dto';
import { UpdateBasicProfileDto } from './dto/update-basic-profile.dto';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { CreateAstroDto } from './dto/create-astro.dto';
import { UpdateAstroDto } from './dto/update-astro.dto';
import { CreateVibeDto, VibeAnswerDto } from './dto/create-vibe.dto';
import { UpdateVibeDto } from './dto/update-vibe.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(UserProfile)
    private profileRepository: Repository<UserProfile>,
    @InjectRepository(UserLocation)
    private locationRepository: Repository<UserLocation>,
    @InjectRepository(UserPhoto)
    private photoRepository: Repository<UserPhoto>,
    @InjectRepository(UserAstro)
    private astroRepository: Repository<UserAstro>,
    @InjectRepository(UserVibe)
    private vibeRepository: Repository<UserVibe>,
    @InjectRepository(UserVibeAnswer)
    private vibeAnswerRepository: Repository<UserVibeAnswer>,
    @InjectRepository(VibeQuestion)
    private vibeQuestionRepository: Repository<VibeQuestion>,
    private dataSource: DataSource,
  ) {}

  // Helper: Get or create profile
  private async getOrCreateProfile(userId: string): Promise<UserProfile> {
    let profile = await this.profileRepository.findOne({
      where: { userId },
    });

    if (!profile) {
      profile = this.profileRepository.create({
        userId,
        completionPercentage: 0,
      });
      profile = await this.profileRepository.save(profile);
    }

    return profile;
  }

  // Basic Profile
  async createBasicProfile(
    userId: string,
    createDto: CreateBasicProfileDto,
  ): Promise<UserProfile> {
    const profile = await this.getOrCreateProfile(userId);

    if (profile.basicComplete) {
      throw new ConflictException('Basic profile already exists. Use PUT to update.');
    }

    profile.name = createDto.name;
    profile.age = createDto.age;
    profile.basicComplete = true;
    profile.completionPercentage = profile.calculateCompletion();

    return this.profileRepository.save(profile);
  }

  async updateBasicProfile(
    userId: string,
    updateDto: UpdateBasicProfileDto,
  ): Promise<UserProfile> {
    const profile = await this.getOrCreateProfile(userId);

    if (updateDto.name !== undefined) profile.name = updateDto.name;
    if (updateDto.age !== undefined) profile.age = updateDto.age;

    if (profile.name && profile.age) {
      profile.basicComplete = true;
    }

    profile.completionPercentage = profile.calculateCompletion();

    return this.profileRepository.save(profile);
  }

  // Location
  async createLocation(
    userId: string,
    createDto: CreateLocationDto,
  ): Promise<UserLocation> {
    const profile = await this.getOrCreateProfile(userId);

    if (profile.locationComplete) {
      throw new ConflictException('Location already exists. Use PUT to update.');
    }

    const location = this.locationRepository.create({
      ...createDto,
      profile,
      profileId: profile.id,
    });

    const savedLocation = await this.locationRepository.save(location);

    profile.locationComplete = true;
    profile.location = savedLocation;
    profile.completionPercentage = profile.calculateCompletion();
    await this.profileRepository.save(profile);

    return savedLocation;
  }

  async updateLocation(
    userId: string,
    updateDto: UpdateLocationDto,
  ): Promise<UserLocation> {
    const profile = await this.getOrCreateProfile(userId);
    let location = await this.locationRepository.findOne({
      where: { profileId: profile.id },
    });

    if (!location) {
      if (!updateDto.nearestLandmark || !updateDto.latitude || !updateDto.longitude) {
        throw new BadRequestException('Location not found. Provide all required fields.');
      }
      location = this.locationRepository.create({
        ...updateDto,
        profile,
        profileId: profile.id,
      });
    } else {
      Object.assign(location, updateDto);
    }

    const savedLocation = await this.locationRepository.save(location);

    profile.locationComplete = true;
    profile.location = savedLocation;
    profile.completionPercentage = profile.calculateCompletion();
    await this.profileRepository.save(profile);

    return savedLocation;
  }

  // Photos
  async addPhotos(
    userId: string,
    photoUrls: Array<{
      url: string;
      fileName?: string;
      mimeType?: string;
      fileSize?: number;
      width?: number;
      height?: number;
    }>,
  ): Promise<UserPhoto[]> {
    const profile = await this.getOrCreateProfile(userId);

    const existingPhotos = await this.photoRepository.find({
      where: { profileId: profile.id },
    });

    const totalPhotos = existingPhotos.length + photoUrls.length;

    if (totalPhotos > 6) {
      throw new BadRequestException(
        `Maximum 6 photos allowed. You currently have ${existingPhotos.length}`,
      );
    }

    const photos = photoUrls.map((photoData, index) => {
      return this.photoRepository.create({
        ...photoData,
        profile,
        profileId: profile.id,
        displayOrder: existingPhotos.length + index,
        isPrimary: existingPhotos.length === 0 && index === 0, // First photo is primary
      });
    });

    const savedPhotos = await this.photoRepository.save(photos);

    // Update completion
    const allPhotos = await this.photoRepository.find({
      where: { profileId: profile.id },
    });

    if (allPhotos.length >= 2) {
      profile.photosComplete = true;
    }
    profile.completionPercentage = profile.calculateCompletion();
    await this.profileRepository.save(profile);

    return savedPhotos;
  }

  async deletePhoto(userId: string, photoId: string): Promise<void> {
    const profile = await this.getOrCreateProfile(userId);
    const photo = await this.photoRepository.findOne({
      where: { id: photoId, profileId: profile.id },
    });

    if (!photo) {
      throw new NotFoundException('Photo not found');
    }

    const remainingPhotos = await this.photoRepository.find({
      where: { profileId: profile.id },
    });

    if (remainingPhotos.length <= 2 && photo.isPrimary) {
      throw new BadRequestException('Cannot delete. Minimum 2 photos required.');
    }

    await this.photoRepository.remove(photo);

    // If deleted photo was primary, set first remaining photo as primary
    if (photo.isPrimary && remainingPhotos.length > 1) {
      const newPrimary = remainingPhotos.find((p) => p.id !== photoId);
      if (newPrimary) {
        newPrimary.isPrimary = true;
        await this.photoRepository.save(newPrimary);
      }
    }

    // Update completion
    const allPhotos = await this.photoRepository.find({
      where: { profileId: profile.id },
    });

    if (allPhotos.length < 2) {
      profile.photosComplete = false;
    }
    profile.completionPercentage = profile.calculateCompletion();
    await this.profileRepository.save(profile);
  }

  async setPrimaryPhoto(userId: string, photoId: string): Promise<UserPhoto> {
    const profile = await this.getOrCreateProfile(userId);
    const photo = await this.photoRepository.findOne({
      where: { id: photoId, profileId: profile.id },
    });

    if (!photo) {
      throw new NotFoundException('Photo not found');
    }

    // Unset all primary photos
    await this.photoRepository.update(
      { profileId: profile.id, isPrimary: true },
      { isPrimary: false },
    );

    // Set new primary
    photo.isPrimary = true;
    return this.photoRepository.save(photo);
  }

  // Astro
  async createAstro(userId: string, createDto: CreateAstroDto): Promise<UserAstro> {
    const profile = await this.getOrCreateProfile(userId);

    if (profile.astroComplete) {
      throw new ConflictException('Astro details already exist. Use PUT to update.');
    }

    const astro = this.astroRepository.create({
      dateOfBirth: new Date(createDto.dateOfBirth),
      timeOfBirth: createDto.timeOfBirth,
      placeOfBirth: createDto.placeOfBirth,
      placeLatitude: createDto.placeLatitude,
      placeLongitude: createDto.placeLongitude,
      profile,
      profileId: profile.id,
    });

    // TODO: Calculate sun sign, moon sign, rising sign based on DOB/time/place
    // This would require an astrology library or API integration

    const savedAstro = await this.astroRepository.save(astro);

    profile.astroComplete = true;
    profile.astro = savedAstro;
    profile.completionPercentage = profile.calculateCompletion();
    await this.profileRepository.save(profile);

    return savedAstro;
  }

  async updateAstro(userId: string, updateDto: UpdateAstroDto): Promise<UserAstro> {
    const profile = await this.getOrCreateProfile(userId);
    let astro = await this.astroRepository.findOne({
      where: { profileId: profile.id },
    });

    if (!astro) {
      if (!updateDto.dateOfBirth || !updateDto.placeOfBirth) {
        throw new BadRequestException('Astro details not found. Provide all required fields.');
      }
      astro = this.astroRepository.create({
        dateOfBirth: new Date(updateDto.dateOfBirth),
        timeOfBirth: updateDto.timeOfBirth,
        placeOfBirth: updateDto.placeOfBirth,
        placeLatitude: updateDto.placeLatitude,
        placeLongitude: updateDto.placeLongitude,
        profile,
        profileId: profile.id,
      });
    } else {
      if (updateDto.dateOfBirth) astro.dateOfBirth = new Date(updateDto.dateOfBirth);
      if (updateDto.timeOfBirth !== undefined) astro.timeOfBirth = updateDto.timeOfBirth;
      if (updateDto.placeOfBirth !== undefined) astro.placeOfBirth = updateDto.placeOfBirth;
      if (updateDto.placeLatitude !== undefined)
        astro.placeLatitude = updateDto.placeLatitude;
      if (updateDto.placeLongitude !== undefined)
        astro.placeLongitude = updateDto.placeLongitude;
    }

    const savedAstro = await this.astroRepository.save(astro);

    profile.astroComplete = true;
    profile.astro = savedAstro;
    profile.completionPercentage = profile.calculateCompletion();
    await this.profileRepository.save(profile);

    return savedAstro;
  }

  // Vibe
  async createVibe(userId: string, createDto: CreateVibeDto): Promise<UserVibe> {
    const profile = await this.getOrCreateProfile(userId);

    if (profile.vibeComplete) {
      throw new ConflictException('Vibe already exists. Use PUT to update.');
    }

    // Validate questions exist
    const questionIds = createDto.answers.map((a) => a.questionId);
    
    // Try to fetch questions from database if they exist
    let questions: Array<{ id: string; questionText: string }> = [];
    try {
      const dbQuestions = await this.vibeQuestionRepository.find({
        where: { id: In(questionIds), isActive: true },
      });
      if (dbQuestions.length > 0) {
        questions = dbQuestions.map((q) => ({ id: q.id, questionText: q.questionText }));
      }
    } catch (error) {
      // If questions table is empty, continue with placeholder
    }

    // If no questions in DB, create placeholders (for development)
    if (questions.length === 0) {
      questions = questionIds.map((id) => ({
        id,
        questionText: `Question ${id}`, // Placeholder
      }));
    }

    const questionMap = new Map(questions.map((q) => [q.id, q]));

    // Calculate aggregate score
    const totalScore = createDto.answers.reduce((sum, answer) => sum + answer.score, 0);
    const aggregateScore = totalScore / createDto.answers.length;

    // Get total active questions count
    const totalQuestions = await this.vibeQuestionRepository.count({
      where: { isActive: true },
    });

    // Create vibe
    const vibe = this.vibeRepository.create({
      aggregateScore,
      questionsAnswered: createDto.answers.length,
      totalQuestions: totalQuestions > 0 ? totalQuestions : questionIds.length,
      profile,
      profileId: profile.id,
    });

    const savedVibe = await this.vibeRepository.save(vibe);

    // Create answers
    const answers = createDto.answers.map((answerDto) => {
      const question = questionMap.get(answerDto.questionId);
      return this.vibeAnswerRepository.create({
        vibeId: savedVibe.id,
        questionId: answerDto.questionId,
        questionText: question?.questionText || `Question ${answerDto.questionId}`,
        score: answerDto.score,
        answerText: answerDto.answerText,
        vibe: savedVibe,
      });
    });

    await this.vibeAnswerRepository.save(answers);

    // Calculate personality type (simplified logic - can be enhanced)
    savedVibe.personalityType = this.calculatePersonalityType(
      aggregateScore,
      createDto.answers,
    );
    await this.vibeRepository.save(savedVibe);

    profile.vibeComplete = true;
    profile.vibe = savedVibe;
    profile.completionPercentage = profile.calculateCompletion();
    await this.profileRepository.save(profile);

    return savedVibe;
  }

  async updateVibe(userId: string, updateDto: UpdateVibeDto): Promise<UserVibe> {
    const profile = await this.getOrCreateProfile(userId);
    let vibe = await this.vibeRepository.findOne({
      where: { profileId: profile.id },
      relations: ['answers'],
    });

    if (!vibe) {
      throw new NotFoundException('Vibe not found. Create it first using POST.');
    }

    // Validate questions
    const questionIds = updateDto.answers.map((a) => a.questionId);
    
    // Try to fetch questions from database if they exist
    let questions: Array<{ id: string; questionText: string }> = [];
    try {
      const dbQuestions = await this.vibeQuestionRepository.find({
        where: { id: In(questionIds), isActive: true },
      });
      if (dbQuestions.length > 0) {
        questions = dbQuestions.map((q) => ({ id: q.id, questionText: q.questionText }));
      }
    } catch (error) {
      // If questions table is empty, continue with placeholder
    }

    // If no questions in DB, create placeholders
    if (questions.length === 0) {
      questions = questionIds.map((id) => ({
        id,
        questionText: `Question ${id}`,
      }));
    }

    const questionMap = new Map(questions.map((q) => [q.id, q]));

    // Update or create answers
    for (const answerDto of updateDto.answers) {
      let answer = vibe.answers.find((a) => a.questionId === answerDto.questionId);

      if (answer) {
        answer.score = answerDto.score;
        if (answerDto.answerText !== undefined) {
          answer.answerText = answerDto.answerText;
        }
        answer.answeredAt = new Date();
      } else {
        const question = questionMap.get(answerDto.questionId);
        if (!question) {
          // Allow placeholder questions for development
        }
        answer = this.vibeAnswerRepository.create({
          vibeId: vibe.id,
          questionId: answerDto.questionId,
          questionText: question?.questionText || `Question ${answerDto.questionId}`,
          score: answerDto.score,
          answerText: answerDto.answerText,
          vibe,
        });
        vibe.answers.push(answer);
      }

      await this.vibeAnswerRepository.save(answer);
    }

    // Recalculate aggregate
    const allAnswers = await this.vibeAnswerRepository.find({
      where: { vibeId: vibe.id },
    });

    const totalScore = allAnswers.reduce((sum, a) => sum + a.score, 0);
    vibe.aggregateScore = totalScore / allAnswers.length;
    vibe.questionsAnswered = allAnswers.length;
    vibe.personalityType = this.calculatePersonalityType(
      vibe.aggregateScore,
      allAnswers.map((a) => ({
        questionId: a.questionId,
        score: a.score,
        answerText: a.answerText,
      })),
    );

    return this.vibeRepository.save(vibe);
  }

  private calculatePersonalityType(
    aggregateScore: number,
    answers: Array<{ questionId: string; score: number; answerText?: string }>,
  ): string {
    // Simplified personality type calculation
    // In production, this would use more sophisticated algorithms
    if (aggregateScore >= 4.5) return 'Extroverted';
    if (aggregateScore >= 3.5) return 'Social';
    if (aggregateScore >= 2.5) return 'Balanced';
    if (aggregateScore >= 1.5) return 'Introverted';
    return 'Reserved';
  }

  // Get full profile
  async getProfile(userId: string): Promise<UserProfile> {
    const profile = await this.profileRepository.findOne({
      where: { userId },
      relations: ['location', 'photos', 'astro', 'vibe', 'vibe.answers'],
    });

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    return profile;
  }
}
