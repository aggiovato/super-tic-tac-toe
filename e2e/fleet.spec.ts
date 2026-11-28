// Ship Sink: placing the fleet, aiming and firing, the computer's replies and resuming.
import { expect, test, type Page } from '@playwright/test';
import { asReturningVisitor, savedMoves, status } from './support/game';

test.beforeEach(asReturningVisitor);

const enemy = (page: Page) => page.getByRole('group', { name: 'Enemy waters', exact: true });
const enemyCell = (page: Page, name: string) =>
  enemy(page).getByRole('button', { name: new RegExp(`^${name},`) });
const ROWS = 'ABCDEFGHIJ';
/** The sentence under the departure row. */
const why = (page: Page) => page.getByRole('region', { name: 'Next turn' }).getByRole('paragraph');

/** Places the dealt fleet, after shuffling and turning a ship. */
async function placeFleet(page: Page): Promise<void> {
  await expect(why(page)).toHaveText(/^Tap a ship, then its spot/);
  await page.getByRole('button', { name: 'Shuffle' }).click();
  await page.getByRole('button', { name: 'Turn' }).click();
  await page.getByRole('button', { name: 'Confirm' }).click();
  await expect(enemy(page)).toBeVisible();
}

/**
 * Fires (two taps: aim, then fire) at the cells in reading order that were not fired at, until a
 * miss passes the turn and the computer answers.
 */
async function fireUntilAnswered(page: Page): Promise<void> {
  for (let i = 0; i < 100; i++) {
    const name = `${ROWS[Math.floor(i / 10)]}${(i % 10) + 1}`;
    const target = enemyCell(page, name);
    if (!(await target.getAttribute('aria-label'))?.endsWith('not fired at')) continue;
    await target.click();
    await expect(why(page)).toHaveText(new RegExp(`^Aiming at ${name}:`));
    await target.click();
    await expect(target).not.toHaveAccessibleName(/not fired at$/);
    if ((await target.getAttribute('aria-label'))?.endsWith('miss')) break;
  }
  // The computer fires until it misses, and the turn comes back.
  await expect(why(page)).toHaveText(/ misses at .*\. Your turn\.$/);
}

test.describe('ship sink', () => {
  test('is played against the computer or online, never by two people on one screen', async ({
    page,
  }) => {
    await page.goto('/fleet');
    await page.getByRole('button', { name: 'Settings', exact: true }).click();
    await page.getByRole('tab', { name: 'Players' }).click();
    await expect(page.getByRole('radio', { name: 'Computer' })).toBeChecked();
    await expect(page.getByRole('radio', { name: 'Two players' })).toHaveCount(0);
    await expect(page.getByRole('radio', { name: 'Online' })).toHaveCount(1);
  });

  test('places the fleet, fires, hears the computer and resumes after a reload', async ({
    page,
  }) => {
    await page.goto('/fleet');
    await placeFleet(page);
    await expect(why(page)).toHaveText('Your turn: fire.');
    // Nothing of the computer's fleet is on the page, and there is no undo to peek with.
    await expect(enemy(page).getByRole('button', { name: /, ship$/ })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Undo' })).toHaveCount(0);

    await fireUntilAnswered(page);
    const fired = await enemy(page)
      .getByRole('button', { name: /, (miss|hit|sunk)$/ })
      .count();
    expect(fired).toBeGreaterThan(0);
    await expect
      .poll(() => savedMoves(page, 'fleet'), { timeout: 15_000 })
      .toBeGreaterThan(fired + 1);

    await page.reload();
    await expect(enemy(page).getByRole('button', { name: /, (miss|hit|sunk)$/ })).toHaveCount(
      fired,
    );
    await expect(status(page)).toContainText('Rival fleet');
  });

  test('drags a ship to another spot while placing', async ({ page }) => {
    await page.goto('/fleet');
    await expect(why(page)).toHaveText(/^Tap a ship, then its spot/);
    const own = page.getByRole('group', { name: 'Your waters', exact: true });
    const names = (pattern: RegExp) =>
      own
        .getByRole('button', { name: pattern })
        .evaluateAll((cells) =>
          cells.map((cell) => (cell.getAttribute('aria-label') ?? '').split(',')[0]),
        );
    await expect(own.getByRole('button', { name: /, ship$/ })).toHaveCount(17);
    const ships = new Set(await names(/, ship$/));
    // Cells named by their coordinate alone: no ship there or beside it.
    const free = new Set(await names(/^[A-J]\d+$/));
    const at = (row: number, col: number) => `${ROWS[row]}${col + 1}`;
    // The destroyer: the only ship two cells long (its bow is the one with no ship before it).
    const cells = [...ships].map((name) => ({
      row: ROWS.indexOf(name[0]),
      col: Number(name.slice(1)) - 1,
    }));
    const ship = (row: number, col: number) => ships.has(at(row, col));
    const bow = cells.find(({ row, col }) => {
      const across = ship(row, col + 1) && !ship(row, col - 1) && !ship(row, col + 2);
      const down = ship(row + 1, col) && !ship(row - 1, col) && !ship(row + 2, col);
      return across || down;
    })!;
    const across = ship(bow.row, bow.col + 1);
    // A spot where it fits as it lies: both its cells free.
    const target = [...free].find((name) => {
      const row = ROWS.indexOf(name[0]);
      const col = Number(name.slice(1)) - 1;
      return free.has(across ? at(row, col + 1) : at(row + 1, col));
    })!;

    const start = await own
      .getByRole('button', { name: `${at(bow.row, bow.col)}, ship`, exact: true })
      .boundingBox();
    const end = await own.getByRole('button', { name: target, exact: true }).boundingBox();
    await page.mouse.move(start!.x + start!.width / 2, start!.y + start!.height / 2);
    await page.mouse.down();
    await page.mouse.move(end!.x + end!.width / 2, end!.y + end!.height / 2, { steps: 12 });
    await page.mouse.up();

    await expect(own.getByRole('button', { name: `${target}, ship`, exact: true })).toBeVisible();
    await expect(own.getByRole('button', { name: /, ship$/ })).toHaveCount(17);
    await page.getByRole('button', { name: 'Confirm' }).click();
    await expect(enemy(page)).toBeVisible();
  });

  test('aims with the arrows and fires with Enter', async ({ page }) => {
    await page.goto('/fleet');
    await placeFleet(page);
    await enemy(page).locator('[tabindex="0"]').focus();
    await page.keyboard.press('ArrowRight');
    await page.keyboard.press('ArrowDown');
    await expect(why(page)).toHaveText(/^Aiming at B2:/);
    await page.keyboard.press('Enter');
    await expect(enemyCell(page, 'B2')).toHaveAccessibleName(/^B2, (miss|hit)$/);
  });

  test('the magnifier shows your own waters full size, and back', async ({ page }) => {
    await page.goto('/fleet');
    await placeFleet(page);
    // On wide screens the side column holds the thumbnail; on phones the quay under the board.
    const lens = page.getByRole('button', { name: 'Show your waters' }).locator('visible=true');
    await lens.click();
    const own = page.getByRole('group', { name: 'Your waters', exact: true });
    await expect(own).toBeVisible();
    await expect(own.locator('.ship:not(.cell)')).toHaveCount(5);
    await expect(enemy(page)).toHaveCount(0);
    await page
      .getByRole('button', { name: 'Show enemy waters' })
      .locator('visible=true')
      // The header over the board leads back (the thumbnail, pressed, does too).
      .first()
      .click();
    await expect(enemy(page)).toBeVisible();
  });
});
