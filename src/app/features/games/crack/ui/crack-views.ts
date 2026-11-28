import { cracks, type GameState } from '@crack/core';
import type { Messages } from '@i18n';
import type { DigitMark, TicketView } from './crack-ticket/crack-ticket.model';

/** What each digit of `guess` is against `code`: in its seat, elsewhere on the train, or off it. */
export function marksOf(guess: string, code: string): DigitMark[] {
  return [...guess].map((digit, i) =>
    code[i] === digit ? 'seat' : code.includes(digit) ? 'coach' : 'off',
  );
}

/**
 * The roll's tickets, newest first: each guess with its punches. `settled` is how many guesses were
 * already on the roll when it appeared (or a new game began): only a later one is fresh. `helpWith`
 * is the code when the screen may mark each digit (the beginner's help), else null.
 */
export function ticketsOf(
  view: GameState,
  t: Messages,
  settled: number,
  helpWith: string | null = null,
): TicketView[] {
  return view.guesses
    .map((guess, index): TicketView => {
      const clue = guess.clue === 'pending' ? null : guess.clue;
      const marks = clue && helpWith ? marksOf(guess.code, helpWith) : null;
      const said = clue ? t.crack.clue(clue.seats, clue.coaches) : t.crack.pending(guess.code);
      const help = marks
        ? `; ${t.crack.marks(marks.map((mark, i) => ({ digit: guess.code[i] ?? '', mark })))}`
        : '';
      return {
        number: index + 1,
        digits: [...guess.code],
        seats: clue?.seats ?? null,
        coaches: clue?.coaches ?? null,
        marks,
        label: t.crack.ticket(index + 1, guess.code, said) + help,
        fresh: index >= settled && index === view.guesses.length - 1,
        cracked: clue !== null && cracks(clue, view.length),
      };
    })
    .reverse();
}

/** The blank ticket's slots: the digits typed so far, then empty slots; the next one marked. */
export function slotsOf(
  typed: string,
  length: number,
  typing: boolean,
): { readonly digit: string | null; readonly next: boolean }[] {
  return Array.from({ length }, (_, i) => ({
    digit: typed[i] ?? null,
    next: typing && i === typed.length,
  }));
}
