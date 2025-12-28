# OTP Implementation Notes

## Current Implementation

The codebase includes server-side OTP sending using Firebase REST API. Here's how it works:

### How OTP Sending Works

1. **Request OTP Endpoint**: `POST /auth/phone/request-otp`
   - Accepts phone number (E.164 format)
   - Calls Firebase REST API to send OTP
   - Returns `sessionInfo` needed for verification

2. **Verify OTP Endpoint**: `POST /auth/phone/verify-otp`
   - Accepts phone number, OTP code, and `sessionInfo`
   - Verifies OTP with Firebase REST API
   - Returns ID token and user information

### Limitations and Considerations

#### ⚠️ reCAPTCHA Requirement

Firebase phone authentication REST API requires a reCAPTCHA token for security. This is typically obtained client-side, which means:

- **Current implementation**: May require `recaptchaToken` in the request (optional field)
- **Full server-side**: Would need to implement reCAPTCHA token generation server-side (complex)
- **Recommended approach**: Use Firebase Client SDK for OTP requests, then verify server-side

#### Recommended Flow (Client + Server Hybrid)

For best results, use this flow:

1. **Client-side**: Request OTP using Firebase Client SDK
   ```javascript
   // Client code (React/Web/Mobile)
   import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
   
   const appVerifier = new RecaptchaVerifier('recaptcha-container', {}, auth);
   const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
   // Store confirmationResult.sessionInfo
   ```

2. **Server-side**: Verify OTP using sessionInfo
   ```javascript
   // Send to your backend
   POST /auth/phone/verify-otp
   {
     "phoneNumber": "+1234567890",
     "otp": "123456",
     "sessionInfo": "session-info-from-client"
   }
   ```

#### Alternative: Fully Server-Side OTP (Third-Party Services)

If you need fully server-side OTP without reCAPTCHA, consider:

1. **Twilio SMS API**
2. **AWS SNS (Simple Notification Service)**
3. **MessageBird**
4. **Vonage (formerly Nexmo)**

These services allow you to:
- Send OTP codes directly from your backend
- Store OTP codes in your database
- Verify OTP codes server-side
- No reCAPTCHA required

### Current API Usage

#### Request OTP

```bash
POST /auth/phone/request-otp
Content-Type: application/json

{
  "phoneNumber": "+1234567890",
  "recaptchaToken": "optional-recaptcha-token"
}
```

**Response:**
```json
{
  "success": true,
  "message": "OTP sent successfully to your phone number",
  "sessionInfo": "session-info-string"
}
```

#### Verify OTP

```bash
POST /auth/phone/verify-otp
Content-Type: application/json

{
  "phoneNumber": "+1234567890",
  "otp": "123456",
  "sessionInfo": "session-info-from-request-response"
}
```

**Response:**
```json
{
  "accessToken": "firebase-id-token",
  "refreshToken": "refresh-token",
  "user": {
    "uid": "user-uid",
    "phoneNumber": "+1234567890",
    "displayName": null,
    "photoURL": null
  }
}
```

### Environment Variables Required

```env
FIREBASE_WEB_API_KEY=your-firebase-web-api-key
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account-email
```

### Testing

To test OTP functionality:

1. Make sure `FIREBASE_WEB_API_KEY` is set in your `.env` file
2. Use a valid phone number in E.164 format (+[country code][number])
3. For testing, you can add test phone numbers in Firebase Console:
   - Go to Authentication → Sign-in method → Phone
   - Scroll to "Phone numbers for testing"
   - Add test numbers and OTP codes

### Error Handling

The implementation handles common errors:

- `INVALID_PHONE_NUMBER`: Phone number format is incorrect
- `TOO_MANY_ATTEMPTS`: Rate limiting triggered
- `MISSING_RECAPTCHA_TOKEN`: reCAPTCHA token required (if not provided)
- `INVALID_CODE`: OTP code is incorrect
- `SESSION_EXPIRED`: OTP session has expired (request new OTP)

### Security Best Practices

1. **Rate Limiting**: Implement rate limiting on OTP endpoints to prevent abuse
2. **Session Expiry**: OTP codes expire after a certain time (Firebase default: 5 minutes)
3. **Retry Limits**: Limit the number of OTP verification attempts
4. **Phone Number Validation**: Validate phone numbers before sending OTP
5. **Logging**: Log OTP requests for security monitoring

### Future Enhancements

Consider implementing:

1. Rate limiting middleware
2. OTP attempt tracking and blocking
3. SMS delivery status tracking
4. Custom OTP expiry times
5. Multi-factor authentication support
6. OTP resend functionality with cooldown period
