# Helpdesk – system zgłoszeń serwisowych

Projekt zaliczeniowy z przedmiotu **Frameworki programowania** – aplikacja internetowa zbudowana z użyciem trzech frameworków: **Next.js** (aplikacja i API REST), **Bootstrap** (interfejs) i **Playwright** (testy).

## 1. Opis projektu

Aplikacja dla działu IT małej firmy. Pracownicy zgłaszają awarie sprzętu i oprogramowania, a serwisanci przeglądają zgłoszenia, zmieniają ich status i priorytet oraz dopisują komentarze.

**Najważniejsze funkcje**

- dodawanie, przeglądanie, edycja i usuwanie zgłoszeń (tytuł, opis, zgłaszający, priorytet, status),
- komentarze do zgłoszeń (drugi zasób powiązany z pierwszym),
- wyszukiwanie, filtrowanie po statusie i priorytecie, sortowanie i stronicowanie listy,
- pulpit z liczbą zgłoszeń w każdym statusie i alertem o otwartych zgłoszeniach krytycznych,
- szybka zmiana statusu, potwierdzenie przed usunięciem, powiadomienia o wyniku operacji,
- logowanie – aplikacja i API są dostępne tylko dla zalogowanych użytkowników,
- responsywny interfejs (komputer, tablet, telefon).

## 2. Wykorzystane frameworki

| Nazwa          | Wersja | Kategoria               | Rola w projekcie                                                        | Wykorzystane elementy                                                                                                                                                                                                                                                                                                  |
| -------------- | ------ | ----------------------- | ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js**    | 16.5   | A – framework aplikacji | struktura aplikacji, interfejs, nawigacja i API REST w jednym projekcie | App Router (routing oparty na plikach), strony dynamiczne `[id]`, layout, komponenty serwerowe i klienckie, route handlers jako API REST, `proxy.js` (kontrola dostępu), `next.config.mjs` (nagłówki bezpieczeństwa), `not-found.js`, `error.js`, `next build` / `next start`                                          |
| **Bootstrap**  | 5.3    | B – framework UI        | wygląd, układ i responsywność interfejsu                                | siatka (`container`, `row`, `col-*` z punktami `md`/`lg`), klasy responsywne (`d-none d-md-block`), navbar, karty, tabela, formularze z walidacją (`is-invalid`, `invalid-feedback`), badge, alerty, modal, toast, pagination, breadcrumb, spinner, list-group; własny motyw przez zmienne Sass; ikony Bootstrap Icons |
| **Playwright** | 1.65   | C – framework testowy   | automatyczne testy API i scenariuszy w przeglądarce                     | 24 testy: API (fixture `request`), end-to-end w Chrome, emulacja telefonu (Pixel 7), projekt `setup` z logowaniem i `storageState`, `page.route` (symulacja awarii API), `webServer` (automatyczne uruchomienie aplikacji), raport HTML                                                                                |

Biblioteki pomocnicze: `better-sqlite3` (baza SQLite), `zod` (walidacja danych po stronie serwera i klienta), `sass` (kompilacja motywu Bootstrapa), `bootstrap-icons` (ikony), `prettier` (formatowanie kodu).

### Dlaczego te frameworki?

- **Next.js zamiast Nuxt lub SvelteKit** – interfejs i API w jednym projekcie, jednym języku i jednym procesie. Nie trzeba osobnego backendu (np. Express), który byłby konieczny przy Angularze czy samym Reakcie. Do tego ogromna dokumentacja i społeczność.
- **Bootstrap zamiast Tailwind CSS** – gotowe komponenty (modal, toast, navbar, walidacja formularzy) i siatka pozwalają szybko zbudować spójny, responsywny interfejs. W Tailwind każdy komponent trzeba złożyć samodzielnie z klas narzędziowych, co daje większą swobodę, ale wymaga więcej pracy. Material UI wiąże projekt z biblioteką komponentów Reacta i własnym stylem Material Design.
- **Playwright zamiast Cypress lub Jest** – w jednym narzędziu testuje zarówno API (żądania HTTP), jak i prawdziwą przeglądarkę, ma emulację urządzeń mobilnych i sam uruchamia serwer aplikacji. Jest i Vitest służą głównie do testów jednostkowych, a Cypress działa wewnątrz przeglądarki i gorzej nadaje się do testów samego API.

