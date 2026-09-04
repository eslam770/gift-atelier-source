import { Router } from 'express';
import { z } from 'zod';
import { db } from '../config/db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/http.js';
import { getRequestPagination } from '../utils/settings.js';
import { slugify } from '../utils/slug.js';

const router = Router();

type Row = Record<string, unknown>;

const productSchema = z.object({
  name: z.string().min(2, 'اسم المنتج مطلوب'),
  description: z.string().default(''),
  details: z.string().optional(),
  price: z.coerce.number().min(0, 'السعر غير صالح'),
  old_price: z.coerce.number().min(0).optional().nullable(),
  images: z.array(z.string()).default([]),
  category_id: z.coerce.number().optional().nullable(),
  stock: z.coerce.number().int().min(0).default(0),
  is_active: z.boolean().default(true),
  is_featured: z.boolean().default(false),
});

const categorySchema = z.object({
  name: z.string().min(2, 'اسم التصنيف مطلوب'),
  description: z.string().optional(),
  image: z.string().optional(),
  icon: z.string().optional(),
  sort_order: z.coerce.number().int().default(0),
  is_active: z.boolean().default(true),
});

function parseProduct(row: Row) {
  return { ...row, images: JSON.parse((row.images as string) || '[]') };
}

const PRODUCT_SELECT = `
  SELECT p.*, c.name as category_name, c.slug as category_slug
  FROM products p LEFT JOIN categories c ON c.id = p.category_id
`;

// ---------- Public catalog ----------

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const rows = db
      .prepare('SELECT * FROM categories WHERE is_active = 1 ORDER BY sort_order, name')
      .all() as Row[];
    res.json({ categories: rows });
  })
);

router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getRequestPagination(req);
    const { category, search, sort, featured, min, max } = req.query;

    const where: string[] = ['p.is_active = 1'];
    const params: unknown[] = [];

    if (category) {
      where.push('c.slug = ?');
      params.push(category);
    }
    if (search) {
      where.push('(p.name LIKE ? OR p.description LIKE ? OR c.name LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (featured === 'true') where.push('p.is_featured = 1');
    if (min) {
      where.push('p.price >= ?');
      params.push(Number(min));
    }
    if (max) {
      where.push('p.price <= ?');
      params.push(Number(max));
    }

    const orderBy =
      sort === 'price_asc'
        ? 'p.price ASC'
        : sort === 'price_desc'
          ? 'p.price DESC'
          : sort === 'newest'
            ? 'p.created_at DESC'
            : 'p.created_at DESC';

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = (
      db
        .prepare(`SELECT COUNT(*) as c FROM products p LEFT JOIN categories c ON c.id = p.category_id ${whereSql}`)
        .get(...params) as { c: number }
    ).c;

    const rows = db
      .prepare(
        `${PRODUCT_SELECT} ${whereSql} ORDER BY ${orderBy} LIMIT ? OFFSET ?`
      )
      .all(...params, limit, offset) as Row[];

    res.json({ products: rows.map(parseProduct), total, page, limit, pages: Math.ceil(total / limit) });
  })
);

router.get(
  '/products/featured',
  asyncHandler(async (_req, res) => {
    const rows = db
      .prepare(`${PRODUCT_SELECT} WHERE p.is_active = 1 AND p.is_featured = 1 ORDER BY p.created_at DESC LIMIT 8`)
      .all() as Row[];
    res.json({ products: rows.map(parseProduct) });
  })
);

router.get(
  '/products/:slug',
  asyncHandler(async (req, res) => {
    const row = db.prepare(`${PRODUCT_SELECT} WHERE p.slug = ? AND p.is_active = 1`).get(req.params.slug) as Row | undefined;
    if (!row) throw new AppError(404, 'المنتج غير موجود');
    res.json({ product: parseProduct(row) });
  })
);

router.get(
  '/products/:slug/related',
  asyncHandler(async (req, res) => {
    const row = db.prepare('SELECT * FROM products WHERE slug = ?').get(req.params.slug) as Row | undefined;
    if (!row) return res.json({ products: [] });
    const rows = db
      .prepare(
        `${PRODUCT_SELECT} WHERE p.is_active = 1 AND p.id != ? AND (p.category_id = ? OR p.is_featured = 1) ORDER BY p.created_at DESC LIMIT 4`
      )
      .all(row.id, row.category_id ?? null) as Row[];
    res.json({ products: rows.map(parseProduct) });
  })
);

// ---------- Admin: products ----------

const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get(
  '/products',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getRequestPagination(req);
    const { search, category, status } = req.query;
    const where: string[] = [];
    const params: unknown[] = [];
    if (search) {
      where.push('p.name LIKE ?');
      params.push(`%${search}%`);
    }
    if (category) {
      where.push('p.category_id = ?');
      params.push(Number(category));
    }
    if (status === 'active') where.push('p.is_active = 1');
    if (status === 'hidden') where.push('p.is_active = 0');
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = (
      db.prepare(`SELECT COUNT(*) as c FROM products p ${whereSql}`).get(...params) as { c: number }
    ).c;
    const rows = db
      .prepare(`${PRODUCT_SELECT} ${whereSql} ORDER BY p.created_at DESC LIMIT ? OFFSET ?`)
      .all(...params, limit, offset) as Row[];
    res.json({ products: rows.map(parseProduct), total, page, pages: Math.ceil(total / limit) });
  })
);

