// Global exception filter — enforces { error: { code, message, request_id } }
// envelope (ref: api-naming-convention.md). Referenced by main.ts and e2e test.
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Request, Response } from 'express';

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
    let message = 'Internal server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const payload = exception.getResponse();

      if (typeof payload === 'string') {
        message = payload;
        code = this.deriveCode(status);
      } else if (payload && typeof payload === 'object') {
        const body = payload as Record<string, unknown>;
        // Domain exceptions carry an explicit `code`.
        code = (body.code as string) ?? this.deriveCode(status);
        // ValidationPipe / ParseUUIDPipe produce `message` (string | string[]).
        const rawMessage = body.message ?? message;
        message = Array.isArray(rawMessage)
          ? (rawMessage as string[]).join('; ')
          : String(rawMessage);
        if (status === HttpStatus.BAD_REQUEST) {
          code = 'VALIDATION_ERROR';
        }
      }
    }

    res.status(status).json({
      error: { code, message, request_id: requestId },
    });
  }

  private deriveCode(status: number): string {
    if (status === HttpStatus.BAD_REQUEST) return 'VALIDATION_ERROR';
    if (status === HttpStatus.NOT_FOUND) return 'NOT_FOUND';
    if (status === HttpStatus.CONFLICT) return 'CONFLICT';
    return 'INTERNAL_ERROR';
  }
}
