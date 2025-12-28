import { IsString, IsNumber, Min, Max, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateLocationDto {
  @ApiPropertyOptional({
    description: 'Nearest landmark or area name',
    example: 'Times Square, New York',
    maxLength: 255,
  })
  @IsString()
  @IsOptional()
  nearestLandmark?: string;

  @ApiPropertyOptional({
    description: 'Latitude (-90 to 90)',
    example: 40.7580,
    minimum: -90,
    maximum: 90,
  })
  @IsNumber()
  @Min(-90)
  @Max(90)
  @IsOptional()
  latitude?: number;

  @ApiPropertyOptional({
    description: 'Longitude (-180 to 180)',
    example: -73.9855,
    minimum: -180,
    maximum: 180,
  })
  @IsNumber()
  @Min(-180)
  @Max(180)
  @IsOptional()
  longitude?: number;
}

