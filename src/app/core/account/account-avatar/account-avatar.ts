import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { Translator } from '@i18n';
import { type AvatarId, DEFAULT_AVATAR } from '@protocol';

/** The neutral avatar is drawn (SVG); every other one is a picture made for the app (WebP, 512px). */
const NEUTRAL_SRC = 'avatars/neutral.svg';
const srcOf = (avatar: AvatarId): string =>
  avatar === DEFAULT_AVATAR ? NEUTRAL_SRC : `avatars/${avatar}.webp`;

/**
 * An account's avatar: its picture, square, cropped by its frame (a circle in a pill, a rounded
 * photo on the pass). A picture that cannot load shows the neutral one instead. `decorative` hides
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
      display: inline-block;
      overflow: hidden;
      flex: none;
      background: var(--color-surface-raised);
    }
    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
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
