import type { Request, Response, NextFunction } from 'express';
import { getOwnerDashboard, listOwnerRatings } from './owner.service.js';

export async function ownerDashboardController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await getOwnerDashboard(req.currentUser!.id);
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}

export async function ownerRatingsController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = await listOwnerRatings(
      req.currentUser!.id,
      req.query as Record<string, unknown>,
    );
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
}
