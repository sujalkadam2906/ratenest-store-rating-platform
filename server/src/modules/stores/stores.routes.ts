import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';
import {
  listStoresController,
  upsertMyRatingController,
} from './stores.controller.js';

export const storesRouter = Router();

storesRouter.use(requireAuth, requireRole('NORMAL_USER'));

storesRouter.get('/', listStoresController);
storesRouter.put('/:storeId/my-rating', upsertMyRatingController);
