import { registerAs } from '@nestjs/config';
import { TypeOrmModuleOptions } from '@nestjs/typeorm';

export default registerAs(
  'database',
  (): TypeOrmModuleOptions => {
    const dbType = process.env.DB_TYPE || 'postgres';

    const baseConfig: TypeOrmModuleOptions = {
      type: dbType as any,
      synchronize: process.env.DB_SYNCHRONIZE === 'true',
      logging: process.env.DB_LOGGING === 'true',
      entities: [__dirname + '/../**/*.entity{.ts,.js}'],
      migrations: [__dirname + '/../migrations/**/*{.ts,.js}'],
      subscribers: [__dirname + '/../subscribers/**/*{.ts,.js}'],
    };

    // PostgreSQL/MySQL/MariaDB Configuration
    if (['postgres', 'mysql', 'mariadb'].includes(dbType)) {
      const defaultPort =
        dbType === 'postgres' ? 5432 : dbType === 'mysql' || dbType === 'mariadb' ? 3306 : 5432;

      return {
        ...baseConfig,
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : defaultPort,
        username: process.env.DB_USERNAME || '',
        password: process.env.DB_PASSWORD || '',
        database: (process.env.DB_NAME || process.env.DB_DATABASE || '') as string,
        ssl:
          process.env.DB_SSL === 'true'
            ? {
                rejectUnauthorized: false,
              }
            : false,
      };
    }

    // SQLite Configuration
    if (dbType === 'sqlite') {
      return {
        ...baseConfig,
        database: process.env.SQLITE_DATABASE_PATH || './database.sqlite',
      };
    }

    // MongoDB Configuration
    if (dbType === 'mongodb') {
      return {
        ...baseConfig,
        type: 'mongodb',
        url:
          process.env.MONGODB_URI ||
          `mongodb://${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || '27017'}`,
        database: (process.env.MONGODB_DATABASE || process.env.DB_NAME || '') as string,
        useUnifiedTopology: true,
        useNewUrlParser: true,
      };
    }

    // Default to PostgreSQL
    return {
      ...baseConfig,
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : 5432,
      username: process.env.DB_USERNAME || '',
      password: process.env.DB_PASSWORD || '',
      database: (process.env.DB_NAME || process.env.DB_DATABASE || '') as string,
    };
  },
);

