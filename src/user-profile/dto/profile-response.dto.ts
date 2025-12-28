import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class ProfileCompletionDto {
  @ApiProperty({ example: true })
  basicCompleted: boolean;

  @ApiProperty({ example: true })
  locationCompleted: boolean;

  @ApiProperty({ example: true })
  photosCompleted: boolean;

  @ApiProperty({ example: false })
  astroCompleted: boolean;

  @ApiProperty({ example: false })
  vibeCompleted: boolean;

  @ApiProperty({ example: 60 })
  profileCompletionPercentage: number;
}

export class UserProfileResponseDto {
  @ApiProperty({ example: 'abc123-xyz456' })
  id: string;

  @ApiProperty({ example: 'user-firebase-uid' })
  userId: string;

  @ApiPropertyOptional({ example: 'John Doe' })
  name?: string;

  @ApiPropertyOptional({ example: 25 })
  age?: number;

  @ApiPropertyOptional({ example: 'Central Park, Manhattan' })
  nearestLandmark?: string;

  @ApiPropertyOptional({ example: 40.785091 })
  latitude?: number;

  @ApiPropertyOptional({ example: -73.968285 })
  longitude?: number;

  @ApiPropertyOptional({ example: '1995-06-15' })
  dateOfBirth?: Date;

  @ApiPropertyOptional({ example: '14:30:00' })
  timeOfBirth?: string;

  @ApiPropertyOptional({ example: 'New York, NY, USA' })
  placeOfBirth?: string;

  @ApiPropertyOptional({ example: 3.75 })
  aggregateVibeScore?: number;

  @ApiPropertyOptional({ example: 'Adventurous Explorer' })
  personalityType?: string;

  @ApiProperty({ type: ProfileCompletionDto })
  completion: ProfileCompletionDto;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  createdAt: Date;

  @ApiProperty({ example: '2024-01-15T10:30:00Z' })
  updatedAt: Date;
}

