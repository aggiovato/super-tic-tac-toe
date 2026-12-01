import { Component, computed, inject } from '@angular/core';
import { BREAKER, type Clue, guessesLeft, type Player, SETTER } from '@crack/core';
import { CrackStore } from '@crack/state';
import { Translator } from '@i18n';
import { playerLabel } from '@layout';
import { Preferences } from '@preferences';
import { DepartureBoard, type FlapTile } from '@ui';
import { CrackPunch } from '../crack-punch/crack-punch';

/** The result cascades through more characters than an ordinary announcement. */
const RESULT_STEPS = 14;

const word = (text: string, extra: Partial<FlapTile> = {}): FlapTile[] =>
  [...text].map((char) => ({ char, accent: false, ...extra }));

/**
 * Code Crack's status: a departure row announcing the last ticket's digits, or the phase, or the
 * result; one sentence under it with what the ticket learnt and the tickets left, said from this
 * player's side; and what screen readers hear after each change.
 */
@Component({
  selector: 'app-crack-status',
  imports: [CrackPunch, DepartureBoard],
  templateUrl: './crack-status.html',
  styleUrl: './crack-status.css',
})
export class CrackStatus {
  protected readonly store = inject(CrackStore);
  protected readonly t = inject(Translator).t;
  private readonly preferences = inject(Preferences);

  /** How a player is named here: their own name, "Jugador n", the computer's train or "Rival". */
  private nameOf(symbol: Player): string {
    const store = this.store;
    const participant = symbol === 'X' ? store.xPlayer() : store.xPlayer() === 0 ? 1 : 0;
    const side = {
      mode: store.mode(),
      level: store.level(),
      seat: store.seat(),
      aliases: store.aliases(),
    };
    return playerLabel(this.t(), this.preferences.names(), side, participant);
  }

  private readonly rival = computed(() => this.nameOf(this.store.rival()));

  protected readonly tiles = computed((): FlapTile[] => {
    const flap = this.t().crack.flap;
    const view = this.store.view();
    // Cracked or held, the row flips to the code itself: the winning figure, in the win's accent
    // whoever won (the One Departure Rule).
    if (view.status.kind === 'won' && view.code) {
      return word(view.code, { accent: true, steps: RESULT_STEPS });
    }
    if (view.phase === 'setting') return word(flap.code);
    const last = view.guesses.at(-1);
    return last ? word(last.code) : word(flap.guess);
  });

  /** The last ticket's clue beside its digits, while the game goes on and once it is punched. */
  protected readonly clue = computed((): Clue | null => {
    const view = this.store.view();
    const last = view.guesses.at(-1);
    if (view.phase !== 'guessing' || !last || last.clue === 'pending') return null;
    return last.clue;
  });

  /** One sentence: a refusal, the result, the phase or what the last ticket learnt. */
  protected readonly why = computed((): string => {
    const c = this.t().crack;
    const view = this.store.view();
    const local = this.store.mode() === 'local';
    const rejection = this.store.lastRejection();
    if (rejection) return c.rejected(rejection);
    if (view.status.kind === 'won') return this.result(view.status.winner);
    if (view.phase === 'setting') {
      if (local) return c.setLocal(this.nameOf(SETTER), this.nameOf(BREAKER), view.length);
      return this.store.setting() ? c.setYours(view.length) : c.rivalSets(this.rival());
    }
    const left = guessesLeft(view);
    const guessing = local || !this.store.setting();
    const last = view.guesses.at(-1);
    if (!last) return guessing ? c.guessYours(left) : c.rivalGuesses(this.rival(), left);
    if (last.clue === 'pending') return c.pending(last.code);
    const clue = c.clue(last.clue.seats, last.clue.coaches);
    return guessing
      ? c.yourClue(last.code, clue, left)
      : c.theirClue(this.rival(), last.code, clue, left);
  });

  /** The result, from this player's side; between two people, named for both. */
  private result(winner: Player): string {
    const c = this.t().crack;
    const view = this.store.view();
    const guesses = view.guesses.length;
    const code = view.code ?? '';
    if (this.store.mode() === 'local') {
      return winner === BREAKER
        ? c.localCracked(this.nameOf(BREAKER), guesses)
        : c.localHeld(this.nameOf(SETTER), code);
    }
    if (this.store.setting()) {
      return winner === SETTER ? c.youHeld(this.rival()) : c.theyCracked(this.rival(), guesses);
    }
    return winner === BREAKER ? c.youCracked(guesses) : c.youFailed(code);
  }
}
