import { test, expect } from '@playwright/test';
import { createTicket, uniqueTitle } from './helpers';

test.describe('Obsługa zgłoszeń w interfejsie', () => {
  test('użytkownik dodaje nowe zgłoszenie przez formularz', async ({ page }) => {
    const title = uniqueTitle('Nie działa drukarka');

    await page.goto('/');
    await page.getByRole('link', { name: 'Nowe zgłoszenie' }).first().click();
    await expect(page).toHaveURL('/zgloszenia/nowe');

    await page.getByLabel('Tytuł').fill(title);
    await page.getByLabel('Opis problemu').fill('Drukarka w pokoju 204 zgłasza zacięcie papieru.');
    await page.getByLabel('Zgłaszający').fill('Anna Kowalska');
    await page.getByLabel('Priorytet').selectOption('high');
    await page.getByRole('button', { name: 'Dodaj zgłoszenie' }).click();

    await expect(page).toHaveURL(/\/zgloszenia\/\d+$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.getByText('Dodano nowe zgłoszenie')).toBeVisible();
    await expect(page.getByTestId('ticket-requester')).toHaveText('Anna Kowalska');
    await expect(page.getByText('Wysoki')).toBeVisible();
    await expect(page.getByText('Nowe', { exact: true }).first()).toBeVisible();

    await page.goto(`/zgloszenia?q=${encodeURIComponent(title)}`);
    await expect(page.getByRole('link', { name: title })).toBeVisible();
  });

  test('formularz blokuje wysłanie niepoprawnych danych i pokazuje komunikaty przy polach', async ({ page }) => {
    const posts = [];
    page.on('request', (req) => req.method() === 'POST' && req.url().includes('/api/tickets') && posts.push(req));

    await page.goto('/zgloszenia/nowe');
    await page.getByLabel('Tytuł').fill('abc');
    await page.getByRole('button', { name: 'Dodaj zgłoszenie' }).click();

    await expect(page.getByText('Tytuł musi mieć co najmniej 5 znaków')).toBeVisible();
    await expect(page.getByText('Opis musi mieć co najmniej 10 znaków')).toBeVisible();
    await expect(page.getByText(/zgłaszającego musi mieć co najmniej 2 znaki/)).toBeVisible();
    await expect(page.getByLabel('Tytuł')).toHaveClass(/is-invalid/);
    await expect(page).toHaveURL('/zgloszenia/nowe');
    expect(posts).toHaveLength(0);

    await page.getByLabel('Tytuł').fill('Poprawny tytuł zgłoszenia');
    await expect(page.getByText('Tytuł musi mieć co najmniej 5 znaków')).toBeHidden();
  });

  test('użytkownik edytuje zgłoszenie i zmienia jego status', async ({ page, request }) => {
    const ticket = await createTicket(request);

    await page.goto(`/zgloszenia/${ticket.id}`);
    await page.getByRole('link', { name: 'Edytuj' }).click();
    await expect(page).toHaveURL(`/zgloszenia/${ticket.id}/edycja`);
    await expect(page.getByLabel('Tytuł')).toHaveValue(ticket.title);

    await page.getByLabel('Tytuł').fill('Tytuł zmieniony w teście');
    await page.getByLabel('Priorytet').selectOption('critical');
    await page.getByRole('button', { name: 'Zapisz zmiany' }).click();

    await expect(page).toHaveURL(`/zgloszenia/${ticket.id}`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tytuł zmieniony w teście');
    await expect(page.getByText('Krytyczny')).toBeVisible();

    await page.getByRole('button', { name: 'Rozwiązane' }).click();
    await expect(page.getByText('Zmieniono status na „Rozwiązane”')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Rozwiązane' })).toHaveAttribute('aria-pressed', 'true');

    const saved = await (await request.get(`/api/tickets/${ticket.id}`)).json();
    expect(saved).toMatchObject({ title: 'Tytuł zmieniony w teście', priority: 'critical', status: 'resolved' });
  });

  test('usunięcie wymaga potwierdzenia – „Anuluj” nie usuwa, „Tak, usuń” usuwa', async ({ page, request }) => {
    const ticket = await createTicket(request);
    await page.goto(`/zgloszenia/${ticket.id}`);

    await page.getByRole('button', { name: 'Usuń', exact: true }).click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toContainText(ticket.title);
    await dialog.getByRole('button', { name: 'Anuluj' }).click();
    await expect(dialog).toBeHidden();
    expect((await request.get(`/api/tickets/${ticket.id}`)).status()).toBe(200);

    await page.getByRole('button', { name: 'Usuń', exact: true }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Tak, usuń' }).click();

    await expect(page).toHaveURL('/zgloszenia');
    await expect(page.getByText('Usunięto zgłoszenie')).toBeVisible();
    expect((await request.get(`/api/tickets/${ticket.id}`)).status()).toBe(404);
  });

  test('użytkownik dodaje i usuwa komentarz', async ({ page, request }) => {
    const ticket = await createTicket(request);
    await page.goto(`/zgloszenia/${ticket.id}`);
    await expect(page.getByText('Brak komentarzy')).toBeVisible();

    await expect(page.getByPlaceholder('Autor')).toHaveValue('Tester Automatyczny');

    await page.getByRole('button', { name: 'Dodaj komentarz' }).click();
    await expect(page.getByText('Komentarz musi mieć co najmniej 2 znaki')).toBeVisible();

    await page.getByPlaceholder('Treść komentarza').fill('Wymieniono toner, proszę sprawdzić.');
    await page.getByRole('button', { name: 'Dodaj komentarz' }).click();

    const list = page.getByTestId('comment-list');
    await expect(list).toContainText('Wymieniono toner, proszę sprawdzić.');
    await expect(page.getByPlaceholder('Treść komentarza')).toHaveValue('');

    await page.getByRole('button', { name: /Usuń komentarz autora/ }).click();
    await page.getByRole('dialog').getByRole('button', { name: 'Usuń' }).click();
    await expect(page.getByText('Brak komentarzy')).toBeVisible();
  });

  test('lista zgłoszeń filtruje po statusie i wyszukuje po frazie', async ({ page, request }) => {
    const tag = uniqueTitle('Lista');
    await createTicket(request, { title: `${tag} otwarte` });
    const closed = await createTicket(request, { title: `${tag} zamknięte` });
    await request.patch(`/api/tickets/${closed.id}`, { data: { status: 'closed' } });

    await page.goto('/zgloszenia');
    await page.getByLabel('Szukaj').fill(tag);
    await expect(page).toHaveURL(/q=/);
    const rows = page.locator('table tbody tr');
    await expect(rows).toHaveCount(2);

    await page.getByLabel('Status').selectOption('closed');
    await expect(page).toHaveURL(/status=closed/);
    await expect(rows).toHaveCount(1);
    await expect(rows.first()).toContainText(`${tag} zamknięte`);

    await page.reload();
    await expect(page.getByLabel('Status')).toHaveValue('closed');
    await expect(rows).toHaveCount(1);

    await page.getByLabel('Szukaj').fill('fraza-ktorej-nie-ma-xyz');
    await expect(page.getByText('Brak zgłoszeń spełniających kryteria')).toBeVisible();
  });

  test('błąd serwera pokazuje komunikat z możliwością ponowienia zamiast pustego ekranu', async ({ page }) => {
    let fail = true;
    await page.route('**/api/tickets?*', (route) =>
      fail ? route.fulfill({ status: 500, json: { error: 'Baza danych jest niedostępna' } }) : route.continue(),
    );

    await page.goto('/zgloszenia');
    const alert = page.getByRole('alert').filter({ hasText: 'Baza danych jest niedostępna' });
    await expect(alert).toBeVisible();

    fail = false;
    await page.getByRole('button', { name: 'Spróbuj ponownie' }).click();
    await expect(alert).toBeHidden();
    await expect(page.getByLabel('Szukaj')).toBeVisible();
  });

  test('nieistniejące zgłoszenie wyświetla czytelny komunikat', async ({ page }) => {
    await page.goto('/zgloszenia/999999');
    await expect(page.getByText('Zgłoszenie #999999 nie istnieje')).toBeVisible();
    await page.getByRole('link', { name: 'Wróć do listy' }).click();
    await expect(page).toHaveURL('/zgloszenia');
  });
});