## 3. Wymagania

- **Node.js 20.9 lub nowszy** (testowano na Node.js 22)
- npm 10+
- do testów: przeglądarka Chromium instalowana przez Playwright (`npx playwright install chromium`)

## 4. Instalacja i uruchomienie

```bash
# 1. instalacja zależności
npm install

# 2. konfiguracja – skopiuj szablon i uzupełnij wartości
cp .env.example .env          # Windows (PowerShell): Copy-Item .env.example .env

# 3a. tryb deweloperski
npm run dev

# 3b. albo wersja produkcyjna
npm run build
npm start
```

Aplikacja działa pod adresem **http://localhost:3000**. Zaloguj się danymi z `ADMIN_EMAIL` i `ADMIN_PASSWORD` z pliku `.env`.

Przy pierwszym uruchomieniu automatycznie powstaje plik bazy `data/helpdesk.db` z kilkoma przykładowymi zgłoszeniami i kontem administratora. Dane zapisywane są w pliku, więc nie znikają po ponownym uruchomieniu.

Kolejnych użytkowników dodaje się poleceniem:

```bash
npm run create-user -- jan@firma.pl "Jan Kowalski" TajneHaslo123
```

### Zmienne środowiskowe (`.env.example`)

| Zmienna                         | Opis                                                                                                                                                                                          |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SESSION_SECRET`                | tajny klucz (min. 32 znaki) do podpisywania ciasteczek sesji; **wymagany w produkcji**. Wygenerujesz go poleceniem `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | dane pierwszego konta, zakładanego automatycznie, gdy baza nie ma użytkowników                                                                                                                |
| `ADMIN_NAME`                    | wyświetlana nazwa tego konta (domyślnie „Administrator”)                                                                                                                                      |
| `DATABASE_PATH`                 | ścieżka do pliku bazy (domyślnie `./data/helpdesk.db`)                                                                                                                                        |
| `SEED_DEMO_DATA`                | `true`/`false` – czy dodać przykładowe zgłoszenia do pustej bazy                                                                                                                              |
| `COOKIE_SECURE`                 | opcjonalnie: wymuszenie (`true`) lub wyłączenie (`false`) flagi `Secure` ciasteczka. Domyślnie `true` w produkcji, co wymaga HTTPS albo adresu `localhost`                                    |

### Uruchomienie w Dockerze

```bash
docker compose up --build
```

Obraz buduje wersję produkcyjną i uruchamia ją jako użytkownik bez uprawnień roota. Baza leży w wolumenie `helpdesk-data`. Bez HTTPS ustaw w `.env` `COOKIE_SECURE=false`.

## 5. Uruchomienie testów

```bash
npx playwright install chromium   # jednorazowo – pobranie przeglądarki
npm test                          # wszystkie testy
npm run test:ui                   # tryb interaktywny Playwright
npm run test:report               # raport HTML z ostatniego przebiegu
```

Testy same uruchamiają aplikację na porcie 3100 z **osobną, czyszczoną przy każdym przebiegu bazą** `data/test.db`, więc nie naruszają danych z normalnej pracy. Lokalnie używany jest serwer deweloperski. Z `CI=true` testowana jest wersja produkcyjna (`npm run build`, potem `next start`). Aby użyć zainstalowanego Chrome zamiast pobranego Chromium: `PW_CHANNEL=chrome npm test`.

**Testowane scenariusze (24 testy):**

