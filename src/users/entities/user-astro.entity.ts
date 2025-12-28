import { Entity, Column, OneToOne, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';
import { UserProfile } from './user-profile.entity';

@Entity('user_astros')
export class UserAstro extends BaseEntity {
  @Column({ type: 'date' })
  dateOfBirth: Date;

  @Column({ type: 'time', nullable: true })
  timeOfBirth: string; // Format: HH:mm:ss

  @Column({ type: 'varchar', length: 255 })
  placeOfBirth: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  placeLatitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  placeLongitude: number;

  // Computed astro fields (can be calculated from DOB/time/place)
  @Column({ type: 'varchar', length: 20, nullable: true })
  sunSign: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  moonSign: string;

  @Column({ type: 'varchar', length: 20, nullable: true })
  risingSign: string;

  @OneToOne(() => UserProfile, (profile) => profile.astro, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'profileId' })
  profile: UserProfile;

  @Column({ type: 'uuid' })
  profileId: string;
}

