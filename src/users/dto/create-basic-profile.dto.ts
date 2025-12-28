import { IsString, IsInt, Min, Max, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBasicProfileDto {
  @ApiProperty({
    description: 'User full name',
    example: 'John Doe',
    minLength: 1,
    maxLength: 100,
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

