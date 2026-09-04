import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { db } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/http.js';

const router = Router();
type Row = Record<string, unknown>;

router.use(requireAuth);

router.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const rows = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(req.user!.userId) as Row[];
    const orders = rows.map((row) => ({
      ...row,
      items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(row.id as number),
    }));
    res.json({ orders });
  })
);

router.get(
  '/orders/:number',
  asyncHandler(async (req, res) => {
    const row = db.prepare('SELECT * FROM orders WHERE order_number = ? AND user_id = ?').get(req.params.number, req.user!.userId) as Row | undefined;
    if (!row) throw new AppError(404, 'الطلب غير موجود');
    res.json({ order: { ...row, items: db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(row.id as number) } });
  })
);

router.get(
  '/requests',
  asyncHandler(async (req, res) => {
    const rows = db.prepare('SELECT * FROM custom_requests WHERE user_id = ? ORDER BY created_at DESC').all(req.user!.userId) as Row[];
    const requests = rows.map((row) => ({
      ...row,
      files: db.prepare('SELECT * FROM custom_request_files WHERE custom_request_id = ?').all(row.id as number),
    }));
    res.json({ requests });
  })
);

router.get(
  '/requests/:number',
  asyncHandler(async (req, res) => {
    const row = db.prepare('SELECT * FROM custom_requests WHERE request_number = ? AND user_id = ?').get(req.params.number, req.user!.userId) as Row | undefined;
    if (!row) throw new AppError(404, 'الطلب غير موجود');
    res.json({ request: { ...row, files: db.prepare('SELECT * FROM custom_request_files WHERE custom_request_id = ?').all(row.id as number) } });
  })
);

const profileSchema = z.object({
  name: z.string().min(2, 'الاسم مطلوب'),
  phone: z.string().optional(),
  email: z.string().email('بريد غير صالح'),
});

router.patch(
  '/profile',
  asyncHandler(async (req, res) => {
    const data = profileSchema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const { name, phone, email } = data.data;
    const exists = db.prepare('SELECT id FROM users WHERE email = ? AND id != ?').get(email.toLowerCase(), req.user!.userId);
    if (exists) throw new AppError(409, 'البريد مسجل مسبقاً');
    db.prepare('UPDATE users SET name = ?, phone = ?, email = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
      name,
      phone || null,
      email.toLowerCase(),
      req.user!.userId
    );
    res.json({ user: db.prepare('SELECT id, name, email, phone, role FROM users WHERE id = ?').get(req.user!.userId) });
  })
);

router.post(
  '/password',
  asyncHandler(async (req, res) => {
    const schema = z.object({
      current: z.string().min(1, 'كلمة المرور الحالية مطلوبة'),
      next: z.string().min(6, 'كلمة المرور الجديدة 6 أحرف على الأقل'),
    });
    const data = schema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user!.userId) as Row | undefined;
    const ok = user && bcrypt.compareSync(data.data.current, (user.password_hash as string) || '');
    if (!ok) throw new AppError(400, 'كلمة المرور الحالية غير صحيحة');
    db.prepare('UPDATE users SET password_hash = ?, updated_at = datetime(\'now\') WHERE id = ?').run(
      bcrypt.hashSync(data.data.next, 10),
      req.user!.userId
    );
    res.json({ ok: true });
  })
);

router.get(
  '/notifications',
  asyncHandler(async (req, res) => {
    const rows = db.prepare('SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30').all(req.user!.userId) as Row[];
    const unread = (db.prepare('SELECT COUNT(*) as c FROM notifications WHERE user_id = ? AND is_read = 0').get(req.user!.userId) as { c: number }).c;
    res.json({ notifications: rows, unread });
  })
);

router.patch(
  '/notifications/:id/read',
  asyncHandler(async (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ? AND user_id = ?').run(req.params.id, req.user!.userId);
    res.json({ ok: true });
  })
);

router.patch(
  '/notifications/read-all',
  asyncHandler(async (_req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id = ?').run(_req.user!.userId);
    res.json({ ok: true });
  })
);

export default router;
