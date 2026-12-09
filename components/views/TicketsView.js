'use client';

import Link from 'next/link';
import { useCallback, useMemo } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useApi } from '@/lib/api-client';
import { LoadingSpinner, ErrorAlert, EmptyState } from '../Feedback';
import TicketFilters from '../TicketFilters';
import TicketList from '../TicketList';
import Pagination from '../Pagination';
import PageHeader from '../PageHeader';

const DEFAULTS = { q: '', status: '', priority: '', sort: 'created_at', order: 'desc', page: '1' };

export default function TicketsView() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const filters = useMemo(() => {
    const f = { ...DEFAULTS };
    for (const key of Object.keys(DEFAULTS)) {
      const value = searchParams.get(key);
      if (value) f[key] = value;
    }
    return f;
  }, [searchParams]);

  const apiUrl = useMemo(() => {
    const params = new URLSearchParams({ limit: '10' });
    for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
    return `/api/tickets?${params}`;
  }, [filters]);

  const { data, error, loading, reload } = useApi(apiUrl);

  const updateFilters = useCallback(
    (changes) => {
      const next = { ...filters, page: '1', ...changes };
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(next)) {
        if (value && value !== DEFAULTS[key]) params.set(key, value);
      }
      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [filters, pathname, router],
  );

  return (
    <>
      <PageHeader
        title="Zgłoszenia"
        subtitle="Przeglądaj, filtruj i obsługuj zgłoszenia serwisowe"
        breadcrumbs={[{ label: 'Pulpit', href: '/' }, { label: 'Zgłoszenia' }]}
        actions={
          <Link href="/zgloszenia/nowe" className="btn btn-primary">
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Nowe zgłoszenie
          </Link>
        }
      />

      <TicketFilters filters={filters} onChange={updateFilters} />

      {error && <ErrorAlert message={error.message} onRetry={reload} />}
      {loading && !data && <LoadingSpinner />}

      {data && (
        <div style={{ opacity: loading ? 0.6 : 1, transition: 'opacity .15s' }} aria-busy={loading}>
          {data.data.length === 0 ? (
            <div className="card">
              <EmptyState icon="bi-search" title="Brak zgłoszeń spełniających kryteria">
                <p className="small mb-0">Zmień filtry albo dodaj nowe zgłoszenie.</p>
              </EmptyState>
            </div>
          ) : (
            <TicketList tickets={data.data} />
          )}
          <Pagination
            pagination={data.pagination}
            onPageChange={(page) => updateFilters({ ...filters, page: String(page) })}
          />
        </div>
      )}
    </>
  );
}
