import {
  Controller,
  Post,
  Body,
  UseGuards,
  Get,
  Request,
  ValidationPipe,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiUnauthorizedResponse,
  ApiInternalServerErrorResponse,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { GmailLoginDto } from './dto/gmail-login.dto';
import { PhoneOtpRequestDto } from './dto/phone-otp-request.dto';
import { PhoneOtpVerifyDto } from './dto/phone-otp-verify.dto';
import { VerifyIdTokenDto } from './dto/verify-id-token.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { OtpResponseDto } from './dto/otp-response.dto';
import { UserProfileResponseDto } from './dto/user-profile-response.dto';
import { TokenVerifyResponseDto } from './dto/token-verify-response.dto';
import { FirebaseAuthGuard } from './guards/firebase-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login/gmail')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Login with Gmail/Google',
    description:
      'Authenticate user using Google/Gmail credentials. Client should sign in with Google using Firebase SDK and provide the resulting ID token. Returns access token and user information.',
  })
  @ApiBody({
    type: GmailLoginDto,
    description: 'Google ID token from Firebase client SDK',
    examples: {
      example1: {
        summary: 'Gmail login request',
        description: 'Example request with Firebase ID token',
        value: {
          idToken:
            'eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2MzU0MzIxMDAwMCIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJodHRwczovL3NlY3VyZXRva2VuLmdvb2dsZS5jb20vZXhhbXBsZSIsImF1ZCI6ImV4YW1wbGUiLCJhdWQiOiJleGFtcGxlIiwiZXhwIjoxNjM1NDM1NzAwLCJpYXQiOjE2MzU0MzIxMDAsInN1YiI6IjEyMzQ1Njc4OTAifQ',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Login successful. Returns access token and user information.',
    type: AuthResponseDto,
    example: {
      accessToken:
        'eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2MzU0MzIxMDAwMCIsInR5cCI6IkpXVCJ9...',
      user: {
        uid: 'abc123xyz456',
        email: 'user@gmail.com',
        displayName: 'John Doe',
        photoURL: 'https://lh3.googleusercontent.com/a/default-user',
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body or missing required fields',
    example: {
      statusCode: 400,
      message: ['idToken should not be empty', 'idToken must be a string'],
      error: 'Bad Request',
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid or expired Google ID token',
    example: {
      statusCode: 401,
      message: 'Invalid Google ID token',
      error: 'Unauthorized',
    },
  })
  @ApiInternalServerErrorResponse({
    description: 'Internal server error',
    example: {
      statusCode: 500,
      message: 'Internal server error',
      error: 'Internal Server Error',
    },
  })
  async loginWithGmail(
    @Body(ValidationPipe) gmailLoginDto: GmailLoginDto,
  ): Promise<AuthResponseDto> {
    return this.authService.loginWithGmail(gmailLoginDto);
  }

  @Post('phone/request-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Request OTP for phone authentication',
    description:
      'Send OTP (One-Time Password) to the provided phone number via SMS. Returns session information required for OTP verification. Phone number must be in E.164 format (e.g., +1234567890).',
  })
  @ApiBody({
    type: PhoneOtpRequestDto,
    description: 'Phone number in E.164 format',
    examples: {
      example1: {
        summary: 'US phone number',
        description: 'Example with US phone number',
        value: {
          phoneNumber: '+1234567890',
        },
      },
      example2: {
        summary: 'Indian phone number',
        description: 'Example with Indian phone number',
        value: {
          phoneNumber: '+919876543210',
        },
      },
      example3: {
        summary: 'With reCAPTCHA token',
        description: 'Example with optional reCAPTCHA token',
        value: {
          phoneNumber: '+1234567890',
          recaptchaToken: '03AGdBq25...',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description:
      'OTP sent successfully. Returns session information needed for verification.',
    type: OtpResponseDto,
    example: {
      success: true,
      message: 'OTP sent successfully to your phone number',
      sessionInfo: 'AJyGjKYWQhKvZQ...',
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid phone number format or missing required fields',
    examples: {
      invalidFormat: {
        summary: 'Invalid phone format',
        value: {
          statusCode: 400,
          message: ['phoneNumber must match /^\\+[1-9]\\d{1,14}$/ regular expression'],
          error: 'Bad Request',
        },
      },
      missingField: {
        summary: 'Missing phone number',
        value: {
          statusCode: 400,
          message: ['phoneNumber should not be empty'],
          error: 'Bad Request',
        },
      },
      tooManyAttempts: {
        summary: 'Rate limit exceeded',
        value: {
          statusCode: 400,
          message: 'Too many OTP requests. Please try again later.',
          error: 'Bad Request',
        },
      },
    },
  })
  @ApiInternalServerErrorResponse({
    description: 'Failed to send OTP or server error',
    example: {
      statusCode: 500,
      message: 'Failed to request phone OTP',
      error: 'Internal Server Error',
    },
  })
  async requestPhoneOtp(
    @Body(ValidationPipe) phoneOtpRequestDto: PhoneOtpRequestDto,
  ): Promise<OtpResponseDto> {
    return this.authService.requestPhoneOtp(phoneOtpRequestDto);
  }

  @Post('phone/verify-otp')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify phone OTP and authenticate',
    description:
      'Verify the OTP code received via SMS and authenticate the user. Requires the phone number, OTP code, and sessionInfo from the request-otp response. Returns access token and user information.',
  })
  @ApiBody({
    type: PhoneOtpVerifyDto,
    description: 'Phone number, OTP code, and session info',
    examples: {
      example1: {
        summary: 'Verify OTP with session info',
        description: 'Complete verification request with all required fields',
        value: {
          phoneNumber: '+1234567890',
          otp: '123456',
          sessionInfo: 'AJyGjKYWQhKvZQ...',
        },
      },
      example2: {
        summary: 'Verify OTP without session info',
        description: 'Legacy flow without session info (not recommended)',
        value: {
          phoneNumber: '+1234567890',
          otp: '123456',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'OTP verified successfully. Returns access token and user information.',
    type: AuthResponseDto,
    example: {
      accessToken:
        'eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2MzU0MzIxMDAwMCIsInR5cCI6IkpXVCJ9...',
      refreshToken: 'AMf-vBx...',
      user: {
        uid: 'abc123xyz456',
        phoneNumber: '+1234567890',
        displayName: null,
        photoURL: null,
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body or missing required fields',
    examples: {
      invalidOTP: {
        summary: 'Invalid OTP format',
        value: {
          statusCode: 400,
          message: ['otp must be exactly 6 digits'],
          error: 'Bad Request',
        },
      },
      invalidPhone: {
        summary: 'Invalid phone format',
        value: {
          statusCode: 400,
          message: ['phoneNumber must match /^\\+[1-9]\\d{1,14}$/ regular expression'],
          error: 'Bad Request',
        },
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid or expired OTP code',
    examples: {
      invalidCode: {
        summary: 'Wrong OTP code',
        value: {
          statusCode: 401,
          message: 'Invalid or expired OTP code. Please request a new one.',
          error: 'Unauthorized',
        },
      },
      userNotFound: {
        summary: 'User not found',
        value: {
          statusCode: 401,
          message: 'User not found with this phone number',
          error: 'Unauthorized',
        },
      },
    },
  })
  @ApiInternalServerErrorResponse({
    description: 'Failed to verify OTP or server error',
    example: {
      statusCode: 500,
      message: 'Failed to verify phone OTP',
      error: 'Internal Server Error',
    },
  })
  async verifyPhoneOtp(
    @Body(ValidationPipe) phoneOtpVerifyDto: PhoneOtpVerifyDto,
  ): Promise<AuthResponseDto> {
    return this.authService.verifyPhoneOtp(
      phoneOtpVerifyDto,
      phoneOtpVerifyDto.sessionInfo,
    );
  }

  @Post('phone/verify-id-token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Verify phone authentication using ID token',
    description:
      'Alternative method for phone authentication. Client should verify OTP using Firebase SDK and send the resulting ID token. This is the recommended approach as it handles reCAPTCHA verification on the client side.',
  })
  @ApiBody({
    type: VerifyIdTokenDto,
    description: 'Firebase ID token from client after OTP verification',
    examples: {
      example1: {
        summary: 'Verify with ID token',
        description: 'Client verifies OTP and sends ID token',
        value: {
          idToken:
            'eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2MzU0MzIxMDAwMCIsInR5cCI6IkpXVCJ9...',
        },
      },
    },
  })
  @ApiResponse({
    status: 200,
    description: 'Phone authentication verified. Returns access token and user information.',
    type: AuthResponseDto,
    example: {
      accessToken:
        'eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2MzU0MzIxMDAwMCIsInR5cCI6IkpXVCJ9...',
      user: {
        uid: 'abc123xyz456',
        phoneNumber: '+1234567890',
        displayName: null,
        photoURL: null,
      },
    },
  })
  @ApiBadRequestResponse({
    description: 'Invalid request body or missing required fields',
    example: {
      statusCode: 400,
      message: ['idToken should not be empty'],
      error: 'Bad Request',
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Invalid token or user not authenticated with phone',
    examples: {
      invalidToken: {
        summary: 'Invalid ID token',
        value: {
          statusCode: 401,
          message: 'Invalid phone authentication token',
          error: 'Unauthorized',
        },
      },
      notPhoneAuth: {
        summary: 'User not authenticated with phone',
        value: {
          statusCode: 401,
          message: 'User is not authenticated with phone',
          error: 'Unauthorized',
        },
      },
    },
  })
  @ApiInternalServerErrorResponse({
    description: 'Internal server error',
    example: {
      statusCode: 500,
      message: 'Internal server error',
      error: 'Internal Server Error',
    },
  })
  async verifyPhoneWithIdToken(
    @Body(ValidationPipe) verifyIdTokenDto: VerifyIdTokenDto,
  ): Promise<AuthResponseDto> {
    return this.authService.verifyPhoneWithIdToken(verifyIdTokenDto.idToken);
  }

  @Get('me')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Get current user profile',
    description:
      'Retrieve the profile information of the currently authenticated user. Requires a valid Firebase ID token in the Authorization header.',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    type: UserProfileResponseDto,
    example: {
      uid: 'abc123xyz456',
      email: 'user@example.com',
      phoneNumber: '+1234567890',
      name: 'John Doe',
      picture: 'https://lh3.googleusercontent.com/a/default-user',
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authorization token',
    examples: {
      missingToken: {
        summary: 'Missing token',
        value: {
          statusCode: 401,
          message: 'Missing or invalid authorization header',
          error: 'Unauthorized',
        },
      },
      invalidToken: {
        summary: 'Invalid token',
        value: {
          statusCode: 401,
          message: 'Invalid or expired token',
          error: 'Unauthorized',
        },
      },
    },
  })
  async getProfile(@Request() req): Promise<UserProfileResponseDto> {
    return {
      uid: req.user.uid,
      email: req.user.email,
      phoneNumber: req.user.phone_number,
      name: req.user.name,
      picture: req.user.picture,
    };
  }

  @Get('verify')
  @UseGuards(FirebaseAuthGuard)
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({
    summary: 'Verify authentication token',
    description:
      'Verify if the provided Firebase ID token is valid and get user information. This endpoint can be used to check token validity and extract user details without making additional database calls.',
  })
  @ApiResponse({
    status: 200,
    description: 'Token is valid and user information returned',
    type: TokenVerifyResponseDto,
    example: {
      valid: true,
      user: {
        uid: 'abc123xyz456',
        email: 'user@example.com',
        phoneNumber: '+1234567890',
      },
    },
  })
  @ApiUnauthorizedResponse({
    description: 'Missing or invalid authorization token',
    examples: {
      missingToken: {
        summary: 'Missing token',
        value: {
          statusCode: 401,
          message: 'Missing or invalid authorization header',
          error: 'Unauthorized',
        },
      },
      invalidToken: {
        summary: 'Invalid or expired token',
        value: {
          statusCode: 401,
          message: 'Invalid or expired token',
          error: 'Unauthorized',
        },
      },
    },
  })
  async verifyToken(@Request() req): Promise<TokenVerifyResponseDto> {
    return {
      valid: true,
      user: {
        uid: req.user.uid,
        email: req.user.email,
        phoneNumber: req.user.phone_number,
      },
    };
  }
}