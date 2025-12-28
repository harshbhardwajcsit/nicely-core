import { Entity, Column, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';
import { ProfilePhoto } from './profile-photo.entity';
import { VibeAnswer } from './vibe-answer.entity';

@Entity('user_profiles')
@Index(['userId'], { unique: true })
export class UserProfile extends BaseEntity {
  @Column({ name: 'user_id', type: 'varchar', length: 255 })
  @Index()
  userId: string; // Firebase UID from authentication

  // Basic Profile
  @Column({ name: 'name', type: 'varchar', length: 255, nullable: true })
  name: string;

  @Column({ name: 'age', type: 'integer', nullable: true })
  age: number;

  // Location (Approximate)
  @Column({ name: 'nearest_landmark', type: 'varchar', length: 500, nullable: true })
  nearestLandmark: string;

  @Column({ name: 'latitude', type: 'decimal', precision: 10, scale: 7, nullable: true })
  latitude: number;

  @Column({ name: 'longitude', type: 'decimal', precision: 10, scale: 7, nullable: true })
  longitude: number;

  @Index(['latitude', 'longitude']) // For location-based queries
  locationIndex: string;

  // Astro Details
  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth: Date;

  @Column({ name: 'time_of_birth', type: 'time', nullable: true })
  timeOfBirth: string; // Format: HH:MM:SS

  @Column({ name: 'place_of_birth', type: 'varchar', length: 255, nullable: true })
  placeOfBirth: string;

  // Vibe/Personality
  @Column({ name: 'aggregate_vibe_score', type: 'decimal', precision: 5, scale: 2, nullable: true })
  aggregateVibeScore: number;

  @Column({ name: 'personality_type', type: 'varchar', length: 100, nullable: true })
  personalityType: string;

  // Profile Completion Tracking
  @Column({ name: 'basic_completed', type: 'boolean', default: false })
  basicCompleted: boolean;

  @Column({ name: 'location_completed', type: 'boolean', default: false })
  locationCompleted: boolean;

  @Column({ name: 'photos_completed', type: 'boolean', default: false })
  photosCompleted: boolean;

  @Column({ name: 'astro_completed', type: 'boolean', default: false })
  astroCompleted: boolean;

  @Column({ name: 'vibe_completed', type: 'boolean', default: false })
  vibeCompleted: boolean;

  @Column({ name: 'profile_completion_percentage', type: 'integer', default: 0 })
  profileCompletionPercentage: number;

  // Relationships
  @OneToMany(() => ProfilePhoto, (photo) => photo.userProfile, { cascade: true })
  photos: ProfilePhoto[];

  @OneToMany(() => VibeAnswer, (answer) => answer.userProfile, { cascade: true })
  vibeAnswers: VibeAnswer[];

  // Helper methods
  calculateCompletionPercentage(): number {
    let completed = 0;
    if (this.basicCompleted) completed++;
    if (this.locationCompleted) completed++;
    if (this.photosCompleted) completed++;
    if (this.astroCompleted) completed++;
    if (this.vibeCompleted) completed++;
    return (completed / 5) * 100;
  }
}

