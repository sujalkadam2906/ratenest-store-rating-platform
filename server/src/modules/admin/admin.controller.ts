import type { Request, Response, NextFunction } from 'express';
import { createStoreSchema, createUserSchema } from '../../lib/validation.js';
import {
  getAdminDashboardStats,
  listAdminStores,
  createStore,
  getAdminStoreById,
  listAdminUsers,
  createAdminUser,
  getAdminUserById,
} from './admin.service.js';

export async function dashboardController(
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const stats = await getAdminDashboardStats();
    res.status(200).json(stats);
  } catch (err) {
    next(err);
  }
}

export async function listStoresController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await listAdminStores(req.query as Record<string, unknown>);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function createStoreController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = createStoreSchema.parse(req.body);
    const store = await createStore(data);
    res.status(201).json({ store });
  } catch (err) {
    next(err);
  }
}

export async function getStoreController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const storeId = String(req.params.storeId);
    const store = await getAdminStoreById(storeId);
    res.status(200).json({ store });
  } catch (err) {
    next(err);
  }
}

export async function listUsersController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await listAdminUsers(req.query as Record<string, unknown>);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function createUserController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = createUserSchema.parse(req.body);
    const user = await createAdminUser({
      ...data,
      storeId: data.storeId || undefined,
    });
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function getUserController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const userId = String(req.params.userId);
    const user = await getAdminUserById(userId);
    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
}
