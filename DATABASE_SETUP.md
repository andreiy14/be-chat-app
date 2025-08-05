# Database Setup Guide

This project uses PostgreSQL as the database with the native `pg` driver.

## Prerequisites

1. Install PostgreSQL on your system
2. Create a database for the chat application

## Configuration

1. Copy the environment template:
   ```bash
   cp env.example .env
   ```

2. Update the `.env` file with your PostgreSQL credentials:
   ```env
   DB_HOST=localhost
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=your_actual_password
   DB_NAME=chat_app_db
   ```

## Database Creation

Connect to PostgreSQL and create the database:

```sql
CREATE DATABASE chat_app_db;
```

## Testing the Connection

1. Start the application:
   ```bash
   yarn start:dev
   ```

2. Test the database connection by visiting:
   ```
   http://localhost:3000/db-test
   ```

## Usage

The `DatabaseService` provides the following methods:

- `query(text: string, params?: any[])`: Execute a single query
- `getClient()`: Get a database client for manual control
- `transaction<T>(callback)`: Execute queries within a transaction

### Example Usage

```typescript
import { DatabaseService } from './database/database.service';

@Injectable()
export class UserService {
  constructor(private databaseService: DatabaseService) {}

  async findUser(id: number) {
    const result = await this.databaseService.query(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
    return result.rows[0];
  }

  async createUser(userData: any) {
    return this.databaseService.transaction(async (client) => {
      const result = await client.query(
        'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING *',
        [userData.name, userData.email]
      );
      return result.rows[0];
    });
  }
}
``` 