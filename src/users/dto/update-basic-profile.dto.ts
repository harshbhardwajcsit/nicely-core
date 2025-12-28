import { IsString, IsInt, Min, Max, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateBasicProfileDto {
  @ApiPropertyOptional({
    description: 'User full name',
    example: 'John Doe',
    minLength: 1,
    maxLength: 100,
  })
  @IsString()
  @IsOptional()
  name?: string;

  @ApiPropertyOptional({
    description: 'User age (must be between 18 and 60)',
    example: 25,
    minimum: 18,
    maximum: 60,
  })
  @IsInt()
  @Min(18)
  @Max(60)
  @IsOptional()
  age?: number;
}

