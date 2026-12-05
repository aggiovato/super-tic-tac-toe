import { Component, input } from '@angular/core';

type Mark = 'x' | 'o';

/** The yard, 7×6 places, centred in the 160×90 scene. */
const CELL = 11;
const ORIGIN = { x: 80 - (7 * CELL) / 2, y: 14 };
/** A game near its end: X's train climbing from track 2 to track 5, struck through. */
const COACHES: readonly (readonly [number, number, Mark])[] = [
  [1, 5, 'x'],
  [2, 5, 'o'],
  [3, 5, 'o'],
  [4, 5, 'x'],
  [2, 4, 'x'],
  [3, 4, 'x'],
  [4, 4, 'o'],
  [3, 3, 'o'],
  [3, 2, 'x'],
  [4, 3, 'x'],
  [5, 5, 'o'],
  [5, 4, 'o'],
  [5, 3, 'o'],
  [4, 2, 'o'],
];
const centre = (column: number, row: number) => ({
  cx: ORIGIN.x + column * CELL + CELL / 2,
  cy: ORIGIN.y + row * CELL + CELL / 2,
});

/**
 * A drawn scene of Disc Drop for the game library: the yard mid-game in the app's own inks, so it
 * follows the design and high contrast. Decorative: the card names the game.
 */
@Component({
  selector: 'app-drop-preview',
  host: { 'aria-hidden': 'true' },
  styleUrl: './drop-preview.css',
  template: `
    <svg
      [attr.viewBox]="square() ? '36 4 88 88' : '0 0 160 90'"
      preserveAspectRatio="xMidYMid meet"
    >
      @for (place of places; track $index) {
        <circle class="place" [attr.cx]="place.cx" [attr.cy]="place.cy" r="4" />
      }
      @for (coach of coaches; track $index) {
        <circle [class]="'coach ' + coach.mark" [attr.cx]="coach.cx" [attr.cy]="coach.cy" r="4" />
      }
      <path class="buffers" [attr.d]="buffers" />
      <line
        class="strike"
        [attr.x1]="from.cx - 3"
        [attr.y1]="from.cy + 3"
        [attr.x2]="to.cx + 3"
        [attr.y2]="to.cy - 3"
      />
    </svg>
  `,
})
export class DropPreview {
  /** Framed tight on the yard, for small square thumbnails. */
  readonly square = input(false);

  protected readonly places = Array.from({ length: 42 }, (_, i) =>
    centre(i % 7, Math.floor(i / 7)),
  );
  protected readonly coaches = COACHES.map(([column, row, mark]) => ({
    ...centre(column, row),
    mark,
  }));
  protected readonly from = centre(1, 5);
  protected readonly to = centre(4, 2);
  protected readonly buffers = `M${ORIGIN.x + 2} ${ORIGIN.y + 6 * CELL + 2.5}H${ORIGIN.x + 7 * CELL - 2}`;
}
