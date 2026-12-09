import Database from 'better-sqlite3';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const [email, name, password] = process.argv.slice(2);
if (!email || !name || !password) {
  console.error('Użycie: npm run create-user -- <email> "<imię i nazwisko>" <hasło>');
  process.exit(1);
}
if (password.length < 8) {
  console.error('Hasło musi mieć co najmniej 8 znaków.');
  process.exit(1);
}

process.loadEnvFile?.('.env');
const dbPath = path.resolve(process.env.DATABASE_PATH || './data/helpdesk.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new Database(dbPath);

db.exec(`CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  password_hash TEXT NOT NULL, created_at TEXT NOT NULL)`);

const salt = crypto.randomBytes(16).toString('hex');
const hash = crypto.scryptSync(password, salt, 64).toString('hex');

try {
  db.prepare('INSERT INTO users (email, name, password_hash, created_at) VALUES (?, ?, ?, ?)').run(
    email.toLowerCase(),
    name,
    `scrypt$${salt}$${hash}`,
    new Date().toISOString(),
  );
  console.log(`Dodano użytkownika ${email}`);
} catch (err) {
  console.error(err.code === 'SQLITE_CONSTRAINT_UNIQUE' ? 'Użytkownik o tym adresie już istnieje.' : err.message);
  process.exit(1);
}
