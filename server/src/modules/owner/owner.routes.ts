import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';
import {
  ownerDashboardController,
  ownerRatingsController,
} from './owner.controller.js';

export const ownerRouter = Router();

ownerRouter.use(requireAuth, requireRole('STORE_OWNER'));

ownerRouter.get('/dashboard', ownerDashboardController);
ownerRouter.get('/ratings', ownerRatingsController);
