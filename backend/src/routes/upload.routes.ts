import type { Request, Response } from 'express';
import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { handleMulterError, upload } from '../middleware/upload.js';

const router = Router();

router.use(requireAuth, requireAdmin);

router.post(
  '/',
  upload.single('file'),
  handleMulterError,
  (req: Request, res: Response) => {
    if (!req.file) {
      res.status(400).json({ message: 'الملف مطلوب' });
      return;
    }
    res.status(201).json({ url: `/uploads/${req.file.filename}`, name: req.file.originalname, size: req.file.size });
  }
);

export default router;
