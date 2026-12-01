import type { Request, Response, NextFunction } from 'express';
import { submitRatingSchema } from '../../lib/validation.js';
import { listStoresForNormalUser, upsertMyStoreRating } from './stores.service.js';

export async function listStoresController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const result = await listStoresForNormalUser(
      req.currentUser!.id,
      req.query as Record<string, unknown>,
    );
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}

export async function upsertMyRatingController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const storeId = String(req.params.storeId);
    const { score } = submitRatingSchema.parse(req.body);
    const result = await upsertMyStoreRating(req.currentUser!.id, storeId, score);
    res.status(200).json(result);
  } catch (err) {
    next(err);
  }
}
