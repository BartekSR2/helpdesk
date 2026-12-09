import { test, expect } from '@playwright/test';
import Database from 'better-sqlite3';
import { createTicket, ticketData, uniqueTitle } from './helpers';

test.describe('API REST – zgłoszenia', () => {
  test('POST /api/tickets tworzy zgłoszenie i zwraca 201 z nagłówkiem Location', async ({ request }) => {
    const data = ticketData({ priority: 'high' });
    const response = await request.post('/api/tickets', { data });

    expect(response.status()).toBe(201);
    const ticket = await response.json();
    expect(ticket).toMatchObject({ ...data, status: 'new', commentCount: 0 });
    expect(ticket.id).toEqual(expect.any(Number));
    expect(response.headers()['location']).toBe(`/api/tickets/${ticket.id}`);

    const fetched = await request.get(`/api/tickets/${ticket.id}`);
    expect(fetched.status()).toBe(200);
    expect((await fetched.json()).title).toBe(data.title);
  });

  test('POST z niepoprawnymi danymi zwraca 400 i komunikat dla każdego błędnego pola', async ({ request }) => {
    const response = await request.post('/api/tickets', {
      data: { title: 'ab', description: '', priority: 'pilne' },
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Niepoprawne dane wejściowe');
    expect(body.details).toEqual({
      title: 'Tytuł musi mieć co najmniej 5 znaków',
      description: 'Opis musi mieć co najmniej 10 znaków',
      requester: 'Zgłaszający jest wymagany',
      priority: expect.stringContaining('Priorytet musi mieć jedną z wartości'),
    });
  });

  test('odrzuca uszkodzony JSON (400), brak Content-Type (415) i niepoprawne id (400)', async ({ request }) => {
    const badJson = await request.post('/api/tickets', {
      headers: { 'Content-Type': 'application/json' },
      data: '{"title": ',
    });
    expect(badJson.status()).toBe(400);

    const noJson = await request.post('/api/tickets', { form: { title: 'Formularz HTML' } });
    expect(noJson.status()).toBe(415);

    const badId = await request.get('/api/tickets/abc');
    expect(badId.status()).toBe(400);
  });

  test('GET nieistniejącego zgłoszenia zwraca 404', async ({ request }) => {
    const response = await request.get('/api/tickets/999999');
    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: 'Zgłoszenie o podanym identyfikatorze nie istnieje' });
  });

  test('PUT zastępuje całe zgłoszenie, a PATCH zmienia tylko podane pola', async ({ request }) => {
    const ticket = await createTicket(request);

    const put = await request.put(`/api/tickets/${ticket.id}`, {
      data: { ...ticketData(), title: 'Tytuł po edycji PUT', status: 'in_progress', priority: 'critical' },
    });
    expect(put.status()).toBe(200);
    expect(await put.json()).toMatchObject({ title: 'Tytuł po edycji PUT', status: 'in_progress' });

    const incompletePut = await request.put(`/api/tickets/${ticket.id}`, { data: ticketData() });
    expect(incompletePut.status()).toBe(400);

    const patch = await request.patch(`/api/tickets/${ticket.id}`, { data: { status: 'resolved' } });
    expect(patch.status()).toBe(200);
    expect(await patch.json()).toMatchObject({ title: 'Tytuł po edycji PUT', status: 'resolved' });

    const emptyPatch = await request.patch(`/api/tickets/${ticket.id}`, { data: {} });
    expect(emptyPatch.status()).toBe(400);
  });

  test('DELETE usuwa zgłoszenie razem z komentarzami (204, potem 404)', async ({ request }) => {
    const ticket = await createTicket(request);
    const comment = await request.post(`/api/tickets/${ticket.id}/comments`, {
      data: { author: 'Serwisant', content: 'Sprawdzam problem.' },
    });
    expect(comment.status()).toBe(201);

    const del = await request.delete(`/api/tickets/${ticket.id}`);
    expect(del.status()).toBe(204);
    expect(await del.text()).toBe('');

    expect((await request.get(`/api/tickets/${ticket.id}`)).status()).toBe(404);
    expect((await request.delete(`/api/tickets/${ticket.id}`)).status()).toBe(404);

    const db = new Database('./data/test.db', { readonly: true });
    const { count } = db.prepare('SELECT COUNT(*) AS count FROM comments WHERE ticket_id = ?').get(ticket.id);
    db.close();
    expect(count).toBe(0);
  });

  test('lista obsługuje filtrowanie, wyszukiwanie, sortowanie i stronicowanie', async ({ request }) => {
    const tag = uniqueTitle('Filtr');
    await createTicket(request, { title: `${tag} A`, priority: 'low' });
    await createTicket(request, { title: `${tag} B`, priority: 'critical' });
    await createTicket(request, { title: `${tag} C`, priority: 'medium' });

    const search = await (
      await request.get(`/api/tickets?q=${encodeURIComponent(tag)}&sort=priority&order=desc`)
    ).json();
    expect(search.data.map((t) => t.title)).toEqual([`${tag} B`, `${tag} C`, `${tag} A`]);
    expect(search.pagination.total).toBe(3);

    const filtered = await (await request.get(`/api/tickets?q=${encodeURIComponent(tag)}&priority=critical`)).json();
    expect(filtered.data).toHaveLength(1);

    const page2 = await (await request.get(`/api/tickets?q=${encodeURIComponent(tag)}&limit=2&page=2`)).json();
    expect(page2.data).toHaveLength(1);
    expect(page2.pagination).toEqual({ page: 2, limit: 2, total: 3, totalPages: 2 });

    const invalid = await request.get('/api/tickets?status=nieznany&limit=500');
    expect(invalid.status()).toBe(400);
    expect(Object.keys((await invalid.json()).details)).toEqual(['status', 'limit']);
  });
});

test.describe('API REST – bezpieczeństwo', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('żądania bez zalogowania są odrzucane z kodem 401', async ({ request }) => {
    expect((await request.get('/api/tickets')).status()).toBe(401);
    expect((await request.post('/api/tickets', { data: ticketData() })).status()).toBe(401);
  });

  test('sfałszowane ciasteczko sesji nie daje dostępu', async ({ request }) => {
    const response = await request.get('/api/tickets', {
      headers: { Cookie: 'helpdesk_session=eyJzdWIiOjEsImV4cCI6OTk5OTk5OTk5OX0.podrobiony-podpis' },
    });
    expect(response.status()).toBe(401);
  });

  test('żądanie zmieniające dane z obcej domeny (CSRF) jest odrzucane z kodem 403', async ({ playwright }) => {
    const authed = await playwright.request.newContext({
      baseURL: test.info().project.use.baseURL,
      storageState: 'playwright/.auth/user.json',
    });
    const response = await authed.post('/api/tickets', {
      data: ticketData(),
      headers: { Origin: 'https://zlosliwa-strona.example' },
    });
    expect(response.status()).toBe(403);
    await authed.dispose();
  });
});
