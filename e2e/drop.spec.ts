// Disc Drop: coaches rolling down tracks, a train of four, a full track, and the opponent.
import { expect, test, type Page } from '@playwright/test';
import { againstComputer, asReturningVisitor, savedMoves, status } from './support/game';

test.beforeEach(asReturningVisitor);

const track = (page: Page, number: number) =>
  page.getByRole('button', { name: new RegExp(`^Track ${number}, `) });

/** Rolls coaches down the tracks in order, numbered from 1. */
async function drop(page: Page, ...tracks: number[]): Promise<void> {
  for (const number of tracks) {
    await track(page, number).click();
  }
}

test.describe('disc drop', () => {
  test('a train of four across wins, and the yard says so', async ({ page }) => {
    await page.goto('/drop');
    await expect(status(page)).toHaveText('X to move.');
    await drop(page, 1, 1, 2, 2, 3);
    await expect(track(page, 1)).toHaveAccessibleName('Track 1, 2 coaches');
    await expect(status(page)).toHaveText('X drops a coach down track 3. O to move.');
    await drop(page, 3, 4);
    await expect(status(page)).toHaveText('X makes a train of four. Game over. X wins.');
    await expect(page.getByRole('button', { name: 'Rematch' })).toBeVisible();
  });

  test('a full track refuses another coach; the game resumes after a reload', async ({ page }) => {
    await page.goto('/drop');
    await drop(page, 4, 4, 4, 4, 4, 4);
    await expect(track(page, 4)).toHaveAccessibleName('Track 4, full');
    await expect(track(page, 4)).toHaveAttribute('aria-disabled', 'true');
    // A tap on it is refused in the sentence, never silently.
    await track(page, 4).click({ force: true });
    await expect(page.getByText('That track is full: pick another.').first()).toBeVisible();
    await expect(status(page)).toContainText('X to move.');
    await expect.poll(() => savedMoves(page, 'drop')).toBe(6);
    await page.reload();
    await expect(track(page, 4)).toHaveAccessibleName('Track 4, full');
  });

  test('the keyboard picks a track by its number and drops with Enter', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'A keyboard flow');
    await page.goto('/drop');
    await track(page, 4).focus();
    await page.keyboard.press('6');
    await expect(track(page, 6)).toBeFocused();
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.press('Enter');
    await expect(track(page, 5)).toHaveAccessibleName('Track 5, 1 coach');
  });

  test('the computer answers every coach', async ({ page }) => {
    await page.goto('/drop');
    await againstComputer(page);
    await drop(page, 4);
    // The computer's coach joins the yard: two moves saved, then four.
    await expect.poll(() => savedMoves(page, 'drop'), { timeout: 10_000 }).toBe(2);
    await expect(status(page)).toContainText('X to move.');
    await drop(page, 4);
    await expect.poll(() => savedMoves(page, 'drop'), { timeout: 10_000 }).toBe(4);
  });
});
