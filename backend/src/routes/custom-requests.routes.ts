import { Router } from 'express';
import { nanoid } from 'nanoid';
import { db } from '../config/db.js';
import { optionalAuth, requireAdmin, requireAuth } from '../middleware/auth.js';
import { handleMulterError, upload } from '../middleware/upload.js';
import { AppError, asyncHandler } from '../utils/http.js';
import { getRequestPagination } from '../utils/settings.js';

const router = Router();
type Row = Record<string, unknown>;

const STATUSES = ['new', 'reviewing', 'accepted', 'designing', 'ready', 'completed', 'rejected', 'cancelled', 'info_needed'];

function parseFiles(customRequestId: number) {
  return db.prepare('SELECT * FROM custom_request_files WHERE custom_request_id = ?').all(customRequestId) as Row[];
}

function parseRequest(row: Row) {
  return {
    ...row,
    files: parseFiles(row.id as number),
    budget: row.budget as number | null,
    quantity: row.quantity as number,
  };
}

function createNotification(userId: number | null, title: string, message: string, type: string, link?: string) {
  if (!userId) return;
  db.prepare('INSERT INTO notifications (user_id, title, message, type, link) VALUES (?,?,?,?,?)').run(
    userId,
    title,
    message,
    type,
    link || null
  );
}

// ---------- Public: create + track ----------

router.post(
  '/custom-requests',
  optionalAuth,
  upload.array('files', 8),
  handleMulterError,
  asyncHandler(async (req, res) => {
    const b = req.body as Record<string, string>;
    const required = ['customerName', 'phone', 'idea'];
    for (const field of required) {
      if (!b[field] || !b[field].trim()) throw new AppError(400, `حقل ${field} مطلوب`);
    }
    const requestNumber = 'REQ-' + nanoid(8).toUpperCase();
    const files = (req.files as Express.Multer.File[] | undefined) || [];

    const result = db
      .prepare(
        `INSERT INTO custom_requests (request_number, user_id, customer_name, phone, email, occasion, gift_type, budget, quantity, deadline, idea, colors, inscription_text, recipient_name, notes, status)
         VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,'new')`
      )
      .run(
        requestNumber,
        req.user?.userId || null,
        b.customerName,
        b.phone,
        b.email || null,
        b.occasion || null,
        b.giftType || null,
        b.budget ? Number(b.budget) : null,
        Number(b.quantity || 1),
        b.deadline || null,
        b.idea,
        b.colors || null,
        b.inscriptionText || null,
        b.recipientName || null,
        b.notes || null
      );

    const insFile = db.prepare(
      'INSERT INTO custom_request_files (custom_request_id, filename, path, mime_type, size) VALUES (?,?,?,?,?)'
    );
    files.forEach((f) =>
      insFile.run(result.lastInsertRowid, f.originalname, `/uploads/${f.filename}`, f.mimetype, f.size)
    );

    createNotification(
      req.user?.userId || null,
      'تم استلام طلبك',
      `طلبك ${requestNumber} قيد المراجعة، سنتواصل معك قريباً.`,
      'success'
    );
    db.prepare(
      `INSERT INTO notifications (title, message, type, link) VALUES (?,?,?,?)`
    ).run('طلب تصميم جديد', `وصل طلب مخصص جديد من ${b.customerName} (${requestNumber}).`, 'custom_request', '/admin/requests');

    const row = db.prepare('SELECT * FROM custom_requests WHERE id = ?').get(result.lastInsertRowid) as Row;
    res.status(201).json({ request: parseRequest(row) });
  })
);

router.get(
  '/custom-requests/track',
  asyncHandler(async (req, res) => {
    const { number, phone } = req.query;
    if (!number) throw new AppError(400, 'رقم الطلب مطلوب');
    const row = db.prepare('SELECT * FROM custom_requests WHERE request_number = ?').get(number) as Row | undefined;
    if (!row) throw new AppError(404, 'الطلب غير موجود');
    if (phone && (row.phone as string) !== phone) throw new AppError(403, 'رقم الهاتف غير مطابق للطلب');
    res.json({ request: parseRequest(row) });
  })
);

// ---------- Admin ----------

const adminRouter = Router();
adminRouter.use(requireAuth, requireAdmin);

adminRouter.get(
  '/custom-requests',
  asyncHandler(async (req, res) => {
    const { page, limit, offset } = getRequestPagination(req);
    const { status, search } = req.query;
    const where: string[] = [];
    const params: unknown[] = [];
    if (status && STATUSES.includes(status as string)) {
      where.push('status = ?');
      params.push(status);
    }
    if (search) {
      where.push('(request_number LIKE ? OR customer_name LIKE ? OR phone LIKE ? OR idea LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`, `%${search}%`);
    }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const total = (db.prepare(`SELECT COUNT(*) as c FROM custom_requests ${whereSql}`).get(...params) as { c: number }).c;
    const rows = db.prepare(`SELECT * FROM custom_requests ${whereSql} ORDER BY created_at DESC LIMIT ? OFFSET ?`).all(...params, limit, offset) as Row[];
    res.json({ requests: rows.map(parseRequest), total, page, pages: Math.ceil(total / limit) });
  })
);

adminRouter.get(
  '/custom-requests/:id',
  asyncHandler(async (req, res) => {
    const row = db.prepare('SELECT * FROM custom_requests WHERE id = ?').get(req.params.id) as Row | undefined;
    if (!row) throw new AppError(404, 'الطلب غير موجود');
    res.json({ request: parseRequest(row) });
  })
);

adminRouter.patch(
  '/custom-requests/:id/status',
  asyncHandler(async (req, res) => {
    const { status } = req.body as { status?: string };
    if (!status || !STATUSES.includes(status)) throw new AppError(400, 'حالة غير صالحة');
    const row = db.prepare('SELECT * FROM custom_requests WHERE id = ?').get(req.params.id) as Row | undefined;
    if (!row) throw new AppError(404, 'الطلب غير موجود');
    db.prepare(`UPDATE custom_requests SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(status, req.params.id);
    const statusLabel: Record<string, string> = {
      new: 'جديد', reviewing: 'قيد المراجعة', accepted: 'مقبول', designing: 'قيد التصميم',
      ready: 'جاهز', completed: 'مكتمل', rejected: 'مرفوض', cancelled: 'ملغي', info_needed: 'بحاجة لمعلومات',
    };
    createNotification(
      row.user_id as number | null,
      'تم تحديث حالة طلبك',
      `حالة طلبك ${row.request_number} أصبحت: ${statusLabel[status]}`,
      'status',
      `/account/requests/${row.request_number}`
    );
    res.json({ ok: true, status });
  })
);

adminRouter.patch(
  '/custom-requests/:id/note',
  asyncHandler(async (req, res) => {
    const { internalNote } = req.body as { internalNote?: string };
    db.prepare('UPDATE custom_requests SET internal_note = ? WHERE id = ?').run(internalNote || null, req.params.id);
    res.json({ ok: true });
  })
);

router.use('/admin', adminRouter);

export default router;
