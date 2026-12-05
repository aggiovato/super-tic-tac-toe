import { NgComponentOutlet } from '@angular/common';
import {
  Component,
  computed,
  DestroyRef,
  DOCUMENT,
  inject,
  resource,
  type Signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { GAMES, type GameId } from '@catalog';
import { Translator } from '@i18n';
import { GAME_PREVIEWS } from '@library';
import { type GameRecord, GameRepository } from '@storage';
import { Backdrop, DeckArrow, edgeSwipe, flapDigits, injectBack, LevelBars, SplitFlap } from '@ui';

/** A game's record against the computer on this device: games won and lost. */
interface Record {
  readonly won: number;
  readonly lost: number;
}

/** The record of the finished games played here against the computer. */
function recordOf(records: readonly GameRecord[]): Record {
  let won = 0;
  let lost = 0;
  for (const { seats, result } of records) {
    const mine = seats[0].kind === 'local' ? 0 : seats[1].kind === 'local' ? 1 : null;
    if (mine === null || !seats.some((seat) => seat.kind === 'computer') || !result) continue;
    if (result === 'draw') continue;
    if (result === `won-${mine}`) won += 1;
    else lost += 1;
  }
  return { won, lost };
}

/**
 * Every game, as the departure board's whole hall: the title and the count in flaps, then a grid
 * of equal tickets, each the game's scene with its platform number and, under the perforation, its
 * name and line, how it is played (the computer, two here, online), about how long it lasts, how
 * hard it is to learn (bars) and the player's record against the computer here. A game with one
 * under way is stamped "En juego". Reached from the launcher in a carousel; pulling down at the
 * top of the page on a phone goes back.
 */
@Component({
  selector: 'app-catalogue-page',
  host: { '[class.arrived]': 'arrived' },
  imports: [Backdrop, DeckArrow, LevelBars, NgComponentOutlet, RouterLink, SplitFlap],
  templateUrl: './catalogue-page.html',
  styleUrl: './catalogue-page.css',
})
export class CataloguePage {
  protected readonly t = inject(Translator).t;
  private readonly previews = inject(GAME_PREVIEWS);
  private readonly repository = inject(GameRepository);
  protected readonly back = injectBack();
  /** How far the page is pulled down past its top: the deck arrow follows the finger. */
  protected readonly pull: Signal<number>;
  protected readonly square = { square: true };
  protected readonly count = flapDigits(GAMES.length);

  /** What this device keeps of each game: its record, and whether one is under way. */
  private readonly kept = resource({
    loader: async () => {
      const entries = await Promise.all(
        GAMES.map(async ({ id }): Promise<[GameId, { record: Record; playing: boolean }]> => {
          const [finished, saved] = await Promise.all([
            this.repository.finished(id),
            this.repository.load(id),
          ]);
          const game = saved?.game;
          const playing = !!game && game.finishedAt === null && game.moves.length > 0;
          return [id, { record: recordOf(finished), playing }];
        }),
      );
      return new Map(entries);
    },
  });

  protected readonly games = computed(() => {
    const t = this.t();
    const words = t.catalogue;
    const kept = this.kept.value();
    return GAMES.map((game, index) => {
      const mine = kept?.get(game.id);
      const record = mine?.record ?? { won: 0, lost: 0 };
      const played = record.won + record.lost > 0;
      const minutes = words.minutes(game.minutes);
      const difficulty = words.difficulty(game.difficulty);
      const recordWords = played ? words.record(record.won, record.lost) : words.unplayed;
      const modes = [
        ...game.modes.map((mode) => t.settings.modes[mode]),
        ...(game.online ? [t.settings.onlineMode] : []),
      ];
      return {
        id: game.id,
        platform: String(index + 1),
        name: t.games[game.id],
        blurb: t.library.blurbs[game.id],
        preview: this.previews[game.id],
        modes,
        minutes,
        difficulty: game.difficulty,
        record: played ? [flapDigits(record.won), flapDigits(record.lost)] : null,
        playing: mine?.playing ?? false,
        label: words.cardLabel(t.games[game.id], minutes, difficulty, recordWords),
      };
    });
  });

  /**
   * Reached through the carousel: the tickets travel with the page, already in place; their own
   * entrance is for the catalogue opened straight from its address.
   */
  protected readonly arrived =
    inject(DOCUMENT).documentElement.classList.contains('carousel-forward');

  constructor() {
    // On a phone, pulling down at the top of the page goes back to the launcher. The browser's own
    // pull-to-refresh is the same gesture: it is held off while the catalogue is open.
    this.pull = edgeSwipe('down', () => this.back());
    const document = inject(DOCUMENT);
    const roots = [document.documentElement, document.body];
    for (const root of roots) root.style.overscrollBehaviorY = 'contain';
    inject(DestroyRef).onDestroy(() => {
      for (const root of roots) root.style.removeProperty('overscroll-behavior-y');
    });
  }
}
