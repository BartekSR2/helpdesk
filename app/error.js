'use client';

export default function Error({ reset }) {
  return (
    <div className="alert alert-danger" role="alert">
      <h1 className="h5">Coś poszło nie tak</h1>
      <p className="mb-2">Podczas wyświetlania strony wystąpił nieoczekiwany błąd.</p>
      <button type="button" className="btn btn-sm btn-outline-danger" onClick={reset}>
        Spróbuj ponownie
      </button>
    </div>
  );
}
