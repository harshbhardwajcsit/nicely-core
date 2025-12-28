import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class OtpResponseDto {
  @ApiProperty({
    description: 'Response message',
    example: 'OTP sent successfully to your phone number',
  })
  message: string;

  @ApiPropertyOptional({
    description: 'Session information required for OTP verification. Include this in the verify-otp request.',
    example: 'AJyGjKYWQhKvZQ...',
  })
  sessionInfo?: string;

  @ApiProperty({
    description: 'Whether the OTP request was successful',
    example: true,
  })
  success: boolean;
}
