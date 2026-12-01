import { Component, computed, inject } from '@angular/core';
import { Account, AccountAvatar } from '@account';
import { ACTIVE_GAME, type Participant } from '@match';
import type { AvatarId } from '@protocol';
import { PlayerFace, type PlayerFaceId } from '@ui';

/** Who won, as a face: an account's avatar, or the face of who plays without one. */
type Face = { readonly avatar: AvatarId } | { readonly player: PlayerFaceId };

/**
 * The winner's face beside the departure board once a game is won: this device's account by its
 * avatar, the computer as the station's automaton at its level, anyone else as player 1 or 2. It
 * comes in after the result's flaps have turned; a draw shows none. Decorative: the board and its
 * sentence say who won.
 */
@Component({
  selector: 'app-winner-face',
  imports: [AccountAvatar, PlayerFace],
  template: `
    @if (face(); as winner) {
      @if ('avatar' in winner) {
        <app-account-avatar class="face" [avatar]="winner.avatar" [decorative]="true" />
      } @else {
        <app-player-face class="face" [face]="winner.player" />
      }
    }
  `,
  styleUrl: './winner-face.css',
  host: { 'aria-hidden': 'true' },
})
export class WinnerFace {
  /** None on a page without a match of its own (a tactical challenge). */
  private readonly store = inject(ACTIVE_GAME, { optional: true })?.match ?? null;
  private readonly account = inject(Account);

  protected readonly face = computed((): Face | null => {
    const store = this.store;
    if (!store) {
      return null;
    }
    const { status } = store.game();
    if (status.kind !== 'won') {
      return null;
    }
    const winner: Participant = store.symbolOf(0) === status.winner ? 0 : 1;
    const me = this.account.me();
    const person = (fallback: PlayerFaceId): Face =>
      me ? { avatar: me.avatar } : { player: fallback };
    switch (store.mode()) {
      case 'computer':
        return winner === 1 ? { player: `computer-${store.level()}` } : person('player-1');
      case 'online':
        return winner === store.seat() ? person('player-1') : { player: 'player-2' };
      default:
        // Two people here: either could be the account's, so each keeps its traveller.
        return { player: winner === 0 ? 'player-1' : 'player-2' };
    }
  });
}
