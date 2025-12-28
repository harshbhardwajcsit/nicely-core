import { ApiProperty } from '@nestjs/swagger';
import { IsArray, ValidateNested, IsString, IsInt, Min, Max, ArrayMinSize } from 'class-validator';
import { Type } from 'class-transformer';

class VibeAnswerDto {
  @ApiProperty({
    description: 'Unique question identifier',
    example: 'vibe_001',
  })
  @IsString()
  questionId: string;

  @ApiProperty({
    description: 'Answer score (1-5)',
    example: 4,
    minimum: 1,
    maximum: 5,
  })
  @IsInt()
  @Min(1)
  @Max(5)
  score: number;
}

export class CreateVibeProfileDto {
  @ApiProperty({
    description: 'Array of vibe question answers',
    type: [VibeAnswerDto],
    minItems: 1,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => VibeAnswerDto)
  answers: VibeAnswerDto[];
}

export class UpdateVibeProfileDto {
  @ApiProperty({
    description: 'Array of vibe question answers',
    type: [VibeAnswerDto],
    minItems: 1,
    required: false,
  })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => VibeAnswerDto)
  answers?: VibeAnswerDto[];
}

