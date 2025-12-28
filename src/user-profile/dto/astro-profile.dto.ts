import { ApiProperty } from '@nestjs/swagger';
import { IsDateString, IsString, IsNotEmpty, Matches } from 'class-validator';

export class CreateAstroProfileDto {
  @ApiProperty({
    description: 'Date of birth in ISO 8601 format (YYYY-MM-DD)',
    example: '1995-06-15',
    format: 'date',
  })
  @IsDateString()
  dateOfBirth: string;

  @ApiProperty({
    description: 'Time of birth in HH:MM:SS format (24-hour)',
    example: '14:30:00',
    pattern: '^([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$',
  })
  @IsString()
  @Matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'timeOfBirth must be in HH:MM:SS format (24-hour)',
  })
  timeOfBirth: string;

  @ApiProperty({
    description: 'Place of birth (city, state, country)',
    example: 'New York, NY, USA',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  placeOfBirth: string;
}

export class UpdateAstroProfileDto {
  @ApiProperty({
    description: 'Date of birth in ISO 8601 format (YYYY-MM-DD)',
    example: '1995-06-15',
    format: 'date',
    required: false,
  })
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({
    description: 'Time of birth in HH:MM:SS format (24-hour)',
    example: '14:30:00',
    pattern: '^([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$',
    required: false,
  })
  @IsString()
  @Matches(/^([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/, {
    message: 'timeOfBirth must be in HH:MM:SS format (24-hour)',
  })
  timeOfBirth?: string;

  @ApiProperty({
    description: 'Place of birth (city, state, country)',
    example: 'New York, NY, USA',
    maxLength: 255,
    required: false,
  })
  @IsString()
  @IsNotEmpty()
  placeOfBirth?: string;
}

