import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { Translator } from '@i18n';
import { type AvatarId, DEFAULT_AVATAR } from '@protocol';

/** The neutral avatar is drawn (SVG); every other one is a picture made for the app (WebP, 512px). */
const NEUTRAL_SRC = 'avatars/neutral.svg';
const srcOf = (avatar: AvatarId): string =>
  avatar === DEFAULT_AVATAR ? NEUTRAL_SRC : `avatars/${avatar}.webp`;

/**
 * An account's avatar: its picture, square, cropped and framed (a circle in a pill, a rounded
 * photo on the pass); the frame (`--avatar-frame`, `--avatar-frame-color`) is drawn over the
 * picture's edge. A picture that cannot load shows the neutral one instead. `decorative` hides
 * it from screen readers where the name next to it says who it is.
 */
@Component({
  selector: 'app-account-avatar',
  template: `<img
    [src]="src()"
    [attr.alt]="decorative() ? '' : t().account.avatars[avatar()]"
    width="512"
    height="512"
    loading="lazy"
    decoding="async"
    (error)="failed.set(true)"
  />`,
  styles: `
    :host {
      /* The frame drawn over the picture's edge, so a picture's uneven border never shows. */
      /* One frame for every avatar: 2px Seagrass Dim; Chalk marks the one chosen. */
      --avatar-frame: var(--border-line);
      --avatar-frame-color: var(--color-line);

      position: relative;
      display: inline-block;
      overflow: hidden;
      flex: none;
      background: var(--color-surface-raised);
    }
    :host::after {
      content: '';
      position: absolute;
      inset: 0;
      border-radius: inherit;
      box-shadow: inset 0 0 0 var(--avatar-frame) var(--avatar-frame-color);
      pointer-events: none;
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      /* A hair larger than its frame: the picture's own edge stays outside it. */
      scale: 1.04;
    }
  `,
})
export class AccountAvatar {
  protected readonly t = inject(Translator).t;
  readonly avatar = input<AvatarId>(DEFAULT_AVATAR);
  readonly decorative = input(false);
  /** The picture failed to load; reset by another avatar. */
  protected readonly failed = linkedSignal({ source: this.avatar, computation: () => false });
  protected readonly src = computed(() => (this.failed() ? NEUTRAL_SRC : srcOf(this.avatar())));
}
