import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';

/**
 * Predefined vibe questions managed by the system
 * This table can be populated via migrations or admin panel
 */
@Entity('vibe_questions')
@Index(['isActive', 'displayOrder'])
export class VibeQuestion extends BaseEntity {
  @Column({ name: 'question_id', type: 'varchar', length: 100, unique: true })
  questionId: string; // Unique identifier (e.g., "vibe_001", "personality_openness")

  @Column({ name: 'question_text', type: 'text' })
  questionText: string;

  @Column({ name: 'category', type: 'varchar', length: 100, nullable: true })
  category: string; // e.g., "openness", "extraversion", "conscientiousness"

  @Column({ name: 'display_order', type: 'integer', default: 0 })
  displayOrder: number;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive: boolean;

  @Column({ name: 'min_score', type: 'integer', default: 1 })
  minScore: number;

  @Column({ name: 'max_score', type: 'integer', default: 5 })
  maxScore: number;
}

