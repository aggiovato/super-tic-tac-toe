import { afterNextRender, Component, inject, viewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Translator } from '@i18n';
import {
  BrandTitle,
  GameActions,
  GameLayout,
  HistoryLink,
  Players,
  SaveNotice,
  SettingsSheet,
} from '@layout';
import { GamesMenu } from '@library';
import { Preferences } from '@preferences';
import { DropBoard } from '../drop-board/drop-board';
import { DropHowToPlay } from '../drop-how-to-play/drop-how-to-play';
import { DropSettings } from '../drop-settings/drop-settings';
import { DropStatus } from '../drop-status/drop-status';

/** Disc Drop's route (`/drop`): the shared game layout around the yard. */
@Component({
  selector: 'app-drop-page',
  imports: [
    BrandTitle,
    DropBoard,
    DropHowToPlay,
    DropSettings,
    DropStatus,
    GameActions,
    GameLayout,
    GamesMenu,
    HistoryLink,
    Players,
    SaveNotice,
    SettingsSheet,
  ],
  template: `
    <app-drop-how-to-play />
    <app-game-layout [arenaLabel]="t().boardLabel">
      <app-brand-title masthead />
      <div masthead class="flex items-center gap-1">
        <app-games-menu />
        <app-history-link />
        <app-settings-sheet>
          <app-drop-settings (howToPlay)="howToPlay().open()" />
        </app-settings-sheet>
      </div>
      <app-drop-status status />
      <app-drop-board arena />
      <app-players controls marks="ink" />
      <app-game-actions controls />
      <app-save-notice controls />
    </app-game-layout>
  `,
  // On an upright phone the arena keeps room for the yard at full width (about square).
  styles: ':host { --game-arena-min: calc(100vw - 2 * var(--spacing-gutter)); }',
})
export class DropPage {
  protected readonly t = inject(Translator).t;
  protected readonly howToPlay = viewChild.required(DropHowToPlay);

  constructor() {
    // The store restores the saved match (or starts the saved setup); the app opens here next time.
    const preferences = inject(Preferences);
    preferences.setLastGame('drop');
    // First visit: the how-to-play ticket, once; Settings reopens it. Not over a ticket of its own
    // route (the history, opened by a link): that one was asked for.
    const route = inject(ActivatedRoute);
    afterNextRender(() => {
      if (!preferences.seenTutorials().has('drop') && !route.snapshot.firstChild?.data['overlay']) {
        this.howToPlay().open();
      }
    });
  }
}
