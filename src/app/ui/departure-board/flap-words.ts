import type { FlapTile } from './flap-tile.model';

/** A result cascades through more characters than an ordinary turn or announcement. */
export const RESULT_STEPS = 14;

/** A player's symbol as its flap glyph. */
export const glyphOf = (player: 'X' | 'O'): 'x' | 'o' => (player === 'X' ? 'x' : 'o');

/**
 * A word as flap tiles, plain unless `accent`; `length` pads it with blanks (or cuts it) to a fixed
 * row width, so the row never changes size between words; `steps` sets how far each tile turns.
 */
export function flapWord(
  text: string,
  { length, ...tile }: Partial<FlapTile> & { readonly length?: number } = {},
): FlapTile[] {
  const chars = length === undefined ? [...text] : [...text.padEnd(length).slice(0, length)];
  return chars.map((char) => ({ char, accent: false, ...tile }));
}

/** A count as flap digits, at least `width` of them, capped at 99 by default (two flaps). */
export function flapDigits(value: number, width = 2, cap = 99): string[] {
  return [...String(Math.min(value, cap)).padStart(width, '0')];
}
