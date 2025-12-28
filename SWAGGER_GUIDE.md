# Swagger API Documentation Guide

## Overview

This project includes comprehensive Swagger/OpenAPI documentation for all authentication endpoints. Swagger provides an interactive API documentation interface where you can test endpoints directly from your browser.

## Accessing Swagger UI

After starting your server, Swagger documentation is available at:

```
http://localhost:3000/api
```

Or if you're using a custom port:
```
http://localhost:<PORT>/api
```

## Features

- ✅ **Interactive API Testing** - Test endpoints directly from the browser
- ✅ **Request/Response Examples** - See example requests and responses for each endpoint
- ✅ **Authentication Support** - Easy token-based authentication for protected endpoints
- ✅ **Schema Documentation** - Complete data models and validation rules
- ✅ **Error Response Examples** - See all possible error responses

## Using Swagger UI

### 1. Viewing Endpoints

All endpoints are organized by tags. The authentication endpoints are grouped under the **"auth"** tag.

### 2. Testing Public Endpoints

1. Click on an endpoint (e.g., `POST /auth/login/gmail`)
2. Click "Try it out"
3. Edit the request body with your data
4. Click "Execute"
5. View the response below

### 3. Testing Protected Endpoints

For endpoints that require authentication (marked with 🔒 lock icon):

1. First, authenticate using a public endpoint to get an access token
2. Click the **"Authorize"** button at the top of the Swagger page
3. Enter your token in the format: `Bearer <your-token>`
   - Example: `Bearer eyJhbGciOiJSUzI1NiIsImtpZCI6IjE2MzU0MzIxMDAwMCIsInR5cCI6IkpXVCJ9...`
4. Click "Authorize"
5. Now you can test protected endpoints (the token will be automatically included)

### 4. Request Examples

Each endpoint includes example requests. You can:
- Use the default examples
- Modify them for your specific use case
- Copy the cURL command for testing outside Swagger

## Available Endpoints

### Public Endpoints (No Authentication Required)

1. **POST /auth/login/gmail**
   - Login with Gmail/Google
   - Requires: Google ID token

2. **POST /auth/phone/request-otp**
   - Request OTP for phone authentication
   - Requires: Phone number (E.164 format)

3. **POST /auth/phone/verify-otp**
   - Verify OTP code
   - Requires: Phone number, OTP code, sessionInfo

4. **POST /auth/phone/verify-id-token**
   - Verify phone authentication with ID token
   - Requires: Firebase ID token

### Protected Endpoints (Authentication Required)

5. **GET /auth/me**
   - Get current user profile
   - Requires: Bearer token in Authorization header

6. **GET /auth/verify**
   - Verify token validity
   - Requires: Bearer token in Authorization header

## Example Workflow

### Gmail Login Flow

1. **Get Google ID Token** (from your client application)
2. **Test Login Endpoint**:
   - Go to `POST /auth/login/gmail` in Swagger
   - Click "Try it out"
   - Enter your ID token in the request body
   - Click "Execute"
   - Copy the `accessToken` from the response
3. **Use Token for Protected Endpoints**:
   - Click "Authorize" button
   - Enter: `Bearer <your-access-token>`
   - Click "Authorize"
   - Now test `GET /auth/me` or `GET /auth/verify`

### Phone OTP Flow

1. **Request OTP**:
   - Go to `POST /auth/phone/request-otp`
   - Enter phone number (e.g., `+1234567890`)
   - Click "Execute"
   - Copy the `sessionInfo` from response
2. **Verify OTP**:
   - Go to `POST /auth/phone/verify-otp`
   - Enter phone number, OTP code, and sessionInfo
   - Click "Execute"
   - Copy the `accessToken` from response
3. **Use Token**:
   - Authorize with the token (as shown above)
   - Test protected endpoints

## Request/Response Schemas

Swagger automatically generates schemas from your DTOs. You can:

- **View Schema**: Click on a schema name to see all properties
- **See Validation Rules**: Required fields, patterns, formats are shown
- **Check Examples**: Each property includes example values

## Error Responses

Each endpoint documents possible error responses:

- **400 Bad Request**: Invalid request format or validation errors
- **401 Unauthorized**: Invalid or expired tokens
- **500 Internal Server Error**: Server-side errors

Error examples show the exact format of error responses.

## Exporting Documentation

You can export the OpenAPI specification:

1. The OpenAPI JSON is available at: `http://localhost:3000/api-json`
2. The OpenAPI YAML is available at: `http://localhost:3000/api-yaml`

You can use these files with:
- Postman (import OpenAPI spec)
- Insomnia
- Other API clients
- Code generation tools

## Tips

1. **Persistent Authorization**: The "persistAuthorization" option is enabled, so your token stays authorized during the session

2. **Copy cURL**: Click "Copy cURL command" to get a command-line version of the request

3. **Response Headers**: Check response headers for additional information like rate limits

4. **Schema Validation**: Use the schema definitions to understand required fields and formats

5. **Multiple Examples**: Some endpoints have multiple examples - use the dropdown to see different scenarios

## Troubleshooting

### Swagger UI not loading
- Ensure the server is running
- Check the correct URL: `http://localhost:<PORT>/api`
- Check browser console for errors

### Authorization not working
- Ensure token format is correct: `Bearer <token>` (include "Bearer " prefix)
- Check that token hasn't expired
- Try getting a new token from login endpoints

### Request validation errors
- Check the schema for required fields
- Ensure data types match (string, number, etc.)
- Verify formats (e.g., E.164 for phone numbers)

## Customization

Swagger configuration is in `src/main.ts`. You can customize:

- API title and description
- Server URLs
- Tags
- Security schemes
- Additional metadata

See NestJS Swagger documentation for more customization options.
