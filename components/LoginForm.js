'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { apiFetch } from '@/lib/api-client';

// tylko ścieżki wewnątrz aplikacji (ochrona przed open redirect)
function safeRedirect(next) {
  return next && next.startsWith('/') && !next.startsWith('//') ? next : '/';
}

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const errors = {};
    if (!form.email.trim()) errors.email = 'Adres e-mail jest wymagany';
    if (!form.password) errors.password = 'Hasło jest wymagane';
    setFieldErrors(errors);
    setError(null);
    if (Object.keys(errors).length) return;

    setSending(true);
    try {
      await apiFetch('/api/auth/login', { method: 'POST', body: form });
      router.replace(safeRedirect(searchParams.get('next')));
      router.refresh();
    } catch (err) {
      setError(err.message);
      if (err.details) setFieldErrors(err.details);
      setSending(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit} noValidate>
      <div className="card-body p-4">
        {error && (
          <div className="alert alert-danger py-2" role="alert">
            {error}
          </div>
        )}
        <div className="mb-3">
          <label htmlFor="email" className="form-label">
            E-mail
          </label>
          <input
            id="email"
            type="email"
            autoComplete="username"
            className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
          <div className="invalid-feedback">{fieldErrors.email}</div>
        </div>
        <div className="mb-4">
          <label htmlFor="password" className="form-label">
            Hasło
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
          <div className="invalid-feedback">{fieldErrors.password}</div>
        </div>
        <button type="submit" className="btn btn-primary w-100" disabled={sending}>
          {sending && <span className="spinner-border spinner-border-sm me-2" aria-hidden="true" />}
          Zaloguj
        </button>
      </div>
    </form>
  );
}
