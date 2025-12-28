import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { UserProfile } from './entities/user-profile.entity';
import { UserLocation } from './entities/user-location.entity';
import { UserPhoto } from './entities/user-photo.entity';
import { UserAstro } from './entities/user-astro.entity';
import { UserVibe } from './entities/user-vibe.entity';
import { UserVibeAnswer } from './entities/user-vibe-answer.entity';
import { VibeQuestion } from './entities/vibe-question.entity';
import { FirebaseModule } from '../firebase/firebase.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserProfile,
      UserLocation,
      UserPhoto,
      UserAstro,
      UserVibe,
      UserVibeAnswer,
      VibeQuestion,
    ]),
    FirebaseModule,
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

