import { DOCUMENT, Location, NgComponentOutlet } from '@angular/common';
import { Component, computed, inject, resource, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Translator } from '@i18n';
import { TwoPress } from '@layout';
import { GAME_PREVIEWS } from '@library';
import { OnlineRooms, type RememberedRoom } from '@online';
import type { GameRoomSummary } from '@protocol';
import { Backdrop, Button } from '@ui';

/** How a room stands, as the list reads it. */
type Standing =
  { kind: 'ok'; summary: GameRoomSummary } | { kind: 'gone' } | { kind: 'unreachable' };

/** One room of the list, with what it shows and the confirmations its actions wait for. */
interface RoomRow {
  readonly room: RememberedRoom;
  readonly mine: boolean;
  readonly name: string;
  readonly meta: string;
  readonly status: string;
  readonly score: string | null;
  readonly rival: 'online' | 'away' | null;
  readonly gone: boolean;
  readonly waiting: boolean;
  readonly confirm: TwoPress;
}

/**
 * Your rooms: every room this device holds a seat in, newest first, each as a ticket with its
 * game's scene, how it stands now (asked of the server as the page opens: waiting for the rival,
 * against whom and the score, or gone), whose it is and when it was last used. Each can be entered
 * (its seat taken back without asking), shared while the rival has not come (its invitation
 * copied), left for good (a guest's seat, forgotten here) or closed for both (the creator's),
 * each of these last two asked twice. A gone room can only be removed from the list.
 */
@Component({
  selector: 'app-rooms-page',
  imports: [Backdrop, Button, NgComponentOutlet],
  templateUrl: './rooms-page.html',
  styleUrl: './rooms-page.css',
})
export class RoomsPage {
  private readonly translator = inject(Translator);
  protected readonly t = this.translator.t;
  private readonly rooms = inject(OnlineRooms);
  private readonly router = inject(Router);
  private readonly location = inject(Location);
  private readonly window = inject(DOCUMENT).defaultView;
  private readonly previews = inject(GAME_PREVIEWS);
  /** The game's scene from the library, framed square (as the launcher's ticket). */
  protected readonly square = { square: true };

  /** The rooms this device remembers, read again after one is left or closed. */
  private readonly listed = signal(this.rooms.mine());
  /** How each stands on the server, by room id. */
  protected readonly standings = resource({
    params: () => this.listed(),
    loader: async ({ params: rooms }) => {
      const entries = await Promise.all(
        rooms.map(async (room): Promise<[string, Standing]> => {
          try {
            const summary = await this.rooms.summary(room);
            return [room.roomId, summary ? { kind: 'ok', summary } : { kind: 'gone' }];
          } catch {
            return [room.roomId, { kind: 'unreachable' }];
          }
        }),
      );
      return new Map(entries);
    },
  });
  /** The room whose invitation was just copied. */
  protected readonly copied = signal<string | null>(null);
  protected readonly failed = signal<string | null>(null);
  private readonly confirms = new Map<string, TwoPress>();

  protected readonly rows = computed((): RoomRow[] => {
    const t = this.t();
    const words = t.rooms;
    const standings = this.standings.value();
    return this.listed().map((room) => {
      const mine = room.seat === 0;
      const standing = standings?.get(room.roomId);
      const when = this.ago(room.savedAt);
      let confirm = this.confirms.get(room.roomId);
      if (!confirm) {
        confirm = new TwoPress();
        this.confirms.set(room.roomId, confirm);
      }
      return {
        room,
        mine,
        name: (t.games as Record<string, string>)[room.gameId] ?? room.gameId,
        meta: mine ? words.mine(when) : words.theirs(when),
        ...this.standingView(standing),
        gone: standing?.kind === 'gone',
        confirm,
      };
    });
  });

  /** How a room stands, in words: waiting, against whom and the score, gone, or unknown. */
  private standingView(
    standing: Standing | undefined,
  ): Pick<RoomRow, 'status' | 'score' | 'rival' | 'waiting'> {
    const words = this.t().rooms;
    if (standing?.kind === 'gone') {
      return { status: words.gone, score: null, rival: null, waiting: false };
    }
    if (standing?.kind !== 'ok') {
      const status = this.standings.isLoading() ? words.loading : words.unreachable;
      return { status, score: null, rival: null, waiting: false };
    }
    const { summary } = standing;
    const theirs = summary.you === 0 ? 1 : 0;
    const other = summary.seats[theirs];
    if (!other.taken) {
      return { status: words.waiting, score: null, rival: null, waiting: true };
    }
    const wins = summary.score.wins;
    return {
      status: words.against(other.alias ?? words.guest),
      score: words.score(wins[summary.you], wins[theirs]),
      rival: other.online ? 'online' : 'away',
      waiting: false,
    };
  }

  protected sceneOf(room: RememberedRoom) {
    return this.previews[room.gameId];
  }

  /** Into the room's game, its seat taken back at once. */
  protected enter(room: RememberedRoom): void {
    this.rooms.enter(room.roomId);
    void this.router.navigate(['/', room.gameId, 'online', room.roomId]);
  }

  protected async copy(room: RememberedRoom): Promise<void> {
    const origin = this.window?.location.origin ?? '';
    await this.window?.navigator.clipboard?.writeText(
      `${origin}/${room.gameId}/online/${encodeURIComponent(room.roomId)}`,
    );
    this.copied.set(room.roomId);
    setTimeout(() => this.copied.set(null), 2000);
  }

  /** Leaves (a guest's seat) or closes (the creator's room), on the second press. */
  protected async drop(row: RoomRow): Promise<void> {
    if (!row.gone && !row.confirm.press()) {
      return;
    }
    this.failed.set(null);
    if (row.mine && !row.gone) {
      try {
        await this.rooms.close(row.room);
      } catch {
        this.failed.set(row.room.roomId);
        return;
      }
    } else {
      this.rooms.leave(row.room.roomId);
    }
    this.confirms.delete(row.room.roomId);
    this.listed.set(this.rooms.mine());
  }

  /** Back to where the list was opened from; with nothing behind, to the launcher. */
  protected back(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if ((state?.navigationId ?? 1) > 1) {
      this.location.back();
    } else {
      void this.router.navigate(['/']);
    }
  }

  /** "hace 2 h", "hace 3 días": when this device last used the room. */
  private ago(at: number): string {
    const minutes = Math.round((Date.now() - at) / 60_000);
    const format = new Intl.RelativeTimeFormat(this.translator.lang(), { numeric: 'auto' });
    if (minutes < 60) return format.format(-minutes, 'minute');
    const hours = Math.round(minutes / 60);
    return hours < 24
      ? format.format(-hours, 'hour')
      : format.format(-Math.round(hours / 24), 'day');
  }
}
