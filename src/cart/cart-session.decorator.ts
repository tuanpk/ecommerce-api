import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Request, Response } from 'express';

// Guest cart session — cookie `cart_session` (ADR-001)
// ref: projects/ecommerce-api/knowledge/commerce-conventions.md
export const CartSession = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): string => {
    const req = ctx.switchToHttp().getRequest<Request>();
    const res = ctx.switchToHttp().getResponse<Response>();
    let sessionId = req.cookies?.['cart_session'] as string | undefined;
    if (!sessionId) {
      sessionId = randomUUID();
      res.cookie('cart_session', sessionId, {
        httpOnly: true,
        sameSite: 'lax',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
      });
    }
    return sessionId;
  },
);
