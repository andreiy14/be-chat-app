# Class-Transformer with @Exclude Example

## What we've implemented:

### 1. Updated User Entity
```typescript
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
  @Exclude()  // This field will be automatically excluded during serialization
  password_hash: string;

  // ... other fields
}
```

### 2. Updated Service Methods
```typescript
import { plainToInstance } from 'class-transformer';

// Before (manual exclusion):
async signIn(signInDto: SignInDto): Promise<Omit<User, 'password_hash'>> {
  const user = await this.findByEmail(email);
  const { password_hash, ...userWithoutPassword } = user;
  return userWithoutPassword;
}

// After (automatic exclusion with class-transformer):
async signIn(signInDto: SignInDto): Promise<Omit<User, 'password_hash'>> {
  const user = await this.findByEmail(email);
  return plainToInstance(User, user); // password_hash automatically excluded
}
```

## How it works:

1. **@Exclude() decorator**: Marks the `password_hash` field to be excluded during serialization
2. **plainToInstance()**: Transforms plain objects into class instances, applying all decorators
3. **Automatic serialization**: When the object is serialized (e.g., sent as JSON response), excluded fields are automatically removed

## Benefits:

- **Cleaner code**: No need for manual destructuring
- **Consistent**: All responses automatically exclude sensitive fields
- **Type-safe**: TypeScript still knows about the excluded fields for internal use
- **Flexible**: Can use different decorators for different scenarios

## Alternative decorators:

```typescript
// Exclude only when serializing to JSON
@Exclude({ toPlainOnly: true })

// Exclude only when deserializing from JSON  
@Exclude({ toClassOnly: true })

// Exclude based on groups
@Exclude({ groups: ['public'] })

// Transform the value before serialization
@Transform(({ value }) => value ? '***' : undefined)
password_hash: string;
```

## Testing the result:

When you call the sign-in endpoint now, the response will automatically exclude `password_hash` without any manual field removal in your service methods. 