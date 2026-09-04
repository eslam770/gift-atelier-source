import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/http.js';
import { verifyToken, type AuthPayload } from '../utils/token.js';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: AuthPayload;
    }
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.gift_atelier_token || req.headers.authorization?.replace('Bearer ', '');
  const payload = token ? verifyToken(token) : null;
  if (!payload) {
    next(new AppError(401, 'الرجاء تسجيل الدخول أولاً'));
    return;
  }
  req.user = payload;
  next();
}

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  if (!req.user || req.user.role !== 'admin') {
    next(new AppError(403, 'غير مصرح لك بالوصول إلى هذه الصفحة'));
    return;
  }
  next();
}

export function optionalAuth(req: Request, _res: Response, next: NextFunction): void {
  const token = req.cookies?.gift_atelier_token || req.headers.authorization?.replace('Bearer ', '');
  if (token) {
    const payload = verifyToken(token);
    if (payload) req.user = payload;
  }
  next();
}
