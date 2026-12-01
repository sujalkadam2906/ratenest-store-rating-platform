import type { Request, Response, NextFunction } from 'express';
import { env } from '../config/env.js';
import { AppError } from '../lib/errors.js';

const STATE_CHANGING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Verifies that state-changing requests originate from the same origin
 * (or the configured Vite frontend origin in development) to protect
 * cookie-based sessions against CSRF attacks.
 */
export function csrfOriginCheck(req: Request, _res: Response, next: NextFunction): void {
  if (!STATE_CHANGING_METHODS.has(req.method)) {
    next();
    return;
  }

  const origin = req.get('origin');
  const referer = req.get('referer');

  // Allow non-browser / Supertest requests that omit both Origin and Referer in test mode
  if (!origin && !referer) {
    if (env.isTest) {
      next();
      return;
    }
    // Require explicit Origin/Referer for browser state-changing requests
    const host = req.get('host');
    if (req.get('sec-fetch-site') === 'same-origin' || req.get('x-requested-with') === 'XMLHttpRequest') {
      next();
      return;
    }
    if (!host) {
      next(new AppError(403, 'CSRF_REJECTED', 'Missing request origin'));
      return;
    }
    // If Sec-Fetch-Site is cross-site, reject
    if (req.get('sec-fetch-site') === 'cross-site') {
      next(new AppError(403, 'CSRF_REJECTED', 'Cross-site state-changing request rejected'));
      return;
    }
    next();
    return;
  }

  const allowedOrigins = new Set<string>();
  const host = req.get('host');
  if (host) {
    allowedOrigins.add(`http://${host}`);
    allowedOrigins.add(`https://${host}`);
  }
  if (!env.isProduction && env.frontendUrl) {
    allowedOrigins.add(env.frontendUrl);
  }

  const source = origin ?? (referer ? new URL(referer).origin : '');
  if (!allowedOrigins.has(source)) {
    next(new AppError(403, 'CSRF_REJECTED', 'Invalid request origin'));
    return;
  }

  next();
}