| Plik                    | Scenariusze                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/auth.setup.js`   | logowanie przez formularz i zapis sesji dla pozostałych testów                                                                                                                                                                                                                                                                                                                                                                                             |
| `tests/api.spec.js`     | **API:** utworzenie (201 + `Location`) · **błędne dane → 400 z komunikatami pól** · uszkodzony JSON (400), brak `Content-Type` (415), złe id (400) · **nieistniejące zgłoszenie → 404** · PUT i PATCH (również odrzucenie niepełnych danych) · DELETE z kaskadowym usunięciem komentarzy · filtrowanie, wyszukiwanie, sortowanie i stronicowanie · **bezpieczeństwo:** brak sesji → 401, sfałszowane ciasteczko → 401, żądanie z obcej domeny (CSRF) → 403 |
| `tests/tickets.spec.js` | **interfejs:** dodanie zgłoszenia formularzem · **formularz z błędami nie wysyła danych i pokazuje komunikaty** · edycja i zmiana statusu · usunięcie z potwierdzeniem (oraz anulowanie) · dodanie i usunięcie komentarza · filtrowanie i wyszukiwanie listy (filtr zapisany w URL) · **awaria API → komunikat z przyciskiem „Spróbuj ponownie”** · nieistniejące zgłoszenie                                                                               |
| `tests/auth.spec.js`    | przekierowanie niezalogowanego na logowanie i powrót na żądaną stronę · **błędne hasło** · ochrona przed open redirect · wylogowanie                                                                                                                                                                                                                                                                                                                       |
| `tests/mobile.spec.js`  | widok na telefonie: zwijane menu, lista jako karty                                                                                                                                                                                                                                                                                                                                                                                                         |

Pogrubione scenariusze to scenariusze negatywne.

```
  24 passed (12.7s)
