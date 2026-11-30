import { NgComponentOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GAMES } from '@catalog';
import { Translator } from '@i18n';
import { GAME_PREVIEWS } from '@library';

/**
 * Every game, to board one directly: its drawn scene framed square, its name, and its one-line
 * blurb where the tiles have room. A row of five tiles on phones, a grid on wide screens.
 */
@Component({
  selector: 'app-launcher-games',
  imports: [NgComponentOutlet, RouterLink],
  templateUrl: './launcher-games.html',
  styleUrl: './launcher-games.css',
})
export class LauncherGames {
  protected readonly t = inject(Translator).t;
  private readonly previews = inject(GAME_PREVIEWS);
  /** Every scene framed tight on its board. */
  protected readonly square = { square: true };

  protected readonly games = computed(() =>
    GAMES.map(({ id }) => ({
      id,
      name: this.t().games[id],
      blurb: this.t().library.blurbs[id],
      preview: this.previews[id],
    })),
  );
}
