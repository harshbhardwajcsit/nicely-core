import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { FirebaseService } from '../firebase/firebase.service';
import { GmailLoginDto } from './dto/gmail-login.dto';
import { PhoneOtpRequestDto } from './dto/phone-otp-request.dto';
import { PhoneOtpVerifyDto } from './dto/phone-otp-verify.dto';
import { AuthResponseDto } from './dto/auth-response.dto';
import { OtpResponseDto } from './dto/otp-response.dto';
import * as admin from 'firebase-admin';
import axios from 'axios';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly firebaseWebApiKey = process.env.FIREBASE_WEB_API_KEY;
  private readonly firebaseProjectId = process.env.FIREBASE_PROJECT_ID;

  constructor(private firebaseService: FirebaseService) {}

  /**
   * Authenticate user with Gmail using Firebase ID token
   */
  async loginWithGmail(gmailLoginDto: GmailLoginDto): Promise<AuthResponseDto> {
    try {
      // Verify the ID token from the client
      const decodedToken = await this.firebaseService
        .getAuth()
        .verifyIdToken(gmailLoginDto.idToken);

      // Get user record from Firebase Auth
      const userRecord = await this.firebaseService
        .getAuth()
        .getUser(decodedToken.uid);

      // Create custom token (optional - if you want to issue your own tokens)
      // For now, we'll use the Firebase ID token as the access token
      // In production, you might want to create your own JWT tokens

      return {
        accessToken: gmailLoginDto.idToken, // In production, generate your own token
        user: {
          uid: userRecord.uid,
          email: userRecord.email,
          displayName: userRecord.displayName,
          photoURL: userRecord.photoURL,
        },
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid Google ID token');
    }
  }

  /**
   * Request OTP for phone number authentication using Firebase REST API
   * This sends OTP directly to the customer's mobile number
   */
  async requestPhoneOtp(
    phoneOtpRequestDto: PhoneOtpRequestDto,
  ): Promise<OtpResponseDto> {
    try {
      if (!this.firebaseWebApiKey) {
        this.logger.warn(
          'FIREBASE_WEB_API_KEY not set. OTP sending requires Firebase Web API Key.',
        );
        throw new BadRequestException(
          'Firebase Web API Key not configured. Please set FIREBASE_WEB_API_KEY in environment variables.',
        );
      }

      // Firebase Phone Auth REST API endpoint
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:sendVerificationCode?key=${this.firebaseWebApiKey}`;

      try {
        // Send OTP via Firebase REST API
        const response = await axios.post(url, {
          phoneNumber: phoneOtpRequestDto.phoneNumber,
          recaptchaToken: phoneOtpRequestDto.recaptchaToken || 'dummy-token',
        });

        // Firebase returns sessionInfo which is needed for verification
        const sessionInfo = response.data.sessionInfo;

        this.logger.log(
          `OTP sent successfully to ${phoneOtpRequestDto.phoneNumber}`,
        );

        return {
          success: true,
          message: 'OTP sent successfully to your phone number',
          sessionInfo: sessionInfo,
        };
      } catch (axiosError: any) {
        this.logger.error(
          `Failed to send OTP: ${axiosError.response?.data?.error?.message || axiosError.message}`,
        );

        // Handle specific Firebase errors
        if (axiosError.response?.data?.error) {
          const error = axiosError.response.data.error;
          if (error.message?.includes('INVALID_PHONE_NUMBER')) {
            throw new BadRequestException('Invalid phone number format');
          }
          if (error.message?.includes('TOO_MANY_ATTEMPTS')) {
            throw new BadRequestException(
              'Too many OTP requests. Please try again later.',
            );
          }
          if (error.message?.includes('MISSING_RECAPTCHA_TOKEN')) {
            throw new BadRequestException(
              'reCAPTCHA token required. Please use Firebase client SDK for OTP requests, or provide recaptchaToken.',
            );
          }
        }

        throw new BadRequestException(
          `Failed to send OTP: ${axiosError.response?.data?.error?.message || 'Unknown error'}`,
        );
      }
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }
      this.logger.error(`Unexpected error in requestPhoneOtp: ${error}`);
      throw new BadRequestException('Failed to request phone OTP');
    }
  }

  /**
   * Verify phone OTP using sessionInfo and OTP code
   * This uses Firebase REST API to verify the OTP server-side
   */
  async verifyPhoneOtp(
    phoneOtpVerifyDto: PhoneOtpVerifyDto,
    sessionInfo?: string,
  ): Promise<AuthResponseDto> {
    try {
      if (!this.firebaseWebApiKey) {
        throw new BadRequestException(
          'Firebase Web API Key not configured. Please set FIREBASE_WEB_API_KEY in environment variables.',
        );
      }

      if (!sessionInfo) {
        // If no sessionInfo provided, try to get user by phone number (legacy flow)
        // This is not recommended - sessionInfo should come from requestPhoneOtp response
        this.logger.warn(
          'No sessionInfo provided for OTP verification. Using legacy flow.',
        );
        return this.verifyPhoneOtpLegacy(phoneOtpVerifyDto);
      }

      // Verify OTP via Firebase REST API
      const url = `https://identitytoolkit.googleapis.com/v1/accounts:verifyPhoneNumber?key=${this.firebaseWebApiKey}`;

      try {
        const response = await axios.post(url, {
          sessionInfo: sessionInfo,
          code: phoneOtpVerifyDto.otp,
        });

        const { idToken, refreshToken, localId } = response.data;

        if (!idToken) {
          throw new UnauthorizedException('Invalid OTP code');
        }

        // Verify the ID token using Admin SDK
        const decodedToken = await this.firebaseService
          .getAuth()
          .verifyIdToken(idToken);

        // Get or create user record
        let userRecord: admin.auth.UserRecord;
        try {
          userRecord = await this.firebaseService
            .getAuth()
            .getUser(decodedToken.uid);
        } catch (error) {
          // User doesn't exist yet, get from decoded token
          userRecord = {
            uid: decodedToken.uid,
            phoneNumber: decodedToken.phone_number,
            email: decodedToken.email,
            displayName: decodedToken.name,
            photoURL: decodedToken.picture,
          } as admin.auth.UserRecord;
        }

        this.logger.log(
          `Phone OTP verified successfully for ${phoneOtpVerifyDto.phoneNumber}`,
        );

        return {
          accessToken: idToken,
          refreshToken: refreshToken,
          user: {
            uid: userRecord.uid,
            phoneNumber: userRecord.phoneNumber || phoneOtpVerifyDto.phoneNumber,
            displayName: userRecord.displayName,
            photoURL: userRecord.photoURL,
          },
        };
      } catch (axiosError: any) {
        this.logger.error(
          `Failed to verify OTP: ${axiosError.response?.data?.error?.message || axiosError.message}`,
        );

        if (axiosError.response?.data?.error) {
          const error = axiosError.response.data.error;
          if (
            error.message?.includes('INVALID_CODE') ||
            error.message?.includes('SESSION_EXPIRED')
          ) {
            throw new UnauthorizedException(
              'Invalid or expired OTP code. Please request a new one.',
            );
          }
        }

        throw new UnauthorizedException('Failed to verify OTP');
      }
    } catch (error) {
      if (
        error instanceof BadRequestException ||
        error instanceof UnauthorizedException
      ) {
        throw error;
      }
      this.logger.error(`Unexpected error in verifyPhoneOtp: ${error}`);
      throw new BadRequestException('Failed to verify phone OTP');
    }
  }

  /**
   * Legacy verification method (not recommended)
   * This creates a custom token without verifying OTP
   */
  private async verifyPhoneOtpLegacy(
    phoneOtpVerifyDto: PhoneOtpVerifyDto,
  ): Promise<AuthResponseDto> {
    // Get user by phone number
    let userRecord: admin.auth.UserRecord;
    try {
      userRecord = await this.firebaseService
        .getAuth()
        .getUserByPhoneNumber(phoneOtpVerifyDto.phoneNumber);
    } catch (error) {
      throw new UnauthorizedException('User not found with this phone number');
    }

    // Create a custom token for the user
    const customToken = await this.firebaseService
      .getAuth()
      .createCustomToken(userRecord.uid);

    return {
      accessToken: customToken, // Client should exchange this for an ID token
      user: {
        uid: userRecord.uid,
        phoneNumber: userRecord.phoneNumber,
        displayName: userRecord.displayName,
        photoURL: userRecord.photoURL,
      },
    };
  }

  /**
   * Verify phone authentication using ID token (recommended approach)
   * Client verifies OTP and sends the resulting ID token
   */
  async verifyPhoneWithIdToken(
    idToken: string,
  ): Promise<AuthResponseDto> {
    try {
      const decodedToken = await this.firebaseService
        .getAuth()
        .verifyIdToken(idToken);

      const userRecord = await this.firebaseService
        .getAuth()
        .getUser(decodedToken.uid);

      if (!userRecord.phoneNumber) {
        throw new UnauthorizedException('User is not authenticated with phone');
      }

      return {
        accessToken: idToken,
        user: {
          uid: userRecord.uid,
          phoneNumber: userRecord.phoneNumber,
          displayName: userRecord.displayName,
          photoURL: userRecord.photoURL,
        },
      };
    } catch (error) {
      throw new UnauthorizedException('Invalid phone authentication token');
    }
  }
}