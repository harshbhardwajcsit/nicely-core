# User Profile API Documentation

## Overview

The User Profile API allows users to progressively build their profile through multiple sections: basic information, location, photos, astrology details, and personality/vibe questionnaire.

## Base URL

```
http://localhost:3000/profile
```

## Authentication

All endpoints require authentication via Bearer token:

```
Authorization: Bearer <firebase-id-token>
```

## Endpoints

### Basic Profile

#### Create Basic Profile
**POST** `/profile/basic`

Create basic profile information (name and age).

**Request Body:**
```json
{
  "name": "John Doe",
  "age": 25
}
```

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "userId": "firebase-uid",
  "name": "John Doe",
  "age": 25,
  "basicComplete": true,
  "completionPercentage": 20.00,
  ...
}
```

**Errors:**
- `409 Conflict` - Basic profile already exists (use PUT to update)
- `400 Bad Request` - Invalid input (age out of range, etc.)

#### Update Basic Profile
**PUT** `/profile/basic`

Update basic profile information. Supports partial updates.

**Request Body:**
```json
{
  "name": "John Updated",
  "age": 26
}
```

**Response:** `200 OK`

---

### Location

#### Create Location
**POST** `/profile/location`

Create user location with approximate coordinates.

**Request Body:**
```json
{
  "nearestLandmark": "Times Square, New York",
  "latitude": 40.7580,
  "longitude": -73.9855
}
```

**Validation:**
- Latitude: -90 to 90
- Longitude: -180 to 180

**Response:** `201 Created`

#### Update Location
**PUT** `/profile/location`

Update location. Supports partial updates.

---

### Photos

#### Upload Photos
**POST** `/profile/photos`

Upload 2-6 profile photos. First photo becomes primary.

**Content-Type:** `multipart/form-data`

**Request:**
- `photos`: Array of image files (2-6 files)
- Max file size: 5MB per file
- Allowed formats: JPG, PNG, WebP

**Response:** `201 Created`
```json
[
  {
    "id": "uuid",
    "url": "https://storage.example.com/photos/photo1.jpg",
    "isPrimary": true,
    "displayOrder": 0
  },
  ...
]
```

**Errors:**
- `400 Bad Request` - Too many photos (>6), too few (<2 after upload), invalid format

#### Delete Photo
**DELETE** `/profile/photos/:photoId`

Delete a profile photo. Minimum 2 photos must remain.

**Response:** `204 No Content`

**Errors:**
- `404 Not Found` - Photo not found
- `400 Bad Request` - Cannot delete (minimum photos requirement)

#### Set Primary Photo
**PUT** `/profile/photos/:photoId/primary`

Set a photo as the primary profile photo.

**Response:** `200 OK`

---

### Astrology Details

#### Create Astro Details
**POST** `/profile/astro`

Create astrology details.

**Request Body:**
```json
{
  "dateOfBirth": "1995-05-15",
  "timeOfBirth": "14:30:00",
  "placeOfBirth": "New York, NY, USA",
  "placeLatitude": 40.7128,
  "placeLongitude": -74.006
}
```

**Response:** `201 Created`

#### Update Astro Details
**PUT** `/profile/astro`

Update astrology details. Supports partial updates.

---

### Vibe/Personality

#### Create Vibe Profile
**POST** `/profile/vibe`

Submit answers to vibe questions.

**Request Body:**
```json
{
  "answers": [
    {
      "questionId": "question-001",
      "score": 4,
      "answerText": "I enjoy social activities"
    },
    {
      "questionId": "question-002",
      "score": 5
    }
  ]
}
```

**Validation:**
- `score`: 1-5 (integer)
- `questionId`: Must reference active question

**Response:** `201 Created`
```json
{
  "id": "uuid",
  "aggregateScore": 4.5,
  "personalityType": "Extroverted",
  "questionsAnswered": 2,
  "totalQuestions": 10,
  ...
}
```

**Personality Types:**
- Extroverted (4.5-5.0)
- Social (3.5-4.5)
- Balanced (2.5-3.5)
- Introverted (1.5-2.5)
- Reserved (1.0-1.5)

#### Update Vibe Profile
**PUT** `/profile/vibe`

Update answers to vibe questions. Supports partial updates (only send questions you want to update).

---

### Get Full Profile

#### Get Profile
**GET** `/profile`

Retrieve complete user profile with all sections.

**Response:** `200 OK`
```json
{
  "id": "uuid",
  "userId": "firebase-uid",
  "name": "John Doe",
  "age": 25,
  "basicComplete": true,
  "locationComplete": true,
  "photosComplete": true,
  "astroComplete": true,
  "vibeComplete": true,
  "completionPercentage": 100.00,
  "location": {
    "id": "uuid",
    "nearestLandmark": "Times Square",
    "latitude": 40.7580,
    "longitude": -73.9855
  },
  "photos": [
    {
      "id": "uuid",
      "url": "https://...",
      "isPrimary": true,
      "displayOrder": 0
    }
  ],
  "astro": {
    "id": "uuid",
    "dateOfBirth": "1995-05-15",
    "timeOfBirth": "14:30:00",
    "placeOfBirth": "New York, NY, USA",
    "sunSign": "Taurus",
    "moonSign": "Leo",
    "risingSign": "Scorpio"
  },
  "vibe": {
    "id": "uuid",
    "aggregateScore": 4.5,
    "personalityType": "Extroverted",
    "questionsAnswered": 10,
    "totalQuestions": 10
  },
  "createdAt": "2024-01-01T00:00:00Z",
  "updatedAt": "2024-01-01T00:00:00Z"
}
```

---

## Profile Completion

The profile tracks completion across 5 sections:
1. Basic Profile (name, age)
2. Location (landmark, coordinates)
3. Photos (2-6 photos)
4. Astro Details (DOB, time, place)
5. Vibe Profile (questionnaire answers)

**Completion Percentage:** (Completed Sections / 5) × 100

## Design Considerations

### Idempotency
- **POST** endpoints are idempotent - attempting to create when already exists returns `409 Conflict`
- **PUT** endpoints support upsert behavior (create if not exists, update if exists)

### Partial Updates
- All **PUT** endpoints support partial updates
- Only send fields you want to update
- Missing fields remain unchanged

### Progressive Building
- Users can complete sections in any order
- Profile can be partially complete
- Completion percentage tracks overall progress

### Validation
- API-level validation on all inputs
- Database constraints enforce data integrity
- Business rules (e.g., min 2 photos) enforced in service layer

### Scalability
- Indexed on `userId` for fast lookups
- Lazy loading of relations (photos, vibe answers)
- Efficient queries with proper joins

## Error Responses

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
  "message": "Missing or invalid authorization header",
  "error": "Unauthorized"
}
```

### 404 Not Found
```json
{
  "statusCode": 404,
  "message": "Resource not found",
  "error": "Not Found"
}
```

### 409 Conflict
```json
{
  "statusCode": 409,
  "message": "Resource already exists",
  "error": "Conflict"
}
```

## Database Schema

See `DATABASE_SCHEMA.md` for complete database schema documentation.

## Future Extensibility

The design supports:
- Adding new vibe questions (via `vibe_questions` table)
- Adding new profile sections (new entity + relations)
- Custom personality type algorithms
- Advanced astrology calculations
- Photo metadata and editing
- Location-based features (matching, search)

