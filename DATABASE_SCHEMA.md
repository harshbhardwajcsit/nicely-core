# Database Schema - User Profile Module

## Overview

This document describes the database schema for the User Profile module. The schema uses PostgreSQL with TypeORM.

## Tables

### 1. `user_profiles`

Main profile table containing basic information and completion tracking.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Profile ID |
| `userId` | VARCHAR(255) | UNIQUE, NOT NULL, INDEXED | Firebase UID or Auth user ID |
| `name` | VARCHAR(100) | NULLABLE | User name |
| `age` | INTEGER | NULLABLE | User age (18-60) |
| `basicComplete` | BOOLEAN | DEFAULT false | Basic profile completion flag |
| `locationComplete` | BOOLEAN | DEFAULT false | Location completion flag |
| `photosComplete` | BOOLEAN | DEFAULT false | Photos completion flag |
| `astroComplete` | BOOLEAN | DEFAULT false | Astro completion flag |
| `vibeComplete` | BOOLEAN | DEFAULT false | Vibe completion flag |
| `completionPercentage` | DECIMAL(5,2) | DEFAULT 0 | Overall completion percentage |
| `createdAt` | TIMESTAMP | NOT NULL | Creation timestamp |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update timestamp |
| `deletedAt` | TIMESTAMP | NULLABLE | Soft delete timestamp |

**Indexes:**
- `userId` (UNIQUE)

**Relations:**
- One-to-One with `user_locations`
- One-to-Many with `user_photos`
- One-to-One with `user_astros`
- One-to-One with `user_vibes`

---

### 2. `user_locations`

Stores approximate location information (landmark and coordinates).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Location ID |
| `profileId` | UUID | FOREIGN KEY, NOT NULL | Reference to user_profiles |
| `nearestLandmark` | VARCHAR(255) | NOT NULL | Nearest landmark description |
| `latitude` | DECIMAL(10,7) | NOT NULL, INDEXED | Latitude (-90 to 90) |
| `longitude` | DECIMAL(10,7) | NOT NULL, INDEXED | Longitude (-180 to 180) |
| `createdAt` | TIMESTAMP | NOT NULL | Creation timestamp |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update timestamp |
| `deletedAt` | TIMESTAMP | NULLABLE | Soft delete timestamp |

**Indexes:**
- `profileId` (FOREIGN KEY)
- `latitude` (for location-based queries)
- `longitude` (for location-based queries)

**Relations:**
- Many-to-One with `user_profiles` (cascade delete)

---

### 3. `user_photos`

Stores profile photos metadata.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Photo ID |
| `profileId` | UUID | FOREIGN KEY, NOT NULL | Reference to user_profiles |
| `url` | VARCHAR(500) | NOT NULL | Photo URL |
| `fileName` | VARCHAR(100) | NULLABLE | Original file name |
| `mimeType` | VARCHAR(50) | NULLABLE | MIME type |
| `fileSize` | INTEGER | NULLABLE | File size in bytes |
| `width` | INTEGER | NULLABLE | Image width |
| `height` | INTEGER | NULLABLE | Image height |
| `isPrimary` | BOOLEAN | DEFAULT false | Primary photo flag |
| `displayOrder` | INTEGER | DEFAULT 0 | Display order |
| `createdAt` | TIMESTAMP | NOT NULL | Creation timestamp |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update timestamp |
| `deletedAt` | TIMESTAMP | NULLABLE | Soft delete timestamp |

**Indexes:**
- `profileId` (FOREIGN KEY)
- `(profileId, isPrimary)` (UNIQUE, partial: where isPrimary = true) - Ensures only one primary photo per profile

**Relations:**
- Many-to-One with `user_profiles` (cascade delete)

**Constraints:**
- Maximum 6 photos per profile (enforced in application layer)
- Minimum 2 photos per profile (enforced in application layer)
- Exactly one primary photo per profile (enforced by unique index)

---

### 4. `user_astros`

Stores astrology details.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Astro ID |
| `profileId` | UUID | FOREIGN KEY, NOT NULL | Reference to user_profiles |
| `dateOfBirth` | DATE | NOT NULL | Date of birth |
| `timeOfBirth` | TIME | NULLABLE | Time of birth (HH:mm:ss) |
| `placeOfBirth` | VARCHAR(255) | NOT NULL | Place of birth |
| `placeLatitude` | DECIMAL(10,7) | NULLABLE | Birth place latitude |
| `placeLongitude` | DECIMAL(10,7) | NULLABLE | Birth place longitude |
| `sunSign` | VARCHAR(20) | NULLABLE | Calculated sun sign |
| `moonSign` | VARCHAR(20) | NULLABLE | Calculated moon sign |
| `risingSign` | VARCHAR(20) | NULLABLE | Calculated rising sign |
| `createdAt` | TIMESTAMP | NOT NULL | Creation timestamp |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update timestamp |
| `deletedAt` | TIMESTAMP | NULLABLE | Soft delete timestamp |

**Indexes:**
- `profileId` (FOREIGN KEY, UNIQUE)

**Relations:**
- One-to-One with `user_profiles` (cascade delete)

---

### 5. `user_vibes`

