const DEMO_TICKETS = [
  {
    title: 'Drukarka na 2. piętrze nie drukuje',
    description: 'Drukarka HP w pokoju 204 pokazuje błąd "Paper jam", ale w środku nie ma zaciętego papieru.',
    requester: 'Anna Kowalska',
    priority: 'medium',
    status: 'new',
    daysAgo: 1,
    comments: [{ author: 'Marek (IT)', content: 'Podejdę po 14:00 i sprawdzę czujnik podajnika.' }],
  },
  {
    title: 'Brak dostępu do VPN z domu',
    description: 'Od wczoraj klient VPN zwraca błąd uwierzytelniania. Hasło do domeny działa w biurze.',
    requester: 'Piotr Nowak',
    priority: 'high',
    status: 'in_progress',
    daysAgo: 2,
    comments: [
      { author: 'Kasia (IT)', content: 'Certyfikat klienta wygasł – generuję nowy.' },
      { author: 'Piotr Nowak', content: 'Dziękuję, czekam na informację.' },
    ],
  },
  {
    title: 'Serwer plików niedostępny dla działu księgowości',
    description: 'Dysk sieciowy K: nie odpowiada na żadnym komputerze w księgowości. Pilne – zamknięcie miesiąca.',
    requester: 'Ewa Wiśniewska',
    priority: 'critical',
    status: 'in_progress',
    daysAgo: 0,
    comments: [],
  },
  {
    title: 'Prośba o instalację programu 7-Zip',
    description: 'Potrzebuję programu do rozpakowywania archiwów .7z otrzymywanych od klienta.',
    requester: 'Tomasz Zieliński',
    priority: 'low',
    status: 'resolved',
    daysAgo: 5,
    comments: [{ author: 'Marek (IT)', content: 'Zainstalowane zdalnie.' }],
  },
  {
    title: 'Monitor miga po podłączeniu do stacji dokującej',
    description: 'Zewnętrzny monitor co kilka sekund gaśnie i zapala się ponownie. Na innym kablu to samo.',
    requester: 'Magdalena Lewandowska',
    priority: 'medium',
    status: 'new',
    daysAgo: 3,
    comments: [],
  },
  {
    title: 'Nowy pracownik – założenie konta',
    description: 'Od poniedziałku dołącza nowa osoba do działu sprzedaży. Proszę o konto w domenie i skrzynkę e-mail.',
    requester: 'Joanna Wójcik',
    priority: 'high',
    status: 'closed',
    daysAgo: 9,
    comments: [{ author: 'Kasia (IT)', content: 'Konto założone, dane przekazane kierownikowi.' }],
  },
  {
    title: 'Wolno działający laptop',
    description: 'Laptop uruchamia się kilka minut, a przeglądarka zawiesza się przy kilku kartach.',
    requester: 'Krzysztof Kamiński',
    priority: 'low',
    status: 'new',
    daysAgo: 4,
    comments: [],
  },
];

export function seedDemoData(db) {
  const { count } = db.prepare('SELECT COUNT(*) AS count FROM tickets').get();
  if (count > 0) return;

  const insertTicket = db.prepare(`
    INSERT INTO tickets (title, description, requester, priority, status, created_at, updated_at)
    VALUES (@title, @description, @requester, @priority, @status, @created_at, @created_at)
  `);
  const insertComment = db.prepare(`
    INSERT INTO comments (ticket_id, author, content, created_at) VALUES (?, ?, ?, ?)
  `);

  const seed = db.transaction(() => {
    for (const t of DEMO_TICKETS) {
      const created = new Date(Date.now() - t.daysAgo * 86_400_000).toISOString();
      const { lastInsertRowid } = insertTicket.run({ ...t, created_at: created });
      for (const c of t.comments) {
        insertComment.run(lastInsertRowid, c.author, c.content, created);
      }
    }
  });
  seed();
}
