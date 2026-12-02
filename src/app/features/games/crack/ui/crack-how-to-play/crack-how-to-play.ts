import { HowToPlayTicket } from '@layout';
import { Component, inject, viewChild } from '@angular/core';
import { Translator } from '@i18n';

/**
 * How to play Code Crack: the shared departure ticket with four rules, each beside a small drawing
 * of the board's own marks. Shown on the first visit; Settings reopens it.
 */
@Component({
  selector: 'app-crack-how-to-play',
  imports: [HowToPlayTicket],
  templateUrl: './crack-how-to-play.html',
  styleUrl: './crack-how-to-play.css',
})
export class CrackHowToPlay {
  protected readonly t = inject(Translator).t;
  private readonly ticket = viewChild.required(HowToPlayTicket);

  open(): void {
    this.ticket().open();
  }
}
