import 'express-session';
import type { UserRole } from '../lib/validation.js';

declare module 'express-session' {
  interface SessionData {
    userId?: string;
    role?: UserRole;
  }
}

declare global {
  namespace Express {
    interface Request {
      currentUser?: {
        id: string;
        name: string;
        email: string;
        address: string;
        role: UserRole;
      };
    }
  }
}
