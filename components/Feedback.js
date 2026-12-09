export function LoadingSpinner({ label = 'Ładowanie danych…' }) {
  return (
    <div className="d-flex align-items-center justify-content-center gap-2 py-5 text-secondary" role="status">
      <div className="spinner-border spinner-border-sm" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function ErrorAlert({ message, onRetry }) {
  return (
    <div className="alert alert-danger d-flex align-items-center justify-content-between gap-3" role="alert">
      <div>
        <i className="bi bi-exclamation-triangle-fill me-2" aria-hidden="true" />
        {message || 'Wystąpił nieoczekiwany błąd.'}
      </div>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          Spróbuj ponownie
        </button>
      )}
    </div>
  );
}

export function EmptyState({ icon = 'bi-inbox', title, children }) {
  return (
    <div className="text-center text-secondary py-5">
      <i className={`bi ${icon} display-5 d-block mb-2`} aria-hidden="true" />
      <p className="fw-semibold mb-1">{title}</p>
      {children}
    </div>
  );
}
