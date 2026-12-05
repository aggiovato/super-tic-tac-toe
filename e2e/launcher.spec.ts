// The launcher: the screen every start lands on, with the next trip and every game.
import { expect, test } from '@playwright/test';
import { asReturningVisitor, PREFERENCES } from './support/game';

test.beforeEach(async ({ page }) => {
  // The how-to-play tickets were seen; the launcher itself has none.
  await page.addInitScript((key) => {
    if (!localStorage.getItem(key)) {
      const seenTutorials = ['super3t', 'classic', 'dots', 'fleet', 'crack'];
      localStorage.setItem(key, JSON.stringify({ seenTutorials }));
    }
  }, PREFERENCES);
});

const trip = (page: import('@playwright/test').Page) =>
  page.getByRole('region', { name: 'Your next trip' });

test('the first visit boards Super 3T, and every game is one tap away', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'Super 3T' })).toBeVisible();
  await expect(trip(page).getByRole('heading', { name: 'Super 3T' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Ship Sink' })).toHaveAttribute('href', '/fleet');
  await trip(page).getByRole('link', { name: 'Play: Super 3T' }).click();
  await expect(page).toHaveURL(/\/super3t$/);
});

test('a returning player resumes the last game, and its title leads back home', async ({
  page,
}) => {
  await page.goto('/classic');
  await page.getByRole('button', { name: /^Cell 5,/ }).click();
  await expect(page.getByRole('button', { name: /^Cell 5, X/ })).toBeVisible();
  // The game's name in the masthead is the way home.
  await page.getByRole('link', { name: 'Super 3T', exact: true }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(trip(page).getByRole('heading', { name: 'Classic' })).toBeVisible();
  await expect(trip(page)).toContainText('Playing');
  await trip(page).getByRole('link', { name: 'Continue: Classic' }).click();
  await expect(page).toHaveURL(/\/classic$/);
  await expect(page.getByRole('button', { name: /^Cell 5, X/ })).toBeVisible();
});

test('the rooms this device holds a seat in are offered beside the trip', async ({ page }) => {
  await page.addInitScript(() => {
    const room = { gameId: 'fleet', seat: 0, token: 'seat', savedAt: Date.now(), left: true };
    localStorage.setItem('super3t.online-rooms', JSON.stringify({ r00m: room }));
  });
  await page.goto('/');
  await expect(trip(page).getByRole('link', { name: 'Your room' })).toHaveAttribute(
    'href',
    '/rooms',
  );
});

test('a new player meets the computer at Veterano in every game', async ({ page }) => {
  await page.goto('/classic');
  await page.getByRole('button', { name: /^Cell 5,/ }).click();
  // The computer answers, at a person's pace.
  await expect(page.getByRole('button', { name: /, O$/ })).toHaveCount(1, { timeout: 5000 });
  await page.goto('/');
  await expect(trip(page)).toContainText('Computer · Veteran');
});

test('the language switches from the launcher', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Language: Español' }).click();
  await expect(page.getByRole('region', { name: 'Tu próximo viaje' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Juegos' })).toBeVisible();
});

test.describe('a link into a game', () => {
  test.beforeEach(asReturningVisitor);

  test('skips the launcher', async ({ page }) => {
    await expect(page).toHaveURL(/\/super3t$/);
    await expect(page.getByRole('region', { name: 'Your next trip' })).toHaveCount(0);
  });
});

test('the launcher leads to the catalogue, every game a ticket that opens it', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'All the games' }).click();
  await expect(page).toHaveURL(/\/games$/);
  await expect(page.getByRole('heading', { name: 'Games', level: 1 })).toBeVisible();
  const tickets = page.getByRole('list').getByRole('link');
  await expect(tickets).toHaveCount(6);
  // The launcher's arrow, mirrored, turns the page back; and forward again.
  await page.getByRole('button', { name: 'Back to the start' }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.getByRole('link', { name: 'All the games' }).click();
  await expect(tickets).toHaveCount(6);
  await expect(tickets.first()).toHaveAccessibleName(
    /^Super 3T: ≈ 10 min, difficulty 3 of 3, Not played$/,
  );
  await tickets.filter({ hasText: 'Boxes' }).click();
  await expect(page).toHaveURL(/\/dots$/);
});
