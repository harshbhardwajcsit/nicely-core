import {
  IsArray,
  ValidateNested,
  IsString,
  IsInt,
  Min,
  Max,
  IsNotEmpty,
  IsOptional,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class VibeAnswerDto {
  @ApiProperty({
    description: 'Question ID from the vibe questions',
    example: 'question-001',
  })
  @IsString()
  @IsNotEmpty()
  questionId: string;

  @ApiProperty({
    description: 'Score from 1 to 5',
    example: 4,
    minimum: 1,
    maximum: 5,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  score: number;

  @ApiPropertyOptional({
    description: 'Optional text answer',
    example: 'I enjoy social activities',
  })
  @IsString()
  @IsOptional()
  answerText?: string;
}

export class UpdateVibeDto {
  @ApiProperty({
    description: 'Array of answers to vibe questions (partial updates allowed)',
    type: [VibeAnswerDto],
    example: [
      { questionId: 'question-001', score: 4, answerText: 'I enjoy social activities' },
      { questionId: 'question-002', score: 5 },
    ],
  })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => VibeAnswerDto)
  answers: VibeAnswerDto[];
}

