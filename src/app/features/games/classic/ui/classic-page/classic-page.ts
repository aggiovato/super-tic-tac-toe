import { Component, inject } from '@angular/core';
import { Translator } from '@i18n';
import { Preferences } from '@preferences';
import {
  BrandTitle,
  GameActions,
  GameLayout,
  HistoryLink,
  SaveNotice,
  Players,
  SettingsSheet,
} from '@layout';
import { GamesMenu } from '@library';
import { ClassicBoard } from '../classic-board/classic-board';
import { ClassicStatus } from '../classic-status/classic-status';

/** The classic route (`/classic`): the shared game layout around one 3×3 board. */
@Component({
  selector: 'app-classic-page',
  imports: [
    BrandTitle,
    ClassicBoard,
    ClassicStatus,
    GameActions,
    GameLayout,
    GamesMenu,
    HistoryLink,
    Players,
    SaveNotice,
    SettingsSheet,
  ],
  templateUrl: './classic-page.html',
  // On an upright phone the arena keeps room for the board (square): as wide as the page, or on a
  // short phone as big as the height leaves (never under 14rem), so the players stay on screen.
  styles:
    ':host { --game-arena-min: min(100vw - 2 * var(--spacing-gutter), max(14rem, 100dvh - 21rem)); }',
})
export class ClassicPage {
  protected readonly t = inject(Translator).t;

  constructor() {
    // The store restores the saved match (or starts the saved setup); the app opens here next time.
    inject(Preferences).setLastGame('classic');
  }
}
