import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';
import { UserProfile } from './user-profile.entity';

@Entity('user_photos')
@Index(['profileId', 'isPrimary'], { unique: true, where: '"isPrimary" = true' })
export class UserPhoto extends BaseEntity {
  @Column({ type: 'uuid' })
  profileId: string;

  @Column({ type: 'varchar', length: 500 })
  url: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  fileName: string;

  @Column({ type: 'varchar', length: 50, nullable: true })
  mimeType: string;

  @Column({ type: 'integer', nullable: true })
  fileSize: number;

  @Column({ type: 'integer', nullable: true })
  width: number;

  @Column({ type: 'integer', nullable: true })
  height: number;

  @Column({ type: 'boolean', default: false })
  isPrimary: boolean;

  @Column({ type: 'integer', default: 0 })
  displayOrder: number;

  @ManyToOne(() => UserProfile, (profile) => profile.photos, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'profileId' })
  profile: UserProfile;
}

