import { Module } from '@nestjs/common';
import { LoggingInterceptor } from './logging.interceptor';
import { TransformInterceptor } from './transform.interceptor';
import { CacheInterceptor } from './cache.interceptor';
import { TimeoutInterceptor } from './timeout.interceptor';
import { ErrorHandlerInterceptor } from './error-handler.interceptor';

@Module({
  providers: [
    LoggingInterceptor,
    TransformInterceptor,
    CacheInterceptor,
    TimeoutInterceptor,
    ErrorHandlerInterceptor,
  ],
  exports: [
    LoggingInterceptor,
    TransformInterceptor,
    CacheInterceptor,
    TimeoutInterceptor,
    ErrorHandlerInterceptor,
  ],
})
export class InterceptorsModule {}
