# Helpdesk – system zgłoszeń serwisowych

Aplikacja dla działu IT małej firmy. Pracownicy dodają zgłoszenia awarii, a serwisanci zmieniają ich status i priorytet oraz dopisują komentarze.

> **Etap: część 2 – interfejs użytkownika.** Testy i zabezpieczenia powstaną w części 3.

## Wykorzystane frameworki

| Nazwa | Kategoria | Rola w projekcie |
|---|---|---|
| Next.js 16 | A – framework aplikacji | struktura projektu, routing oparty na plikach (App Router), strona dynamiczna `[id]`, route handlers jako API REST |
| Bootstrap 5.3 | B – framework UI | siatka i responsywność, komponenty: navbar, karty, tabele, formularze z walidacją, badge, alerty, modal, toast, pagination; motyw dostosowany w Sass |
| Playwright | C – framework testowy | *(część 3)* |

Biblioteki pomocnicze: `better-sqlite3` (baza SQLite), `zod` (walidacja danych), `bootstrap-icons` (ikony), `sass` (kompilacja motywu).

## Wymagania

- Node.js **20.9 lub nowszy** (testowano na Node 22)
- npm 10+

## Instalacja i uruchomienie

```bash
npm install
npm run dev
```

Aplikacja działa pod adresem `http://localhost:3000`, a API pod `http://localhost:3000/api`. Przy pierwszym uruchomieniu automatycznie powstaje plik bazy `data/helpdesk.db` z kilkoma przykładowymi zgłoszeniami. Dane są zapisywane w pliku, więc nie znikają po ponownym uruchomieniu.

## Strony aplikacji

| Adres | Opis |
|---|---|
| `/` | **Pulpit** – liczba zgłoszeń w każdym statusie (kafelki prowadzą do przefiltrowanej listy), alert o otwartych zgłoszeniach krytycznych, 5 ostatnio dodanych zgłoszeń |
| `/zgloszenia` | **Lista zgłoszeń** – wyszukiwanie, filtr statusu i priorytetu, sortowanie, stronicowanie; filtry zapisywane w adresie URL. Na komputerze tabela, na telefonie karty |
| `/zgloszenia/nowe` | **Nowe zgłoszenie** – formularz z walidacją (komunikaty pod polami, blokada wysłania niepoprawnych danych) |
| `/zgloszenia/[id]` | **Szczegóły zgłoszenia** (strona dynamiczna, np. `/zgloszenia/2`) – opis, szybka zmiana statusu, komentarze (dodawanie, usuwanie), usuwanie zgłoszenia z potwierdzeniem |
| `/zgloszenia/[id]/edycja` | **Edycja zgłoszenia** – ten sam komponent formularza co przy dodawaniu, wypełniony aktualnymi danymi |

Każdy widok pokazuje wskaźnik ładowania podczas pobierania danych i komunikat z przyciskiem „Spróbuj ponownie” przy błędzie. Po każdej operacji pojawia się powiadomienie (toast), a dane są odświeżane.

### Komponenty wielokrotnego użytku (`components/`)

`AppNavbar`, `PageHeader`, `TicketForm` (dodawanie i edycja), `TicketList`, `TicketFilters`, `Pagination`, `CommentsSection`, `StatusBadge` / `PriorityBadge`, `ConfirmModal`, `ToastProvider`, `LoadingSpinner` / `ErrorAlert` / `EmptyState`.

## Zrzuty ekranu

| Pulpit | Lista zgłoszeń |
|---|---|
| ![Pulpit](docs/screenshots/pulpit.png) | ![Lista zgłoszeń](docs/screenshots/lista-zgloszen.png) |

| Szczegóły zgłoszenia | Widok na telefonie |
|---|---|
| ![Szczegóły zgłoszenia](docs/screenshots/szczegoly-zgloszenia.png) | <img src="docs/screenshots/telefon-lista.png" alt="Lista zgłoszeń na telefonie" width="260"> |

## API

Wszystkie odpowiedzi są w formacie JSON. Żądania z ciałem (POST, PUT, PATCH) wymagają nagłówka `Content-Type: application/json`.

### Zasób: zgłoszenie (`ticket`)

| Pole | Typ | Zasady |
|---|---|---|
| `id` | liczba | nadawane automatycznie |
| `title` | tekst | wymagane, 5–120 znaków |
| `description` | tekst | wymagane, 10–2000 znaków |
| `requester` | tekst | wymagane, 2–80 znaków (kto zgłasza) |
| `priority` | tekst | `low`, `medium`, `high`, `critical` |
| `status` | tekst | `new` (domyślnie), `in_progress`, `resolved`, `closed` |
| `createdAt`, `updatedAt` | data ISO 8601 | nadawane automatycznie |
| `commentCount` | liczba | tylko do odczytu |

### Zasób powiązany: komentarz (`comment`)

Pola: `author` (2–80 znaków), `content` (2–1000 znaków). Usunięcie zgłoszenia usuwa jego komentarze (`ON DELETE CASCADE`).

### Lista endpointów

