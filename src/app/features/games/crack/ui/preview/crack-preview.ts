import { Component, input } from '@angular/core';

/** Three tickets mid-game, newest on top: their digits and the punches each earned. */
const TICKETS = [
  { seats: 1, coaches: 2 },
  { seats: 0, coaches: 1 },
  { seats: 1, coaches: 1 },
] as const;

const tickets = TICKETS.map(({ seats, coaches }, i) => {
  const y = 8 + i * 19;
  return {
    y,
    digits: [0, 1, 2, 3].map((d) => ({ x: 52 + d * 9, y: y + 3 })),
    holes: Array.from({ length: seats }, (_, h) => ({ cx: 98 + h * 8, cy: y + 9 })),
    // A V cut as a hole, centred on the holes' line (as `CrackPunch` draws it).
    notches: Array.from({ length: coaches }, (_, n) => {
      const cx = 98 + (seats + n) * 8;
      return `M${cx - 2.5} ${y + 6.7} h5 l-2.5 4.3 z`;
    }),
  };
});
const slots = [0, 1, 2, 3].map((d) => ({ x: 52 + d * 11, next: d === 2 }));

/**
 * A drawn scene of Code Crack for the game library: a roll of punched tickets and the blank ticket
 * with its next slot in the departure's accent, in the game's own marks, so it follows the design
 * and high contrast. Decorative: the card names the game.
 */
@Component({
  selector: 'app-crack-preview',
  host: { 'aria-hidden': 'true' },
  styleUrl: './crack-preview.css',
  template: `
    <svg
      [attr.viewBox]="square() ? '38 3 84 84' : '0 0 160 90'"
      preserveAspectRatio="xMidYMid meet"
    >
      @for (ticket of tickets; track $index) {
        <rect class="ticket" x="44" [attr.y]="ticket.y" width="76" height="17" rx="2" />
        @for (digit of ticket.digits; track $index) {
          <rect
            class="digit"
            [attr.x]="digit.x"
            [attr.y]="digit.y"
            width="7"
            height="11"
            rx="0.8"
          />
        }
        @for (hole of ticket.holes; track $index) {
          <circle class="hole" [attr.cx]="hole.cx" [attr.cy]="hole.cy" r="2.4" />
        }
        @for (notch of ticket.notches; track $index) {
          <path class="notch" [attr.d]="notch" />
        }
      }
      @for (slot of slots; track $index) {
        <rect
          class="slot"
          [class.next]="slot.next"
          [attr.x]="slot.x"
          y="66"
          width="9"
          height="14"
          rx="1.2"
        />
      }
    </svg>
  `,
})
export class CrackPreview {
  /** Framed tight on the roll, for small square thumbnails. */
  readonly square = input(false);

  protected readonly tickets = tickets;
  protected readonly slots = slots;
}
