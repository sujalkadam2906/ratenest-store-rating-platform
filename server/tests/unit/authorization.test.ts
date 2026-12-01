import { describe, it, expect, vi } from 'vitest';
import type { Request, Response, NextFunction } from 'express';
import { requireRole } from '../../src/middleware/role.middleware.js';
import { AppError } from '../../src/lib/errors.js';

describe('Role Authorization Middleware', () => {
  it('calls next with 401 when currentUser is missing', () => {
    const middleware = requireRole('SYSTEM_ADMIN');
    const req = {} as Request;
    const res = {} as Response;
    const next = vi.fn() as unknown as NextFunction;

    middleware(req, res, next);
    const err = (next as unknown as ReturnType<typeof vi.fn>).mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).statusCode).toBe(401);
  });

  it('calls next with 403 when role is not allowed', () => {
    const middleware = requireRole('SYSTEM_ADMIN');
    const req = {
      currentUser: {
        id: 'u1',
        name: 'Normal User Full Name',
        email: 'user@example.com',
        address: '123 Street',
        role: 'NORMAL_USER',
      },
    } as Request;
    const res = {} as Response;
    const next = vi.fn();

    middleware(req, res, next);
    const err = next.mock.calls[0]?.[0];
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).statusCode).toBe(403);
  });

  it('calls next with no arguments when role is allowed', () => {
    const middleware = requireRole('SYSTEM_ADMIN', 'STORE_OWNER');
    const req = {
      currentUser: {
        id: 'u2',
        name: 'Store Owner Full Name',
        email: 'owner@example.com',
        address: '456 Avenue',
        role: 'STORE_OWNER',
      },
    } as Request;
    const res = {} as Response;
    const next = vi.fn();

    middleware(req, res, next);
    expect(next).toHaveBeenCalledWith();
  });
});
