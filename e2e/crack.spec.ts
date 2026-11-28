// Code Crack: setting a code behind the curtain, guessing it with tickets, the computer's code, the
// code length and resuming.
import { expect, test, type Page } from '@playwright/test';
import { againstComputer, asReturningVisitor, savedMoves } from './support/game';

test.beforeEach(asReturningVisitor);

/** The sentence under the departure row. */
const why = (page: Page) => page.getByRole('region', { name: 'Next turn' }).getByRole('paragraph');
const machine = (page: Page) => page.getByRole('region', { name: 'Ticket machine' });
const roll = (page: Page) => page.getByRole('list', { name: 'Tickets tried' });

/** Keys a code on the machine's keypad. */
async function key(page: Page, code: string): Promise<void> {
  for (const digit of code) {
    await machine(page).getByRole('button', { name: digit, exact: true }).click();
  }
}

test.describe('code crack', () => {
  test('two people: one sets the code behind a curtain, the other cracks it, then roles swap', async ({
    page,
  }) => {
    await page.goto('/crack');
    await expect(why(page)).toHaveText(
      'Player 2 sets the code (4 different digits). Player 1, look away.',
    );
    await key(page, '0193');
    // A digit goes on the ticket once: its key is off while it is there.
    await expect(machine(page).getByRole('button', { name: '1', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: 'Set code' }).click();

    // The curtain: the phone goes to the breaker, and the code is nowhere on the page.
    await expect(page.getByRole('heading', { name: "Player 1's turn" })).toBeVisible();
    await expect(page.getByText('0193')).toHaveCount(0);
    await expect(machine(page)).toHaveCount(0);
    await page.getByRole('button', { name: 'Ready to crack it' }).click();
    // The machine (and its keyboard) comes back once the curtain lifts.
    await expect(machine(page)).toBeVisible();

    // Typing works too: digits, Backspace and Enter.
    await page.keyboard.type('0124');
    await page.keyboard.press('Backspace');
    await page.keyboard.type('3');
    await page.keyboard.press('Enter');
    await expect(why(page)).toHaveText('0123: 3 seats, 0 coaches. 9 tickets left.');
    await expect(roll(page).getByRole('listitem')).toHaveAccessibleName(
      'Ticket 1: 0 1 2 3, 3 seats, 0 coaches',
    );
    await expect(page.getByText('Sealed code')).toBeVisible();

    await key(page, '0193');
    await page.getByRole('button', { name: 'Try' }).click();
    await expect(why(page)).toHaveText('Player 1 cracked the code in 2 tickets.');
    // Over: the departure row shows the code itself, so its stub is gone.
    await expect(page.getByText('Sealed code')).toHaveCount(0);

    await page.getByRole('button', { name: 'Rematch' }).click();
    await expect(why(page)).toHaveText(
      'Player 1 sets the code (4 different digits). Player 2, look away.',
    );
  });

  test('against the computer: its code stays sealed, the tickets are saved and come back', async ({
    page,
  }) => {
    await page.goto('/crack');
    await againstComputer(page);
    await expect(why(page)).toHaveText('Try a code: you have 10 tickets.');
    await expect(page.getByText('Sealed code')).toBeVisible();
    // No undo to peek with: the code is hidden information.
    await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);

    await key(page, '0123');
    await page.getByRole('button', { name: 'Try' }).click();
    await expect(roll(page).getByRole('listitem')).toHaveCount(1);
    await expect(why(page)).toHaveText(/^0123: \d seats?, \d coach(es)?\. 9 tickets left\.$/);

    // The setting and the guess are saved before the reload.
    await expect.poll(() => savedMoves(page, 'crack'), { timeout: 15_000 }).toBe(2);
    await page.reload();
    await expect(roll(page).getByRole('listitem')).toHaveCount(1);
    await expect(machine(page)).toContainText('Ticket 02 / 10');
  });

  test('plays a shorter code chosen in settings, with its own tickets', async ({ page }) => {
    await page.goto('/crack');
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('radio', { name: '3 digits' }).check();
    await page.getByRole('button', { name: 'Close settings' }).click();
    await expect(why(page)).toHaveText(
      'Player 2 sets the code (3 different digits). Player 1, look away.',
    );
    await key(page, '012');
    await expect(machine(page).getByRole('button', { name: '3', exact: true })).toBeDisabled();
    await page.getByRole('button', { name: 'Set code' }).click();
    await page.getByRole('button', { name: 'Ready to crack it' }).click();
    await expect(why(page)).toHaveText('Try a code: you have 8 tickets.');
  });
});
