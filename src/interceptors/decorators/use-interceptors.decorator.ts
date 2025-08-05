import { SetMetadata } from '@nestjs/common';

export const INTERCEPTORS_METADATA_KEY = 'interceptors';

export enum InterceptorType {
  LOGGING = 'logging',
  TRANSFORM = 'transform',
  CACHE = 'cache',
  TIMEOUT = 'timeout',
  ERROR_HANDLER = 'error-handler',
}

export interface InterceptorConfig {
  type: InterceptorType;
  enabled: boolean;
  options?: Record<string, any>;
}

export const UseInterceptors = (...interceptors: InterceptorConfig[]) =>
  SetMetadata(INTERCEPTORS_METADATA_KEY, interceptors);

// Convenience decorators for common use cases
export const SkipLogging = () =>
  SetMetadata(INTERCEPTORS_METADATA_KEY, [
    { type: InterceptorType.LOGGING, enabled: false },
  ]);

export const SkipCache = () =>
  SetMetadata(INTERCEPTORS_METADATA_KEY, [
    { type: InterceptorType.CACHE, enabled: false },
  ]);

export const SkipTransform = () =>
  SetMetadata(INTERCEPTORS_METADATA_KEY, [
    { type: InterceptorType.TRANSFORM, enabled: false },
  ]);

export const CustomTimeout = (timeoutMs: number) =>
  SetMetadata(INTERCEPTORS_METADATA_KEY, [
    { type: InterceptorType.TIMEOUT, enabled: true, options: { timeout: timeoutMs } },
  ]); 