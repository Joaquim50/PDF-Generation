import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import { config } from "./env.js";

const db = new Database(config.paths.dbFile);
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  app_name TEXT NOT NULL DEFAULT 'PDF Report Manager',
  timezone TEXT NOT NULL DEFAULT 'Asia/Kolkata',
  default_role TEXT NOT NULL DEFAULT 'Staff'
);

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('Admin', 'Staff')),
  status TEXT NOT NULL CHECK (status IN ('Active', 'Inactive')),
  last_login TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS letterheads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  header_height REAL NOT NULL DEFAULT 120,
  footer_height REAL NOT NULL DEFAULT 80,
  left_margin REAL NOT NULL DEFAULT 35,
  right_margin REAL NOT NULL DEFAULT 35,
  content_scale_percent REAL NOT NULL DEFAULT 100,
  vertical_offset REAL NOT NULL DEFAULT 0,
  horizontal_offset REAL NOT NULL DEFAULT 0,
  is_default INTEGER NOT NULL DEFAULT 0,
  created_by INTEGER,
  created_at TEXT NOT NULL,
  FOREIGN KEY (created_by) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS processed_files (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  original_name TEXT NOT NULL,
  source_file_name TEXT NOT NULL,
  final_file_name TEXT NOT NULL,
  letterhead_id INTEGER,
  processed_by INTEGER,
  created_at TEXT NOT NULL,
  FOREIGN KEY (letterhead_id) REFERENCES letterheads(id),
  FOREIGN KEY (processed_by) REFERENCES users(id)
);
`);

try {
  db.prepare("ALTER TABLE users ADD COLUMN last_login TEXT").run();
} catch {}
try {
  db.prepare("ALTER TABLE letterheads ADD COLUMN header_height REAL NOT NULL DEFAULT 120").run();
} catch {}
try {
  db.prepare("ALTER TABLE letterheads ADD COLUMN footer_height REAL NOT NULL DEFAULT 80").run();
} catch {}
try {
  db.prepare("ALTER TABLE letterheads ADD COLUMN left_margin REAL NOT NULL DEFAULT 35").run();
} catch {}
try {
  db.prepare("ALTER TABLE letterheads ADD COLUMN right_margin REAL NOT NULL DEFAULT 35").run();
} catch {}
try {
  db.prepare("ALTER TABLE letterheads ADD COLUMN content_scale_percent REAL NOT NULL DEFAULT 100").run();
} catch {}
try {
  db.prepare("ALTER TABLE letterheads ADD COLUMN vertical_offset REAL NOT NULL DEFAULT 0").run();
} catch {}
try {
  db.prepare("ALTER TABLE letterheads ADD COLUMN horizontal_offset REAL NOT NULL DEFAULT 0").run();
} catch {}

db.prepare("INSERT OR IGNORE INTO settings (id) VALUES (1)").run();

const adminExists = db.prepare("SELECT id FROM users WHERE role = 'Admin' LIMIT 1").get();
if (!adminExists) {
  const now = new Date().toISOString();
  const passwordHash = bcrypt.hashSync("admin123", 10);
  db.prepare(
    `INSERT INTO users (full_name, email, password_hash, role, status, created_at, updated_at)
     VALUES (?, ?, ?, 'Admin', 'Active', ?, ?)`
  ).run("System Admin", "admin@example.com", passwordHash, now, now);
}

export default db;
