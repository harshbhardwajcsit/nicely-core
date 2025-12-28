# Database Quick Start Guide

## Quick Setup (3 Steps)

### Step 1: Copy Environment File

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

### Step 2: Configure Database in `.env`

Open `.env` and set your database credentials. Examples:

**PostgreSQL:**
```env
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=your_database_name
DB_SYNCHRONIZE=true
DB_LOGGING=true
```

**MySQL:**
```env
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=your_password
DB_NAME=your_database_name
DB_SYNCHRONIZE=true
DB_LOGGING=true
```

**SQLite (for quick testing):**
```env
DB_TYPE=sqlite
SQLITE_DATABASE_PATH=./database.sqlite
DB_SYNCHRONIZE=true
DB_LOGGING=true
```

### Step 3: Install Dependencies & Start

```bash
# Install database driver (choose one)
npm install pg              # For PostgreSQL
# OR
npm install mysql2          # For MySQL
# OR
npm install sqlite3         # For SQLite

# Start the application
npm run start:dev
```

The application will automatically connect to your database!

## Create Your First Entity

Create a file `src/users/entities/user.entity.ts`:

```typescript
import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../../database/entities/base.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column({ unique: true })
  email: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;
}
```

## Use Database in Your Service

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }
}
```

## Register in Module

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { UserService } from './user.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UserService],
})
export class UserModule {}
```

That's it! Your database is ready to use. 🚀

For more details, see `DATABASE_SETUP.md`.
