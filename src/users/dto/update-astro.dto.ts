import { IsString, IsDateString, IsOptional, IsNumber, Min, Max } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateAstroDto {
  @ApiPropertyOptional({
    description: 'Date of birth (YYYY-MM-DD)',
    example: '1995-05-15',
    type: String,
    format: 'date',
  })
  @IsDateString()
  @IsOptional()
  dateOfBirth?: string;

  @ApiPropertyOptional({
    description: 'Time of birth (HH:mm:ss)',
    example: '14:30:00',
    pattern: '^([0-1][0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$',
  })
  @IsString()
  @IsOptional()
  timeOfBirth?: string;

  @ApiPropertyOptional({
    description: 'Place of birth (city, state, country)',
    example: 'New York, NY, USA',
    maxLength: 255,
  })
  @IsString()
  @IsOptional()
  placeOfBirth?: string;

  @ApiPropertyOptional({
    description: 'Place latitude (for astro calculations)',
    example: 40.7128,
    minimum: -90,
    maximum: 90,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  @IsOptional()
  placeLatitude?: number;

  @ApiPropertyOptional({
    description: 'Place longitude (for astro calculations)',
    example: -74.006,
    minimum: -180,
    maximum: 180,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  @IsOptional()
  placeLongitude?: number;
}

