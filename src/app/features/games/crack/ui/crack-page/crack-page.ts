import { afterNextRender, Component, computed, inject, viewChild } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { CrackStore } from '@crack/state';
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
import { Button } from '@ui';
import { CrackCurtain } from '../crack-curtain/crack-curtain';
import { CrackHowToPlay } from '../crack-how-to-play/crack-how-to-play';
import { CrackMachine } from '../crack-machine/crack-machine';
import { CrackRoll } from '../crack-roll/crack-roll';
import { CrackSettings } from '../crack-settings/crack-settings';
import { CrackStatus } from '../crack-status/crack-status';

/**
 * The Code Crack route (`/crack`): the shared game layout around the roll of tickets, with the
 * ticket machine in the thumb zone while this device has a code to type. On one device a curtain
 * covers the roll while the phone goes from the setter to the breaker.
 */
@Component({
  selector: 'app-crack-page',
  imports: [
    BrandTitle,
    Button,
    CrackCurtain,
    CrackHowToPlay,
    CrackMachine,
    CrackRoll,
    CrackSettings,
    CrackStatus,
    GameActions,
    GameLayout,
    GamesMenu,
    HistoryLink,
    Players,
    SaveNotice,
    SettingsSheet,
  ],
  templateUrl: './crack-page.html',
  styleUrl: './crack-page.css',
  host: { '[class.watching]': '!machine()' },
})
export class CrackPage {
  protected readonly t = inject(Translator).t;
  protected readonly howToPlay = viewChild.required(CrackHowToPlay);
  protected readonly store = inject(CrackStore);

  /**
   * The machine shows while this device has a code to type in this game: the setter's while
   * setting, the breaker's while guessing; on one device, both. Not for a setter watching.
   */
  protected readonly machine = computed(() => {
    const store = this.store;
    const { phase } = store.view();
    if (phase === 'over' || store.curtain()) return false;
    if (store.mode() === 'local') return true;
    return store.setting() === (phase === 'setting');
  });

  /** The machine's one action: set the code while setting, try the ticket after. */
  protected readonly action = computed(() =>
    this.store.view().phase === 'setting' ? this.t().crack.set : this.t().crack.try,
  );

  constructor() {
    const preferences = inject(Preferences);
    preferences.setLastGame('crack');
    // First visit: the how-to-play ticket, once; Settings reopens it. Not over a ticket of its own
    // route (the history, opened by a link): that one was asked for.
    const route = inject(ActivatedRoute);
    afterNextRender(() => {
      if (
        !preferences.seenTutorials().has('crack') &&
        !route.snapshot.firstChild?.data['overlay']
      ) {
        this.howToPlay().open();
      }
    });
  }
}
