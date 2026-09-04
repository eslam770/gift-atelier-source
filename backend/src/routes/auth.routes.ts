import bcrypt from 'bcryptjs';
import { Router } from 'express';
import { z } from 'zod';
import { db } from '../config/db.js';
import { requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/http.js';
import { AUTH_COOKIE, signToken } from '../utils/token.js';

const router = Router();

const registerSchema = z.object({
  name: z.string().min(2, 'الاسم مطلوب'),
  email: z.string().email('بريد إلكتروني غير صالح'),
  phone: z.string().optional(),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
});

const loginSchema = z.object({
  email: z.string().email('بريد إلكتروني غير صالح'),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
});

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const data = registerSchema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const { name, email, phone, password } = data.data;

    const exists = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
    if (exists) throw new AppError(409, 'البريد الإلكتروني مسجل مسبقاً');

    const hash = bcrypt.hashSync(password, 10);
    const result = db
      .prepare('INSERT INTO users (name, email, phone, password_hash) VALUES (?,?,?,?)')
      .run(name, email.toLowerCase(), phone || null, hash);

    const user = db.prepare('SELECT id, name, email, phone, role FROM users WHERE id = ?').get(result.lastInsertRowid);
    const token = signToken({ userId: (user as { id: number }).id, role: (user as { role: string }).role });
    res.cookie(AUTH_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 7 * 86400000,
      path: '/',
    });
    res.status(201).json({ user });
  })
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const data = loginSchema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const { email, password } = data.data;

    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user) throw new AppError(401, 'بيانات الدخول غير صحيحة');
    const ok = bcrypt.compareSync(password, (user as { password_hash: string }).password_hash);
    if (!ok) throw new AppError(401, 'بيانات الدخول غير صحيحة');

    const safe = db
      .prepare('SELECT id, name, email, phone, role FROM users WHERE id = ?')
      .get((user as { id: number }).id) as { id: number; name: string; email: string; phone: string | null; role: string };
    const token = signToken({ userId: safe.id, role: safe.role });
    res.cookie(AUTH_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: false,
      maxAge: 7 * 86400000,
      path: '/',
    });
    res.json({ user: safe });
  })
);

router.post('/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE, { path: '/' });
  res.json({ ok: true });
});

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = db
      .prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?')
      .get(req.user!.userId);
    if (!user) throw new AppError(404, 'المستخدم غير موجود');
    res.json({ user });
  })
);

export default router;
