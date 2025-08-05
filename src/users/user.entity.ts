import {
  IsString,
  IsEmail,
  IsOptional,
  IsBoolean,
  IsDateString,
  IsUUID,
} from 'class-validator';
import { Expose, Exclude } from 'class-transformer';

export class User {
  @IsUUID()
  @Expose()
  id: string;

  @IsEmail()
  @Expose()
  email: string;

  @IsString()
  @Expose()
  username: string;

  @IsString()
  @Exclude()
  password_hash: string;

  @IsOptional()
  @IsString()
  @Expose()
  first_name?: string;

  @IsOptional()
  @IsString()
  @Expose()
  last_name?: string;

  @IsOptional()
  @IsString()
  @Expose()
  avatar_url?: string;

  @IsBoolean()
  @Expose()
  is_active: boolean;

  @IsDateString()
  @Expose()
  created_at: Date;

  @IsDateString()
  @Expose()
  updated_at: Date;
}
