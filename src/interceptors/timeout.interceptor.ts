import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
  RequestTimeoutException,
} from '@nestjs/common';
import { Observable, throwError, TimeoutError } from 'rxjs';
import { timeout, catchError } from 'rxjs/operators';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  private readonly logger = new Logger(TimeoutInterceptor.name);
  private readonly DEFAULT_TIMEOUT = 30000; // 30 seconds

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;

    // Custom timeout for different endpoints
    const timeoutMs = this.getTimeoutForEndpoint(url, method);

    this.logger.debug(`Setting timeout of ${timeoutMs}ms for ${method} ${url}`);

    return next.handle().pipe(
      timeout(timeoutMs),
      catchError((error) => {
        if (error instanceof TimeoutError) {
          this.logger.error(
            `Request timeout after ${timeoutMs}ms for ${method} ${url}`,
          );
          return throwError(
            () =>
              new RequestTimeoutException(
                `Request timeout after ${timeoutMs}ms`,
              ),
          );
        }
        return throwError(() => error);
      }),
    );
  }

  private getTimeoutForEndpoint(url: string, method: string): number {
    // Custom timeout configurations for different endpoints
    const timeoutConfigs = {
      '/users': 10000, // 10 seconds for user operations
      '/auth': 15000, // 15 seconds for authentication
      '/database': 20000, // 20 seconds for database operations
    };

    // Find matching endpoint
    for (const [endpoint, timeout] of Object.entries(timeoutConfigs)) {
      if (url.startsWith(endpoint)) {
        return timeout;
      }
    }

    return this.DEFAULT_TIMEOUT;
  }
}
