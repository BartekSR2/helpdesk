import { getDb } from './db';
import { hashPassword } from './password';

export function findUserByEmail(email) {
  return (
    getDb()
      .prepare('SELECT id, email, name, password_hash AS passwordHash FROM users WHERE email = ?')
      .get(email.toLowerCase()) ?? null
  );
}

export function createUser({ email, name, password }) {
  const { lastInsertRowid } = getDb()
    .prepare('INSERT INTO users (email, name, password_hash, created_at) VALUES (?, ?, ?, ?)')
    .run(email.toLowerCase(), name, hashPassword(password), new Date().toISOString());
  return { id: Number(lastInsertRowid), email: email.toLowerCase(), name };
}
