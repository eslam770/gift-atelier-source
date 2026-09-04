import { Router } from 'express';
import { z } from 'zod';
import { db } from '../config/db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/http.js';
import { getRequestPagination } from '../utils/settings.js';

const router = Router();
type Row = Record<string, unknown>;

const itemSchema = z.object({
  title: z.string().min(2, 'العنوان مطلوب'),
  description: z.string().optional(),
  category: z.string().optional(),
  images: z.array(z.string()).default([]),
  is_active: z.boolean().default(true),
});

function parseItem(row: Row) {
  return { ...row, images: JSON.parse((row.images as string) || '[]') };
}

router.get(
  '/portfolio',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getRequestPagination(req);
    const { category, search } = req.query;
    const where: string[] = ['is_active = 1'];
    const params: unknown[] = [];
    if (category) {
      where.push('category = ?');
      params.push(category);
    }
    if (search) {
      where.push('(title LIKE ? OR description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`);
    }
    const whereSql = `WHERE ${where.join(' AND ')}`;
    const total = (db.prepare(`SELECT COUNT(*) as c FROM portfolio_items ${whereSql}`).get(...params) as { c: number }).c;
    const rows = db
      .prepare(`SELECT * FROM portfolio_items ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`)
      .all(...params, limit, offset) as Row[];
    res.json({ items: rows.map(parseItem), total, page, pages: Math.ceil(total / limit) });
  })
);

router.get(
  '/portfolio/categories',
  asyncHandler(async (_req, res) => {
    const rows = db.prepare('SELECT DISTINCT category FROM portfolio_items WHERE is_active = 1 AND category IS NOT NULL').all() as Row[];
    res.json({ categories: rows.map((r) => r.category).filter(Boolean) });
  })
);

const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get(
  '/portfolio',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getRequestPagination(req);
    const total = (db.prepare('SELECT COUNT(*) as c FROM portfolio_items').get() as { c: number }).c;
    const rows = db.prepare('SELECT * FROM portfolio_items ORDER BY created_at DESC LIMIT ? OFFSET ?').all(limit, offset) as Row[];
    res.json({ items: rows.map(parseItem), total, page, pages: Math.ceil(total / limit) });
  })
);

adminRouter.get(
  '/portfolio/:id',
  asyncHandler(async (req, res) => {
    const row = db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(req.params.id) as Row | undefined;
    if (!row) throw new AppError(404, 'العمل غير موجود');
    res.json({ item: parseItem(row) });
  })
);

adminRouter.post(
  '/portfolio',
  asyncHandler(async (req, res) => {
    const data = itemSchema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const d = data.data;
    const result = db
      .prepare('INSERT INTO portfolio_items (title, description, category, images, is_active) VALUES (?,?,?,?,?)')
      .run(d.title, d.description || null, d.category || null, JSON.stringify(d.images), d.is_active ? 1 : 0);
    res.status(201).json({ item: parseItem(db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(result.lastInsertRowid) as Row) });
  })
);

adminRouter.put(
  '/portfolio/:id',
  asyncHandler(async (req, res) => {
    const data = itemSchema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const d = data.data;
    const exists = db.prepare('SELECT id FROM portfolio_items WHERE id = ?').get(req.params.id);
    if (!exists) throw new AppError(404, 'العمل غير موجود');
    db.prepare('UPDATE portfolio_items SET title=?, description=?, category=?, images=?, is_active=? WHERE id=?').run(
      d.title,
      d.description || null,
      d.category || null,
      JSON.stringify(d.images),
      d.is_active ? 1 : 0,
      req.params.id
    );
    res.json({ item: parseItem(db.prepare('SELECT * FROM portfolio_items WHERE id = ?').get(req.params.id) as Row) });
  })
);

adminRouter.patch(
  '/portfolio/:id',
  asyncHandler(async (req, res) => {
    const { is_active } = req.body as { is_active?: boolean };
    if (is_active !== undefined) {
      db.prepare('UPDATE portfolio_items SET is_active = ? WHERE id = ?').run(is_active ? 1 : 0, req.params.id);
    }
    res.json({ ok: true });
  })
);

adminRouter.delete('/portfolio/:id', (req, res) => {
  db.prepare('DELETE FROM portfolio_items WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

router.use('/admin', adminRouter);

export default router;
