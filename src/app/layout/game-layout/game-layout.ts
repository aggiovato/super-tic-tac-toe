import { GameFocus } from '../game-focus';
import { WinnerFace } from '../winner-face/winner-face';
import { AccountButton } from '@account';
import { Component, computed, inject, input } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Translator } from '@i18n';
import { Backdrop, Button, Icon } from '@ui';
import { Preferences } from '@preferences';
import { GameLibrary } from '@library';
import { UpdateNotice } from '@pwa';
import { OnlineChat, OnlineDock, OnlinePanel, OnlineRoom, OnlineRoomButton } from '@online';
import { ACTIVE_GAME } from '@match';

/**
 * The page every game shares: the masthead (title and settings), the status row, the board in the
 * arena, the controls and, on wide screens, the library of games in an aside on the left, which
 * folds to a rail (remembered with the preferences). Content goes to its slot by attribute: `masthead`, `status`, `arena`,
 * `controls`.
 */
@Component({
  selector: 'app-game-layout',
  imports: [
    WinnerFace,
    AccountButton,
    Backdrop,
    Button,
    Icon,
    GameLibrary,
    OnlineChat,
    OnlineDock,
    OnlinePanel,
    OnlineRoomButton,
    RouterOutlet,
    UpdateNotice,
  ],
  templateUrl: './game-layout.html',
  styleUrl: './game-layout.css',
})
export class GameLayout {
  protected readonly t = inject(Translator).t;
  private readonly preferences = inject(Preferences);
  protected readonly shown = this.preferences.libraryShown;
  private readonly room = inject(OnlineRoom, { optional: true });
  /** An online game: the chat's button floats over the page on phones, which keeps room for it. */
  protected readonly online = this.room !== null;
  /** The game on this page, for the account's card. */
  protected readonly gameId = inject(ACTIVE_GAME, { optional: true })?.id ?? null;
  /** Focus mode: the game alone. */
  protected readonly focus = inject(GameFocus);
  /** Messages waiting while focus hides the chat: a dot on the way out. */
  protected readonly unread = computed(() => this.room?.chat.unread() ?? 0);

  protected toggle(): void {
    this.preferences.setLibraryShown(!this.shown());
  }

  /** The arena's accessible name. */
  readonly arenaLabel = input.required<string>();
}
