import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import path from 'path';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/error.js';
import accountRoutes from './routes/account.routes.js';
import adminRoutes from './routes/admin.routes.js';
import authRoutes from './routes/auth.routes.js';
import catalogRoutes from './routes/catalog.routes.js';
import customRequestRoutes from './routes/custom-requests.routes.js';
import orderRoutes from './routes/orders.routes.js';
import portfolioRoutes from './routes/portfolio.routes.js';
import uploadRoutes from './routes/upload.routes.js';

export function createApp(): express.Express {
  const app = express();

  app.set('trust proxy', 1);
  app.use(cors({ origin: true, credentials: true }));
  app.use(express.json({ limit: '5mb' }));
  app.use(cookieParser());

  app.use('/uploads', express.static(env.UPLOAD_DIR, { maxAge: '7d' }));

  app.get('/api/health', (_req, res) => res.json({ ok: true, name: 'gift-atelier-api' }));

  app.use('/api/auth', authRoutes);
  app.use('/api', catalogRoutes);
  app.use('/api', portfolioRoutes);
  app.use('/api', customRequestRoutes);
  app.use('/api', orderRoutes);
  app.use('/api/account', accountRoutes);
  app.use('/api', adminRoutes);
  app.use('/api/upload', uploadRoutes);

  app.use('/api', notFound);
  app.use(errorHandler);

  return app;
}
