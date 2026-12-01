// The account's screens as a guest: the e2e API has no database, so creating an account or signing
// in is proven by the API's own tests; here, the ways in and what a guest sees.
import { expect, test } from '@playwright/test';
import { PREFERENCES } from './support/game';

test.beforeEach(async ({ page }) => {
  await page.addInitScript((key) => {
    if (!localStorage.getItem(key)) {
      const seenTutorials = ['super3t', 'classic', 'dots', 'fleet', 'crack'];
      localStorage.setItem(key, JSON.stringify({ seenTutorials }));
    }
  }, PREFERENCES);
});

test('a guest reaches the account ticket from the launcher, both ways in', async ({ page }) => {
  await page.goto('/');
  // The account sits in the launcher's head, in sight without scrolling.
  const account = page.getByRole('button', { name: 'Sign in' });
  await expect(account).toBeInViewport();
  await account.click();
  const ticket = page.getByRole('dialog', { name: 'Your account' });
  await expect(ticket).toBeVisible();
  await expect(ticket.getByRole('heading', { name: 'Your account' })).toBeFocused();
  await expect(ticket.getByLabel('Alias')).toBeVisible();
  await expect(ticket.getByRole('button', { name: 'Create account' })).toBeVisible();
  await ticket.getByRole('radio', { name: 'Sign in' }).check();
  await expect(ticket.getByRole('button', { name: 'Sign in with a passkey' })).toBeVisible();
  await expect(ticket.getByLabel('Alias')).toHaveCount(0);
  await ticket.getByRole('button', { name: 'Close' }).click();
  await expect(ticket).toBeHidden();
});

test('creating an account checks the alias before asking the device', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Sign in' }).click();
  const ticket = page.getByRole('dialog', { name: 'Your account' });
  await ticket.getByLabel('Alias').fill('a b');
  await ticket.getByLabel('Email').fill('ana@example.com');
  await ticket.getByRole('button', { name: 'Create account' }).click();
  await expect(ticket.getByLabel('Alias')).toHaveAttribute('aria-invalid', 'true');
});

test('a guest’s profile offers the ways in', async ({ page }) => {
  await page.goto('/account');
  await expect(page.getByRole('heading', { level: 1, name: 'Your pass' })).toBeVisible();
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('dialog', { name: 'Your account' })).toBeVisible();
});

test('a link that cannot be opened says so and leads home', async ({ page }) => {
  await page.goto('/account/link?token=nope');
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByRole('link', { name: 'Home' }).click();
  await expect(page).toHaveURL(/\/$/);
});
