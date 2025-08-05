import { Test, TestingModule } from '@nestjs/testing';
import { LoggingInterceptor } from './logging.interceptor';
import { TransformInterceptor } from './transform.interceptor';
import { CacheInterceptor } from './cache.interceptor';
import { TimeoutInterceptor } from './timeout.interceptor';
import { ErrorHandlerInterceptor } from './error-handler.interceptor';

describe('Interceptors', () => {
  let module: TestingModule;

  beforeEach(async () => {
    module = await Test.createTestingModule({
      providers: [
        LoggingInterceptor,
        TransformInterceptor,
        CacheInterceptor,
        TimeoutInterceptor,
        ErrorHandlerInterceptor,
      ],
    }).compile();
  });

  afterEach(async () => {
    await module.close();
  });

  describe('LoggingInterceptor', () => {
    it('should be defined', () => {
      const interceptor = module.get<LoggingInterceptor>(LoggingInterceptor);
      expect(interceptor).toBeDefined();
    });
  });

  describe('TransformInterceptor', () => {
    it('should be defined', () => {
      const interceptor = module.get<TransformInterceptor>(TransformInterceptor);
      expect(interceptor).toBeDefined();
    });
  });

  describe('CacheInterceptor', () => {
    it('should be defined', () => {
      const interceptor = module.get<CacheInterceptor>(CacheInterceptor);
      expect(interceptor).toBeDefined();
    });

    it('should have cache management methods', () => {
      const interceptor = module.get<CacheInterceptor>(CacheInterceptor);
      expect(typeof interceptor.clearCache).toBe('function');
      expect(typeof interceptor.getCacheStats).toBe('function');
    });
  });

  describe('TimeoutInterceptor', () => {
    it('should be defined', () => {
      const interceptor = module.get<TimeoutInterceptor>(TimeoutInterceptor);
      expect(interceptor).toBeDefined();
    });
  });

  describe('ErrorHandlerInterceptor', () => {
    it('should be defined', () => {
      const interceptor = module.get<ErrorHandlerInterceptor>(ErrorHandlerInterceptor);
      expect(interceptor).toBeDefined();
    });
  });
}); 