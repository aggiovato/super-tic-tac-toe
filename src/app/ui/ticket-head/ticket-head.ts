import { Component, input, output } from '@angular/core';
import { Button } from '../button/button';
import { Icon } from '../icon/icon';

/**
 * A ticket's stub: the grip, the title (the ticket's accessible name, focused when it opens) and the
 * close cross, torn off along a dashed perforation. `sticky` keeps it over a body that scrolls (the
 * chat). The ticket closes on `closeAsked`.
 */
@Component({
  selector: 'app-ticket-head',
  imports: [Button, Icon],
  template: `
    <span class="grip" aria-hidden="true"></span>
    <div class="title-row">
      <h2 [id]="titleId()" tabindex="-1">{{ title() }}</h2>
      <button app-button="quiet" [attr.aria-label]="closeLabel()" (click)="closeAsked.emit()">
        <app-icon name="close" />
      </button>
    </div>
  `,
  styleUrl: './ticket-head.css',
  host: { '[class.sticky]': 'sticky()' },
})
export class TicketHead {
  /** The title's id: the ticket's `labelledBy`. */
  readonly titleId = input.required<string>();
  readonly title = input.required<string>();
  readonly closeLabel = input.required<string>();
  readonly sticky = input(false);
  readonly closeAsked = output();
}
