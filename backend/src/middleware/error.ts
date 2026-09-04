import type { NextFunction, Request, Response } from 'express';
import { AppError } from '../utils/http.js';

export function notFound(_req: Request, _res: Response, next: NextFunction): void {
  next(new AppError(404, 'المسار غير موجود'));
}

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  let status = 500;
  let message = 'حدث خطأ غير متوقع، حاول مجدداً لاحقاً';
  if (err instanceof AppError) {
    status = err.statusCode;
    message = err.message;
  } else if (err instanceof Error) {
    message = err.message;
  }
  console.error('[error]', err);
  res.status(status).json({ message });
}
