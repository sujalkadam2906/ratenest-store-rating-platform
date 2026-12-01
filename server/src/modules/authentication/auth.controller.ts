import type { Request, Response, NextFunction } from 'express';
import {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} from '../../lib/validation.js';
import {
  registerNormalUser,
  authenticateUser,
  updateUserPassword,
} from './auth.service.js';

export async function registerController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = registerSchema.parse(req.body);
    const user = await registerNormalUser(data);
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = loginSchema.parse(req.body);
    const user = await authenticateUser(data);

    await new Promise<void>((resolve, reject) => {
      req.session.regenerate((err) => {
        if (err) {
          reject(err);
          return;
        }
        req.session.userId = user.id;
        req.session.role = user.role;
        req.session.save((saveErr) => {
          if (saveErr) reject(saveErr);
          else resolve();
        });
      });
    });

    res.status(200).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function logoutController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    await new Promise<void>((resolve, reject) => {
      req.session.destroy((err) => {
        if (err) reject(err);
        else resolve();
      });
    });
    res.clearCookie('ratenest.sid');
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (err) {
    next(err);
  }
}

export function meController(req: Request, res: Response): void {
  res.status(200).json({ user: req.currentUser });
}

export async function changePasswordController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const data = changePasswordSchema.parse(req.body);
    await updateUserPassword(req.currentUser!.id, data.currentPassword, data.newPassword);
    res.status(200).json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
}