Stores vibe/personality profile aggregate information.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Vibe ID |
| `profileId` | UUID | FOREIGN KEY, NOT NULL | Reference to user_profiles |
| `aggregateScore` | DECIMAL(5,2) | NULLABLE | Average score across all questions |
| `personalityType` | VARCHAR(100) | NULLABLE | Derived personality type |
| `questionsAnswered` | INTEGER | DEFAULT 0 | Number of questions answered |
| `totalQuestions` | INTEGER | NULLABLE | Total active questions |
| `createdAt` | TIMESTAMP | NOT NULL | Creation timestamp |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update timestamp |
| `deletedAt` | TIMESTAMP | NULLABLE | Soft delete timestamp |

**Indexes:**
- `profileId` (FOREIGN KEY, UNIQUE)

**Relations:**
- One-to-One with `user_profiles` (cascade delete)
- One-to-Many with `user_vibe_answers`

---

### 6. `user_vibe_answers`

Stores individual answers to vibe questions.

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Answer ID |
| `vibeId` | UUID | FOREIGN KEY, NOT NULL | Reference to user_vibes |
| `questionId` | VARCHAR(255) | NOT NULL | Question ID |
| `questionText` | VARCHAR(500) | NULLABLE | Snapshot of question text |
| `score` | INTEGER | NOT NULL | Answer score (1-5) |
| `answerText` | TEXT | NULLABLE | Optional text answer |
| `answeredAt` | TIMESTAMP | DEFAULT NOW() | Answer timestamp |
| `createdAt` | TIMESTAMP | NOT NULL | Creation timestamp |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update timestamp |
| `deletedAt` | TIMESTAMP | NULLABLE | Soft delete timestamp |

**Indexes:**
- `vibeId` (FOREIGN KEY)
- `(vibeId, questionId)` (UNIQUE) - One answer per question per vibe

**Relations:**
- Many-to-One with `user_vibes` (cascade delete)

**Constraints:**
- `score` must be between 1 and 5 (enforced in application layer)

---

### 7. `vibe_questions`

Stores predefined vibe questions (system-managed).

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `id` | UUID | PRIMARY KEY | Question ID |
| `questionText` | VARCHAR(500) | NOT NULL | Question text |
| `description` | TEXT | NULLABLE | Question description |
| `category` | VARCHAR(100) | NULLABLE | Question category |
| `displayOrder` | INTEGER | DEFAULT 0 | Display order |
| `isActive` | BOOLEAN | DEFAULT true | Active flag |
| `isRequired` | BOOLEAN | DEFAULT false | Required flag |
| `metadata` | JSONB | NULLABLE | Additional metadata |
| `createdAt` | TIMESTAMP | NOT NULL | Creation timestamp |
| `updatedAt` | TIMESTAMP | NOT NULL | Last update timestamp |
| `deletedAt` | TIMESTAMP | NULLABLE | Soft delete timestamp |

**Indexes:**
- `(isActive, displayOrder)` - For querying active questions in order

---

## Relationships

```
user_profiles (1) ──< (N) user_photos
user_profiles (1) ── (1) user_locations
user_profiles (1) ── (1) user_astros
user_profiles (1) ── (1) user_vibes (1) ──< (N) user_vibe_answers
                                                    │
                                                    └─> (references) vibe_questions
```

## Index Strategy

### Performance Indexes
1. **user_profiles.userId** - Primary lookup key (UNIQUE)
2. **user_locations.latitude, longitude** - For location-based queries and matching
3. **user_photos.profileId** - Fast photo retrieval per profile
4. **user_vibe_answers.(vibeId, questionId)** - Fast answer lookup

### Unique Constraints
1. **user_profiles.userId** - One profile per user
2. **user_photos.(profileId, isPrimary)** - One primary photo per profile
3. **user_vibe_answers.(vibeId, questionId)** - One answer per question

## Migration Strategy

When adding new profile sections:
1. Create new entity table
2. Add foreign key to `user_profiles`
3. Add completion flag in `user_profiles`
4. Update completion calculation logic

## Scalability Considerations

1. **Partitioning:** Consider partitioning `user_photos` and `user_vibe_answers` by `profileId` for very large datasets
2. **Archiving:** Implement soft deletes for audit trail and potential recovery
3. **Caching:** Cache frequently accessed profiles in Redis
4. **Read Replicas:** Use read replicas for profile read operations
5. **CDN:** Serve photos from CDN, not database

## Sample Queries

### Get Complete Profile
```sql
SELECT p.*, l.*, a.*, v.*
FROM user_profiles p
LEFT JOIN user_locations l ON l.profileId = p.id
LEFT JOIN user_astros a ON a.profileId = p.id
LEFT JOIN user_vibes v ON v.profileId = p.id
WHERE p.userId = $1;
```

### Find Users Near Location
```sql
SELECT p.*, l.*,
  6371 * acos(
    cos(radians($1)) * cos(radians(l.latitude)) *
    cos(radians(l.longitude) - radians($2)) +
    sin(radians($1)) * sin(radians(l.latitude))
  ) AS distance_km
FROM user_profiles p
JOIN user_locations l ON l.profileId = p.id
WHERE l.latitude BETWEEN $1 - 1 AND $1 + 1
  AND l.longitude BETWEEN $2 - 1 AND $2 + 1
HAVING distance_km < 50
ORDER BY distance_km
LIMIT 100;
```

### Get Profile Completion Stats
```sql
SELECT 
  COUNT(*) AS total_profiles,
  AVG(completionPercentage) AS avg_completion,
  SUM(CASE WHEN completionPercentage = 100 THEN 1 ELSE 0 END) AS completed_profiles
FROM user_profiles
WHERE deletedAt IS NULL;
```

