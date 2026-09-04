import type { Request } from 'express';
import { db } from '../config/db.js';

export interface SettingsMap {
  store_name: string;
  store_tagline: string;
  store_description: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  hours: string;
  instagram: string;
  twitter: string;
  facebook: string;
  tiktok: string;
  announcement: string;
}

export function getSettings(): SettingsMap {
  const rows = db.prepare('SELECT key, value FROM settings').all() as Array<{ key: string; value: string }>;
  const map: Record<string, string> = {};
  rows.forEach((r) => (map[r.key] = r.value));
  return map as unknown as SettingsMap;
}

export function publicSettings(): SettingsMap {
  const s = getSettings();
  return {
    ...s,
    instagram: '',
    twitter: '',
    facebook: '',
    tiktok: '',
  };
}

export function getRequestPagination(req: Request) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  return { page, limit, offset: (page - 1) * limit };
}
