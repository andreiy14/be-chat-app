# Authentication Setup

This document describes the authentication setup for the chat application backend.

## Overview

The authentication system uses:
- **JWT (JSON Web Tokens)** for stateless authentication
- **Passport.js** with local strategy for username/password authentication
- **bcrypt** for password hashing
- **NestJS Guards** for protecting routes

## Environment Variables

Add these to your `.env` file:

```env
# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here
JWT_EXPIRES_IN=24h
```

## API Endpoints

### Authentication Endpoints

- `POST /auth/register` - Register a new user
- `POST /auth/login` - Login with email and password

### Protected Endpoints

Use the `@UseGuards(JwtAuthGuard)` decorator to protect routes:

```typescript
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';

@UseGuards(JwtAuthGuard)
@Get('profile')
getProfile(@CurrentUser() user) {
  return user;
}
```

## Usage Examples

### Register a new user

```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "username": "username",
    "password": "password123",
    "first_name": "John",
    "last_name": "Doe"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

### Access protected route

```bash
curl -X GET http://localhost:3000/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Components

### Guard
- `JwtAuthGuard` - Protects routes using JWT tokens
- `LocalAuthGuard` - Used for login endpoint

### Strategies
- `JwtStrategy` - Validates JWT tokens
- `LocalStrategy` - Validates username/password

### Decorators
- `@CurrentUser()` - Extracts user from request

## Security Features

1. **Password Hashing**: Passwords are hashed using bcrypt with salt
2. **JWT Expiration**: Tokens expire after 24 hours (configurable)
3. **Input Validation**: All inputs are validated using class-validator
4. **Type Safety**: Full TypeScript support with proper typing

## Next Steps

1. Set up your JWT secret in the environment variables
2. Test the authentication endpoints
3. Add more protected routes as needed
4. Consider adding refresh tokens for better security 