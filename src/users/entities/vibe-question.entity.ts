import { Entity, Column, Index } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';

@Entity('vibe_questions')
@Index(['isActive', 'displayOrder'])
export class VibeQuestion extends BaseEntity {
  @Column({ type: 'varchar', length: 500 })
  questionText: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'varchar', length: 100, nullable: true })
  category: string; // e.g., 'personality', 'lifestyle', 'values'

  @Column({ type: 'integer', default: 0 })
  displayOrder: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column({ type: 'boolean', default: false })
  isRequired: boolean;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>; // Additional question metadata
}

