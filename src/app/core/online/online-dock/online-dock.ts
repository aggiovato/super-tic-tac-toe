import { Component, computed, DestroyRef, DOCUMENT, effect, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Translator } from '@i18n';
import { Button } from '@ui';
import { OnlineRoom, ONLINE_GAME } from '../online-room';
import { shareInvitation } from '../share-invitation';

/** How long "Copiado" stays on the action. */
const COPIED_MS = 2000;
/** A passing state (a reconnection, the rival away) shows only once it lasts this long. */
const PASSING_MS = 1500;

/** The one thing the bar offers to do, if anything. */
type DockAction = 'share' | 'rejoin' | 'retry' | 'local';
/** The rival, as the panel's dots show them: in the room, gone, or not in yet. */
type Presence = 'here' | 'away' | 'notYet';

interface DockState {
  readonly note: string;
  readonly action: DockAction | null;
  readonly rival: Presence | null;
}

/**
 * The room on phones: a bar docked at the bottom, between the games' button and the chat's, at
 * their height, while the room has something to say. The rival's dot (its shape as on the panel),
 * one short line, and at most one action: share the link (Apricot: the one move while the rival has
 * not come; the chat's button steps aside meanwhile, there is nobody to talk to), go back into the
 * room, retry, or play here instead of a room that is gone (its entry replaced, so going back skips
 * it). What needs acting on shows at once; a passing state (a reconnection, the rival away) only
 * once it lasts, so a blink of the network never makes the bar flicker. On wide screens the page
 * shows the whole panel under the score instead.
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

  /** What the room says now, and what to do about it. */
  private readonly state = computed((): DockState | null => {
    const room = this.room;
    if (!room) return null;
    const online = this.t().online;
    const problem = room.problem();
    if (problem) {
      const note = problem === 'unreachable' ? online.dock.unreachable : online.problems[problem];
      return { note, action: problem === 'unreachable' ? 'retry' : 'local', rival: null };
    }
    if (room.left()) return { note: online.left, action: 'rejoin', rival: null };
    const connection = room.connection();
    if (connection === 'reconnecting')
      return { note: online.dock.reconnecting, action: null, rival: null };
    if (connection !== 'open') return { note: online.connecting, action: null, rival: null };
    const rival = room.rival();
    if (rival && !rival.joined)
      return { note: online.dock.waiting, action: 'share', rival: 'notYet' };
    if (rival && !rival.online) return { note: online.dock.away, action: null, rival: 'away' };
    return null;
  });

  /** What the bar shows: an action at once, a passing state once it lasts, nothing while all is well. */
  protected readonly shown = signal<DockState | null>(null);

  constructor() {
    effect((onCleanup) => {
      const state = this.state();
      if (!state || state.action) {
        this.shown.set(state);
        return;
      }
      const wait = setTimeout(() => this.shown.set(state), PASSING_MS);
      onCleanup(() => clearTimeout(wait));
    });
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
