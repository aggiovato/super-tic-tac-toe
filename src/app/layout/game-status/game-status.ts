import { Component, inject, input } from '@angular/core';
import { Translator } from '@i18n';
import { DepartureBoard, type FlapTile } from '@ui';

let next = 0;

/**
 * Every game's status: the departure row (who plays and where, the last shot or ticket, or the
 * result), one sentence under it on why, and the status region that announces each change to screen
 * readers. The game says what the row and the sentence read. `fit` shrinks the tiles to the column
 * when a long announcement would not fit, keeping the row's height (Ship Sink, Code Crack); what a
 * game sets beside the tiles (`[beside]`, Code Crack's clue plate) shrinks with them, by
 * `--row-size`, and counts `besideTiles` tiles of width.
 */
@Component({
  selector: 'app-game-status',
  imports: [DepartureBoard],
  templateUrl: './game-status.html',
  styleUrl: './game-status.css',
})
export class GameStatus {
  protected readonly t = inject(Translator).t;
  protected readonly headingId = `game-status-${++next}`;
  readonly tiles = input.required<readonly FlapTile[]>();
  /** What the row says, as its accessible name. */
  readonly label = input.required<string>();
  /** The sentence under the row. */
  readonly why = input.required<string>();
  /** The sentence explains a refused move: it reads stronger. */
  readonly refused = input(false);
  /** What screen readers hear after each change. */
  readonly announce = input.required<string>();
  readonly fit = input(false);
  readonly besideTiles = input(0);
}
