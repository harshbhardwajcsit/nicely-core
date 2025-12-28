import { Entity, Column, OneToOne, OneToMany, JoinColumn } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';
import { UserProfile } from './user-profile.entity';
import { UserVibeAnswer } from './user-vibe-answer.entity';

@Entity('user_vibes')
export class UserVibe extends BaseEntity {
  // Aggregate scores
  @Column({ type: 'decimal', precision: 5, scale: 2, nullable: true })
  aggregateScore: number; // Average of all question scores

  @Column({ type: 'varchar', length: 100, nullable: true })
  personalityType: string; // Derived from answers

  @Column({ type: 'integer', default: 0 })
  questionsAnswered: number;

  @Column({ type: 'integer', nullable: true })
  totalQuestions: number; // Total questions in the system

  @OneToOne(() => UserProfile, (profile) => profile.vibe, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'profileId' })
  profile: UserProfile;

  @Column({ type: 'uuid' })
  profileId: string;

  @OneToMany(() => UserVibeAnswer, (answer) => answer.vibe, {
    cascade: true,
    eager: false,
  })
  answers: UserVibeAnswer[];
}

