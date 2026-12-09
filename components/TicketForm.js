'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ticketSchema, ticketUpdateSchema, formatZodError } from '@/lib/validation';
import { PRIORITIES, STATUSES } from '@/lib/constants';
import { apiFetch } from '@/lib/api-client';
import { useToast } from './ToastProvider';

const EMPTY = { title: '', description: '', requester: '', priority: 'medium', status: 'new' };

export default function TicketForm({ mode = 'create', initialData }) {
  const router = useRouter();
  const showToast = useToast();
  const isEdit = mode === 'edit';
  const schema = isEdit ? ticketUpdateSchema : ticketSchema;

  const [values, setValues] = useState(() => ({ ...EMPTY, ...pick(initialData) }));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState(null);

  function validate(nextValues) {
    const result = schema.safeParse(nextValues);
    return result.success ? {} : formatZodError(result.error);
  }

  function handleChange(e) {
    const { name, value } = e.target;
    const next = { ...values, [name]: value };
    setValues(next);
    if (touched[name]) setErrors(validate(next));
  }

  function handleBlur(e) {
    setTouched((t) => ({ ...t, [e.target.name]: true }));
    setErrors(validate(values));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setServerError(null);

    const validationErrors = validate(values);
    setErrors(validationErrors);
    setTouched({ title: true, description: true, requester: true, priority: true, status: true });
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    try {
      const body = isEdit ? values : { ...values, status: undefined };
      const ticket = await apiFetch(isEdit ? `/api/tickets/${initialData.id}` : '/api/tickets', {
        method: isEdit ? 'PUT' : 'POST',
        body,
      });
      showToast(isEdit ? 'Zapisano zmiany w zgłoszeniu' : 'Dodano nowe zgłoszenie');
      router.push(`/zgloszenia/${ticket.id}`);
      router.refresh();
    } catch (err) {
      if (err.details) setErrors(err.details);
      setServerError(err.message);
      setSubmitting(false);
    }
  }

  const fieldClass = (name, base = 'form-control') =>
    `${base} ${touched[name] && errors[name] ? 'is-invalid' : ''} ${touched[name] && !errors[name] ? 'is-valid' : ''}`;

  return (
    <form onSubmit={handleSubmit} noValidate className="card">
      <div className="card-body p-4">
        {serverError && (
          <div className="alert alert-danger" role="alert">
            {serverError}
          </div>
        )}

        <div className="row g-3">
          <div className="col-12">
            <label htmlFor="title" className="form-label">
              Tytuł <span className="text-danger">*</span>
            </label>
            <input
              id="title"
              name="title"
              className={fieldClass('title')}
              value={values.title}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="np. Nie działa drukarka w pokoju 204"
              maxLength={150}
              aria-describedby="title-feedback"
            />
            <div id="title-feedback" className="invalid-feedback">
              {errors.title}
            </div>
          </div>

          <div className="col-12">
            <label htmlFor="description" className="form-label">
              Opis problemu <span className="text-danger">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              rows={5}
              className={fieldClass('description')}
              value={values.description}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Co się dzieje, od kiedy, czy pojawia się komunikat błędu…"
              aria-describedby="description-feedback description-help"
            />
            <div id="description-help" className="form-text">
              {values.description.trim().length}/2000 znaków
            </div>
            <div id="description-feedback" className="invalid-feedback">
              {errors.description}
            </div>
          </div>

          <div className="col-md-6">
            <label htmlFor="requester" className="form-label">
              Zgłaszający <span className="text-danger">*</span>
            </label>
            <input
              id="requester"
              name="requester"
              className={fieldClass('requester')}
              value={values.requester}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Imię i nazwisko"
              aria-describedby="requester-feedback"
            />
            <div id="requester-feedback" className="invalid-feedback">
              {errors.requester}
            </div>
          </div>

          <div className={isEdit ? 'col-md-3' : 'col-md-6'}>
            <label htmlFor="priority" className="form-label">
              Priorytet
            </label>
            <select
              id="priority"
              name="priority"
              className={fieldClass('priority', 'form-select')}
              value={values.priority}
              onChange={handleChange}
              onBlur={handleBlur}
            >
              {Object.entries(PRIORITIES).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>
            <div className="invalid-feedback">{errors.priority}</div>
          </div>

          {isEdit && (
            <div className="col-md-3">
              <label htmlFor="status" className="form-label">
                Status
              </label>
              <select
                id="status"
                name="status"
                className={fieldClass('status', 'form-select')}
                value={values.status}
                onChange={handleChange}
                onBlur={handleBlur}
              >
                {Object.entries(STATUSES).map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))}
              </select>
              <div className="invalid-feedback">{errors.status}</div>
            </div>
          )}
        </div>
      </div>

      <div className="card-footer bg-white d-flex flex-column flex-sm-row justify-content-end gap-2 p-3">
        <Link href={isEdit ? `/zgloszenia/${initialData.id}` : '/zgloszenia'} className="btn btn-outline-secondary">
          Anuluj
        </Link>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={submitting}
          // bez tego komunikat walidacji przesuwa przycisk i kliknięcie nie trafia
          onMouseDown={(e) => e.preventDefault()}
        >
          {submitting && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          {isEdit ? 'Zapisz zmiany' : 'Dodaj zgłoszenie'}
        </button>
      </div>
    </form>
  );
}

function pick(ticket) {
  if (!ticket) return {};
  const { title, description, requester, priority, status } = ticket;
  return { title, description, requester, priority, status };
}
