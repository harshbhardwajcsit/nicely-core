import { IsString, IsNotEmpty, Matches, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class PhoneOtpRequestDto {
  @ApiProperty({
    description: 'Phone number in E.164 format (international format with country code)',
    example: '+1234567890',
    pattern: '^\\+[1-9]\\d{1,14}$',
  })
  @IsString()
  @IsNotEmpty()
  @Matches(/^\+[1-9]\d{1,14}$/, {
    message: 'Phone number must be in E.164 format (e.g., +1234567890)',
  })
  phoneNumber: string;

  @ApiPropertyOptional({
    description: 'reCAPTCHA token (optional, may be required by Firebase)',
    example: '03AGdBq25...',
    type: String,
  })
  @IsString()
  @IsOptional()
  recaptchaToken?: string;
}
