import { NgComponentOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GAMES } from '@catalog';
import { featuredGames } from '../featured-games';
import { Translator } from '@i18n';
import { GAME_PREVIEWS } from '@library';
import { SplitFlap } from '@ui';

/**
 * Every game as a ticket on the hall's counter: tilted and laid over one another (three, then two),
 * each with its scene, its platform number as a flap tile, its name and, where there is room, its
 * blurb. Behind them two tapes cross the hall, running the announcements (decorative: the tickets
 * carry every word). A ticket straightens and lifts under the pointer or focus.
 */
@Component({
  selector: 'app-launcher-games',
  imports: [NgComponentOutlet, RouterLink, SplitFlap],
  templateUrl: './launcher-games.html',
  styleUrl: './launcher-games.css',
})
export class LauncherGames {
  protected readonly t = inject(Translator).t;
  private readonly previews = inject(GAME_PREVIEWS);
  /** Every scene framed tight on its board. */
  protected readonly square = { square: true };

  protected readonly games = computed(() =>
    featuredGames().map(({ id }) => ({
      id,
      // Each game keeps its platform: its place in the whole catalog.
      platform: String(GAMES.findIndex((game) => game.id === id) + 1),
      name: this.t().games[id],
      blurb: this.t().library.blurbs[id],
      preview: this.previews[id],
    })),
  );

  /** The tapes' words: each game and its line on one, the hall's call and the names on the other. */
  protected readonly tapes = computed(() => {
    const games = this.games();
    return {
      lines: games.map(({ name, blurb }) => `${name} → ${blurb}`),
      names: [this.t().launcher.departures, ...games.map(({ name }) => name)],
    };
  });
}
