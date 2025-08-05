# Users Module Setup

This document describes the Users module implementation using NestJS decorators and validation.

## Structure

```
src/users/
├── user.entity.ts          # User entity with class-validator decorators
├── users.controller.ts     # REST API endpoints
├── users.service.ts        # Business logic
├── users.module.ts         # Module configuration
└── dto/
    ├── create-user.dto.ts  # Create user DTO with validation
    ├── update-user.dto.ts  # Update user DTO with validation
    └── index.ts           # DTO exports
```

## Features

### User Entity
- Uses `class-validator` decorators for validation
- `@IsEmail()` for email validation
- `@IsString()` for string validation
- `@IsOptional()` for optional fields
- `@IsBoolean()` for boolean fields
- `@IsUUID()` for UUID validation
- `@IsDateString()` for date validation
- `@Expose()` for serialization control

### DTOs (Data Transfer Objects)

#### CreateUserDto
- `email`: Required, must be valid email format
- `username`: Required, minimum 3 characters
- `password`: Required, minimum 6 characters
- `first_name`: Optional string
- `last_name`: Optional string
- `avatar_url`: Optional string

#### UpdateUserDto
- All fields are optional
- `email`: Must be valid email format if provided
- `username`: String if provided
- `first_name`: Optional string
- `last_name`: Optional string
- `avatar_url`: Optional string
- `is_active`: Optional boolean

## Validation

The application uses global validation pipes configured in `main.ts`:
- `whitelist: true` - Strips properties not defined in DTOs
- `forbidNonWhitelisted: true` - Throws error for non-whitelisted properties
- `transform: true` - Transforms payloads to DTO instances

## API Endpoints

- `POST /users` - Create a new user
- `GET /users` - Get all users
- `GET /users/:id` - Get user by ID
- `PUT /users/:id` - Update user
- `DELETE /users/:id` - Delete user

## Dependencies

- `class-validator`: For validation decorators
- `class-transformer`: For object transformation and serialization

## Usage Example

```typescript
// Creating a user
const createUserDto = {
  email: "user@example.com",
  username: "username",
  password: "password123",
  first_name: "John",
  last_name: "Doe"
};

// The validation will automatically:
// - Validate email format
// - Ensure username is at least 3 characters
// - Ensure password is at least 6 characters
// - Strip any additional properties not in the DTO
``` 