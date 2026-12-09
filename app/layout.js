export const metadata = {
  title: 'Helpdesk – system zgłoszeń serwisowych',
  description: 'Zgłaszanie i obsługa awarii sprzętu i oprogramowania w małej firmie',
};

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
