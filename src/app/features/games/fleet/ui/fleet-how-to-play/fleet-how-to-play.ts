import { HowToPlayTicket } from '@layout';
import { Component, inject, viewChild } from '@angular/core';
import { Translator } from '@i18n';

/**
 * How to play Ship Sink: the shared departure ticket with four rules, each beside a small drawing
 * of the board's own marks. Shown on the first visit; Settings reopens it.
 */
@Component({
  selector: 'app-fleet-how-to-play',
  imports: [HowToPlayTicket],
  templateUrl: './fleet-how-to-play.html',
  styleUrl: './fleet-how-to-play.css',
})
export class FleetHowToPlay {
  protected readonly t = inject(Translator).t;
  private readonly ticket = viewChild.required(HowToPlayTicket);

  open(): void {
    this.ticket().open();
  }
}
