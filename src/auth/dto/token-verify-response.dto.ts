import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class TokenVerifyResponseDto {
  @ApiProperty({
    description: 'Whether the token is valid',
    example: true,
  })
  valid: boolean;

  @ApiProperty({
    description: 'User information from the token',
    type: 'object',
    properties: {
      uid: {
        type: 'string',
        example: 'abc123xyz456',
        description: 'User unique identifier',
      },
      email: {
        type: 'string',
        example: 'user@example.com',
        description: 'User email address',
        nullable: true,
      },
      phoneNumber: {
        type: 'string',
        example: '+1234567890',
        description: 'User phone number',
        nullable: true,
      },
    },
  })
  user: {
    uid: string;
    email?: string;
    phoneNumber?: string;
  };
}
