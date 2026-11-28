import { cracks, type GameState } from '@crack/core';
import type { Messages } from '@i18n';
import type { TicketView } from './crack-ticket/crack-ticket.model';

/**
 * The roll's tickets, newest first: each guess with its punches. `settled` is how many guesses were
 * already on the roll when it appeared (or a new game began): only a later one is fresh.
 */
export function ticketsOf(view: GameState, t: Messages, settled: number): TicketView[] {
  return view.guesses
    .map((guess, index): TicketView => {
      const clue = guess.clue === 'pending' ? null : guess.clue;
      return {
        number: index + 1,
        digits: [...guess.code],
        seats: clue?.seats ?? null,
        coaches: clue?.coaches ?? null,
        label: t.crack.ticket(
          index + 1,
          guess.code,
          clue ? t.crack.clue(clue.seats, clue.coaches) : t.crack.pending(guess.code),
        ),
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
