import { test, expect } from '@playwright/test';
import { createTicket } from './helpers';

test.describe('Widok na telefonie', () => {
  test('menu zwija się do przycisku, a lista zgłoszeń wyświetla się jako karty', async ({ page, request }) => {
    const ticket = await createTicket(request);
    await page.goto('/zgloszenia');

    const menuLink = page.getByRole('navigation', { name: 'Główna nawigacja' }).getByRole('link', { name: 'Pulpit' });
    await expect(menuLink).toBeHidden();
    await page.getByRole('button', { name: 'Przełącz menu' }).click();
    await expect(menuLink).toBeVisible();

    await expect(page.locator('table')).toBeHidden();
    const card = page.getByRole('link', { name: new RegExp(ticket.title) });
    await expect(card).toBeVisible();

    await card.click();
    await expect(page).toHaveURL(`/zgloszenia/${ticket.id}`);
  });
});
