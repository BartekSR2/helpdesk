'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch, useApi } from '@/lib/api-client';
import { STATUSES } from '@/lib/constants';
import { formatDate } from '@/lib/format';
import { StatusBadge, PriorityBadge } from '../Badges';
import { LoadingSpinner, ErrorAlert, EmptyState } from '../Feedback';
import ConfirmModal from '../ConfirmModal';
import CommentsSection from '../CommentsSection';
import PageHeader from '../PageHeader';
import { useToast } from '../ToastProvider';

export default function TicketDetailsView({ id }) {
  const router = useRouter();
  const showToast = useToast();
  const { data: ticket, error, loading, reload } = useApi(`/api/tickets/${id}`);

  const [statusSaving, setStatusSaving] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function changeStatus(status) {
    setStatusSaving(true);
    try {
      await apiFetch(`/api/tickets/${id}`, { method: 'PATCH', body: { status } });
      showToast(`Zmieniono status na „${STATUSES[status]}”`);
      reload();
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setStatusSaving(false);
    }
  }

  async function handleDelete() {
    setDeleting(true);
    try {
      await apiFetch(`/api/tickets/${id}`, { method: 'DELETE' });
      showToast('Usunięto zgłoszenie');
      router.push('/zgloszenia');
    } catch (err) {
      showToast(err.message, 'danger');
      setDeleting(false);
      setShowDelete(false);
    }
  }

  if (loading && !ticket) return <LoadingSpinner label="Ładowanie zgłoszenia…" />;

  if (error) {
    if (error.status === 404 || error.status === 400) {
      return (
        <div className="card">
          <EmptyState icon="bi-question-circle" title={`Zgłoszenie #${id} nie istnieje`}>
            <p className="small">Mogło zostać usunięte albo adres jest niepoprawny.</p>
            <Link href="/zgloszenia" className="btn btn-sm btn-primary">
              Wróć do listy
            </Link>
          </EmptyState>
        </div>
      );
    }
    return <ErrorAlert message={error.message} onRetry={reload} />;
  }

  return (
    <>
      <PageHeader
        title={ticket.title}
        breadcrumbs={[
          { label: 'Pulpit', href: '/' },
          { label: 'Zgłoszenia', href: '/zgloszenia' },
          { label: `#${ticket.id}` },
        ]}
        actions={
          <>
            <Link href={`/zgloszenia/${ticket.id}/edycja`} className="btn btn-outline-primary">
              <i className="bi bi-pencil me-1" aria-hidden="true" />
              Edytuj
            </Link>
            <button type="button" className="btn btn-outline-danger" onClick={() => setShowDelete(true)}>
              <i className="bi bi-trash me-1" aria-hidden="true" />
              Usuń
            </button>
          </>
        }
      />

      <div className="row g-4">
        <div className="col-lg-8 vstack gap-4">
          <div className="card">
            <div className="card-body">
              <div className="d-flex flex-wrap gap-2 mb-3">
                <StatusBadge status={ticket.status} />
                <PriorityBadge priority={ticket.priority} />
              </div>
              <h2 className="h6 text-secondary">Opis problemu</h2>
              <p className="ticket-description mb-0" data-testid="ticket-description">
                {ticket.description}
              </p>
            </div>
          </div>

          <CommentsSection ticketId={ticket.id} />
        </div>

        <div className="col-lg-4 vstack gap-4">
          <div className="card">
            <div className="card-header py-3">
              <h2 className="h6 mb-0">Szczegóły</h2>
            </div>
            <ul className="list-group list-group-flush">
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-secondary">Numer</span>
                <span>#{ticket.id}</span>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-secondary">Zgłaszający</span>
                <span data-testid="ticket-requester">{ticket.requester}</span>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-secondary">Utworzono</span>
                <span>{formatDate(ticket.createdAt)}</span>
              </li>
              <li className="list-group-item d-flex justify-content-between">
                <span className="text-secondary">Zmieniono</span>
                <span>{formatDate(ticket.updatedAt)}</span>
              </li>
            </ul>
          </div>

          <div className="card">
            <div className="card-header py-3">
              <h2 className="h6 mb-0">Zmień status</h2>
            </div>
            <div className="card-body">
              <div className="d-grid gap-2" role="group" aria-label="Zmiana statusu">
                {Object.entries(STATUSES).map(([code, label]) => (
                  <button
                    key={code}
                    type="button"
                    className={`btn btn-sm ${ticket.status === code ? 'btn-primary' : 'btn-outline-secondary'}`}
                    disabled={statusSaving || ticket.status === code}
                    onClick={() => changeStatus(code)}
                    aria-pressed={ticket.status === code}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <ConfirmModal
        show={showDelete}
        title="Usunąć zgłoszenie?"
        busy={deleting}
        confirmLabel="Tak, usuń"
        onConfirm={handleDelete}
        onCancel={() => setShowDelete(false)}
      >
        Zgłoszenie{' '}
        <strong>
          #{ticket.id} „{ticket.title}”
        </strong>{' '}
        zostanie trwale usunięte razem z komentarzami. Tej operacji nie można cofnąć.
      </ConfirmModal>
    </>
  );
}
