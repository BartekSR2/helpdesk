'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

const LINKS = [
  { href: '/', label: 'Pulpit', icon: 'bi-speedometer2' },
  { href: '/zgloszenia', label: 'Zgłoszenia', icon: 'bi-list-task' },
  { href: '/zgloszenia/nowe', label: 'Nowe zgłoszenie', icon: 'bi-plus-circle' },
];

export default function AppNavbar({ user }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  async function logout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    setOpen(false);
    router.push('/logowanie');
    router.refresh();
  }

  const isActive = (href) =>
    href === '/zgloszenia' ? pathname === href || /^\/zgloszenia\/\d+/.test(pathname) : pathname === href;

  return (
    <nav className="navbar navbar-expand-md navbar-dark bg-dark" aria-label="Główna nawigacja">
      <div className="container">
        <Link href="/" className="navbar-brand d-flex align-items-center gap-2" onClick={() => setOpen(false)}>
          <span className="brand-mark">
            <i className="bi bi-life-preserver" aria-hidden="true" />
          </span>
          Helpdesk
        </Link>

        {user && (
          <button
            className="navbar-toggler"
            type="button"
            aria-controls="main-menu"
            aria-expanded={open}
            aria-label="Przełącz menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="navbar-toggler-icon" />
          </button>
        )}

        {user && (
          <div id="main-menu" className={`collapse navbar-collapse ${open ? 'show' : ''}`}>
            <ul className="navbar-nav ms-auto">
              {LINKS.map((link) => (
                <li className="nav-item" key={link.href}>
                  <Link
                    href={link.href}
                    className={`nav-link ${isActive(link.href) ? 'active' : ''}`}
                    aria-current={isActive(link.href) ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                  >
                    <i className={`bi ${link.icon} me-1`} aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <div className="navbar-user d-flex align-items-center gap-2 ms-md-3">
              <span className="navbar-text small" data-testid="current-user">
                <i className="bi bi-person-circle me-1" aria-hidden="true" />
                {user.name}
              </span>
              <button type="button" className="btn btn-sm btn-outline-light ms-auto ms-md-0" onClick={logout}>
                <i className="bi bi-box-arrow-right me-1" aria-hidden="true" />
                Wyloguj
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
