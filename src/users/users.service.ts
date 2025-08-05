import {
  Injectable,
  ConflictException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import { User } from './user.entity';
import { CreateUserDto, UpdateUserDto } from './dto';
import * as crypto from 'crypto';
import { SignInDto } from './dto/sign-in.dto';
import { plainToInstance } from 'class-transformer';

@Injectable()
export class UsersService {
  constructor(private readonly databaseService: DatabaseService) {}

  async createUser(
    createUserDto: CreateUserDto,
  ): Promise<Omit<User, 'password_hash'>> {
    const { email, username, password, first_name, last_name, avatar_url } =
      createUserDto;

    // Check if user already exists
    const existingUser = await this.findByEmailOrUsername(email, username);
    if (existingUser) {
      throw new ConflictException(
        'User with this email or username already exists',
      );
    }

    // Hash password using crypto
    const salt = crypto.randomBytes(16).toString('hex');
    const password_hash =
      crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex') +
      ':' +
      salt;

    const userId = crypto.randomUUID();
    const now = new Date();

    const query = `
      INSERT INTO users (id, email, username, password_hash, first_name, last_name, avatar_url, is_active, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, email, username, first_name, last_name, avatar_url, is_active, created_at, updated_at
    `;

    const params = [
      userId,
      email,
      username,
      password_hash,
      first_name || null,
      last_name || null,
      avatar_url || null,
      true,
      now,
      now,
    ];

    const result = await this.databaseService.query(query, params);
    return plainToInstance(User, result.rows[0]);
  }

  async findAll(): Promise<Omit<User, 'password_hash'>[]> {
    const query = `
      SELECT id, email, username, first_name, last_name, avatar_url, is_active, created_at, updated_at
      FROM users
      ORDER BY created_at DESC
    `;

    const result = await this.databaseService.query(query);
    return plainToInstance(User, result.rows) as unknown as Omit<
      User,
      'password_hash'
    >[];
  }

  async findById(id: string): Promise<Omit<User, 'password_hash'> | null> {
    const query = `
      SELECT id, email, username, first_name, last_name, avatar_url, is_active, created_at, updated_at
      FROM users
      WHERE id = $1
    `;

    const result = await this.databaseService.query(query, [id]);
    return result.rows[0] ? plainToInstance(User, result.rows[0]) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const query = `
      SELECT id, email, username, password_hash, first_name, last_name, avatar_url, is_active, created_at, updated_at
      FROM users
      WHERE email = $1
    `;

    const result = await this.databaseService.query(query, [email]);
    return result.rows[0] || null;
  }

  async findByUsername(
    username: string,
  ): Promise<Omit<User, 'password_hash'> | null> {
    const query = `
      SELECT id, email, username, first_name, last_name, avatar_url, is_active, created_at, updated_at
      FROM users
      WHERE username = $1
    `;

    const result = await this.databaseService.query(query, [username]);
    return result.rows[0] || null;
  }

  async findByEmailOrUsername(
    email: string,
    username: string,
  ): Promise<User | null> {
    const query = `
      SELECT id, email, username, password_hash, first_name, last_name, avatar_url, is_active, created_at, updated_at
      FROM users
      WHERE email = $1 OR username = $2
    `;

    const result = await this.databaseService.query(query, [email, username]);
    return result.rows[0] || null;
  }

  async updateUser(
    id: string,
    updateUserDto: UpdateUserDto,
  ): Promise<Omit<User, 'password_hash'>> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check if email or username is being updated and if it conflicts
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.findByEmail(updateUserDto.email);
      if (existingUser) {
        throw new ConflictException('Email already in use');
      }
    }

    if (updateUserDto.username && updateUserDto.username !== user.username) {
      const existingUser = await this.findByUsername(updateUserDto.username);
      if (existingUser) {
        throw new ConflictException('Username already in use');
      }
    }

    const updateFields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    if (updateUserDto.email !== undefined) {
      updateFields.push(`email = $${paramCount++}`);
      values.push(updateUserDto.email);
    }

    if (updateUserDto.username !== undefined) {
      updateFields.push(`username = $${paramCount++}`);
      values.push(updateUserDto.username);
    }

    if (updateUserDto.first_name !== undefined) {
      updateFields.push(`first_name = $${paramCount++}`);
      values.push(updateUserDto.first_name);
    }

    if (updateUserDto.last_name !== undefined) {
      updateFields.push(`last_name = $${paramCount++}`);
      values.push(updateUserDto.last_name);
    }

    if (updateUserDto.avatar_url !== undefined) {
      updateFields.push(`avatar_url = $${paramCount++}`);
      values.push(updateUserDto.avatar_url);
    }

    if (updateUserDto.is_active !== undefined) {
      updateFields.push(`is_active = $${paramCount++}`);
      values.push(updateUserDto.is_active);
    }

    updateFields.push(`updated_at = $${paramCount++}`);
    values.push(new Date());

    values.push(id);

    const query = `
      UPDATE users
      SET ${updateFields.join(', ')}
      WHERE id = $${paramCount}
      RETURNING id, email, username, first_name, last_name, avatar_url, is_active, created_at, updated_at
    `;

    const result = await this.databaseService.query(query, values);
    return plainToInstance(User, result.rows[0]);
  }

  async deleteUser(id: string): Promise<void> {
    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const query = 'DELETE FROM users WHERE id = $1';
    await this.databaseService.query(query, [id]);
  }

  validatePassword(user: User, password: string): boolean {
    const [hash, salt] = user.password_hash.split(':');
    const testHash = crypto
      .pbkdf2Sync(password, salt, 1000, 64, 'sha512')
      .toString('hex');
    return hash === testHash;
  }

  async changePassword(
    id: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<void> {
    const user = await this.findByEmail((await this.findById(id))?.email || '');
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isCurrentPasswordValid = this.validatePassword(user, currentPassword);
    if (!isCurrentPasswordValid) {
      throw new ConflictException('Current password is incorrect');
    }

    const salt = crypto.randomBytes(16).toString('hex');
    const newPasswordHash =
      crypto.pbkdf2Sync(newPassword, salt, 1000, 64, 'sha512').toString('hex') +
      ':' +
      salt;

    const query = `
      UPDATE users
      SET password_hash = $1, updated_at = $2
      WHERE id = $3
    `;

    await this.databaseService.query(query, [newPasswordHash, new Date(), id]);
  }

  async signIn(signInDto: SignInDto): Promise<Omit<User, 'password_hash'>> {
    try {
      const { email, password } = signInDto;

      const user = await this.findByEmail(email);

      if (!user || !this.validatePassword(user, password)) {
        throw new UnauthorizedException('Invalid credentials');
      }

      return plainToInstance(User, user) as Omit<User, 'password_hash'>;
    } catch (_error) {
      throw new UnauthorizedException('Invalid credentials');
    }
  }
}
