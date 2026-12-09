'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

const LINKS = [
  { href: '/', label: 'Pulpit', icon: 'bi-speedometer2' },
  { href: '/zgloszenia', label: 'Zgłoszenia', icon: 'bi-list-task' },
  { href: '/zgloszenia/nowe', label: 'Nowe zgłoszenie', icon: 'bi-plus-circle' },
];

export default function AppNavbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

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
        </div>
      </div>
    </nav>
  );
}
