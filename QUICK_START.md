# Quick Start Guide

## Firebase Admin Configuration - Quick Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create/Select a project
3. Enable Authentication:
   - **Authentication** → **Sign-in method**
   - Enable **Google**
   - Enable **Phone**

### 3. Get Service Account Credentials

1. **Project Settings** → **Service Accounts** tab
2. Click **Generate New Private Key**
3. Save the downloaded JSON file securely

### 4. Get Firebase Web API Key

1. **Project Settings** → **General** tab
2. Under "Your apps", add a Web app (if not already added)
3. Copy the **API Key** (starts with `AIza...`)

### 5. Create `.env` File

Create `.env` in the project root:

```env
# Firebase Admin SDK
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour\nMultiline\nPrivate\nKey\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

# Firebase Web API (for OTP)
FIREBASE_WEB_API_KEY=AIza...

# Server
PORT=3000
```

**Important**: Replace `\n` in `FIREBASE_PRIVATE_KEY` with actual newlines, or use the file path method below.

### Alternative: Use Service Account File

```env
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
FIREBASE_WEB_API_KEY=AIza...
PORT=3000
```

Create `config/` folder and place your service account JSON file there.

### 6. Start Server

```bash
npm run start:dev
```

Server runs on `http://localhost:3000`

### 7. Access Swagger Documentation

Once the server is running, visit:
```
http://localhost:3000/api
```

Swagger UI provides:
- ✅ Interactive API testing
- ✅ Request/response examples
- ✅ Complete schema documentation
- ✅ Authentication support

See `SWAGGER_GUIDE.md` for detailed usage instructions.

## Test the APIs

### Gmail Login
```bash
curl -X POST http://localhost:3000/auth/login/gmail \
  -H "Content-Type: application/json" \
  -d '{"idToken": "firebase-id-token-from-client"}'
```

### Request Phone OTP
```bash
curl -X POST http://localhost:3000/auth/phone/request-otp \
  -H "Content-Type: application/json" \
  -d '{"phoneNumber": "+1234567890"}'
```

### Verify Phone OTP
```bash
curl -X POST http://localhost:3000/auth/phone/verify-otp \
  -H "Content-Type: application/json" \
  -d '{
    "phoneNumber": "+1234567890",
    "otp": "123456",
    "sessionInfo": "session-info-from-request-response"
  }'
```

### Get Current User (Protected)
```bash
curl http://localhost:3000/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## ✅ Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] Firebase project created
- [ ] Google sign-in enabled
- [ ] Phone sign-in enabled
- [ ] Service account key downloaded
- [ ] Web API key obtained
- [ ] `.env` file created with credentials
- [ ] Server starts without errors
- [ ] Swagger UI accessible at `http://localhost:3000/api`
- [ ] Test endpoints work

## 📚 Documentation

- **Detailed Setup**: See `FIREBASE_ADMIN_SETUP.md`
- **API Reference**: See `API_REFERENCE.md`
- **OTP Implementation**: See `OTP_IMPLEMENTATION_NOTES.md`
- **Swagger Guide**: See `SWAGGER_GUIDE.md` (Interactive API documentation)

## 🆘 Troubleshooting

**Error: "Firebase not initialized"**
- Check `.env` file exists and has correct values
- Verify private key format (include BEGIN/END markers)

**Error: "FIREBASE_WEB_API_KEY not configured"**
- Add `FIREBASE_WEB_API_KEY` to `.env` file
- Get it from Firebase Console → Project Settings → General

**Error: "Invalid phone number"**
- Use E.164 format: `+[country code][number]`
- Example: `+1234567890` (US), `+919876543210` (India)
