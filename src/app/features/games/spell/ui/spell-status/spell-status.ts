import { Component, computed, inject } from '@angular/core';
import { Translator } from '@i18n';
import { GameStatus } from '@layout';
import { Preferences } from '@preferences';
import { missesLeft, type Player, SETTER, SPELLER } from '@spell/core';
import { SpellStore } from '@spell/state';
import { type FlapTile, flapWord, RESULT_STEPS } from '@ui';
import { nameOf } from '../spell-names';

/**
 * Stop Spell's status: a departure row (setting the destination, the last letter tried and whether
 * it is there, or the ending, "A BORDO" or "SALIÓ" in the win's accent), one sentence, and
 * the status region screen readers hear.
 */
@Component({
  selector: 'app-spell-status',
  imports: [GameStatus],
  template: `
    <app-game-status
      [tiles]="tiles()"
      [label]="why()"
      [why]="why()"
      [refused]="!!store.lastRejection()"
      [announce]="why()"
      [fit]="true"
    />
  `,
})
export class SpellStatus {
  protected readonly store = inject(SpellStore);
  protected readonly t = inject(Translator).t;
  private readonly preferences = inject(Preferences);

  private name(symbol: Player): string {
    return nameOf(this.store, this.t(), this.preferences.names(), symbol);
  }

  private readonly rival = computed(() => this.name(this.store.rival()));

  protected readonly tiles = computed((): FlapTile[] => {
    const flap = this.t().spell.flap;
    const view = this.store.view();
    if (view.status.kind === 'won') {
      const ending = view.status.winner === SPELLER ? flap.aboard : flap.gone;
      return flapWord(ending, { accent: true, steps: RESULT_STEPS });
    }
    if (view.phase === 'setting') return flapWord(flap.set);
    const last = view.guesses.at(-1);
    if (!last) return flapWord(flap.guess);
    // The letter tried and its answer ("E SÍ", "X NO"); how many times, the sentence says.
    const answer = last.found === 'pending' ? '' : last.found.length > 0 ? flap.hit : flap.miss;
    // Each state as long as its words: no blank tiles at the row's end.
    return flapWord(`${last.letter} ${answer}`.trim());
  });

  /** One sentence: a refusal, the result, the phase, or what the last letter found. */
  protected readonly why = computed((): string => {
    const s = this.t().spell;
    const store = this.store;
    const view = store.view();
    const local = store.mode() === 'local';
    const rejection = store.lastRejection();
    if (rejection) return s.rejected(rejection);
    if (view.status.kind === 'won') return this.result(view.status.winner);
    if (view.phase === 'setting') {
      if (local) return s.setLocal(this.name(SETTER), this.name(SPELLER));
      return store.setting() ? s.setYours : s.rivalSets(this.rival());
    }
    const left = missesLeft(view);
    const spelling = local || !store.setting();
    const last = view.guesses.at(-1);
    if (!last) return spelling ? s.guessYours(left) : s.rivalGuesses(this.rival(), left);
    if (last.found === 'pending') return s.pending(last.letter);
    const found = last.found.length;
    return spelling
      ? s.yourLetter(last.letter, found, left)
      : s.theirLetter(this.rival(), last.letter, found, left);
  });

  /** The result, from this player's side; between two people, named for both. */
  private result(winner: Player): string {
    const s = this.t().spell;
    const store = this.store;
    const word = store.view().word ?? '';
    if (store.mode() === 'local') {
      return winner === SPELLER
        ? s.localSpelt(this.name(SPELLER))
        : s.localHeld(this.name(SETTER), word);
    }
    if (store.setting()) {
      return winner === SETTER ? s.youHeld(this.rival()) : s.theySpelt(this.rival());
    }
    return winner === SPELLER ? s.youSpelt : s.youMissed(word);
  }
}
