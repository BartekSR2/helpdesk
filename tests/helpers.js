import { expect } from '@playwright/test';

let counter = 0;

export function uniqueTitle(prefix = 'Zgłoszenie testowe') {
  counter += 1;
  return `${prefix} ${Date.now().toString(36)}-${counter}`;
}

export function ticketData(overrides = {}) {
  return {
    title: uniqueTitle(),
    description: 'Opis zgłoszenia utworzonego przez test automatyczny.',
    requester: 'Jan Testowy',
    priority: 'medium',
    ...overrides,
  };
}

export async function createTicket(request, overrides = {}) {
  const response = await request.post('/api/tickets', { data: ticketData(overrides) });
  expect(response.status()).toBe(201);
  return response.json();
}