```

Testy uruchamiają się automatycznie po każdym pushu w **GitHub Actions** (`.github/workflows/tests.yml`): audyt zależności, sprawdzenie formatowania, build produkcyjny, testy i raport HTML jako artefakt.

## 6. API

Wszystkie odpowiedzi są w formacie JSON. Żądania z ciałem (POST, PUT, PATCH) wymagają nagłówka `Content-Type: application/json`. Wszystkie endpointy oprócz logowania wymagają zalogowania (ciasteczko sesji). Bez niego zwracają `401`.

### Zasób: zgłoszenie (`ticket`)

| Pole                     | Typ           | Zasady                                                 |
| ------------------------ | ------------- | ------------------------------------------------------ |
| `id`                     | liczba        | nadawane automatycznie                                 |
| `title`                  | tekst         | wymagane, 5–120 znaków                                 |
| `description`            | tekst         | wymagane, 10–2000 znaków                               |
| `requester`              | tekst         | wymagane, 2–80 znaków (kto zgłasza)                    |
| `priority`               | tekst         | `low`, `medium`, `high`, `critical`                    |
| `status`                 | tekst         | `new` (domyślnie), `in_progress`, `resolved`, `closed` |
| `createdAt`, `updatedAt` | data ISO 8601 | nadawane automatycznie                                 |
| `commentCount`           | liczba        | tylko do odczytu                                       |

### Zasób powiązany: komentarz (`comment`)

Pola: `author` (2–80 znaków), `content` (2–1000 znaków). Usunięcie zgłoszenia usuwa jego komentarze (`ON DELETE CASCADE`).

### Lista endpointów

| Metoda | Ścieżka                                | Opis                                                                  | Kody odpowiedzi         |
| ------ | -------------------------------------- | --------------------------------------------------------------------- | ----------------------- |
| GET    | `/api/tickets`                         | lista zgłoszeń (filtrowanie, wyszukiwanie, sortowanie, stronicowanie) | 200, 400, 401           |
| POST   | `/api/tickets`                         | utworzenie zgłoszenia                                                 | 201, 400, 401, 415      |
| GET    | `/api/tickets/:id`                     | jedno zgłoszenie                                                      | 200, 400, 401, 404      |
| PUT    | `/api/tickets/:id`                     | pełna aktualizacja (wszystkie pola wymagane)                          | 200, 400, 401, 404, 415 |
| PATCH  | `/api/tickets/:id`                     | częściowa aktualizacja (np. sam status)                               | 200, 400, 401, 404, 415 |
| DELETE | `/api/tickets/:id`                     | usunięcie zgłoszenia wraz z komentarzami                              | 204, 400, 401, 404      |
| GET    | `/api/tickets/:id/comments`            | komentarze zgłoszenia                                                 | 200, 400, 401, 404      |
| POST   | `/api/tickets/:id/comments`            | dodanie komentarza                                                    | 201, 400, 401, 404, 415 |
| DELETE | `/api/tickets/:id/comments/:commentId` | usunięcie komentarza                                                  | 204, 400, 401, 404      |
| GET    | `/api/stats`                           | liczba zgłoszeń w każdym statusie                                     | 200, 401                |
| POST   | `/api/auth/login`                      | logowanie (`email`, `password`), ustawia ciasteczko sesji             | 200, 400, 401, 429      |
| POST   | `/api/auth/logout`                     | wylogowanie                                                           | 204                     |
| GET    | `/api/auth/me`                         | dane zalogowanego użytkownika                                         | 200, 401                |

**Parametry `GET /api/tickets`** (wszystkie opcjonalne):

| Parametr   | Opis                                                      | Domyślnie    |
| ---------- | --------------------------------------------------------- | ------------ |
| `q`        | szukanie w tytule, opisie i polu zgłaszającego            | –            |
| `status`   | filtr po statusie                                         | –            |
| `priority` | filtr po priorytecie                                      | –            |
| `sort`     | `created_at`, `updated_at`, `title`, `priority`, `status` | `created_at` |
| `order`    | `asc` lub `desc`                                          | `desc`       |
| `page`     | numer strony (od 1)                                       | 1            |
| `limit`    | liczba elementów na stronie (1–50)                        | 10           |

### Znaczenie kodów odpowiedzi

- **200 OK** – poprawny odczyt lub aktualizacja
- **201 Created** – utworzono zasób (nagłówek `Location` wskazuje jego adres)
- **204 No Content** – usunięto zasób (puste ciało odpowiedzi)
- **400 Bad Request** – niepoprawne dane, parametry lub identyfikator
- **401 Unauthorized** – brak zalogowania lub błędne dane logowania
- **403 Forbidden** – żądanie zmieniające dane wysłane z obcej domeny
- **404 Not Found** – zasób o podanym id nie istnieje
- **415 Unsupported Media Type** – brak nagłówka `Content-Type: application/json`
- **429 Too Many Requests** – zbyt wiele nieudanych prób logowania

Błędy mają zawsze ten sam format:

```json
{ "error": "Opis błędu", "details": { "pole": "komunikat dla tego pola" } }
```

### Przykłady

Najpierw logowanie. Ciasteczko sesji zapisujemy do pliku `cookies.txt` i dołączamy do kolejnych żądań:

```bash
curl -c cookies.txt -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@firma.pl","password":"TwojeHaslo"}'
```

> Wersja produkcyjna ustawia ciasteczko z flagą `Secure`. Do testów curlem przez `http://` używaj `npm run dev` albo ustaw `COOKIE_SECURE=false`.

**Utworzenie zgłoszenia**

```bash
curl -i -b cookies.txt -X POST http://localhost:3000/api/tickets \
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
curl -b cookies.txt -X PATCH http://localhost:3000/api/tickets/8 \
  -H "Content-Type: application/json" -d '{"status":"in_progress"}'
```

**Lista z filtrem i stronicowaniem**

```bash
curl -b cookies.txt "http://localhost:3000/api/tickets?status=new&sort=priority&order=desc&page=1&limit=5"
```

```json
{
  "data": [{ "id": 3, "title": "...", "priority": "critical", "status": "new", "...": "..." }],
  "pagination": { "page": 1, "limit": 5, "total": 3, "totalPages": 1 }
}
```

