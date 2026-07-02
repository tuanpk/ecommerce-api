// Guest session helper — resolves/issues `cart_session` cookie (FR-001, FR-007).
import { randomUUID } from 'crypto';
import { Request, Response } from 'express';

export const CART_SESSION_COOKIE = 'cart_session';

// Default TTL — value pending stakeholder confirmation (SRS OPEN_QUESTION Q1).
export const CART_SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days (assumption)

export function resolveSessionId(req: Request): string | undefined {
  return req.cookies?.[CART_SESSION_COOKIE];
}

export function issueSessionCookie(res: Response): string {
  const sessionId = randomUUID();
  res.cookie(CART_SESSION_COOKIE, sessionId, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: CART_SESSION_TTL_MS,
  });
  return sessionId;
}
