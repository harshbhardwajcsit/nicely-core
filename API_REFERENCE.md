# Authentication API Reference

## Base URL
```
http://localhost:3000/auth
```

## Endpoints

### 1. Gmail/Google Login
**POST** `/auth/login/gmail`

Authenticate user with Google/Gmail using Firebase ID token.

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
    "photoURL": "https://photo-url.com"
  }
}
```

---

### 2. Request Phone OTP
**POST** `/auth/phone/request-otp`

Request OTP for phone number authentication. Note: OTP sending should be handled client-side using Firebase SDK.

**Request Body:**
```json
{
  "phoneNumber": "+1234567890"
}
```

**Response:**
```json
{
  "message": "Phone OTP request received. Please use Firebase client SDK to send OTP, then verify using the verify endpoint with sessionInfo."
}
```

---

### 3. Verify Phone OTP with ID Token (Recommended)
**POST** `/auth/phone/verify-id-token`

Verify phone authentication using ID token from client after OTP verification.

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
    "photoURL": "https://photo-url.com"
  }
}
```

---

### 4. Verify Phone OTP (Legacy)
**POST** `/auth/phone/verify-otp`

⚠️ **Note:** This endpoint creates a custom token. For production, use `/auth/phone/verify-id-token` instead.

**Request Body:**
```json
{
  "phoneNumber": "+1234567890",
  "otp": "123456"
}
```

**Response:**
```json
{
  "accessToken": "custom-token-string",
  "user": {
    "uid": "user-uid",
    "phoneNumber": "+1234567890",
    "displayName": "User Name",
    "photoURL": "https://photo-url.com"
  }
}
```

---

### 5. Get Current User Profile
**GET** `/auth/me`

Get the profile of the currently authenticated user. Requires authentication token.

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
  "picture": "https://photo-url.com"
}
```

---

### 6. Verify Token
**GET** `/auth/verify`

Verify if a token is valid and get user information. Requires authentication token.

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

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request
```json
{
  "statusCode": 400,
  "message": ["validation error messages"],
  "error": "Bad Request"
}
```

### 401 Unauthorized
```json
{
  "statusCode": 401,
  "message": "Invalid or expired token",
  "error": "Unauthorized"
}
```

### 500 Internal Server Error
```json
{
  "statusCode": 500,
  "message": "Internal server error",
  "error": "Internal Server Error"
}
```

---

## Authentication Flow

### Gmail Login Flow
1. Client uses Firebase SDK to sign in with Google
2. Client receives Firebase ID token
3. Client sends ID token to `/auth/login/gmail`
4. Server verifies token and returns access token + user info

### Phone OTP Login Flow (Recommended)
1. Client uses Firebase SDK to request OTP for phone number
2. Client receives OTP via SMS
3. Client verifies OTP using Firebase SDK
4. Client receives Firebase ID token from Firebase
5. Client sends ID token to `/auth/phone/verify-id-token`
6. Server verifies token and returns access token + user info

### Protected Routes
To protect a route, use the `FirebaseAuthGuard`:

```typescript
@UseGuards(FirebaseAuthGuard)
@Get('protected')
getProtectedData(@Request() req) {
  // req.user contains decoded Firebase token
  return { user: req.user };
}
```
