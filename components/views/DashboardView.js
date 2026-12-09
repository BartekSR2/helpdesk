'use client';

import Link from 'next/link';
import { useApi } from '@/lib/api-client';
import { STATUSES } from '@/lib/constants';
import { LoadingSpinner, ErrorAlert, EmptyState } from '../Feedback';
import TicketList from '../TicketList';
import PageHeader from '../PageHeader';

const STAT_COLORS = {
  new: 'var(--bs-primary)',
  in_progress: 'var(--bs-warning)',
  resolved: 'var(--bs-success)',
  closed: 'var(--bs-secondary)',
};

export default function DashboardView() {
  const stats = useApi('/api/stats');
  const latest = useApi('/api/tickets?limit=5&sort=created_at&order=desc');

  return (
    <>
      <PageHeader
        title="Pulpit"
        subtitle="Przegląd zgłoszeń serwisowych działu IT"
        actions={
          <Link href="/zgloszenia/nowe" className="btn btn-primary">
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Nowe zgłoszenie
          </Link>
        }
      />

      {stats.loading && !stats.data && <LoadingSpinner />}
      {stats.error && <ErrorAlert message={stats.error.message} onRetry={stats.reload} />}
      {stats.data && (
        <>
          {stats.data.openCritical > 0 && (
            <div className="alert alert-danger d-flex align-items-center" role="alert">
              <i className="bi bi-exclamation-octagon-fill me-2" aria-hidden="true" />
              <div>
                Otwarte zgłoszenia krytyczne: <strong>{stats.data.openCritical}</strong>.{' '}
                <Link href="/zgloszenia?priority=critical" className="alert-link">
                  Pokaż
                </Link>
              </div>
            </div>
          )}
          <div className="row g-3 mb-4">
            {Object.entries(STATUSES).map(([code, label]) => (
              <div className="col-6 col-lg-3" key={code}>
                <Link href={`/zgloszenia?status=${code}`} className="text-decoration-none">
                  <div className="card stat-card h-100" style={{ '--stat-color': STAT_COLORS[code] }}>
                    <div className="card-body">
                      <div className="text-secondary small mb-2">{label}</div>
                      <div className="stat-value text-body" data-testid={`stat-${code}`}>
                        {stats.data.byStatus[code]}
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </>
      )}

      <div className="d-flex justify-content-between align-items-center mb-2">
        <h2 className="h5 mb-0">Ostatnio dodane</h2>
        <Link href="/zgloszenia" className="small">
          Wszystkie zgłoszenia <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      </div>
      {latest.loading && !latest.data && <LoadingSpinner />}
      {latest.error && <ErrorAlert message={latest.error.message} onRetry={latest.reload} />}
      {latest.data && latest.data.data.length === 0 && (
        <div className="card">
          <EmptyState title="Nie ma jeszcze żadnych zgłoszeń">
            <Link href="/zgloszenia/nowe" className="btn btn-sm btn-primary mt-2">
              Dodaj pierwsze zgłoszenie
            </Link>
          </EmptyState>
        </div>
      )}
      {latest.data && latest.data.data.length > 0 && <TicketList tickets={latest.data.data} />}
    </>
  );
}
