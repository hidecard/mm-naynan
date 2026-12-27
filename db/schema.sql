-- Mm NayNan — Turso (libSQL) schema
CREATE TABLE IF NOT EXISTS profiles (
  device_code TEXT PRIMARY KEY,
  name TEXT,
  birth_date TEXT,
  birth_time TEXT,
  day_sign INTEGER,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_code TEXT NOT NULL,
  name TEXT,
  phone TEXT,
  plan TEXT NOT NULL DEFAULT 'pro_lifetime',
  amount INTEGER NOT NULL,
  method TEXT NOT NULL DEFAULT 'kpay',
  txn_ref TEXT,
  status TEXT NOT NULL DEFAULT 'pending', -- pending | approved | rejected
  note TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  reviewed_at TEXT
);
CREATE TABLE IF NOT EXISTS pro_users (
  device_code TEXT PRIMARY KEY,
  plan TEXT NOT NULL DEFAULT 'pro_lifetime',
  payment_id INTEGER,
  activated_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS readings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  device_code TEXT,
  kind TEXT,
  detail TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_device ON payments(device_code);
