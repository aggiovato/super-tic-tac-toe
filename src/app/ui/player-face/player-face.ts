import { Component, computed, input } from '@angular/core';

/** The faces of who plays without an account: the computer at each level, and two people here. */
export type PlayerFaceId =
  'computer-beginner' | 'computer-intermediate' | 'computer-advanced' | 'player-1' | 'player-2';

/**
 * A face for a player with no account: the station's automaton at its level (one, two or three
 * signal lamps lit), or the faceless travellers of player 1 (an X strap) and player 2 (an O badge).
 * Decorative: the name beside it says who it is. Never offered as an account's avatar.
 */
@Component({
  selector: 'app-player-face',
  template: `<img [src]="src()" alt="" width="512" height="512" loading="lazy" decoding="async" />`,
  styles: `
    :host {
      display: inline-block;
      flex: none;
      overflow: hidden;
      width: 2rem;
      height: 2rem;
      border-radius: var(--radius-pill);
      background: var(--color-surface-raised);
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      scale: 1.04;
    }
  `,
  host: { 'aria-hidden': 'true' },
})
export class PlayerFace {
  readonly face = input.required<PlayerFaceId>();
  protected readonly src = computed(() => `avatars/${this.face()}.webp`);
}
