import { Component, computed, inject } from '@angular/core';
import type { Player } from '@super3t/core';
import { Translator } from '@i18n';
import { Preferences } from '@preferences';
import { Super3tStore, type Participant } from '@super3t/state';
import { type FlapTile, flapWord, glyphOf, RESULT_STEPS } from '@ui';
import { participantName, GameStatus } from '@layout';

const WORD_LENGTH = 5;

const other = (player: Player): Player => (player === 'X' ? 'O' : 'X');
/** A word padded to the row's width, plain unless `accent`. */
const word = (text: string, accent = false, steps?: number, length = WORD_LENGTH): FlapTile[] =>
  flapWord(text, { accent, steps, length });

/**
 * What happens now: the departure row (who moves and where to, or the result), one sentence on
 * why, and the status region that announces each change to screen readers.
 */
@Component({
  selector: 'app-departure-panel',
  imports: [GameStatus],
  templateUrl: './departure-panel.html',
})
export class DeparturePanel {
  protected readonly store = inject(Super3tStore);
  protected readonly t = inject(Translator).t;
  /** Who plays: the opponent is named after its level. */
  private readonly side = computed(() => ({
    mode: this.store.mode(),
    level: this.store.level(),
    seat: this.store.seat(),
    aliases: this.store.aliases(),
  }));
  private readonly preferences = inject(Preferences);

  /** How a player is named in sentences: their custom name, otherwise their symbol. */
  private who(player: Player): string {
    const x = this.store.xPlayer();
    const participant: Participant = player === 'X' ? x : x === 0 ? 1 : 0;
    return participantName(this.t(), this.preferences.names(), this.side(), participant) ?? player;
  }

  /** Departure row: [player][arrow][destination…], or the result once the game ends. */
  protected readonly tiles = computed((): FlapTile[] => {
    const { status, target, turn } = this.store.game();
    const flap = this.t().flap;
    if (status.kind === 'won') {
      return [
        { char: glyphOf(status.winner), accent: true, steps: RESULT_STEPS },
        { char: ' ', accent: false },
        ...word(flap.wins, true, RESULT_STEPS),
      ];
    }
    if (status.kind === 'drawn') {
      // A draw has no player or arrow: the word takes the whole row, in plain
      // flaps (Apricot marks only the winning figure).
      return word(flap.draw, false, RESULT_STEPS, WORD_LENGTH + 2);
    }
    const head: FlapTile[] = [
      { char: glyphOf(turn), accent: false },
      { char: '→', accent: false },
    ];
    if (target.kind === 'forced') {
      return [...head, { char: String(target.board + 1), accent: true }, ...word('').slice(1)];
    }
    return [...head, ...word(flap.free, true)];
  });

  /** One sentence for the row: a refused move, a preview, or why this board. */
  protected readonly why = computed((): string => {
    const t = this.t();
    const { status, target, turn } = this.store.game();
    const rejection = this.store.lastRejection();
    if (rejection) {
      return t.rejected(rejection, target.kind === 'forced' ? target.board + 1 : null);
    }
    if (status.kind === 'won') {
      return t.won(this.who(status.winner));
    }
    if (status.kind === 'drawn') {
      return t.drawn;
    }
    const preview = this.store.previewTarget();
    if (preview !== undefined) {
      return t.preview(this.who(other(turn)), preview === null ? null : preview + 1);
    }
    const last = this.store.lastMove();
    if (!last) {
      return t.opening;
    }
    const mover = this.who(other(turn));
    return target.kind === 'forced'
      ? t.forced(mover, last.cell + 1, this.who(turn))
      : t.freeChoice(mover, last.cell + 1, this.who(turn));
  });

  /** Announced once per change in the status region. */
  protected readonly status = computed((): string => {
    const t = this.t().status;
    const { status, target, turn } = this.store.game();
    if (status.kind === 'won') {
      return t.won(this.who(status.winner));
    }
    if (status.kind === 'drawn') {
      return t.drawn;
    }
    return target.kind === 'forced'
      ? t.forced(this.who(turn), target.board + 1)
      : t.free(this.who(turn));
  });
}
