import { Component, computed, input } from '@angular/core';
import type { TicketView } from './crack-ticket.model';

/**
 * A ticket of the roll: its number, the guess on small flaps and, past the tear line, the stub the
 * conductor punched: a round hole per ASIENTO (a digit in its seat), a notch in the edge per VAGÓN
 * (on the train, in another seat). Drawn in SVG, so shape tells them apart, never colour alone.
 */
@Component({
  selector: 'app-crack-ticket',
  templateUrl: './crack-ticket.html',
  styleUrl: './crack-ticket.css',
  host: {
    role: 'listitem',
    '[attr.aria-label]': 'ticket().label',
    '[class.fresh]': 'ticket().fresh',
    '[class.cracked]': 'ticket().cracked',
    '[class.pending]': 'ticket().seats === null',
  },
})
export class CrackTicket {
  readonly ticket = input.required<TicketView>();

  protected readonly number = computed(() => String(this.ticket().number).padStart(2, '0'));

  /** One entry per punch, seats first; each knows its place along the stub. */
  protected readonly holes = computed(() =>
    Array.from({ length: this.ticket().seats ?? 0 }, (_, i) => i),
  );
  protected readonly notches = computed(() =>
    Array.from({ length: this.ticket().coaches ?? 0 }, (_, i) => i),
  );
  /** Every punch on the stub; none draws no punches, only the count. */
  protected readonly punches = computed(() => this.holes().length + this.notches().length);
}
