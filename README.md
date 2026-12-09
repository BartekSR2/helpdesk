# Helpdesk – system zgłoszeń serwisowych

Aplikacja dla działu IT małej firmy. Pracownicy dodają zgłoszenia awarii, a serwisanci zmieniają ich status i priorytet oraz dopisują komentarze.

> **Etap: część 1 – API REST.** Interfejs użytkownika powstanie w części 2.

## Wykorzystane frameworki

| Nazwa | Kategoria | Rola w projekcie |
|---|---|---|
| Next.js 16 | A – framework aplikacji | struktura projektu, route handlers jako API REST |
| Bootstrap 5 | B – framework UI | *(część 2)* |
| Playwright | C – framework testowy | *(część 3)* |

Biblioteki pomocnicze: `better-sqlite3` (baza SQLite), `zod` (walidacja danych).

## Wymagania

- Node.js **20.9 lub nowszy** (testowano na Node 22)
- npm 10+

## Instalacja i uruchomienie

```bash
npm install
npm run dev
```

API działa pod adresem `http://localhost:3000/api`. Przy pierwszym uruchomieniu automatycznie powstaje plik bazy `data/helpdesk.db` z kilkoma przykładowymi zgłoszeniami. Dane są zapisywane w pliku, więc nie znikają po ponownym uruchomieniu.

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
app/api/            route handlers (endpointy REST)
lib/db.js           połączenie z SQLite i schemat tabel
lib/repository.js   zapytania SQL (warstwa dostępu do danych)
lib/validation.js   schematy walidacji Zod
lib/http.js         wspólne odpowiedzi błędów
data/               plik bazy danych (poza repozytorium)
```
