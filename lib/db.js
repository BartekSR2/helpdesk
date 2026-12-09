import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';
import { seedDemoData } from './seed';

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS tickets (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    description TEXT    NOT NULL,
    requester   TEXT    NOT NULL,
    priority    TEXT    NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    status      TEXT    NOT NULL DEFAULT 'new'
                        CHECK (status IN ('new', 'in_progress', 'resolved', 'closed')),
    created_at  TEXT    NOT NULL,
    updated_at  TEXT    NOT NULL
  );

  CREATE TABLE IF NOT EXISTS comments (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    ticket_id   INTEGER NOT NULL REFERENCES tickets(id) ON DELETE CASCADE,
    author      TEXT    NOT NULL,
    content     TEXT    NOT NULL,
    created_at  TEXT    NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_tickets_status   ON tickets(status);
  CREATE INDEX IF NOT EXISTS idx_tickets_priority ON tickets(priority);
  CREATE INDEX IF NOT EXISTS idx_comments_ticket  ON comments(ticket_id);
`;

function createConnection() {
  const dbPath = path.resolve(process.env.DATABASE_PATH || './data/helpdesk.db');
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });

  const db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);

  if (process.env.SEED_DEMO_DATA !== 'false') {
    seedDemoData(db);
  }
  return db;
}

// jedno połączenie na proces – tryb dev przeładowuje moduły przy każdej zmianie
const globalForDb = globalThis;

export function getDb() {
  if (!globalForDb.__helpdeskDb) {
    globalForDb.__helpdeskDb = createConnection();
  }
  return globalForDb.__helpdeskDb;
}
