import { Router } from 'express';
import { db } from '../config/db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { asyncHandler } from '../utils/http.js';
import { getSettings } from '../utils/settings.js';

const router = Router();
type Row = Record<string, unknown>;

// ---------- Public settings ----------

router.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const s = getSettings();
    res.json({ settings: s });
  })
);

router.post(
  '/contact',
  asyncHandler(async (req, res) => {
    const { name, phone, email, message } = req.body as {
      name?: string;
      phone?: string;
      email?: string;
      message?: string;
    };
    if (!name || !message) {
      res.status(400).json({ message: 'الاسم والرسالة مطلوبان' });
      return;
    }
    db.prepare('INSERT INTO notifications (title, message, type, link) VALUES (?,?,?,?)').run(
      'رسالة تواصل جديدة',
      `${name} (${phone || 'بدون رقم'}) — ${message}`,
      'contact',
      '/admin/notifications'
    );
    res.status(201).json({ ok: true });
  })
);

// ---------- Admin ----------

const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get(
  '/overview',
  asyncHandler(async (_req, res) => {
    const scalar = (sql: string, ...params: unknown[]) => (db.prepare(sql).get(...params) as { c: number }).c;
    const sum = (sql: string, ...params: unknown[]) => (db.prepare(sql).get(...params) as { s: number | null }).s || 0;

    const overview = {
      orders: scalar('SELECT COUNT(*) as c FROM orders'),
      ordersPending: scalar("SELECT COUNT(*) as c FROM orders WHERE status = 'pending'"),
      ordersInProgress: scalar("SELECT COUNT(*) as c FROM orders WHERE status IN ('confirmed','preparing','ready')"),
      ordersCompleted: scalar("SELECT COUNT(*) as c FROM orders WHERE status = 'delivered'"),
      revenue: sum("SELECT SUM(total) as s FROM orders WHERE status = 'delivered'"),
      requests: scalar('SELECT COUNT(*) as c FROM custom_requests'),
      requestsNew: scalar("SELECT COUNT(*) as c FROM custom_requests WHERE status = 'new'"),
      requestsInProgress: scalar("SELECT COUNT(*) as c FROM custom_requests WHERE status IN ('reviewing','accepted','designing','ready')"),
      requestsCompleted: scalar("SELECT COUNT(*) as c FROM custom_requests WHERE status = 'completed'"),
      products: scalar('SELECT COUNT(*) as c FROM products'),
      productsActive: scalar('SELECT COUNT(*) as c FROM products WHERE is_active = 1'),
      customers: scalar("SELECT COUNT(*) as c FROM users WHERE role = 'customer'"),
      portfolio: scalar('SELECT COUNT(*) as c FROM portfolio_items'),
    };

    const days = 14;
    const salesByDay: Array<{ date: string; orders: number; revenue: number }> = [];
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000).toISOString().slice(0, 10);
      const r = db
        .prepare("SELECT COUNT(*) as c, COALESCE(SUM(total),0) as s FROM orders WHERE date(created_at) = date(?) AND status != 'cancelled'")
        .get(d) as { c: number; s: number };
      salesByDay.push({ date: d, orders: r.c, revenue: r.s });
    }

    const ordersByStatus = db
      .prepare('SELECT status, COUNT(*) as c FROM orders GROUP BY status')
      .all() as Row[];
    const requestsByStatus = db
      .prepare('SELECT status, COUNT(*) as c FROM custom_requests GROUP BY status')
      .all() as Row[];

    const recentOrders = db.prepare('SELECT * FROM orders ORDER BY created_at DESC LIMIT 5').all() as Row[];
    const recentRequests = db.prepare('SELECT * FROM custom_requests ORDER BY created_at DESC LIMIT 5').all() as Row[];

    res.json({ overview, salesByDay, ordersByStatus, requestsByStatus, recentOrders, recentRequests });
  })
);

adminRouter.get(
  '/notifications',
  asyncHandler(async (_req, res) => {
    const rows = db.prepare('SELECT * FROM notifications WHERE user_id IS NULL ORDER BY created_at DESC LIMIT 40').all() as Row[];
    const unread = (db.prepare('SELECT COUNT(*) as c FROM notifications WHERE user_id IS NULL AND is_read = 0').get() as { c: number }).c;
    res.json({ notifications: rows, unread });
  })
);

adminRouter.patch(
  '/notifications/:id/read',
  asyncHandler(async (req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE id = ?').run(req.params.id);
    res.json({ ok: true });
  })
);

adminRouter.patch(
  '/notifications/read-all',
  asyncHandler(async (_req, res) => {
    db.prepare('UPDATE notifications SET is_read = 1 WHERE user_id IS NULL').run();
    res.json({ ok: true });
  })
);

adminRouter.patch(
  '/settings',
  asyncHandler(async (req, res) => {
    const allowed = [
      'store_name', 'store_tagline', 'store_description', 'phone', 'whatsapp', 'email',
      'address', 'hours', 'instagram', 'twitter', 'facebook', 'tiktok', 'announcement',
    ];
    const body = req.body as Record<string, unknown>;
    const stmt = db.prepare(
      `INSERT INTO settings (key, value) VALUES (?,?) ON CONFLICT(key) DO UPDATE SET value = excluded.value`
    );
    for (const key of allowed) {
      if (body[key] !== undefined) stmt.run(key, String(body[key]));
    }
    res.json({ settings: getSettings() });
  })
);

router.use('/admin', adminRouter);

export default router;
