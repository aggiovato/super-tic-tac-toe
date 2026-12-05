import { Component, inject, viewChild } from '@angular/core';
import { Translator } from '@i18n';
import { HowToPlayTicket } from '@layout';

/**
 * How to play Disc Drop: the shared departure ticket with four rules, each beside a small drawing
 * of the yard's own parts (punched places, coaches in the players' inks, the train's line). Shown on
 * the first visit; Settings reopens it.
 */
@Component({
  selector: 'app-drop-how-to-play',
  imports: [HowToPlayTicket],
  templateUrl: './drop-how-to-play.html',
  styleUrl: './drop-how-to-play.css',
})
export class DropHowToPlay {
  protected readonly t = inject(Translator).t;
  private readonly ticket = viewChild.required(HowToPlayTicket);

  open(): void {
    this.ticket().open();
  }
}
