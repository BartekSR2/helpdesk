'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { StatusBadge, PriorityBadge } from './Badges';
import { formatDate } from '@/lib/format';

export default function TicketList({ tickets }) {
  const router = useRouter();

  return (
    <>
      {/* tabela od szerokości md, na telefonie karty */}
      <div className="card d-none d-md-block">
        <div className="table-responsive">
          <table className="table table-hover align-middle mb-0">
            <thead className="table-light">
              <tr>
                <th scope="col" style={{ width: '4.5rem' }}>
                  Nr
                </th>
                <th scope="col">Tytuł</th>
                <th scope="col">Zgłaszający</th>
                <th scope="col">Priorytet</th>
                <th scope="col">Status</th>
                <th scope="col">Utworzono</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id} className="ticket-row" onClick={() => router.push(`/zgloszenia/${t.id}`)}>
                  <td className="text-secondary">#{t.id}</td>
                  <td>
                    <Link href={`/zgloszenia/${t.id}`} className="fw-semibold text-decoration-none">
                      {t.title}
                    </Link>
                    {t.commentCount > 0 && (
                      <span className="ms-2 small text-secondary" title="Liczba komentarzy">
                        <i className="bi bi-chat-left-text" aria-hidden="true" /> {t.commentCount}
                      </span>
                    )}
                  </td>
                  <td>{t.requester}</td>
                  <td>
                    <PriorityBadge priority={t.priority} />
                  </td>
                  <td>
                    <StatusBadge status={t.status} />
                  </td>
                  <td className="text-secondary small text-nowrap">{formatDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="d-md-none vstack gap-2">
        {tickets.map((t) => (
          <Link key={t.id} href={`/zgloszenia/${t.id}`} className="card text-decoration-none text-body">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
                <span className="fw-semibold">{t.title}</span>
                <span className="text-secondary small">#{t.id}</span>
              </div>
              <div className="d-flex flex-wrap gap-1 mb-2">
                <StatusBadge status={t.status} />
                <PriorityBadge priority={t.priority} />
              </div>
              <div className="small text-secondary">
                {t.requester} · {formatDate(t.createdAt)}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </>
  );
}
