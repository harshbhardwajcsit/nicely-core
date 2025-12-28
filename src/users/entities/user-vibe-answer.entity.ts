import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';
import { UserVibe } from './user-vibe.entity';

@Entity('user_vibe_answers')
@Index(['vibeId', 'questionId'], { unique: true })
export class UserVibeAnswer extends BaseEntity {
  @Column({ type: 'uuid' })
  vibeId: string;

  @Column({ type: 'varchar', length: 255 })
  questionId: string; // Reference to predefined questions

  @Column({ type: 'varchar', length: 500, nullable: true })
  questionText: string; // Snapshot of question at time of answer

  @Column({ type: 'integer' })
  score: number; // 1-5

  @Column({ type: 'text', nullable: true })
  answerText: string; // Optional text answer

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  answeredAt: Date;

  @ManyToOne(() => UserVibe, (vibe) => vibe.answers, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'vibeId' })
  vibe: UserVibe;
}

