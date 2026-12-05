import { afterNextRender, Component, computed, inject, viewChild } from '@angular/core';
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
import { SpellStore } from '@spell/state';
import { Button } from '@ui';
import { SpellBoard } from '../spell-board/spell-board';
import { SpellCurtain } from '../spell-curtain/spell-curtain';
import { SpellHowToPlay } from '../spell-how-to-play/spell-how-to-play';
import { SpellKeyboard } from '../spell-keyboard/spell-keyboard';
import { SpellSettings } from '../spell-settings/spell-settings';
import { SpellStatus } from '../spell-status/spell-status';

/**
 * The Stop Spell route (`/spell`): the shared game layout around the departure board, with the
 * ticket office keyboard in the thumb zone while this device has letters to type. On one device a
 * curtain covers the board while the phone goes from the setter to the speller.
 */
@Component({
  selector: 'app-spell-page',
  imports: [
    BrandTitle,
    Button,
    GameActions,
    GameLayout,
    GamesMenu,
    HistoryLink,
    Players,
    SaveNotice,
    SettingsSheet,
    SpellBoard,
    SpellCurtain,
    SpellHowToPlay,
    SpellKeyboard,
    SpellSettings,
    SpellStatus,
  ],
  templateUrl: './spell-page.html',
  styleUrl: './spell-page.css',
})
export class SpellPage {
  protected readonly t = inject(Translator).t;
  protected readonly howToPlay = viewChild.required(SpellHowToPlay);
  protected readonly store = inject(SpellStore);

  /**
   * The keyboard stays the whole game, so nothing below it moves when a turn changes hands: live
   * while this device types or spells, disabled while the rival (or the computer) does. It goes
   * at the end, for the rematch, and behind the curtain.
   */
  protected readonly keyboard = computed(
    () => this.store.view().phase !== 'over' && !this.store.curtain(),
  );

  /** The one primary action while this device types the word: set it. */
  protected readonly setting = computed(() => this.store.typing());

  constructor() {
    const preferences = inject(Preferences);
    preferences.setLastGame('spell');
    // First visit: the how-to-play ticket, once; Settings reopens it. Not over a ticket of its own
    // route (the history, opened by a link): that one was asked for.
    const route = inject(ActivatedRoute);
    afterNextRender(() => {
      if (
        !preferences.seenTutorials().has('spell') &&
        !route.snapshot.firstChild?.data['overlay']
      ) {
        this.howToPlay().open();
      }
    });
  }
}