**Nieistniejące zgłoszenie** – `GET /api/tickets/999` zwraca `404 Not Found`:

```json
{ "error": "Zgłoszenie o podanym identyfikatorze nie istnieje" }
```

## 7. Bezpieczeństwo

### Audyt zależności

```
$ npm audit
found 0 vulnerabilities
```

Audyt wykonano 9 grudnia 2026 r. dla wszystkich zależności, również deweloperskich. Nie znaleziono żadnych znanych podatności. Audyt jest też częścią każdego przebiegu GitHub Actions (`npm audit --audit-level=high`), więc nowa podatność o poziomie high lub critical zatrzyma pipeline.

### Zastosowane zabezpieczenia

| Zagrożenie (OWASP Top 10)                | Zabezpieczenie                                                                                                                                                                       | Gdzie w kodzie                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------- |
| Niepoprawne dane wejściowe               | walidacja Zod **na serwerze** w każdym endpoincie, niezależnie od walidacji w formularzu; ograniczenia długości; `CHECK` w schemacie bazy                                            | `lib/validation.js`, `app/api/**/route.js`, `lib/db.js` |
| SQL injection                            | wyłącznie zapytania parametryzowane (`?`, `@nazwa`); nazwy kolumn do sortowania tylko z białej listy                                                                                 | `lib/repository.js`, `lib/constants.js`                 |
| Brak kontroli dostępu                    | logowanie; `proxy.js` blokuje strony (przekierowanie) i API (401) bez ważnej sesji                                                                                                   | `proxy.js`                                              |
| Przechwycenie / podrobienie sesji        | ciasteczko `HttpOnly` (niedostępne dla JS), `SameSite=Lax`, `Secure` w produkcji, ważność 8 h; token podpisany HMAC-SHA256 kluczem z `SESSION_SECRET`                                | `lib/session.js`                                        |
| Wyciek haseł                             | hasła przechowywane wyłącznie jako hash **scrypt** z losową solą; porównanie w stałym czasie                                                                                         | `lib/password.js`                                       |
| Zgadywanie haseł (brute force)           | limit 5 nieudanych prób na 15 minut (429); ten sam komunikat dla złego e-maila i złego hasła                                                                                         | `lib/rate-limit.js`, `app/api/auth/login/route.js`      |
| CSRF                                     | `SameSite=Lax` + odrzucanie żądań POST/PUT/PATCH/DELETE z obcym nagłówkiem `Origin` (403) + wymagany `Content-Type: application/json`                                                | `proxy.js`, `lib/http.js`                               |
| XSS                                      | React automatycznie zamienia znaki specjalne (brak `dangerouslySetInnerHTML`); nagłówek Content-Security-Policy                                                                      | komponenty, `next.config.mjs`                           |
| Clickjacking i inne                      | nagłówki `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`; brak nagłówka `X-Powered-By`                          | `next.config.mjs`                                       |
| Open redirect                            | parametr `?next=` po logowaniu przyjmowany tylko jako ścieżka wewnątrz aplikacji                                                                                                     | `components/LoginForm.js`                               |
| Dane poufne w repozytorium               | konfiguracja w zmiennych środowiskowych; `.env` w `.gitignore`; w repozytorium tylko `.env.example` bez wartości; hasło administratora tylko w `.env`; baza danych poza repozytorium | `.gitignore`, `.env.example`                            |
| Uruchomienie z nadmiernymi uprawnieniami | kontener Docker działa jako użytkownik `node`, nie root                                                                                                                              | `Dockerfile`                                            |

Hasła i klucze występujące w `playwright.config.js` służą wyłącznie do tymczasowej bazy testowej tworzonej przy każdym uruchomieniu testów. Nie są to dane dostępowe do żadnego prawdziwego systemu.

## 8. Strony aplikacji i zrzuty ekranu

