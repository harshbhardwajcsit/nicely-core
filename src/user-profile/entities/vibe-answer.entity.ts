import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';
import { UserProfile } from './user-profile.entity';

@Entity('vibe_answers')
@Index(['userProfileId', 'questionId'], { unique: true })
export class VibeAnswer extends BaseEntity {
  @Column({ name: 'user_profile_id', type: 'uuid' })
  @Index()
  userProfileId: string;

  @Column({ name: 'question_id', type: 'varchar', length: 100 })
  @Index()
  questionId: string; // Predefined question identifier

  @Column({ name: 'question_text', type: 'text' })
  questionText: string; // Store question text at time of answer

  @Column({ name: 'score', type: 'integer' })
  score: number; // 1-5

  @Column({ name: 'answered_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  answeredAt: Date;

  @ManyToOne(() => UserProfile, (profile) => profile.vibeAnswers, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_profile_id' })
  userProfile: UserProfile;
}

