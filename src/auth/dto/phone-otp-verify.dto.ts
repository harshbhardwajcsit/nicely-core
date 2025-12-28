import { IsString, IsNotEmpty, Matches, Length, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PhoneOtpVerifyDto {
  @ApiProperty({
    description: 'Phone number in E.164 format (must match the number used in request-otp)',
    example: '+1234567890',
    pattern: '^\\+[1-9]\\d{1,14}$',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+[1-9]\d{1,14}$/, {
    message: 'Phone number must be in E.164 format (e.g., +1234567890)',
  })
  phoneNumber: string;

  @ApiProperty({
    description: '6-digit OTP code received via SMS',
    example: '123456',
    minLength: 6,
    maxLength: 6,
    pattern: '^\\d{6}$',
  })
  @IsString()
  @IsNotEmpty()
  @Length(6, 6, { message: 'OTP must be exactly 6 digits' })
  otp: string;

  @ApiPropertyOptional({
    description: 'Session info received from the request-otp endpoint response',
    example: 'AJyGjKYWQhKvZQ...',
    type: String,
  })
  @IsString()
  @IsOptional()
  sessionInfo?: string;
}
