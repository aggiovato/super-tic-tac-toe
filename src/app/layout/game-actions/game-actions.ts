import { Component, computed, inject, input } from '@angular/core';
import { gameById } from '@catalog';
import { Translator } from '@i18n';
import { Button, Icon } from '@ui';
import { ACTIVE_GAME } from '@match';

/**
 * Undo while the game runs (against the computer at its first level, back to the player's turn),
 * or the game's own primary action projected in (Ship Sink's Fire); a rematch once it is over.
 */
@Component({
  selector: 'app-game-actions',
  imports: [Button, Icon],
  templateUrl: './game-actions.html',
  styleUrl: './game-actions.css',
  // Without undo or a projected action there is nothing here until the rematch, so no row either.
  host: { '[hidden]': '!action() && !undoable() && !store.isOver()' },
})
export class GameActions {
  /** A primary action of the game's own is projected in while the game runs. */
  readonly action = input(false);
  private readonly game = inject(ACTIVE_GAME);
  protected readonly store = this.game.match;
  /**
   * Whether undo is offered: only against the computer at its first level, where it helps someone
   * learning the game; never between two people, online, at the stronger levels, or over hidden
   * information that would be peeked at (a game whose hidden part allows it says `undo`).
   */
  protected readonly undoable = computed(() => {
    const hidden: { readonly undo?: boolean } | undefined = gameById(this.game.id).rules.hidden;
    return (
      this.store.mode() === 'computer' &&
      this.store.level() === 'beginner' &&
      (!hidden || hidden.undo === true)
    );
  });
  protected readonly t = inject(Translator).t;
}
