import { Component, input } from '@angular/core';

/** The board mid-game: a destination half spelt and the clock at 03. */
const WORD = [...'TR_N_S'];
const TILE = { w: 15, h: 22, gap: 3 };
const ORIGIN = { x: 80 - (WORD.length * (TILE.w + TILE.gap) - TILE.gap) / 2, y: 20 };

/**
 * A drawn scene of Stop Spell for the game library: the departure board with a destination half
 * spelt and the clock running down, in the app's own surfaces and inks. Decorative.
 */
@Component({
  selector: 'app-spell-preview',
  host: { 'aria-hidden': 'true' },
  styleUrl: './spell-preview.css',
  template: `
    <svg
      [attr.viewBox]="square() ? '36 4 88 88' : '0 0 160 90'"
      preserveAspectRatio="xMidYMid meet"
    >
      @for (place of places; track $index) {
        <rect
          class="tile"
          [attr.x]="place.x"
          [attr.y]="origin.y"
          [attr.width]="tile.w"
          [attr.height]="tile.h"
          rx="2"
        />
        <path
          class="split"
          [attr.d]="'M' + place.x + ' ' + (origin.y + tile.h / 2) + 'h' + tile.w"
        />
        @if (place.char !== '_') {
          <text class="glyph" [attr.x]="place.x + tile.w / 2" [attr.y]="origin.y + 15.5">
            {{ place.char }}
          </text>
        }
      }
      <rect class="tile" x="69" y="54" width="10" height="15" rx="1.5" />
      <rect class="tile" x="81" y="54" width="10" height="15" rx="1.5" />
      <text class="glyph" x="74" y="65">0</text>
      <text class="glyph accent" x="86" y="65">3</text>
    </svg>
  `,
})
export class SpellPreview {
  /** Framed tight on the board, for small square thumbnails. */
  readonly square = input(false);

  protected readonly origin = ORIGIN;
  protected readonly tile = TILE;
  protected readonly places = WORD.map((char, at) => ({
    char,
    x: ORIGIN.x + at * (TILE.w + TILE.gap),
  }));
}
