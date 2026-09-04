import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

if (!fs.existsSync(path.dirname(env.DB_PATH))) {
  fs.mkdirSync(path.dirname(env.DB_PATH), { recursive: true });
}
if (!fs.existsSync(env.UPLOAD_DIR)) {
  fs.mkdirSync(env.UPLOAD_DIR, { recursive: true });
}

export const db = new Database(env.DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const schema = fs.readFileSync(path.join(__dirname, '../db/schema.sql'), 'utf-8');
db.exec(schema);

export function migrate(): void {
  db.exec(schema);
}
