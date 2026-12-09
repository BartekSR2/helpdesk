'use client';

import { useState } from 'react';
import { apiFetch, useApi } from '@/lib/api-client';
import { commentSchema, formatZodError } from '@/lib/validation';
import { formatDate } from '@/lib/format';
import { LoadingSpinner, ErrorAlert, EmptyState } from './Feedback';
import ConfirmModal from './ConfirmModal';
import { useToast } from './ToastProvider';
import { useUser } from './UserProvider';

export default function CommentsSection({ ticketId, onChange }) {
  const showToast = useToast();
  const { data: comments, error, loading, reload } = useApi(`/api/tickets/${ticketId}/comments`);

  const user = useUser();
  const [form, setForm] = useState({ author: user?.name ?? '', content: '' });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const result = commentSchema.safeParse(form);
    if (!result.success) {
      setErrors(formatZodError(result.error));
      return;
    }
    setErrors({});
    setSending(true);
    try {
      await apiFetch(`/api/tickets/${ticketId}/comments`, { method: 'POST', body: result.data });
      setForm((f) => ({ ...f, content: '' }));
      showToast('Dodano komentarz');
      reload();
      onChange?.();
    } catch (err) {
      setErrors(err.details || { _form: err.message });
    } finally {
      setSending(false);
    }
  }

  async function confirmDelete() {
    setDeleting(true);
    try {
      await apiFetch(`/api/tickets/${ticketId}/comments/${toDelete.id}`, { method: 'DELETE' });
      showToast('Usunięto komentarz');
      reload();
      onChange?.();
    } catch (err) {
      showToast(err.message, 'danger');
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  return (
    <section className="card" aria-labelledby="comments-heading">
      <div className="card-header py-3">
        <h2 id="comments-heading" className="h6 mb-0">
          <i className="bi bi-chat-left-text me-2" aria-hidden="true" />
          Komentarze {comments && <span className="badge text-bg-light border ms-1">{comments.length}</span>}
        </h2>
      </div>

      <div className="card-body">
        {loading && !comments && <LoadingSpinner label="Ładowanie komentarzy…" />}
        {error && <ErrorAlert message={error.message} onRetry={reload} />}
        {comments && comments.length === 0 && (
          <EmptyState icon="bi-chat" title="Brak komentarzy">
            <p className="small mb-0">Dodaj pierwszy komentarz poniżej.</p>
          </EmptyState>
        )}
        {comments && comments.length > 0 && (
          <ul className="list-unstyled mb-0" data-testid="comment-list">
            {comments.map((c) => (
              <li key={c.id} className="comment py-3">
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <div>
                    <span className="fw-semibold">{c.author}</span>
                    <span className="small text-secondary ms-2">{formatDate(c.createdAt)}</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-link text-danger p-0"
                    onClick={() => setToDelete(c)}
                    aria-label={`Usuń komentarz autora ${c.author}`}
                  >
                    <i className="bi bi-trash" aria-hidden="true" />
                  </button>
                </div>
                <p className="mb-0 mt-1 ticket-description">{c.content}</p>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="card-footer bg-white p-3">
        <form onSubmit={handleSubmit} noValidate>
          {errors._form && <div className="alert alert-danger py-2">{errors._form}</div>}
          <div className="row g-2">
            <div className="col-md-4">
              <label htmlFor="comment-author" className="visually-hidden">
                Autor komentarza
              </label>
              <input
                id="comment-author"
                className={`form-control ${errors.author ? 'is-invalid' : ''}`}
                placeholder="Autor"
                value={form.author}
                onChange={(e) => setForm({ ...form, author: e.target.value })}
              />
              <div className="invalid-feedback">{errors.author}</div>
            </div>
            <div className="col-md-8">
              <label htmlFor="comment-content" className="visually-hidden">
                Treść komentarza
              </label>
              <textarea
                id="comment-content"
                rows={2}
                className={`form-control ${errors.content ? 'is-invalid' : ''}`}
                placeholder="Treść komentarza"
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
              />
              <div className="invalid-feedback">{errors.content}</div>
            </div>
          </div>
          <div className="text-end mt-2">
            <button type="submit" className="btn btn-primary btn-sm" disabled={sending}>
              {sending && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
              Dodaj komentarz
            </button>
          </div>
        </form>
      </div>

      <ConfirmModal
        show={toDelete !== null}
        title="Usunąć komentarz?"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        Komentarz autora <strong>{toDelete?.author}</strong> zostanie trwale usunięty.
      </ConfirmModal>
    </section>
  );
}
