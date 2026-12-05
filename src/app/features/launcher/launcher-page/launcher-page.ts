import { Component, computed, inject, resource } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AccountButton } from '@account';
import { type Lang, Translator } from '@i18n';
import { BrandTitle } from '@layout';
import { RoomMemory } from '@online';
import { Preferences } from '@preferences';
import { UpdateNotice } from '@pwa';
import { GameRepository } from '@storage';
import { Backdrop, Button, DeckArrow, edgeSwipe } from '@ui';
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
    AccountButton,
    Backdrop,
    BrandTitle,
    Button,
    DeckArrow,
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

  /** How many rooms this device holds a seat in. */
  protected readonly rooms = inject(RoomMemory).recent(Date.now()).length;
  private readonly router = inject(Router);
  /** On a phone, pulling up past the page's end goes to the catalogue; the arrow follows the pull. */
  protected readonly pull = edgeSwipe('up', () => void this.router.navigateByUrl('/games'));

  protected readonly otherLang = computed<Lang>(() =>
    this.translator.lang() === 'es' ? 'en' : 'es',
  );

  protected switchLang(): void {
    this.translator.setLang(this.otherLang());
  }
}
