import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  Logger,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

export interface ErrorResponse {
  success: false;
  error: {
    message: string;
    statusCode: number;
    timestamp: string;
    path: string;
    method: string;
    details?: any;
  };
}

@Injectable()
export class ErrorHandlerInterceptor implements NestInterceptor {
  private readonly logger = new Logger(ErrorHandlerInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;

    return next.handle().pipe(
      catchError((error) => {
        const errorResponse: ErrorResponse = {
          success: false,
          error: {
            message: this.getErrorMessage(error),
            statusCode: this.getStatusCode(error),
            timestamp: new Date().toISOString(),
            path: url,
            method,
            details: this.getErrorDetails(error),
          },
        };

        // Log the error
        this.logger.error(
          `Error occurred: ${method} ${url} - Status: ${errorResponse.error.statusCode} - Message: ${errorResponse.error.message}`,
          error.stack,
        );

        return throwError(
          () =>
            new HttpException(errorResponse, errorResponse.error.statusCode),
        );
      }),
    );
  }

  private getErrorMessage(error: any): string {
    if (error instanceof HttpException) {
      return error.message;
    }

    if (error.message) {
      return error.message;
    }

    return 'Internal server error';
  }

  private getStatusCode(error: any): number {
    if (error instanceof HttpException) {
      return error.getStatus();
    }

    if (error.status) {
      return error.status;
    }

    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private getErrorDetails(error: any): any {
    // Don't expose internal error details in production
    if (process.env.NODE_ENV === 'production') {
      return undefined;
    }

    return {
      stack: error.stack,
      name: error.name,
      ...(error.response && { response: error.response }),
    };
  }
}
