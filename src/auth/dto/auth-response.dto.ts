import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class UserDto {
  @ApiProperty({
    description: 'User unique identifier',
    example: 'abc123xyz456',
  })
  uid: string;

  @ApiPropertyOptional({
    description: 'User email address',
    example: 'user@example.com',
  })
  email?: string;

  @ApiPropertyOptional({
    description: 'User phone number in E.164 format',
    example: '+1234567890',
  })
  phoneNumber?: string;

  @ApiPropertyOptional({
    description: 'User display name',
    example: 'John Doe',
  })
  displayName?: string;

  @ApiPropertyOptional({
    description: 'User profile picture URL',
    example: 'https://lh3.googleusercontent.com/a/default-user',
  })
  photoURL?: string;
}

export class AuthResponseDto {
  @ApiProperty({
    description: 'Firebase ID token (JWT) to be used for authenticated requests',
    example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2MzU0MzIxMDAwMCIsInR5cCI6IkpXVCJ9...',
  })
  accessToken: string;

  @ApiPropertyOptional({
    description: 'Refresh token to obtain new access tokens',
    example: 'AMf-vBx...',
  })
  refreshToken?: string;

  @ApiProperty({
    description: 'User information',
    type: UserDto,
  })
  user: UserDto;
}