| Adres                     | Opis                                                                                                                                                                    |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/logowanie`              | **Logowanie** – jedyna strona dostępna bez zalogowania                                                                                                                  |
| `/`                       | **Pulpit** – liczba zgłoszeń w każdym statusie (kafelki prowadzą do przefiltrowanej listy), alert o otwartych zgłoszeniach krytycznych, 5 ostatnio dodanych zgłoszeń    |
| `/zgloszenia`             | **Lista zgłoszeń** – wyszukiwanie, filtr statusu i priorytetu, sortowanie, stronicowanie; filtry zapisywane w adresie URL. Na komputerze tabela, na telefonie karty     |
| `/zgloszenia/nowe`        | **Nowe zgłoszenie** – formularz z walidacją (komunikaty pod polami, blokada wysłania niepoprawnych danych)                                                              |
| `/zgloszenia/[id]`        | **Szczegóły zgłoszenia** (strona dynamiczna, np. `/zgloszenia/2`) – opis, szybka zmiana statusu, komentarze (dodawanie, usuwanie), usuwanie zgłoszenia z potwierdzeniem |
| `/zgloszenia/[id]/edycja` | **Edycja zgłoszenia** – ten sam komponent formularza co przy dodawaniu, wypełniony aktualnymi danymi                                                                    |

Każdy widok pokazuje wskaźnik ładowania podczas pobierania danych i komunikat z przyciskiem „Spróbuj ponownie” przy błędzie. Po każdej operacji pojawia się powiadomienie (toast), a dane są odświeżane.

| Pulpit                                 | Lista zgłoszeń                                         |
| -------------------------------------- | ------------------------------------------------------ |
| ![Pulpit](docs/screenshots/pulpit.png) | ![Lista zgłoszeń](docs/screenshots/lista-zgloszen.png) |

| Szczegóły zgłoszenia                                               | Widok na telefonie                                                                           |
| ------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| ![Szczegóły zgłoszenia](docs/screenshots/szczegoly-zgloszenia.png) | <img src="docs/screenshots/telefon-lista.png" alt="Lista zgłoszeń na telefonie" width="260"> |

## Struktura projektu

```
app/                      strony (App Router)
├── layout.js             wspólny układ: navbar, stopka, powiadomienia (komponent serwerowy)
├── globals.scss          motyw Bootstrapa (zmienne Sass) + drobne własne style
├── page.js               pulpit "/"
├── logowanie/            strona logowania
├── zgloszenia/           lista, nowe, [id] (szczegóły), [id]/edycja
└── api/                  route handlers – endpointy REST
components/               komponenty interfejsu wielokrotnego użytku
└── views/                widoki klienckie poszczególnych stron
lib/
├── db.js                 połączenie z SQLite, schemat tabel, konto administratora
├── repository.js         zapytania SQL (warstwa dostępu do danych)
├── validation.js         schematy walidacji Zod (wspólne dla serwera i formularzy)
├── session.js            podpisywanie i weryfikacja sesji
├── password.js           hashowanie haseł (scrypt)
├── api-client.js         klient API i hook useApi (ładowanie, błędy, odświeżanie)
└── http.js               wspólne odpowiedzi błędów API
proxy.js                  kontrola dostępu i ochrona CSRF (uruchamiane przed każdym żądaniem)
tests/                    testy Playwright
scripts/                  dodawanie użytkownika, czyszczenie bazy testowej
.github/workflows/        GitHub Actions – testy po każdym pushu
Dockerfile, docker-compose.yml
```

## Etapy projektu (tagi Git)

| Tag       | Zakres                                                                                                   |
| --------- | -------------------------------------------------------------------------------------------------------- |
| `czesc-1` | API REST z pełnym CRUD zgłoszeń i komentarzy, walidacja, SQLite, filtrowanie, sortowanie, stronicowanie  |
| `czesc-2` | interfejs w Bootstrapie połączony z API, komponenty, formularze z walidacją, responsywność               |
| `czesc-3` | testy Playwright, logowanie, zabezpieczenia, zmienne środowiskowe, audyt, wersja produkcyjna, CI, Docker |
