# Firebase Authentication Setup Guide

This guide explains how to set up Firebase Authentication for Gmail and Phone Number (OTP) login in this NestJS backend.

## Prerequisites

1. A Firebase project (create one at https://console.firebase.google.com/)
2. Node.js and npm installed
3. Firebase Admin SDK service account credentials

## Step 1: Install Dependencies

```bash
npm install
```

This will install:
- `firebase-admin` - Firebase Admin SDK
- `class-validator` - For DTO validation
- `class-transformer` - For DTO transformation

## Step 2: Set Up Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable Authentication:
   - Go to Authentication > Sign-in method
   - Enable **Google** sign-in provider
   - Enable **Phone** sign-in provider

## Step 3: Get Firebase Admin SDK Credentials

1. In Firebase Console, go to Project Settings > Service Accounts
2. Click "Generate New Private Key"
3. Download the JSON file (this contains your service account credentials)

## Step 4: Configure Environment Variables

Create a `.env` file in the root directory (use `.env.example` as a template):

### Option 1: Using Environment Variables (Recommended)

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account-email@your-project-id.iam.gserviceaccount.com
PORT=3000
```

**Note:** The `FIREBASE_PRIVATE_KEY` should include the `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` markers with `\n` for newlines.

### Option 2: Using Service Account JSON File Path

```env
FIREBASE_SERVICE_ACCOUNT_PATH=./path/to/serviceAccountKey.json
PORT=3000
```

### Option 3: Using Application Default Credentials

Set the `GOOGLE_APPLICATION_CREDENTIALS` environment variable:

```bash
export GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccountKey.json
```

Or use Google Cloud SDK:
```bash
gcloud auth application-default login
```

## Step 5: Start the Server

```bash
npm run start:dev
```

The server will start on port 3000 (or the port specified in `.env`).

## API Endpoints

### 1. Gmail/Google Login

**Endpoint:** `POST /auth/login/gmail`

**Request Body:**
```json
{
  "idToken": "firebase-id-token-from-client"
}
```

**Response:**
```json
{
  "accessToken": "token-string",
  "user": {
    "uid": "user-uid",
    "email": "user@example.com",
    "displayName": "User Name",
    "photoURL": "https://..."
  }
}
```

### 2. Request Phone OTP

**Endpoint:** `POST /auth/phone/request-otp`

**Request Body:**
```json
{
  "phoneNumber": "+1234567890"
}
```

**Note:** Phone OTP sending should be done client-side using Firebase Client SDK. This endpoint is for server-side tracking/logging.

### 3. Verify Phone OTP (Using ID Token - Recommended)

**Endpoint:** `POST /auth/phone/verify-id-token`

**Request Body:**
```json
{
  "idToken": "firebase-id-token-from-client-after-otp-verification"
}
```

**Response:**
```json
{
  "accessToken": "token-string",
  "user": {
    "uid": "user-uid",
    "phoneNumber": "+1234567890",
    "displayName": "User Name",
    "photoURL": "https://..."
  }
}
```

### 4. Verify Phone OTP (Legacy - Creates Custom Token)

**Endpoint:** `POST /auth/phone/verify-otp`

**Request Body:**
```json
{
  "phoneNumber": "+1234567890",
  "otp": "123456"
}
```

**Note:** This endpoint creates a custom token. For production, use the `verify-id-token` endpoint instead.

### 5. Get Current User Profile

**Endpoint:** `GET /auth/me`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:**
```json
{
  "uid": "user-uid",
  "email": "user@example.com",
  "phoneNumber": "+1234567890",
  "name": "User Name",
  "picture": "https://..."
}
```

### 6. Verify Token

**Endpoint:** `GET /auth/verify`

**Headers:**
```
Authorization: Bearer <access-token>
```

**Response:**
```json
{
  "valid": true,
  "user": {
    "uid": "user-uid",
    "email": "user@example.com",
    "phoneNumber": "+1234567890"
  }
}
```

## Client-Side Implementation (Example)

### Gmail Login (React Example)

```javascript
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from './firebase-config';

const provider = new GoogleAuthProvider();

async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, provider);
    const idToken = await result.user.getIdToken();
    
    // Send idToken to your backend
    const response = await fetch('http://localhost:3000/auth/login/gmail', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    
    const data = await response.json();
    // Store accessToken and user data
  } catch (error) {
    console.error('Login error:', error);
  }
}
```

### Phone OTP Login (React Example)

```javascript
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { auth } from './firebase-config';

// Step 1: Request OTP
async function requestOTP(phoneNumber) {
  const appVerifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
    size: 'invisible',
  });

  try {
    const confirmationResult = await signInWithPhoneNumber(
      auth,
      phoneNumber,
      appVerifier
    );
    
    // Store confirmationResult for verification
    window.confirmationResult = confirmationResult;
  } catch (error) {
    console.error('OTP request error:', error);
  }
}

// Step 2: Verify OTP
async function verifyOTP(otp) {
  try {
    const result = await window.confirmationResult.confirm(otp);
    const idToken = await result.user.getIdToken();
    
    // Send idToken to your backend
    const response = await fetch('http://localhost:3000/auth/phone/verify-id-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken }),
    });
    
    const data = await response.json();
    // Store accessToken and user data
  } catch (error) {
    console.error('OTP verification error:', error);
  }
}
```

## Protecting Routes

Use the `FirebaseAuthGuard` to protect routes:

```typescript
import { UseGuards } from '@nestjs/common';
import { FirebaseAuthGuard } from './auth/guards/firebase-auth.guard';

@UseGuards(FirebaseAuthGuard)
@Get('protected')
getProtectedData(@Request() req) {
  // req.user contains the decoded Firebase token
  return { user: req.user };
}
```

## Security Notes

1. **Never expose Firebase Admin SDK credentials** in client-side code
2. **Always verify ID tokens** on the server side
3. **Use HTTPS** in production
4. **Validate phone numbers** using E.164 format (+[country code][number])
5. **Rate limit** authentication endpoints to prevent abuse
6. **Store tokens securely** (httpOnly cookies or secure storage)

## Troubleshooting

### Firebase not initialized error
- Check that your environment variables are set correctly
- Verify that your service account JSON file exists and is valid
- Ensure `GOOGLE_APPLICATION_CREDENTIALS` is set if using Application Default Credentials

### Invalid token errors
- Make sure the client is sending a valid Firebase ID token
- Check that Firebase Authentication is enabled in Firebase Console
- Verify that the token hasn't expired

### Phone authentication not working
- Ensure Phone authentication is enabled in Firebase Console
- Verify that the phone number is in E.164 format
- Check that reCAPTCHA is properly configured in Firebase Console
