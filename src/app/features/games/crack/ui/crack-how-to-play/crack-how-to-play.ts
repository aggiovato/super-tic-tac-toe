import { Component, inject, viewChild } from '@angular/core';
import { Translator } from '@i18n';
import { Preferences } from '@preferences';
import { Button, Ticket } from '@ui';

/**
 * How to play Code Crack: the shared departure ticket with four rules, each beside a small drawing
 * of the board's own marks. Shown on the first visit; Settings reopens it.
 */
@Component({
  selector: 'app-crack-how-to-play',
  imports: [Button, Ticket],
  templateUrl: './crack-how-to-play.html',
  styleUrl: './crack-how-to-play.css',
})
export class CrackHowToPlay {
  protected readonly t = inject(Translator).t;
  private readonly preferences = inject(Preferences);
  private readonly ticket = viewChild.required(Ticket);

  open(): void {
    this.ticket().open();
  }

  protected dismiss(): void {
    this.ticket().close();
  }

  protected onClose(): void {
    this.preferences.markTutorialSeen('crack');
  }
}
