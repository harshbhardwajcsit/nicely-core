import { Entity, Column, OneToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';
import { UserProfile } from './user-profile.entity';

@Entity('user_locations')
export class UserLocation extends BaseEntity {
  @Column({ type: 'varchar', length: 255 })
  nearestLandmark: string;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  @Index()
  latitude: number;

  @Column({ type: 'decimal', precision: 10, scale: 7 })
  @Index()
  longitude: number;

  @OneToOne(() => UserProfile, (profile) => profile.location, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'profileId' })
  profile: UserProfile;

  @Column({ type: 'uuid' })
  profileId: string;
}

