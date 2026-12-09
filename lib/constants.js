export const STATUSES = {
  new: 'Nowe',
  in_progress: 'W toku',
  resolved: 'Rozwiązane',
  closed: 'Zamknięte',
};

export const PRIORITIES = {
  low: 'Niski',
  medium: 'Średni',
  high: 'Wysoki',
  critical: 'Krytyczny',
};

export const STATUS_CODES = Object.keys(STATUSES);
export const PRIORITY_CODES = Object.keys(PRIORITIES);

// biała lista kolumn do sortowania (ochrona przed SQL injection)
export const SORT_FIELDS = {
  created_at: 't.created_at',
  updated_at: 't.updated_at',
  title: 't.title COLLATE NOCASE',
  priority: "CASE t.priority WHEN 'low' THEN 1 WHEN 'medium' THEN 2 WHEN 'high' THEN 3 WHEN 'critical' THEN 4 END",
  status: "CASE t.status WHEN 'new' THEN 1 WHEN 'in_progress' THEN 2 WHEN 'resolved' THEN 3 WHEN 'closed' THEN 4 END",
};

export const DEFAULT_PAGE_SIZE = 10;
export const MAX_PAGE_SIZE = 50;
