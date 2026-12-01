import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { loginRateLimiter } from '../../middleware/rateLimit.middleware.js';
import {
  registerController,
  loginController,
  logoutController,
  meController,
  changePasswordController,
} from './auth.controller.js';

export const authRouter = Router();

authRouter.post('/register', registerController);
authRouter.post('/login', loginRateLimiter, loginController);
authRouter.post('/logout', requireAuth, logoutController);
authRouter.get('/me', requireAuth, meController);
authRouter.patch('/password', requireAuth, changePasswordController);
