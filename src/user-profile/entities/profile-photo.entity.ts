import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';
import { UserProfile } from './user-profile.entity';

@Entity('profile_photos')
@Index(['userProfileId', 'isPrimary'], { where: '"isPrimary" = true' })
export class ProfilePhoto extends BaseEntity {
  @Column({ name: 'user_profile_id', type: 'uuid' })
  @Index()
  userProfileId: string;

  @Column({ name: 'url', type: 'varchar', length: 1000 })
  url: string; // URL to the stored image

  @Column({ name: 'storage_key', type: 'varchar', length: 500, nullable: true })
  storageKey: string; // S3 key or storage identifier

  @Column({ name: 'file_name', type: 'varchar', length: 255 })
  fileName: string;

  @Column({ name: 'file_size', type: 'integer' })
  fileSize: number; // Size in bytes

  @Column({ name: 'mime_type', type: 'varchar', length: 100 })
  mimeType: string;

  @Column({ name: 'width', type: 'integer', nullable: true })
  width: number;

  @Column({ name: 'height', type: 'integer', nullable: true })
  height: number;

  @Column({ name: 'is_primary', type: 'boolean', default: false })
  isPrimary: boolean;

  @Column({ name: 'display_order', type: 'integer', default: 0 })
  displayOrder: number;

  @ManyToOne(() => UserProfile, (profile) => profile.photos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_profile_id' })
  userProfile: UserProfile;
}

