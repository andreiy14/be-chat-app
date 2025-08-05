import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
} from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

interface CacheItem {
  data: any;
  timestamp: number;
  ttl: number;
}

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  private readonly logger = new Logger(CacheInterceptor.name);
  private cache = new Map<string, CacheItem>();
  private readonly DEFAULT_TTL = 5 * 60 * 1000; // 5 minutes

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url, query } = request;

    // Only cache GET requests
    if (method !== 'GET') {
      return next.handle();
    }

    const cacheKey = this.generateCacheKey(url, query);
    const cachedItem = this.cache.get(cacheKey);

    // Check if cache is valid
    if (cachedItem && this.isCacheValid(cachedItem)) {
      this.logger.debug(`Cache hit for: ${url}`);
      return of(cachedItem.data);
    }

    // Remove expired cache entry
    if (cachedItem && !this.isCacheValid(cachedItem)) {
      this.cache.delete(cacheKey);
      this.logger.debug(`Expired cache removed for: ${url}`);
    }

    return next.handle().pipe(
      tap((data) => {
        // Cache the response
        this.cache.set(cacheKey, {
          data,
          timestamp: Date.now(),
          ttl: this.DEFAULT_TTL,
        });
        this.logger.debug(`Cached response for: ${url}`);
      }),
    );
  }

  private generateCacheKey(url: string, query: any): string {
    const queryString = Object.keys(query)
      .sort()
      .map((key) => `${key}=${query[key]}`)
      .join('&');
    return `${url}${queryString ? `?${queryString}` : ''}`;
  }

  private isCacheValid(item: CacheItem): boolean {
    return Date.now() - item.timestamp < item.ttl;
  }

  // Method to clear cache (useful for testing or manual cache invalidation)
  clearCache(): void {
    this.cache.clear();
    this.logger.log('Cache cleared');
  }

  // Method to get cache statistics
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }
}
