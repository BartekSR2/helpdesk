import { getDb } from './db';
import { SORT_FIELDS } from './constants';

const TICKET_COLUMNS = `
  t.id, t.title, t.description, t.requester, t.priority, t.status,
  t.created_at AS createdAt, t.updated_at AS updatedAt,
  (SELECT COUNT(*) FROM comments c WHERE c.ticket_id = t.id) AS commentCount
`;

export function listTickets({ q, status, priority, sort, order, page, limit }) {
  const db = getDb();
  const where = [];
  const params = {};

  if (status) {
    where.push('t.status = @status');
    params.status = status;
  }
  if (priority) {
    where.push('t.priority = @priority');
    params.priority = priority;
  }
  if (q) {
    where.push('(t.title LIKE @q OR t.description LIKE @q OR t.requester LIKE @q)');
    params.q = `%${q}%`;
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
  const orderSql = `ORDER BY ${SORT_FIELDS[sort]} ${order === 'asc' ? 'ASC' : 'DESC'}, t.id DESC`;

  const { total } = db.prepare(`SELECT COUNT(*) AS total FROM tickets t ${whereSql}`).get(params);
  const data = db
    .prepare(`SELECT ${TICKET_COLUMNS} FROM tickets t ${whereSql} ${orderSql} LIMIT @limit OFFSET @offset`)
    .all({ ...params, limit, offset: (page - 1) * limit });

  return {
    data,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

export function getTicket(id) {
  return getDb().prepare(`SELECT ${TICKET_COLUMNS} FROM tickets t WHERE t.id = ?`).get(id) ?? null;
}

export function createTicket(input) {
  const now = new Date().toISOString();
  const { lastInsertRowid } = getDb()
    .prepare(
      `
      INSERT INTO tickets (title, description, requester, priority, status, created_at, updated_at)
      VALUES (@title, @description, @requester, @priority, @status, @now, @now)
    `,
    )
    .run({ ...input, now });
  return getTicket(lastInsertRowid);
}

export function updateTicket(id, fields) {
  const allowed = ['title', 'description', 'requester', 'priority', 'status'];
  const keys = Object.keys(fields).filter((k) => allowed.includes(k));
  const setSql = keys.map((k) => `${k} = @${k}`).join(', ');

  const result = getDb()
    .prepare(`UPDATE tickets SET ${setSql}, updated_at = @now WHERE id = @id`)
    .run({ ...fields, id, now: new Date().toISOString() });

  return result.changes === 0 ? null : getTicket(id);
}

export function deleteTicket(id) {
  return getDb().prepare('DELETE FROM tickets WHERE id = ?').run(id).changes > 0;
}

export function getStats() {
  const rows = getDb().prepare('SELECT status, COUNT(*) AS count FROM tickets GROUP BY status').all();
  const byStatus = { new: 0, in_progress: 0, resolved: 0, closed: 0 };
  for (const r of rows) byStatus[r.status] = r.count;
  const { critical } = getDb()
    .prepare(
      "SELECT COUNT(*) AS critical FROM tickets WHERE priority = 'critical' AND status IN ('new', 'in_progress')",
    )
    .get();
  return {
    total: Object.values(byStatus).reduce((a, b) => a + b, 0),
    byStatus,
    openCritical: critical,
  };
}

const COMMENT_COLUMNS = 'id, ticket_id AS ticketId, author, content, created_at AS createdAt';

export function listComments(ticketId) {
  return getDb()
    .prepare(`SELECT ${COMMENT_COLUMNS} FROM comments WHERE ticket_id = ? ORDER BY created_at ASC, id ASC`)
    .all(ticketId);
}

export function createComment(ticketId, { author, content }) {
  const { lastInsertRowid } = getDb()
    .prepare('INSERT INTO comments (ticket_id, author, content, created_at) VALUES (?, ?, ?, ?)')
    .run(ticketId, author, content, new Date().toISOString());
  return getDb().prepare(`SELECT ${COMMENT_COLUMNS} FROM comments WHERE id = ?`).get(lastInsertRowid);
}

export function deleteComment(ticketId, commentId) {
  return getDb().prepare('DELETE FROM comments WHERE id = ? AND ticket_id = ?').run(commentId, ticketId).changes > 0;
}
