import { test, expect } from '@playwright/test';
import { TEST_USER } from '../playwright.config';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Logowanie', () => {
  test('niezalogowany użytkownik jest przekierowany na logowanie i po nim wraca na żądaną stronę', async ({ page }) => {
    await page.goto('/zgloszenia?status=new');
    await expect(page).toHaveURL(/\/logowanie\?next=/);

    await page.getByLabel('E-mail').fill(TEST_USER.email);
    await page.getByLabel('Hasło').fill(TEST_USER.password);
    await page.getByRole('button', { name: 'Zaloguj' }).click();

    await expect(page).toHaveURL('/zgloszenia?status=new');
    await expect(page.getByRole('heading', { name: 'Zgłoszenia' })).toBeVisible();
  });

  test('błędne hasło pokazuje komunikat i nie loguje', async ({ page }) => {
    await page.goto('/logowanie');
    await page.getByLabel('E-mail').fill(TEST_USER.email);
    await page.getByLabel('Hasło').fill('zle-haslo');
    await page.getByRole('button', { name: 'Zaloguj' }).click();

    await expect(page.getByRole('alert').filter({ hasText: 'Nieprawidłowy e-mail lub hasło' })).toBeVisible();
    await expect(page).toHaveURL('/logowanie');
  });

  test('przekierowanie po logowaniu nie wyprowadza poza aplikację (open redirect)', async ({ page }) => {
    await page.goto('/logowanie?next=//zlosliwa-strona.example');
    await page.getByLabel('E-mail').fill(TEST_USER.email);
    await page.getByLabel('Hasło').fill(TEST_USER.password);
    await page.getByRole('button', { name: 'Zaloguj' }).click();
    await expect(page).toHaveURL('/');
  });

  test('wylogowanie kończy sesję', async ({ page }) => {
    await page.goto('/logowanie');
    await page.getByLabel('E-mail').fill(TEST_USER.email);
    await page.getByLabel('Hasło').fill(TEST_USER.password);
    await page.getByRole('button', { name: 'Zaloguj' }).click();
    await expect(page.getByTestId('current-user')).toBeVisible();

    await page.getByRole('button', { name: 'Wyloguj' }).click();
    await expect(page).toHaveURL('/logowanie');

    await page.goto('/zgloszenia');
    await expect(page).toHaveURL(/\/logowanie/);
  });
});
