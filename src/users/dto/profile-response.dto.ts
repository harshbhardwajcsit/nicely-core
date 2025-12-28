import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class LocationResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  nearestLandmark: string;

  @ApiProperty()
  latitude: number;

  @ApiProperty()
  longitude: number;
}

class PhotoResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  url: string;

  @ApiProperty()
  isPrimary: boolean;

  @ApiProperty()
  displayOrder: number;
}

class AstroResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  dateOfBirth: string;

  @ApiPropertyOptional()
  timeOfBirth?: string;

  @ApiProperty()
  placeOfBirth: string;

  @ApiPropertyOptional()
  sunSign?: string;

  @ApiPropertyOptional()
  moonSign?: string;

  @ApiPropertyOptional()
  risingSign?: string;
}

class VibeResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  aggregateScore: number;

  @ApiProperty()
  personalityType: string;

  @ApiProperty()
  questionsAnswered: number;

  @ApiProperty()
  totalQuestions: number;
}

export class ProfileResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  userId: string;

  @ApiPropertyOptional()
  name?: string;

  @ApiPropertyOptional()
  age?: number;

  @ApiProperty()
  basicComplete: boolean;

  @ApiProperty()
  locationComplete: boolean;

  @ApiProperty()
  photosComplete: boolean;

  @ApiProperty()
  astroComplete: boolean;

  @ApiProperty()
  vibeComplete: boolean;

  @ApiProperty()
  completionPercentage: number;

  @ApiPropertyOptional({ type: LocationResponseDto })
  location?: LocationResponseDto;

  @ApiPropertyOptional({ type: [PhotoResponseDto] })
  photos?: PhotoResponseDto[];

  @ApiPropertyOptional({ type: AstroResponseDto })
  astro?: AstroResponseDto;

  @ApiPropertyOptional({ type: VibeResponseDto })
  vibe?: VibeResponseDto;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

