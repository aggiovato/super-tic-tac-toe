import { Component, computed, inject } from '@angular/core';
import type { Player } from '@drop/core';
import { DropStore } from '@drop/state';
import { Translator } from '@i18n';
import { participantName, GameStatus } from '@layout';
import type { Participant } from '@match';
import { Preferences } from '@preferences';
import { type FlapTile, flapWord, glyphOf, RESULT_STEPS } from '@ui';

/** The row's width in tiles, as Classic's and Dots and Boxes': symbol, arrow, five letters. */
const WORD_LENGTH = 5;

/**
 * Disc Drop's status: a departure row saying who plays (their symbol in their ink, the arrow and
 * "JUEGA", as Classic and Dots and Boxes: an arrow to a place would read as where they must play),
 * or the result; one sentence on the last coach and its track; and the status region screen
 * readers hear. The row keeps seven tiles in every state and language, and shrinks to its column
 * should a language need more.
 */
@Component({
  selector: 'app-drop-status',
  imports: [GameStatus],
  template: `
    <app-game-status
      [tiles]="tiles()"
      [label]="status()"
      [why]="why()"
      [refused]="!!store.lastRejection()"
      [announce]="status()"
      [fit]="true"
    />
  `,
})
export class DropStatus {
  protected readonly store = inject(DropStore);
  protected readonly t = inject(Translator).t;
  /** Who plays: the opponent is named after its level. */
  private readonly side = computed(() => ({
    mode: this.store.mode(),
    level: this.store.level(),
    seat: this.store.seat(),
    aliases: this.store.aliases(),
  }));
  private readonly preferences = inject(Preferences);

  private who(player: Player): string {
    const x = this.store.xPlayer();
    const participant: Participant = player === 'X' ? x : x === 0 ? 1 : 0;
    return participantName(this.t(), this.preferences.names(), this.side(), participant) ?? player;
  }

  /** Who rolled the last coach: the player before the one to move. */
  private readonly mover = computed((): Player => (this.store.game().turn === 'X' ? 'O' : 'X'));

  protected readonly tiles = computed((): FlapTile[] => {
    const { status, turn } = this.store.game();
    const flap = this.t().flap;
    if (status.kind === 'won') {
      // The win in Apricot, as the train on the yard.
      return [
        { char: glyphOf(status.winner), accent: true, steps: RESULT_STEPS },
        { char: ' ', accent: false },
        ...flapWord(flap.wins, { accent: true, steps: RESULT_STEPS, length: WORD_LENGTH }),
      ];
    }
    if (status.kind === 'drawn') {
      // Nobody won: plain flaps (Apricot marks only the winning figure).
      return flapWord(flap.draw, { steps: RESULT_STEPS, length: WORD_LENGTH + 2 });
    }
    // Who plays, in their ink; every track with room is where they may drop.
    const ink = glyphOf(turn);
    return [
      { char: ink, accent: false, ink },
      { char: '→', accent: false },
      ...flapWord(this.t().drop.flapTurn, { accent: true, length: WORD_LENGTH }),
    ];
  });

  /** One sentence: a refused move, the result, or the last coach. */
  protected readonly why = computed((): string => {
    const d = this.t().drop;
    const { status } = this.store.game();
    const rejection = this.store.lastRejection();
    if (rejection) {
      return d.rejected(rejection);
    }
    if (status.kind === 'won') {
      return d.won(this.who(status.winner));
    }
    if (status.kind === 'drawn') {
      return d.drawn;
    }
    const last = this.store.lastMove();
    return last ? d.dropped(this.who(this.mover()), last.column + 1) : d.opening;
  });

  /** What screen readers hear after every change: the last coach and whose turn, or the result. */
  protected readonly status = computed((): string => {
    const s = this.t().drop.status;
    const { status, turn } = this.store.game();
    if (status.kind === 'won') {
      return `${this.why()} ${s.won(this.who(status.winner))}`;
    }
    if (status.kind === 'drawn') {
      return s.drawn;
    }
    return this.store.lastMove()
      ? `${this.why()} ${s.turn(this.who(turn))}`
      : s.turn(this.who(turn));
  });
}
