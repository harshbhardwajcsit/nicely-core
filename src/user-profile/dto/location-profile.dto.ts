import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsNumber, Min, Max } from 'class-validator';

export class CreateLocationProfileDto {
  @ApiProperty({
    description: 'Nearest landmark or approximate location description',
    example: 'Central Park, Manhattan',
    maxLength: 500,
  })
  @IsString()
  @IsNotEmpty()
  nearestLandmark: string;

  @ApiProperty({
    description: 'Latitude coordinate (-90 to 90)',
    example: 40.785091,
    minimum: -90,
    maximum: 90,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({
    description: 'Longitude coordinate (-180 to 180)',
    example: -73.968285,
    minimum: -180,
    maximum: 180,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;
}

export class UpdateLocationProfileDto {
  @ApiProperty({
    description: 'Nearest landmark or approximate location description',
    example: 'Central Park, Manhattan',
    maxLength: 500,
    required: false,
  })
  @IsString()
  @IsNotEmpty()
  nearestLandmark?: string;

  @ApiProperty({
    description: 'Latitude coordinate (-90 to 90)',
    example: 40.785091,
    minimum: -90,
    maximum: 90,
    required: false,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude?: number;

  @ApiProperty({
    description: 'Longitude coordinate (-180 to 180)',
    example: -73.968285,
    minimum: -180,
    maximum: 180,
    required: false,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude?: number;
}

