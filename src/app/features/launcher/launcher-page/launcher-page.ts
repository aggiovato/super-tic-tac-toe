import { Component, computed, inject, resource } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Account, AccountAvatar, AccountTicket } from '@account';
import { type Lang, Translator } from '@i18n';
import { BrandTitle } from '@layout';
import { RoomMemory } from '@online';
import { Preferences } from '@preferences';
import { UpdateNotice } from '@pwa';
import { GameRepository } from '@storage';
import { Backdrop, Button } from '@ui';
import { LauncherGames } from '../launcher-games/launcher-games';
import { NextTrip } from '../next-trip/next-trip';
import { tripOf } from '../trip';

/**
 * The screen every start lands on (`/`): the name as a display title that greets once, the next
 * trip as a ticket (resume the last game, or board the main game the first time; a room this device
 * holds a seat in beside it) and every game to board directly. Only this device's records: it shows
 * at once, offline too. Links into a game or a room skip it.
 */
@Component({
  selector: 'app-launcher-page',
  imports: [
    AccountAvatar,
    AccountTicket,
    Backdrop,
    BrandTitle,
    Button,
    LauncherGames,
    NextTrip,
    RouterLink,
    UpdateNotice,
  ],
  templateUrl: './launcher-page.html',
  styleUrl: './launcher-page.css',
})
export class LauncherPage {
  private readonly translator = inject(Translator);
  protected readonly t = this.translator.t;
  private readonly preferences = inject(Preferences);
  /** The signed-in account, shown in the head; a guest gets the way to one at the foot. */
  protected readonly account = inject(Account);
  private readonly repository = inject(GameRepository);

  /** The last game's series, read once: what the ticket offers to resume. */
  protected readonly trip = resource({
    params: () => this.preferences.lastGame(),
    loader: ({ params }) =>
      this.repository.load(params).then(
        (stored) => tripOf(params, stored),
        () => tripOf(params, null),
      ),
  });

  /** The latest room this device holds a seat in. */
  protected readonly room = inject(RoomMemory).recent(Date.now())[0] ?? null;

  protected readonly otherLang = computed<Lang>(() =>
    this.translator.lang() === 'es' ? 'en' : 'es',
  );

  protected switchLang(): void {
    this.translator.setLang(this.otherLang());
  }
}
