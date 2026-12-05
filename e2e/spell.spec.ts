// Stop Spell: setting a destination behind the curtain, spelling it, and the computer's words.
import { expect, test, type Page } from '@playwright/test';
import { againstComputer, asReturningVisitor, status } from './support/game';

test.beforeEach(asReturningVisitor);

const key = (page: Page, letter: string) =>
  page.getByRole('region', { name: 'Ticket office keyboard' }).getByRole('button', {
    name: new RegExp(`^${letter}(,|$)`),
  });

async function press(page: Page, ...letters: string[]): Promise<void> {
  for (const letter of letters) {
    await key(page, letter).click();
  }
}

test.describe('stop spell', () => {
  test('two people: one sets the destination unseen, the other spells it aboard', async ({
    page,
  }) => {
    await page.goto('/spell');
    await expect(status(page)).toContainText('types the destination');
    await press(page, 'T', 'R', 'E', 'N');
    await page.getByRole('button', { name: 'Set destination' }).click();
    // The phone goes to the speller: the word was never on screen for them.
    await page.getByRole('button', { name: 'Ready, spell it' }).click();
    await expect(page.getByRole('img', { name: /^Letter \d: hidden$/ })).toHaveCount(4);
    await press(page, 'Z');
    await expect(key(page, 'Z')).toHaveAccessibleName('Z, not there');
    await expect(page.getByRole('img', { name: 'The train leaves in 6 minutes' })).toBeVisible();
    await press(page, 'T', 'R', 'E', 'N');
    await expect(status(page)).toContainText('is aboard');
    await expect(page.getByRole('button', { name: 'Rematch' })).toBeVisible();
  });

  test('against the computer: its word waits, and each miss moves the clock on', async ({
    page,
  }) => {
    await page.goto('/spell');
    await againstComputer(page);
    const clock = page.getByRole('img', { name: /^The train leaves in \d+ minutes?$/ });
    // The first level allows eight misses.
    await expect(clock).toHaveAccessibleName('The train leaves in 8 minutes', { timeout: 10_000 });
    // The clock waits from the start; the word's places come once the computer has set it.
    const places = page.getByRole('img', { name: /^Letter \d+: hidden$/ });
    await expect(places.first()).toBeVisible({ timeout: 10_000 });
    const hidden = await places.count();
    expect(hidden).toBeGreaterThanOrEqual(4);
    expect(hidden).toBeLessThanOrEqual(6);
    // A letter tried once cannot be tried again; Ñ is on the keyboard only in Spanish.
    await press(page, 'E');
    await expect(key(page, 'E')).toBeDisabled();
    await expect(key(page, 'Ñ')).toHaveCount(0);
  });

  test('the keyboard types the destination and spells it', async ({ page, isMobile }) => {
    test.skip(isMobile, 'A keyboard flow');
    await page.goto('/spell');
    await expect(status(page)).toContainText('types the destination');
    await page.keyboard.type('sol');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('l');
    await page.keyboard.press('Enter');
    await page.getByRole('button', { name: 'Ready, spell it' }).click();
    await page.keyboard.type('sol');
    await expect(status(page)).toContainText('is aboard');
  });
});
