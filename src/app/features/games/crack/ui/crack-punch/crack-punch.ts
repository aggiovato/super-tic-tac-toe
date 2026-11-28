import { Component, input } from '@angular/core';

/** What a punch says about a digit: in its seat, on the train elsewhere, or not on it. */
export type PunchKind = 'seat' | 'coach';

/**
 * One punch of the conductor, as wide as it is tall (1em): a round hole for an ASIENTO (a digit in
 * its seat) and a V for a VAGÓN (on the train, in another seat). Both are cut through to the ground
 * and centred on the same line, so a row of them reads evenly; the shape tells them apart, never
 * colour alone. Decorative: its owner says in words what it means.
 */
@Component({
  selector: 'app-crack-punch',
  host: { 'aria-hidden': 'true', '[class]': 'kind()' },
  styles: `
    :host {
      display: inline-block;
      flex: none;
      width: 1em;
      height: 1em;
    }

    svg {
      display: block;
      width: 100%;
      height: 100%;
      overflow: visible;
    }

    circle,
    path {
      fill: var(--color-surface);
      stroke-width: var(--punch-stroke, 2);
      stroke-linejoin: round;
    }

    circle {
      stroke: var(--color-fg-strong);
    }

    path {
      stroke: var(--color-fg);
    }
  `,
  template: `
    <svg viewBox="0 0 16 16">
      @if (kind() === 'seat') {
        <circle cx="8" cy="8" r="5.5" />
      } @else {
        <!-- A V cut as a hole: its top edge and point sit around the circle's centre line. -->
        <path d="M1.5 3.25 H14.5 L8 14.25 Z" />
      }
    </svg>
  `,
})
export class CrackPunch {
  readonly kind = input.required<PunchKind>();
}
