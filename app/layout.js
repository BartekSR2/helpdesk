import 'bootstrap-icons/font/bootstrap-icons.css';
import './globals.scss';
import AppNavbar from '@/components/AppNavbar';
import { ToastProvider } from '@/components/ToastProvider';
import { UserProvider } from '@/components/UserProvider';
import { getCurrentUser } from '@/lib/auth';

export const metadata = {
  title: {
    default: 'Helpdesk – system zgłoszeń serwisowych',
    template: '%s | Helpdesk',
  },
  description: 'Zgłaszanie i obsługa awarii sprzętu i oprogramowania w małej firmie',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export default async function RootLayout({ children }) {
  const user = await getCurrentUser();

  return (
    <html lang="pl" data-scroll-behavior="smooth">
      <body className="d-flex flex-column min-vh-100">
        <UserProvider user={user}>
          <ToastProvider>
            <AppNavbar user={user} />
            <main className="container py-4 flex-grow-1">{children}</main>
            <footer className="border-top bg-white py-3 small text-secondary">
              <div className="container d-flex justify-content-between flex-wrap gap-2">
                <span>Helpdesk – projekt zaliczeniowy „Frameworki programowania”</span>
                <span>Next.js · Bootstrap · Playwright</span>
              </div>
            </footer>
          </ToastProvider>
        </UserProvider>
      </body>
    </html>
  );
}
