import {
  Controller,
  Post,
  Put,
  Get,
  Delete,
  Body,
  Param,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
  UsePipes,
  ValidationPipe,
  HttpCode,
  HttpStatus,
  Request,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { fileUploadConfig } from './config/file-upload.config';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiNotFoundResponse,
  ApiConflictResponse,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { FirebaseAuthGuard } from '../auth/guards/firebase-auth.guard';
import { UserIdInterceptor } from './interceptors/user-id.interceptor';
import { CreateBasicProfileDto } from './dto/create-basic-profile.dto';
import { UpdateBasicProfileDto } from './dto/update-basic-profile.dto';
import { CreateLocationDto } from './dto/create-location.dto';
import { UpdateLocationDto } from './dto/update-location.dto';
import { CreateAstroDto } from './dto/create-astro.dto';
import { UpdateAstroDto } from './dto/update-astro.dto';
import { CreateVibeDto } from './dto/create-vibe.dto';
import { UpdateVibeDto } from './dto/update-vibe.dto';
import { ProfileResponseDto } from './dto/profile-response.dto';

@ApiTags('profile')
@Controller('profile')
@UseGuards(FirebaseAuthGuard)
@ApiBearerAuth('JWT-auth')
@UseInterceptors(UserIdInterceptor)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Basic Profile
  @Post('basic')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create basic profile',
    description:
      'Create basic profile information (name and age). This endpoint is idempotent - if profile exists, it will return a conflict error.',
  })
  @ApiResponse({
    status: 201,
    description: 'Basic profile created successfully',
    type: ProfileResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiConflictResponse({ description: 'Basic profile already exists' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async createBasicProfile(
    @Request() req,
    @Body(ValidationPipe) createDto: CreateBasicProfileDto,
  ): Promise<ProfileResponseDto> {
    return this.usersService.createBasicProfile(req.userId, createDto);
  }

  @Put('basic')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update basic profile',
    description:
      'Update basic profile information. Supports partial updates. Creates profile if it does not exist.',
  })
  @ApiResponse({
    status: 200,
    description: 'Basic profile updated successfully',
    type: ProfileResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async updateBasicProfile(
    @Request() req,
    @Body(ValidationPipe) updateDto: UpdateBasicProfileDto,
  ): Promise<ProfileResponseDto> {
    return this.usersService.updateBasicProfile(req.userId, updateDto);
  }

  // Location
  @Post('location')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create location',
    description:
      'Create user location with approximate coordinates. Only stores landmark and coordinates, not exact address.',
  })
  @ApiResponse({
    status: 201,
    description: 'Location created successfully',
  })
  @ApiBadRequestResponse({ description: 'Invalid coordinates or input data' })
  @ApiConflictResponse({ description: 'Location already exists' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async createLocation(
    @Request() req,
    @Body(ValidationPipe) createDto: CreateLocationDto,
  ) {
    return this.usersService.createLocation(req.userId, createDto);
  }

  @Put('location')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update location',
    description:
      'Update user location. Supports partial updates. Creates location if it does not exist.',
  })
  @ApiResponse({
    status: 200,
    description: 'Location updated successfully',
  })
  @ApiBadRequestResponse({ description: 'Invalid coordinates or input data' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async updateLocation(
    @Request() req,
    @Body(ValidationPipe) updateDto: UpdateLocationDto,
  ) {
    return this.usersService.updateLocation(req.userId, updateDto);
  }

  // Photos
  @Post('photos')
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FilesInterceptor('photos', 6, fileUploadConfig))
  @ApiConsumes('multipart/form-data')
  @ApiOperation({
    summary: 'Upload profile photos',
    description:
      'Upload 2-6 profile photos. First uploaded photo becomes primary. Maximum 6 photos per profile.',
  })
  @ApiBody({
    description: 'Photo files (2-6 images, max 5MB each)',
    schema: {
      type: 'object',
      properties: {
        photos: {
          type: 'array',
          items: {
            type: 'string',
            format: 'binary',
          },
          minItems: 1,
          maxItems: 6,
        },
      },
    },
  })
  @ApiResponse({
    status: 201,
    description: 'Photos uploaded successfully',
  })
  @ApiBadRequestResponse({
    description: 'Invalid file format, size, or count violation',
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async uploadPhotos(
    @Request() req,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    if (!files || files.length === 0) {
      throw new Error('No files uploaded');
    }

    // Process uploaded files
    // TODO: Upload to cloud storage (S3, Cloudinary, etc.) and get URLs
    // For now, using local file paths
    const photoUrls = files.map((file) => ({
      url: `/uploads/photos/${file.filename}`, // Local path, replace with CDN URL in production
      fileName: file.originalname,
      mimeType: file.mimetype,
      fileSize: file.size,
      // TODO: Extract width/height using sharp or similar library
      width: null,
      height: null,
    }));

    return this.usersService.addPhotos(req.userId, photoUrls);
  }

  @Delete('photos/:photoId')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({
    summary: 'Delete a photo',
    description:
      'Delete a profile photo. Minimum 2 photos must remain. If primary photo is deleted, next photo becomes primary.',
  })
  @ApiResponse({
    status: 204,
    description: 'Photo deleted successfully',
  })
  @ApiNotFoundResponse({ description: 'Photo not found' })
  @ApiBadRequestResponse({ description: 'Cannot delete - minimum photos requirement' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async deletePhoto(@Request() req, @Param('photoId') photoId: string) {
    await this.usersService.deletePhoto(req.userId, photoId);
  }

  @Put('photos/:photoId/primary')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Set primary photo',
    description: 'Set a photo as the primary profile photo.',
  })
  @ApiResponse({
    status: 200,
    description: 'Primary photo updated successfully',
  })
  @ApiNotFoundResponse({ description: 'Photo not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async setPrimaryPhoto(@Request() req, @Param('photoId') photoId: string) {
    return this.usersService.setPrimaryPhoto(req.userId, photoId);
  }

  // Astro
  @Post('astro')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create astro details',
    description:
      'Create astrology details including date of birth, time of birth, and place of birth.',
  })
  @ApiResponse({
    status: 201,
    description: 'Astro details created successfully',
  })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiConflictResponse({ description: 'Astro details already exist' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async createAstro(
    @Request() req,
    @Body(ValidationPipe) createDto: CreateAstroDto,
  ) {
    return this.usersService.createAstro(req.userId, createDto);
  }

  @Put('astro')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update astro details',
    description:
      'Update astrology details. Supports partial updates. Creates astro details if they do not exist.',
  })
  @ApiResponse({
    status: 200,
    description: 'Astro details updated successfully',
  })
  @ApiBadRequestResponse({ description: 'Invalid input data' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async updateAstro(
    @Request() req,
    @Body(ValidationPipe) updateDto: UpdateAstroDto,
  ) {
    return this.usersService.updateAstro(req.userId, updateDto);
  }

  // Vibe
  @Post('vibe')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: 'Create vibe/personality profile',
    description:
      'Submit answers to vibe questions. Calculates aggregate score and personality type.',
  })
  @ApiResponse({
    status: 201,
    description: 'Vibe profile created successfully',
  })
  @ApiBadRequestResponse({
    description: 'Invalid questions or answers',
  })
  @ApiConflictResponse({ description: 'Vibe profile already exists' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async createVibe(
    @Request() req,
    @Body(ValidationPipe) createDto: CreateVibeDto,
  ) {
    return this.usersService.createVibe(req.userId, createDto);
  }

  @Put('vibe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Update vibe/personality profile',
    description:
      'Update answers to vibe questions. Supports partial updates. Recalculates aggregate score and personality type.',
  })
  @ApiResponse({
    status: 200,
    description: 'Vibe profile updated successfully',
  })
  @ApiBadRequestResponse({ description: 'Invalid questions or answers' })
  @ApiNotFoundResponse({ description: 'Vibe profile not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async updateVibe(
    @Request() req,
    @Body(ValidationPipe) updateDto: UpdateVibeDto,
  ) {
    return this.usersService.updateVibe(req.userId, updateDto);
  }

  // Get Full Profile
  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Get full profile',
    description:
      'Retrieve complete user profile including all sections (basic, location, photos, astro, vibe).',
  })
  @ApiResponse({
    status: 200,
    description: 'Profile retrieved successfully',
    type: ProfileResponseDto,
  })
  @ApiNotFoundResponse({ description: 'Profile not found' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  async getProfile(@Request() req): Promise<ProfileResponseDto> {
    return this.usersService.getProfile(req.userId);
  }
}

