# Database Setup Guide

This guide explains how to configure and connect to your database in this NestJS application.

## Supported Databases

The application supports multiple database types:
- **PostgreSQL** (recommended for production)
- **MySQL** / **MariaDB**
- **MongoDB**
- **SQLite** (for development/testing)

## Configuration

Database configuration is managed through environment variables in the `.env` file.

### PostgreSQL Configuration (Recommended)

```env
DB_TYPE=postgres
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_NAME=your_database_name
DB_SYNCHRONIZE=false
DB_LOGGING=true
DB_SSL=false
```

### MySQL/MariaDB Configuration

```env
DB_TYPE=mysql
# or
DB_TYPE=mariadb
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_NAME=your_database_name
DB_SYNCHRONIZE=false
DB_LOGGING=true
DB_SSL=false
```

### MongoDB Configuration

```env
DB_TYPE=mongodb
MONGODB_URI=mongodb://localhost:27017/
MONGODB_DATABASE=your_database_name
# or use individual settings
DB_HOST=localhost
DB_PORT=27017
DB_NAME=your_database_name
DB_SYNCHRONIZE=false
DB_LOGGING=true
```

### SQLite Configuration (Development)

```env
DB_TYPE=sqlite
SQLITE_DATABASE_PATH=./database.sqlite
DB_SYNCHRONIZE=true
DB_LOGGING=true
```

## Environment Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `DB_TYPE` | Database type: `postgres`, `mysql`, `mariadb`, `mongodb`, `sqlite` | `postgres` | No |
| `DB_HOST` | Database host | `localhost` | No |
| `DB_PORT` | Database port | `5432` (PostgreSQL), `3306` (MySQL), `27017` (MongoDB) | No |
| `DB_USERNAME` | Database username | - | Yes (except SQLite) |
| `DB_PASSWORD` | Database password | - | Yes (except SQLite) |
| `DB_NAME` or `DB_DATABASE` | Database name | - | Yes (except SQLite) |
| `DB_SYNCHRONIZE` | Auto-sync database schema (use `false` in production) | `false` | No |
| `DB_LOGGING` | Enable SQL query logging | `false` | No |
| `DB_SSL` | Enable SSL connection | `false` | No |
| `MONGODB_URI` | MongoDB connection URI (if using MongoDB) | - | No |
| `MONGODB_DATABASE` | MongoDB database name (if using MongoDB) | - | No |
| `SQLITE_DATABASE_PATH` | SQLite database file path (if using SQLite) | `./database.sqlite` | No |

## Installation

### PostgreSQL

```bash
# Install PostgreSQL driver
npm install pg
npm install --save-dev @types/pg
```

### MySQL/MariaDB

```bash
# Install MySQL driver
npm install mysql2
```

### MongoDB

```bash
# Install MongoDB driver (already included)
# MongoDB support is built into TypeORM
```

### SQLite

```bash
# Install SQLite driver
npm install sqlite3
```

**Note:** The base `pg` package is already included in `package.json`. Install additional drivers as needed.

## Setup Steps

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Configure Database in `.env`**
   - Set `DB_TYPE` to your preferred database
   - Fill in connection details (host, port, username, password, database name)
   - Set `DB_SYNCHRONIZE=true` for development (auto-creates tables)
   - Set `DB_LOGGING=true` to see SQL queries

3. **Create Database**
   ```bash
   # PostgreSQL
   createdb your_database_name

   # MySQL
   mysql -u root -p
   CREATE DATABASE your_database_name;

   # MongoDB (creates on first connection)
   # No action needed
   ```

4. **Start Application**
   ```bash
   npm run start:dev
   ```

   The application will automatically connect to the database on startup.

## Creating Entities

Entities should be placed in the `src/**/*.entity.ts` files. Example:

```typescript
import { Entity, Column } from 'typeorm';
import { BaseEntity } from '../database/entities/base.entity';

@Entity('users')
export class User extends BaseEntity {
  @Column()
  email: string;

  @Column()
  firstName: string;

  @Column()
  lastName: string;
}
```

## Using Database in Services

```typescript
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  async create(userData: Partial<User>): Promise<User> {
    const user = this.userRepository.create(userData);
    return this.userRepository.save(user);
  }
}
```

## Using Database in Modules

```typescript
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';
import { UserService } from './user.service';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
```

## Migrations

TypeORM migrations are configured but disabled by default. To enable migrations:

1. Create migration:
   ```bash
   npm run typeorm migration:create -- -n MigrationName
   ```

2. Run migrations:
   ```bash
   npm run typeorm migration:run
   ```

3. Revert migration:
   ```bash
   npm run typeorm migration:revert
   ```

## Production Considerations

1. **Never use `DB_SYNCHRONIZE=true` in production** - Use migrations instead
2. **Use connection pooling** - Configured automatically by TypeORM
3. **Enable SSL** - Set `DB_SSL=true` for secure connections
4. **Use environment-specific configurations** - Use `.env.production` for production
5. **Monitor connection pool** - Watch for connection leaks
6. **Backup regularly** - Set up automated database backups

## Troubleshooting

### Connection Error
- Verify database is running
- Check host, port, username, password in `.env`
- Ensure database exists
- Check firewall settings

### Authentication Failed
- Verify username and password
- Check user permissions
- For PostgreSQL: Check `pg_hba.conf` settings

### Table Not Found
- Set `DB_SYNCHRONIZE=true` for development
- Or run migrations: `npm run typeorm migration:run`

### SSL Connection Error
- Set `DB_SSL=false` for local development
- For production, ensure SSL certificates are configured

## Database URLs (Alternative)

You can also use connection URLs instead of individual settings:

```env
# PostgreSQL
DATABASE_URL=postgresql://username:password@host:port/database

# MySQL
DATABASE_URL=mysql://username:password@host:port/database

# MongoDB
DATABASE_URL=mongodb://username:password@host:port/database
```

Then modify `database.config.ts` to parse the URL if needed.

## Next Steps

1. Configure your database in `.env`
2. Create your first entity
3. Create a service to interact with the database
4. Start building your application features!

For more information, see the [TypeORM documentation](https://typeorm.io/).
