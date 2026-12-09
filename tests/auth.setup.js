import { test as setup, expect } from '@playwright/test';
import { TEST_USER } from '../playwright.config';

setup('logowanie użytkownika testowego', async ({ page }) => {
  await page.goto('/logowanie');
  await page.getByLabel('E-mail').fill(TEST_USER.email);
  await page.getByLabel('Hasło').fill(TEST_USER.password);
  await page.getByRole('button', { name: 'Zaloguj' }).click();

  await expect(page).toHaveURL('/');
  await expect(page.getByTestId('current-user')).toHaveText(TEST_USER.name);

  await page.context().storageState({ path: 'playwright/.auth/user.json' });
});
