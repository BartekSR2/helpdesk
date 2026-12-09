import Link from 'next/link';

export const metadata = { title: 'Nie znaleziono strony' };

export default function NotFound() {
  return (
    <div className="text-center py-5">
      <p className="display-4 fw-bold text-primary mb-0">404</p>
      <h1 className="h4">Nie znaleziono strony</h1>
      <p className="text-secondary">Adres jest niepoprawny albo strona została przeniesiona.</p>
      <Link href="/" className="btn btn-primary">
        Wróć na pulpit
      </Link>
    </div>
  );
}
