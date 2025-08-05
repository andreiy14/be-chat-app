import { Injectable } from '@nestjs/common';
import { DatabaseService } from './database/database.service';

@Injectable()
export class AppService {
  constructor(private readonly databaseService: DatabaseService) {}

  getHello(): string {
    return 'Hello World!';
  }

  async testDatabaseConnection(): Promise<string> {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
      const result = await this.databaseService.query(
        'SELECT NOW() as current_time',
      );

      return `Database connection successful! Current time: ${(result as { rows: Array<{ current_time: string }> }).rows[0].current_time}`;
    } catch (error) {
      return `Database connection failed: ${(error as Error).message}`;
    }
  }
}
