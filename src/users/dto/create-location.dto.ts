import { IsString, IsNumber, IsNotEmpty, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLocationDto {
  @ApiProperty({
    description: 'Nearest landmark or area name',
    example: 'Times Square, New York',
    maxLength: 255,
  })
  @IsString()
  @IsNotEmpty()
  nearestLandmark: string;

  @ApiProperty({
    description: 'Latitude (-90 to 90)',
    example: 40.7580,
    minimum: -90,
    maximum: 90,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @ApiProperty({
    description: 'Longitude (-180 to 180)',
    example: -73.9855,
    minimum: -180,
    maximum: 180,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;
}

