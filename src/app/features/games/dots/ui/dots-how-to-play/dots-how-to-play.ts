import { HowToPlayTicket } from '@layout';
import { Component, inject, viewChild } from '@angular/core';
import { Translator } from '@i18n';

/**
 * How to play Dots and Boxes: the shared departure ticket with four rules, each beside a small
 * drawing in the players' inks. Shown on the first visit; Settings reopens it.
 */
@Component({
  selector: 'app-dots-how-to-play',
  imports: [HowToPlayTicket],
  templateUrl: './dots-how-to-play.html',
  styleUrl: './dots-how-to-play.css',
})
export class DotsHowToPlay {
  protected readonly t = inject(Translator).t;
  private readonly ticket = viewChild.required(HowToPlayTicket);

  open(): void {
    this.ticket().open();
  }
}
