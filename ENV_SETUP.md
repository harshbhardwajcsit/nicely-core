# Environment Variables Setup

## Overview

This application uses environment variables for configuration. All variables are defined in the `.env` file.

## Setup Instructions

### Step 1: Create .env File

Copy the example file to create your `.env`:

```bash
cp .env.example .env
```

Or manually create a `.env` file in the root directory.

### Step 2: Fill in Required Values

Open `.env` and fill in the values for your environment. Here's what you need:

#### Required for Firebase Authentication

```env
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-service-account@project.iam.gserviceaccount.com
FIREBASE_WEB_API_KEY=AIza...
```

#### Required for Database

**For PostgreSQL:**
```env
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=your_database_name
```

**For MySQL:**
```env
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_NAME=your_database_name
```

**For SQLite (Development):**
```env
DB_TYPE=sqlite
SQLITE_DATABASE_PATH=./database.sqlite
```

## All Environment Variables

### Server Configuration
- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment: development, production, test

### Firebase Configuration
- `FIREBASE_PROJECT_ID` - Firebase project ID
- `FIREBASE_PRIVATE_KEY` - Service account private key
- `FIREBASE_CLIENT_EMAIL` - Service account email
- `FIREBASE_SERVICE_ACCOUNT_PATH` - Path to service account JSON (alternative)
- `FIREBASE_WEB_API_KEY` - Firebase Web API key (for OTP)

### Database Configuration
- `DB_TYPE` - Database type: postgres, mysql, mariadb, mongodb, sqlite
- `DB_HOST` - Database host
- `DB_PORT` - Database port
- `DB_USERNAME` - Database username
- `DB_PASSWORD` - Database password
- `DB_NAME` or `DB_DATABASE` - Database name
- `DB_SYNCHRONIZE` - Auto-sync schema (false for production)
- `DB_LOGGING` - Enable query logging
- `DB_SSL` - Enable SSL connection
- `MONGODB_URI` - MongoDB connection URI (if using MongoDB)
- `MONGODB_DATABASE` - MongoDB database name
- `SQLITE_DATABASE_PATH` - SQLite database file path

### Application Configuration
- `APP_NAME` - Application name
- `APP_VERSION` - Application version

### JWT Configuration (Optional)
- `JWT_SECRET` - Secret for JWT tokens
- `JWT_EXPIRES_IN` - Token expiration time

### CORS Configuration
- `CORS_ORIGIN` - Allowed CORS origins

### Additional Services (Optional)
- `REDIS_HOST` - Redis host
- `REDIS_PORT` - Redis port
- `REDIS_PASSWORD` - Redis password
- `REDIS_DB` - Redis database number

### AWS Configuration (Optional)
- `AWS_REGION` - AWS region
- `AWS_ACCESS_KEY_ID` - AWS access key
- `AWS_SECRET_ACCESS_KEY` - AWS secret key

### Email Configuration (Optional)
- `SMTP_HOST` - SMTP server host
- `SMTP_PORT` - SMTP server port
- `SMTP_USER` - SMTP username
- `SMTP_PASS` - SMTP password
- `SMTP_FROM` - Default sender email

### Third-party APIs (Optional)
- `STRIPE_SECRET_KEY` - Stripe secret key
- `STRIPE_PUBLISHABLE_KEY` - Stripe publishable key
- `TWILIO_ACCOUNT_SID` - Twilio account SID
- `TWILIO_AUTH_TOKEN` - Twilio auth token
- `TWILIO_PHONE_NUMBER` - Twilio phone number

## Security Notes

1. **Never commit `.env` file** - It's already in `.gitignore`
2. **Use `.env.example`** - Keep this file committed as a template
3. **Rotate secrets regularly** - Especially in production
4. **Use different values** - Different values for development, staging, production
5. **Limit access** - Only grant access to team members who need it

## Validation

Environment variables are validated on application startup. If any required values are missing or invalid, the application will fail to start with a clear error message.

## Environment-Specific Files

You can create environment-specific files:
- `.env.development`
- `.env.production`
- `.env.test`

The application will load `.env` by default. You can configure which file to load based on `NODE_ENV`.
