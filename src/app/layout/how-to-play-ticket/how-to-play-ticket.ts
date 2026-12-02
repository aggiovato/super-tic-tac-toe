import { Component, inject, input, viewChild, ViewEncapsulation } from '@angular/core';
import type { GameId } from '@catalog';
import { Translator } from '@i18n';
import { Preferences } from '@preferences';
import { Button, Ticket } from '@ui';

let next = 0;

/**
 * Every game's "how to play": the departure ticket in the middle of the screen, its title and a
 * line of intro, the game's rules as a list (each a small drawing beside a sentence, given by the
 * game as `<li class="rule">` with an `<svg class="mini">`), what the game adds after them
 * (`[after]`), and "Saltar" and "Jugar". Shown on a game's first visit, reopened from Settings;
 * closing it however marks the game's tutorial seen. Its styles reach the rules the game projects
 * (no encapsulation, every selector under the host); the drawings' own parts stay the game's.
 */
@Component({
  selector: 'app-how-to-play-ticket',
  imports: [Button, Ticket],
  templateUrl: './how-to-play-ticket.html',
  styleUrl: './how-to-play-ticket.css',
  encapsulation: ViewEncapsulation.None,
})
export class HowToPlayTicket {
  protected readonly t = inject(Translator).t;
  private readonly preferences = inject(Preferences);
  private readonly ticket = viewChild.required(Ticket);
  protected readonly titleId = `how-to-play-${++next}`;

  readonly gameId = input.required<GameId>();
  readonly title = input.required<string>();
  readonly intro = input.required<string>();

  open(): void {
    this.ticket().open();
  }

  close(): void {
    this.ticket().close();
  }

  protected seen(): void {
    this.preferences.markTutorialSeen(this.gameId());
  }
}