adminRouter.get(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const row = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(req.params.id) as Row | undefined;
    if (!row) throw new AppError(404, 'المنتج غير موجود');
    res.json({ product: parseProduct(row) });
  })
);

adminRouter.post(
  '/products',
  asyncHandler(async (req, res) => {
    const data = productSchema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const d = data.data;
    const result = db
      .prepare(
        `INSERT INTO products (name, slug, description, details, price, old_price, images, category_id, stock, is_active, is_featured)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)`
      )
      .run(
        d.name,
        slugify(d.name) + '-' + Date.now().toString(36),
        d.description,
        d.details || null,
        d.price,
        d.old_price || null,
        JSON.stringify(d.images),
        d.category_id || null,
        d.stock,
        d.is_active ? 1 : 0,
        d.is_featured ? 1 : 0
      );
    const row = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(result.lastInsertRowid) as Row;
    res.status(201).json({ product: parseProduct(row) });
  })
);

adminRouter.put(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const data = productSchema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const d = data.data;
    const exists = db.prepare('SELECT id FROM products WHERE id = ?').get(req.params.id);
    if (!exists) throw new AppError(404, 'المنتج غير موجود');
    db.prepare(
      `UPDATE products SET name=?, description=?, details=?, price=?, old_price=?, images=?, category_id=?, stock=?, is_active=?, is_featured=?, updated_at=datetime('now') WHERE id=?`
    ).run(
      d.name,
      d.description,
      d.details || null,
      d.price,
      d.old_price || null,
      JSON.stringify(d.images),
      d.category_id || null,
      d.stock,
      d.is_active ? 1 : 0,
      d.is_featured ? 1 : 0,
      req.params.id
    );
    const row = db.prepare(`${PRODUCT_SELECT} WHERE p.id = ?`).get(req.params.id) as Row;
    res.json({ product: parseProduct(row) });
  })
);

adminRouter.patch(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const { is_active, is_featured, stock } = req.body as { is_active?: boolean; is_featured?: boolean; stock?: number };
    const cur = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id) as Row | undefined;
    if (!cur) throw new AppError(404, 'المنتج غير موجود');
    db.prepare(
      `UPDATE products SET is_active=?, is_featured=?, stock=?, updated_at=datetime('now') WHERE id=?`
    ).run(
      is_active === undefined ? (cur.is_active as number) : is_active ? 1 : 0,
      is_featured === undefined ? (cur.is_featured as number) : is_featured ? 1 : 0,
      stock === undefined ? (cur.stock as number) : Number(stock),
      req.params.id
    );
    res.json({ ok: true });
  })
);

adminRouter.delete('/products/:id', (req, res) => {
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

// ---------- Admin: categories ----------

adminRouter.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const rows = db
      .prepare(
        `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) as product_count
         FROM categories c ORDER BY c.sort_order, c.name`
      )
      .all() as Row[];
    res.json({ categories: rows });
  })
);

adminRouter.post(
  '/categories',
  asyncHandler(async (req, res) => {
    const data = categorySchema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const d = data.data;
    const result = db
      .prepare(
        `INSERT INTO categories (name, slug, description, image, icon, sort_order, is_active) VALUES (?,?,?,?,?,?,?)`
      )
      .run(
        d.name,
        slugify(d.name) + '-' + Date.now().toString(36),
        d.description || null,
        d.image || null,
        d.icon || 'gift',
        d.sort_order,
        d.is_active ? 1 : 0
      );
    res.status(201).json({ category: db.prepare('SELECT * FROM categories WHERE id = ?').get(result.lastInsertRowid) });
  })
);

adminRouter.put(
  '/categories/:id',
  asyncHandler(async (req, res) => {
    const data = categorySchema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const d = data.data;
    const exists = db.prepare('SELECT id FROM categories WHERE id = ?').get(req.params.id);
    if (!exists) throw new AppError(404, 'التصنيف غير موجود');
    db.prepare(
      `UPDATE categories SET name=?, description=?, image=?, icon=?, sort_order=?, is_active=? WHERE id=?`
    ).run(d.name, d.description || null, d.image || null, d.icon || 'gift', d.sort_order, d.is_active ? 1 : 0, req.params.id);
    res.json({ category: db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id) });
  })
);

adminRouter.patch(
  '/categories/:id',
  asyncHandler(async (req, res) => {
    const { sort_order, is_active } = req.body as { sort_order?: number; is_active?: boolean };
    if (sort_order !== undefined) {
      db.prepare('UPDATE categories SET sort_order = ? WHERE id = ?').run(Number(sort_order), req.params.id);
    }
    if (is_active !== undefined) {
      db.prepare('UPDATE categories SET is_active = ? WHERE id = ?').run(is_active ? 1 : 0, req.params.id);
    }
    res.json({ ok: true });
  })
);

adminRouter.delete('/categories/:id', (req, res) => {
  db.prepare('DELETE FROM categories WHERE id = ?').run(req.params.id);
  res.json({ ok: true });
});

router.use('/admin', adminRouter);

export default router;
