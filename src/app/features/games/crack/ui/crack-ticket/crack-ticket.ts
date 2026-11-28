import { Component, computed, input } from '@angular/core';
import { CrackPunch, type PunchKind } from '../crack-punch/crack-punch';
import type { TicketView } from './crack-ticket.model';

/**
 * A ticket of the roll: its number, the guess on small flaps and, past the tear line, the stub the
 * conductor punched: a round hole per ASIENTO (a digit in its seat), a V per VAGÓN (on the train,
 * in another seat), all on one line (`CrackPunch`). Against the computer at its first level each
 * digit also carries its own punch under it, and a digit off the train dims.
 */
@Component({
  selector: 'app-crack-ticket',
  imports: [CrackPunch],
  templateUrl: './crack-ticket.html',
  styleUrl: './crack-ticket.css',
  host: {
    role: 'listitem',
    '[attr.aria-label]': 'ticket().label',
    '[class.fresh]': 'ticket().fresh',
    '[class.cracked]': 'ticket().cracked',
    '[class.marked]': 'ticket().marks !== null',
    '[class.pending]': 'ticket().seats === null',
  },
})
export class CrackTicket {
  readonly ticket = input.required<TicketView>();

  protected readonly number = computed(() => String(this.ticket().number).padStart(2, '0'));

  /** One entry per punch on the stub, the seats first. */
  protected readonly punches = computed((): readonly PunchKind[] => [
    ...Array.from({ length: this.ticket().seats ?? 0 }, (): PunchKind => 'seat'),
    ...Array.from({ length: this.ticket().coaches ?? 0 }, (): PunchKind => 'coach'),
  ]);
}
