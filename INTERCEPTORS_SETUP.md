# Interceptors Setup and Usage

This document explains the interceptors system implemented in the chat application backend.

## Overview

Interceptors are middleware functions that can be executed before and after request processing. They provide a way to add cross-cutting concerns like logging, caching, error handling, and response transformation.

## Available Interceptors

### 1. LoggingInterceptor
**Purpose**: Logs all incoming requests and responses with detailed information.

**Features**:
- Logs request method, URL, IP address, and user agent
- Logs request body, query parameters, and path parameters
- Logs response status, duration, and data
- Logs errors with stack traces
- Uses NestJS Logger for consistent logging

**Usage**: Applied globally to all requests

### 2. TransformInterceptor
**Purpose**: Standardizes API responses with consistent structure.

**Features**:
- Wraps all responses in a consistent format
- Includes success status, data, message, timestamp, path, and method
- Makes API responses predictable and easier to consume

**Response Format**:
```json
{
  "success": true,
  "data": { /* actual response data */ },
  "message": "Operation completed successfully",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "path": "/api/users",
  "method": "GET"
}
```

### 3. CacheInterceptor
**Purpose**: Caches GET requests to improve performance.

**Features**:
- Only caches GET requests
- Configurable TTL (default: 5 minutes)
- Automatic cache invalidation
- Cache statistics and manual cache clearing
- Query parameter-aware caching

**Usage**: Applied globally, but can be skipped per endpoint

### 4. TimeoutInterceptor
**Purpose**: Prevents requests from hanging indefinitely.

**Features**:
- Configurable timeouts per endpoint
- Custom timeout for different operations
- Graceful timeout handling with proper error responses

**Default Timeouts**:
- User operations: 10 seconds
- Authentication: 15 seconds
- Database operations: 20 seconds
- Default: 30 seconds

### 5. ErrorHandlerInterceptor
**Purpose**: Provides consistent error handling across the application.

**Features**:
- Standardizes error response format
- Includes error details in development mode
- Hides sensitive information in production
- Logs all errors with context

**Error Response Format**:
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "statusCode": 400,
    "timestamp": "2024-01-01T00:00:00.000Z",
    "path": "/api/users",
    "method": "POST",
    "details": { /* error details in development */ }
  }
}
```

## Global Application

All interceptors are applied globally in `src/main.ts`:

```typescript
app.useGlobalInterceptors(
  new LoggingInterceptor(),
  new TransformInterceptor(),
  new CacheInterceptor(),
  new TimeoutInterceptor(),
  new ErrorHandlerInterceptor(),
);
```

## Decorators for Fine-grained Control

### Available Decorators

1. **@SkipLogging()** - Disable logging for specific endpoints
2. **@SkipCache()** - Disable caching for specific endpoints
3. **@SkipTransform()** - Disable response transformation
4. **@CustomTimeout(timeoutMs)** - Set custom timeout for specific endpoints
5. **@UseInterceptors(...configs)** - Advanced interceptor configuration

### Usage Examples

```typescript
import { SkipCache, CustomTimeout, SkipTransform } from '../interceptors';

@Controller('api/users')
export class UsersController {
  
  @Post()
  @SkipCache() // Skip cache for POST requests
  async createUser(@Body() createUserDto: CreateUserDto) {
    return this.usersService.createUser(createUserDto);
  }

  @Get()
  @CustomTimeout(5000) // Custom timeout for user listing
  async findAll() {
    return this.usersService.findAll();
  }

  @Post('sign-in')
  @SkipTransform() // Skip transform for sign-in to return raw response
  async signIn(@Body() signInDto: SignInDto) {
    return this.usersService.signIn(signInDto);
  }
}
```

## Advanced Configuration

### Custom Interceptor Configuration

```typescript
@UseInterceptors(
  { type: InterceptorType.CACHE, enabled: false },
  { type: InterceptorType.TIMEOUT, enabled: true, options: { timeout: 10000 } }
)
async customMethod() {
  // Method with custom interceptor configuration
}
```

### Interceptor Types

```typescript
enum InterceptorType {
  LOGGING = 'logging',
  TRANSFORM = 'transform',
  CACHE = 'cache',
  TIMEOUT = 'timeout',
  ERROR_HANDLER = 'error-handler',
}
```

## Benefits

1. **Consistent Logging**: All requests and responses are logged with detailed information
2. **Performance**: Caching reduces database load and improves response times
3. **Reliability**: Timeout handling prevents hanging requests
4. **Maintainability**: Standardized error handling and response formats
5. **Flexibility**: Decorators allow fine-grained control per endpoint
6. **Monitoring**: Comprehensive logging enables better application monitoring

## Monitoring and Debugging

### Cache Statistics
```typescript
// Access cache statistics
const cacheInterceptor = app.get(CacheInterceptor);
const stats = cacheInterceptor.getCacheStats();
console.log(`Cache size: ${stats.size}`);
console.log(`Cached keys: ${stats.keys}`);
```

### Manual Cache Clearing
```typescript
// Clear cache manually
const cacheInterceptor = app.get(CacheInterceptor);
cacheInterceptor.clearCache();
```

## Environment Configuration

The interceptors respect environment variables:

- `NODE_ENV`: Controls error detail exposure (production hides sensitive info)
- `LOG_LEVEL`: Controls logging verbosity (if configured)

## Best Practices

1. **Use @SkipCache() for write operations** - POST, PUT, DELETE requests should not be cached
2. **Use @CustomTimeout() for long-running operations** - Set appropriate timeouts for database queries
3. **Use @SkipTransform() for authentication endpoints** - Return raw authentication responses
4. **Monitor cache performance** - Use cache statistics to optimize TTL settings
5. **Review logs regularly** - Use logging information for debugging and monitoring

## Troubleshooting

### Common Issues

1. **Cache not working**: Ensure the endpoint is a GET request
2. **Timeout errors**: Increase timeout for long-running operations
3. **Logging too verbose**: Configure log levels appropriately
4. **Transform errors**: Use @SkipTransform() for endpoints that return non-standard responses

### Debug Mode

Enable debug logging to see detailed interceptor information:

```typescript
// In main.ts
const app = await NestFactory.create(AppModule, {
  logger: ['error', 'warn', 'log', 'debug', 'verbose'],
});
``` 