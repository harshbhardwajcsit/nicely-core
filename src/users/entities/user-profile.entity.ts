import {
  Entity,
  Column,
  OneToMany,
  OneToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';
import { UserPhoto } from './user-photo.entity';
import { UserAstro } from './user-astro.entity';
import { UserVibe } from './user-vibe.entity';
import { UserLocation } from './user-location.entity';

@Entity('user_profiles')
@Index(['userId'], { unique: true })
export class UserProfile extends BaseEntity {
  @Column({ type: 'varchar', length: 255, unique: true })
  userId: string; // Firebase UID or Auth user ID

  // Basic Profile
  @Column({ type: 'varchar', length: 100, nullable: true })
  name: string;

  @Column({ type: 'integer', nullable: true })
  age: number;

  // Profile Completion Tracking
  @Column({ type: 'boolean', default: false })
  basicComplete: boolean;

  @Column({ type: 'boolean', default: false })
  locationComplete: boolean;

  @Column({ type: 'boolean', default: false })
  photosComplete: boolean;

  @Column({ type: 'boolean', default: false })
  astroComplete: boolean;

  @Column({ type: 'boolean', default: false })
  vibeComplete: boolean;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 0 })
  completionPercentage: number;

  // Relations
  @OneToOne(() => UserLocation, (location) => location.profile, {
    cascade: true,
    eager: false,
  })
  @JoinColumn()
  location: UserLocation;

  @OneToMany(() => UserPhoto, (photo) => photo.profile, {
    cascade: true,
    eager: false,
  })
  photos: UserPhoto[];

  @OneToOne(() => UserAstro, (astro) => astro.profile, {
    cascade: true,
    eager: false,
  })
  @JoinColumn()
  astro: UserAstro;

  @OneToOne(() => UserVibe, (vibe) => vibe.profile, {
    cascade: true,
    eager: false,
  })
  @JoinColumn()
  vibe: UserVibe;

  // Helper method to calculate completion
  calculateCompletion(): number {
    let completed = 0;
    if (this.basicComplete) completed++;
    if (this.locationComplete) completed++;
    if (this.photosComplete) completed++;
    if (this.astroComplete) completed++;
    if (this.vibeComplete) completed++;
    return (completed / 5) * 100;
  }
}

