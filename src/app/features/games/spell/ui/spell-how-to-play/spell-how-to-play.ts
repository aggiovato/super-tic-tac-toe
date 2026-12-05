import { Component, inject, viewChild } from '@angular/core';
import { Translator } from '@i18n';
import { HowToPlayTicket } from '@layout';

/**
 * How to play Stop Spell: the shared departure ticket with four rules, each beside a small drawing
 * of the board's own parts (blank flaps, a letter found, the clock, the word complete). Shown on the
 * first visit; Settings reopens it.
 */
@Component({
  selector: 'app-spell-how-to-play',
  imports: [HowToPlayTicket],
  templateUrl: './spell-how-to-play.html',
  styleUrl: './spell-how-to-play.css',
})
export class SpellHowToPlay {
  protected readonly t = inject(Translator).t;
  private readonly ticket = viewChild.required(HowToPlayTicket);

  open(): void {
    this.ticket().open();
  }
}
