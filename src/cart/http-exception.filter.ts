import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Request, Response } from 'express';

// Global filter — enforce contract error envelope { error: { code, message, request_id } }
// ref: knowledge/07-architecture/api-naming-convention.md
@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const res = ctx.getResponse<Response>();
    const req = ctx.getRequest<Request>();
    const requestId =
      (req.headers['x-request-id'] as string | undefined) ?? randomUUID();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let code = 'INTERNAL_ERROR';
    let message = 'Unexpected error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse() as
        | string
        | { error?: { code?: string; message?: string }; message?: unknown };

      if (typeof body === 'object' && body.error) {
        code = body.error.code ?? code;
        message = body.error.message ?? message;
      } else if (typeof body === 'object') {
        // class-validator / default Nest error → map to VALIDATION_ERROR
        code = status === HttpStatus.BAD_REQUEST ? 'VALIDATION_ERROR' : code;
        message = Array.isArray(body.message)
          ? (body.message as string[]).join('; ')
          : String(body.message ?? message);
      } else {
        message = body;
      }
    }

    res.status(status).json({
      error: { code, message, request_id: requestId },
    });
  }
}
