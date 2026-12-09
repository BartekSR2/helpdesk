'use client';

import { useEffect, useState } from 'react';
import { STATUSES, PRIORITIES } from '@/lib/constants';

const SORT_OPTIONS = [
  { value: 'created_at:desc', label: 'Najnowsze' },
  { value: 'created_at:asc', label: 'Najstarsze' },
  { value: 'priority:desc', label: 'Priorytet: od najwyższego' },
  { value: 'priority:asc', label: 'Priorytet: od najniższego' },
  { value: 'updated_at:desc', label: 'Ostatnio zmienione' },
  { value: 'title:asc', label: 'Tytuł A–Z' },
];

export default function TicketFilters({ filters, onChange }) {
  const [search, setSearch] = useState(filters.q);

  useEffect(() => setSearch(filters.q), [filters.q]);

  useEffect(() => {
    if (search === filters.q) return;
    const timer = setTimeout(() => onChange({ q: search }), 300);
    return () => clearTimeout(timer);
  }, [search, filters.q, onChange]);

  const hasFilters = filters.q || filters.status || filters.priority;

  return (
    <div className="card mb-3">
      <div className="card-body">
        <div className="row g-2 align-items-end">
          <div className="col-12 col-lg-4">
            <label htmlFor="search" className="form-label small text-secondary mb-1">
              Szukaj
            </label>
            <div className="input-group">
              <span className="input-group-text bg-white">
                <i className="bi bi-search" aria-hidden="true" />
              </span>
              <input
                id="search"
                type="search"
                className="form-control"
                placeholder="Tytuł, opis lub zgłaszający"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <label htmlFor="filter-status" className="form-label small text-secondary mb-1">
              Status
            </label>
            <select
              id="filter-status"
              className="form-select"
              value={filters.status}
              onChange={(e) => onChange({ status: e.target.value })}
            >
              <option value="">Wszystkie</option>
              {Object.entries(STATUSES).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <label htmlFor="filter-priority" className="form-label small text-secondary mb-1">
              Priorytet
            </label>
            <select
              id="filter-priority"
              className="form-select"
              value={filters.priority}
              onChange={(e) => onChange({ priority: e.target.value })}
            >
              <option value="">Wszystkie</option>
              {Object.entries(PRIORITIES).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-md-4 col-lg-3">
            <label htmlFor="sort" className="form-label small text-secondary mb-1">
              Sortowanie
            </label>
            <select
              id="sort"
              className="form-select"
              value={`${filters.sort}:${filters.order}`}
              onChange={(e) => {
                const [sort, order] = e.target.value.split(':');
                onChange({ sort, order });
              }}
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </div>

          <div className="col-12 col-lg-1 d-grid">
            <button
              type="button"
              className="btn btn-outline-secondary"
              disabled={!hasFilters}
              onClick={() => {
                setSearch('');
                onChange({ q: '', status: '', priority: '' });
              }}
              title="Wyczyść filtry"
            >
              <i className="bi bi-x-lg" aria-hidden="true" />
              <span className="d-lg-none ms-1">Wyczyść filtry</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
