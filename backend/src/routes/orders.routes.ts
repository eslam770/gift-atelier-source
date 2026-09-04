import { Router } from 'express';
import { nanoid } from 'nanoid';
import { z } from 'zod';
import { db } from '../config/db.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';
import { AppError, asyncHandler } from '../utils/http.js';
import { getRequestPagination } from '../utils/settings.js';

const router = Router();
type Row = Record<string, unknown>;

const ORDER_STATUSES = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];

const orderSchema = z.object({
  customerName: z.string().min(2, 'الاسم مطلوب'),
  customerPhone: z.string().min(6, 'رقم الهاتف مطلوب'),
  customerEmail: z.string().email('بريد غير صالح').optional().or(z.literal('')),
  address: z.string().min(4, 'العنوان مطلوب'),
  notes: z.string().optional(),
  items: z.array(z.object({ productId: z.number(), quantity: z.number().int().min(1) })).min(1, 'أضف منتجاً واحداً على الأقل'),
});

function parseOrder(row: Row) {
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?').all(row.id as number) as Row[];
  return { ...row, items };
}

function notifyAdmin(title: string, message: string, link: string) {
  db.prepare('INSERT INTO notifications (title, message, type, link) VALUES (?,?,?,?)').run(title, message, 'order', link);
}

// ---------- Public ----------

router.post(
  '/orders',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const data = orderSchema.safeParse(req.body);
    if (!data.success) throw new AppError(400, data.error.issues[0].message);
    const d = data.data;

    const orderNumber = 'ORD-' + nanoid(8).toUpperCase();
    const tx = db.transaction(() => {
      const productRows: Array<Row & { price: number; name: string; qty: number }> = [];
      for (const item of d.items) {
        const p = db.prepare('SELECT * FROM products WHERE id = ? AND is_active = 1').get(item.productId) as (Row & { price: number; name: string }) | undefined;
        if (!p) throw new AppError(400, `المنتج رقم ${item.productId} غير متوفر`);
        productRows.push({ ...p, qty: item.quantity });
      }
      const itemsTotal = productRows.reduce((s, p) => s + p.price * p.qty, 0);
      const shipping = itemsTotal > 300 ? 0 : 25;
      const total = itemsTotal + shipping;

      const result = db
        .prepare(
          `INSERT INTO orders (order_number, user_id, customer_name, customer_phone, customer_email, address, notes, items_total, shipping_fee, total, status)
           VALUES (?,?,?,?,?,?,?,?,?,?,?)`
        )
        .run(
          orderNumber,
          req.user?.userId || null,
          d.customerName,
          d.customerPhone,
          d.customerEmail || null,
          d.address,
          d.notes || null,
          itemsTotal,
          shipping,
          total,
          'pending'
        );
      const insItem = db.prepare(
        'INSERT INTO order_items (order_id, product_id, product_name, price, quantity) VALUES (?,?,?,?,?)'
      );
      productRows.forEach((p) => insItem.run(result.lastInsertRowid, p.id, p.name, p.price, p.qty));
      db.prepare('UPDATE products SET stock = stock - ? WHERE id = ?').run(0, 0); // no-op kept for clarity
      productRows.forEach((p) => db.prepare('UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?').run(p.qty, p.id));

      const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(result.lastInsertRowid) as Row;
      return { order, total };
    });

    const { order, total } = tx();
    notifyAdmin('طلب جديد', `وصل طلب جديد من ${d.customerName} بقيمة ${total} ريال.`, '/admin/orders');
    res.status(201).json({ order: parseOrder(order) });
  })
);

router.get(
  '/orders/track',
  asyncHandler(async (req, res) => {
    const { number, phone } = req.query;
    if (!number) throw new AppError(400, 'رقم الطلب مطلوب');
    const row = db.prepare('SELECT * FROM orders WHERE order_number = ?').get(number) as Row | undefined;
    if (!row) throw new AppError(404, 'الطلب غير موجود');
    if (phone && (row.customer_phone as string) !== phone) throw new AppError(403, 'رقم الهاتف غير مطابق للطلب');
    res.json({ order: parseOrder(row) });
  })
);

// ---------- Admin ----------

const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getRequestPagination(req);
    const { status, search } = req.query;
    const where: string[] = [];
    const params: unknown[] = [];
    if (status && ORDER_STATUSES.includes(status as string)) {
      where.push('o.status = ?');
      params.push(status);
    }
    if (search) {
      where.push('(o.order_number LIKE ? OR o.customer_name LIKE ? OR o.customer_phone LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = (db.prepare(`SELECT COUNT(*) as c FROM orders o ${whereSql}`).get(...params) as { c: number }).c;
    const rows = db
      .prepare(`SELECT o.*, (SELECT COUNT(*) FROM order_items oi WHERE oi.order_id = o.id) as item_count FROM orders o ${whereSql} ORDER BY o.created_at DESC LIMIT ? OFFSET ?`)
      .all(...params, limit, offset) as Row[];
    res.json({ orders: rows, total, page, pages: Math.ceil(total / limit) });
  })
);

adminRouter.get(
  '/orders/:id',
  asyncHandler(async (req, res) => {
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as Row | undefined;
    if (!row) throw new AppError(404, 'الطلب غير موجود');
    res.json({ order: parseOrder(row) });
  })
);

adminRouter.patch(
  '/orders/:id/status',
  asyncHandler(async (req, res) => {
    const { status } = req.body as { status?: string };
    if (!status || !ORDER_STATUSES.includes(status)) throw new AppError(400, 'حالة غير صالحة');
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id) as Row | undefined;
    if (!row) throw new AppError(404, 'الطلب غير موجود');
    db.prepare(`UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(status, req.params.id);
    const label: Record<string, string> = {
      pending: 'قيد الانتظار', confirmed: 'مؤكد', preparing: 'قيد التجهيز', ready: 'جاهز للاستلام', delivered: 'تم التسليم', cancelled: 'ملغي',
    };
    if (row.user_id) {
      db.prepare('INSERT INTO notifications (user_id, title, message, type, link) VALUES (?,?,?,?,?)').run(
        row.user_id,
        'تم تحديث حالة طلبك',
        `حالة طلبك ${row.order_number} أصبحت: ${label[status]}`,
        'status',
        `/account/orders/${row.order_number}`
      );
    }
    res.json({ ok: true, status });
  })
);

router.use('/admin', adminRouter);

export default router;
