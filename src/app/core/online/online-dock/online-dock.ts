import { Component, computed, DestroyRef, DOCUMENT, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Translator } from '@i18n';
import { Button } from '@ui';
import { OnlineRoom, ONLINE_GAME } from '../online-room';
import { roomNote } from '../room-note';
import { shareInvitation } from '../share-invitation';

/** How long "Copiado" stays on the action. */
const COPIED_MS = 2000;

/** The one thing the bar offers to do, if anything. */
type DockAction = 'share' | 'rejoin' | 'retry' | 'local';

/**
 * The room on phones: a bar docked at the bottom, between the games' button and the chat's, at
 * their height, while the room has something to say. One sentence (the rival not in yet, the room
 * left, no connection, the rival away, the room gone) and at most one action: share the link
 * (Apricot: the one move while the rival has not come), go back into the room, retry, or play here
 * instead of a room that is gone (its entry replaced, so going back skips it). Nothing is scrolled to, nothing covers the board; on wide screens the page shows the
 * whole panel under the score instead. Renders nothing on a local game or while all is well.
 */
@Component({
  selector: 'app-online-dock',
  imports: [Button, RouterLink],
  templateUrl: './online-dock.html',
  styleUrl: './online-dock.css',
})
export class OnlineDock {
  protected readonly room = inject(OnlineRoom, { optional: true });
  protected readonly gameId = inject(ONLINE_GAME, { optional: true });
  protected readonly t = inject(Translator).t;
  private readonly navigator = inject(DOCUMENT).defaultView?.navigator;
  protected readonly copied = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  /** What to do about the room, if anything. */
  protected readonly action = computed((): DockAction | null => {
    const room = this.room;
    if (!room) return null;
    const problem = room.problem();
    if (problem) return problem === 'unreachable' ? 'retry' : 'local';
    if (room.left()) return 'rejoin';
    return room.rival()?.joined === false ? 'share' : null;
  });

  /** The sentence: the bar's own while the rival has not come, the room's note otherwise. */
  protected readonly note = computed(() => {
    if (!this.room) return null;
    if (this.action() === 'share') return this.t().online.dockWaiting;
    return roomNote(this.room, this.t().online);
  });

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected async share(): Promise<void> {
    const url = this.room?.invitation();
    if (!url) return;
    const game = this.gameId ? this.t().games[this.gameId] : '';
    if (
      (await shareInvitation(this.navigator, url, this.t().online.shareText(game))) === 'copied'
    ) {
      this.copied.set(true);
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.copied.set(false), COPIED_MS);
    }
  }
}
