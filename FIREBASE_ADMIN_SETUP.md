# Firebase Admin Configuration Steps

Follow these steps to configure Firebase Admin SDK for your NestJS backend.

## Step 1: Create/Select Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or select an existing project
3. Follow the setup wizard (enable Google Analytics if needed)
4. Wait for project creation to complete

## Step 2: Enable Authentication Methods

1. In Firebase Console, go to **Authentication** → **Sign-in method**
2. Enable **Google** provider:
   - Click on Google
   - Toggle "Enable"
   - Enter your project's support email
   - Click "Save"

3. Enable **Phone** provider:
   - Click on Phone
   - Toggle "Enable"
   - (Optional) Enable "Phone numbers for testing" to add test phone numbers
   - Click "Save"

## Step 3: Get Service Account Credentials

1. In Firebase Console, go to **Project Settings** (gear icon)
2. Click on **Service Accounts** tab
3. Click **Generate New Private Key** button
4. A JSON file will be downloaded - **SAVE THIS FILE SECURELY** (don't commit it to git!)
5. The JSON file contains:
   - `project_id`
   - `private_key`
   - `client_email`

## Step 4: Configure Environment Variables

Create a `.env` file in your project root (it's already in .gitignore):

### Option 1: Using Environment Variables (Recommended for Production)

```env
# Firebase Admin SDK Credentials
FIREBASE_PROJECT_ID=your-project-id-here
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour\nMultiline\nPrivate\nKey\nHere\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project-id.iam.gserviceaccount.com

# Server Configuration
PORT=3000

# Firebase Web API Key (for OTP sending - get from Project Settings > General)
FIREBASE_WEB_API_KEY=your-web-api-key-here
```

**Important Notes:**
- The `FIREBASE_PRIVATE_KEY` must include the `-----BEGIN PRIVATE KEY-----` and `-----END PRIVATE KEY-----` markers
- Replace `\n` with actual newlines when setting the environment variable
- In some systems, you may need to escape quotes differently

### Option 2: Using Service Account JSON File Path

```env
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
PORT=3000
FIREBASE_WEB_API_KEY=your-web-api-key-here
```

**Setup:**
1. Create a `config` folder in your project root
2. Place your downloaded service account JSON file there
3. Rename it to `firebase-service-account.json`
4. Add `config/` to `.gitignore` to ensure it's not committed

### Option 3: Using Google Cloud Application Default Credentials

Set the environment variable:
```bash
export GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/service-account-key.json
```

Or use gcloud CLI:
```bash
gcloud auth application-default login
```

## Step 5: Get Firebase Web API Key (for OTP)

1. In Firebase Console, go to **Project Settings** → **General** tab
2. Scroll down to "Your apps" section
3. If you don't have a web app, click "Add app" → Web (</>) icon
4. Register your app (you can use any name, e.g., "Backend API")
5. Copy the **API Key** (starts with `AIza...`)
6. Add it to your `.env` file as `FIREBASE_WEB_API_KEY`

**Important Note on OTP Sending:**
- The current implementation uses Firebase REST API to send OTP
- Firebase phone authentication typically requires reCAPTCHA verification (client-side)
- For production, consider using Firebase Client SDK for OTP requests, or implement reCAPTCHA token generation server-side
- Alternative: Use a third-party SMS service (Twilio, AWS SNS) for fully server-side OTP sending

## Step 6: Install Dependencies

Run the following command to install required packages:

```bash
npm install
```

This will install:
- `firebase-admin` - For server-side authentication
- `class-validator` - For request validation
- `class-transformer` - For data transformation

## Step 7: Test the Configuration

1. Start your development server:
   ```bash
   npm run start:dev
   ```

2. Test Firebase connection by calling:
   ```bash
   curl http://localhost:3000/auth/verify
   ```

3. If you see an error about Firebase not being initialized, check:
   - Environment variables are set correctly
   - Service account file path is correct (if using file path method)
   - Private key is properly formatted with newlines

## Step 8: Security Best Practices

1. **Never commit** `.env` file or service account JSON files to git
2. **Use environment variables** in production (via your hosting platform)
3. **Rotate credentials** if they're accidentally exposed
4. **Use least privilege** - only enable necessary Firebase services
5. **Monitor** Firebase usage in the console

## Troubleshooting

### Error: "Firebase App named '[DEFAULT]' already exists"
- Firebase is already initialized, this is usually fine
- The code handles this gracefully

### Error: "Failed to parse private key"
- Ensure the private key in `.env` includes the full key with BEGIN/END markers
- Check that newlines are properly escaped (`\n`)

### Error: "Invalid service account credentials"
- Verify all three values are set: PROJECT_ID, PRIVATE_KEY, CLIENT_EMAIL
- Ensure the service account JSON file is valid
- Check that the service account hasn't been deleted in Firebase Console

### Error: "Permission denied"
- Ensure the service account has proper permissions
- Check that Authentication is enabled in Firebase Console
- Verify API keys are correct

## Quick Start Checklist

- [ ] Firebase project created
- [ ] Google sign-in enabled
- [ ] Phone sign-in enabled
- [ ] Service account key downloaded
- [ ] `.env` file created with credentials
- [ ] Firebase Web API Key added to `.env`
- [ ] Dependencies installed (`npm install`)
- [ ] Server starts without errors
- [ ] Test endpoint responds correctly

## Next Steps

After configuration, you can:
1. Test Gmail login endpoint: `POST /auth/login/gmail`
2. Test phone OTP endpoints: `POST /auth/phone/request-otp`
3. Use the authentication guard to protect routes
4. Implement client-side Firebase SDK integration

See `API_REFERENCE.md` for detailed API documentation.
