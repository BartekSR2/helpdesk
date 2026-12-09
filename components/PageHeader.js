import Link from 'next/link';

export default function PageHeader({ title, subtitle, breadcrumbs = [], actions }) {
  return (
    <div className="mb-4">
      {breadcrumbs.length > 0 && (
        <nav aria-label="Ścieżka nawigacji">
          <ol className="breadcrumb small mb-2">
            {breadcrumbs.map((b, i) =>
              b.href ? (
                <li key={i} className="breadcrumb-item">
                  <Link href={b.href}>{b.label}</Link>
                </li>
              ) : (
                <li key={i} className="breadcrumb-item active" aria-current="page">
                  {b.label}
                </li>
              ),
            )}
          </ol>
        </nav>
      )}
      <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
        <div>
          <h1 className="h3 mb-1">{title}</h1>
          {subtitle && <p className="text-secondary mb-0">{subtitle}</p>}
        </div>
        {actions && <div className="d-flex flex-wrap gap-2">{actions}</div>}
      </div>
    </div>
  );
}
