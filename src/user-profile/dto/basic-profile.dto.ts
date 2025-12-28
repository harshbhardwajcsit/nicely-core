import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsInt, Min, Max } from 'class-validator';

export class CreateBasicProfileDto {
  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
    minLength: 1,
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    description: 'User age (must be between 18 and 60)',
    example: 25,
    minimum: 18,
    maximum: 60,
  })
  @IsInt()
  @Min(18)
  @Max(60)
  age: number;
}

export class UpdateBasicProfileDto {
  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
    minLength: 1,
    maxLength: 255,
    required: false,
  })
  @IsString()
  @IsNotEmpty()
  name?: string;

  @ApiProperty({
    description: 'User age (must be between 18 and 60)',
    example: 25,
    minimum: 18,
    maximum: 60,
    required: false,
  })
  @IsInt()
  @Min(18)
  @Max(60)
  age?: number;
}

