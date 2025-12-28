import { IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class VerifyIdTokenDto {
  @ApiProperty({
    description: 'Firebase ID token obtained after phone OTP verification on the client side',
    example: 'eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2MzU0MzIxMDAwMCIsInR5cCI6IkpXVCJ9...',
    type: String,
  })
  @IsString()
  @IsNotEmpty()
  idToken: string;
}