| Metoda | Ścieżka | Opis | Kody odpowiedzi |
|---|---|---|---|
| GET | `/api/tickets` | lista zgłoszeń (filtrowanie, wyszukiwanie, sortowanie, stronicowanie) | 200, 400 |
| POST | `/api/tickets` | utworzenie zgłoszenia | 201, 400, 415 |
| GET | `/api/tickets/:id` | jedno zgłoszenie | 200, 400, 404 |
| PUT | `/api/tickets/:id` | pełna aktualizacja (wszystkie pola wymagane) | 200, 400, 404, 415 |
| PATCH | `/api/tickets/:id` | częściowa aktualizacja (np. sam status) | 200, 400, 404, 415 |
| DELETE | `/api/tickets/:id` | usunięcie zgłoszenia wraz z komentarzami | 204, 400, 404 |
| GET | `/api/tickets/:id/comments` | komentarze zgłoszenia | 200, 400, 404 |
| POST | `/api/tickets/:id/comments` | dodanie komentarza | 201, 400, 404, 415 |
| DELETE | `/api/tickets/:id/comments/:commentId` | usunięcie komentarza | 204, 400, 404 |
| GET | `/api/stats` | liczba zgłoszeń w każdym statusie | 200 |

**Parametry `GET /api/tickets`** (wszystkie opcjonalne):

| Parametr | Opis | Domyślnie |
|---|---|---|
| `q` | szukanie w tytule, opisie i polu zgłaszającego | – |
| `status` | filtr po statusie | – |
| `priority` | filtr po priorytecie | – |
| `sort` | `created_at`, `updated_at`, `title`, `priority`, `status` | `created_at` |
| `order` | `asc` lub `desc` | `desc` |
| `page` | numer strony (od 1) | 1 |
| `limit` | liczba elementów na stronie (1–50) | 10 |

### Znaczenie kodów odpowiedzi

- **200 OK** – poprawny odczyt lub aktualizacja
- **201 Created** – utworzono zasób (nagłówek `Location` wskazuje jego adres)
- **204 No Content** – usunięto zasób (puste ciało odpowiedzi)
- **400 Bad Request** – niepoprawne dane, parametry lub identyfikator
- **404 Not Found** – zasób o podanym id nie istnieje
- **415 Unsupported Media Type** – brak nagłówka `Content-Type: application/json`

Błędy mają zawsze ten sam format:

```json
{ "error": "Opis błędu", "details": { "pole": "komunikat dla tego pola" } }
```

### Przykłady

**Utworzenie zgłoszenia**

```bash
curl -i -X POST http://localhost:3000/api/tickets \
  -H "Content-Type: application/json" \
  -d '{"title":"Nie działa drukarka","description":"Drukarka w pokoju 204 zgłasza zacięcie papieru.","requester":"Anna Kowalska","priority":"medium"}'
```

Odpowiedź `201 Created`, nagłówek `Location: /api/tickets/8`:

```json
{
  "id": 8,
  "title": "Nie działa drukarka",
  "description": "Drukarka w pokoju 204 zgłasza zacięcie papieru.",
  "requester": "Anna Kowalska",
  "priority": "medium",
  "status": "new",
  "createdAt": "2026-12-09T18:16:45.455Z",
  "updatedAt": "2026-12-09T18:16:45.455Z",
  "commentCount": 0
}
```

**Niepoprawne dane** – to samo żądanie z `{"title":"ab","priority":"x"}` zwraca `400 Bad Request`:

```json
{
  "error": "Niepoprawne dane wejściowe",
  "details": {
    "title": "Tytuł musi mieć co najmniej 5 znaków",
    "description": "Opis jest wymagany",
    "requester": "Zgłaszający jest wymagany",
    "priority": "Priorytet musi mieć jedną z wartości: low, medium, high, critical"
  }
}
```

**Zmiana samego statusu**

```bash
curl -X PATCH http://localhost:3000/api/tickets/8 \
  -H "Content-Type: application/json" -d '{"status":"in_progress"}'
```

**Lista z filtrem i stronicowaniem**

```bash
curl "http://localhost:3000/api/tickets?status=new&sort=priority&order=desc&page=1&limit=5"
```

```json
{
  "data": [ { "id": 3, "title": "...", "priority": "critical", "status": "new", "...": "..." } ],
  "pagination": { "page": 1, "limit": 5, "total": 3, "totalPages": 1 }
}
```

**Nieistniejące zgłoszenie** – `GET /api/tickets/999` zwraca `404 Not Found`:

```json
{ "error": "Zgłoszenie o podanym identyfikatorze nie istnieje" }
```

## Struktura projektu

```
app/                strony (App Router) – page.js, layout.js, globals.scss (motyw)
app/api/            route handlers (endpointy REST)
components/         komponenty interfejsu wielokrotnego użytku
components/views/   widoki klienckie poszczególnych stron
lib/api-client.js   klient API i hook useApi (ładowanie, błędy, odświeżanie)
lib/db.js           połączenie z SQLite i schemat tabel
lib/repository.js   zapytania SQL (warstwa dostępu do danych)
lib/validation.js   schematy walidacji Zod
lib/http.js         wspólne odpowiedzi błędów
data/               plik bazy danych (poza repozytorium)
```
