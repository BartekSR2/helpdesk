'use client';

import Link from 'next/link';
import { useApi } from '@/lib/api-client';
import { LoadingSpinner, ErrorAlert, EmptyState } from '../Feedback';
import TicketForm from '../TicketForm';
import PageHeader from '../PageHeader';

export default function TicketEditView({ id }) {
  const { data: ticket, error, loading, reload } = useApi(`/api/tickets/${id}`);

  return (
    <>
      <PageHeader
        title={`Edycja zgłoszenia #${id}`}
        breadcrumbs={[
          { label: 'Pulpit', href: '/' },
          { label: 'Zgłoszenia', href: '/zgloszenia' },
          { label: `#${id}`, href: `/zgloszenia/${id}` },
          { label: 'Edycja' },
        ]}
      />
      <div className="row justify-content-center">
        <div className="col-lg-9 col-xl-8">
          {loading && !ticket && <LoadingSpinner />}
          {error && (error.status === 404 || error.status === 400) && (
            <div className="card">
              <EmptyState icon="bi-question-circle" title={`Zgłoszenie #${id} nie istnieje`}>
                <Link href="/zgloszenia" className="btn btn-sm btn-primary">
                  Wróć do listy
                </Link>
              </EmptyState>
            </div>
          )}
          {error && error.status !== 404 && error.status !== 400 && (
            <ErrorAlert message={error.message} onRetry={reload} />
          )}
          {ticket && <TicketForm mode="edit" initialData={ticket} />}
        </div>
      </div>
    </>
  );
}
