import { Component, computed, inject } from '@angular/core';
import { Translator } from '@i18n';
import { MAX_WORD, missesLeft } from '@spell/core';
import { SpellStore } from '@spell/state';
import { flapDigits, SplitFlap } from '@ui';

interface Place {
  readonly char: string;
  /** Shown to this player: found, typed, or the setter's own word. */
  readonly lit: boolean;
  /** The setter's own letter not found yet: seen by them, dimmed. */
  readonly ghost: boolean;
  /** The next place to type while setting. */
  readonly next: boolean;
  readonly label: string;
}

/**
 * The departure board: "DESTINO" over the word on flaps (blank until found; the setter sees their
 * own word, the letters not found yet dimmed), and beside it the departure clock, "SALE EN" and
 * the minutes left in flaps, the last one in the departure's accent; under them the letters
 * missed. While the word is set, the flaps fill as it is typed.
 */
@Component({
  selector: 'app-spell-board',
  imports: [SplitFlap],
  templateUrl: './spell-board.html',
  styleUrl: './spell-board.css',
})
export class SpellBoard {
  protected readonly store = inject(SpellStore);
  protected readonly t = inject(Translator).t;

  protected readonly places = computed((): readonly Place[] => {
    const store = this.store;
    const view = store.view();
    const label = this.t().spell.place;
    if (view.phase === 'setting') {
      if (!store.typing()) return [];
      const typed = [...store.typed()];
      const length = Math.min(MAX_WORD, typed.length + 1);
      return Array.from({ length }, (_, at) => ({
        char: typed[at] ?? ' ',
        lit: at < typed.length,
        ghost: false,
        next: at === typed.length,
        label: label(at + 1, typed[at] ?? null),
      }));
    }
    const own = [...(store.shownWord() ?? '')];
    return view.shown.map((char, at) => ({
      char: char ?? own[at] ?? ' ',
      lit: char !== null,
      ghost: char === null && own[at] !== undefined,
      next: false,
      label: label(at + 1, char),
    }));
  });

  /** Tiles across the board, for their size: the word's places, never fewer than five. */
  protected readonly across = computed(() => Math.max(5, this.places().length));

  protected readonly left = computed(() => missesLeft(this.store.view()));
  protected readonly clock = computed(() => flapDigits(this.left()));
  protected readonly lastMinute = computed(
    () => this.left() === 1 && this.store.view().phase === 'guessing',
  );

  protected readonly missed = computed(() =>
    this.store
      .view()
      .guesses.filter((guess) => guess.found !== 'pending' && guess.found.length === 0)
      .map((guess) => guess.letter),
  );

  protected readonly started = computed(() => this.store.view().phase !== 'setting');
}
