import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.middleware.js';
import { requireRole } from '../../middleware/role.middleware.js';
import {
  dashboardController,
  listStoresController,
  createStoreController,
  getStoreController,
  listUsersController,
  createUserController,
  getUserController,
} from './admin.controller.js';

export const adminRouter = Router();

adminRouter.use(requireAuth, requireRole('SYSTEM_ADMIN'));

adminRouter.get('/dashboard', dashboardController);
adminRouter.get('/stores', listStoresController);
adminRouter.post('/stores', createStoreController);
adminRouter.get('/stores/:storeId', getStoreController);
adminRouter.get('/users', listUsersController);
adminRouter.post('/users', createUserController);
adminRouter.get('/users/:userId', getUserController);
