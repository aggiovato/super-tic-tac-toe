import { DOCUMENT } from '@angular/common';
import { Component, DestroyRef, type ElementRef, inject, signal, viewChild } from '@angular/core';

const SHOW_AFTER_MS = 400;
const HIDE_AFTER_MS = 150;
const GAP_PX = 8;
const EDGE_PX = 8;

/**
 * A card that floats by its trigger (`[trigger]`) while a mouse rests on it or it has the keyboard's
 * focus: shown after a short wait, kept while the pointer moves into the card, placed under the
 * trigger (above it when there is no room) and always on screen. Touch never opens it: a tap still
 * does what the trigger does. A visual extra (`aria-hidden`): what it shows is on the page it leads to.
 * `open` tells the card's content when to load what it needs.
 */
@Component({
  selector: 'app-hover-card',
  template: `
    <span
      class="trigger"
      (pointerenter)="pointerIn($event)"
      (pointerleave)="later()"
      (focusin)="focusIn($event)"
      (focusout)="later()"
    >
      <ng-content select="[trigger]" />
    </span>
    <div
      #card
      class="card"
      popover="manual"
      aria-hidden="true"
      (pointerenter)="stay()"
      (pointerleave)="later()"
    >
      <ng-content select="[card]" />
    </div>
  `,
  styleUrl: './hover-card.css',
})
export class HoverCard {
  private readonly document = inject(DOCUMENT);
  private readonly card = viewChild.required<ElementRef<HTMLElement>>('card');
  /** The card is shown: its content may load what it needs. */
  readonly open = signal(false);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected pointerIn(event: PointerEvent): void {
    if (event.pointerType === 'mouse') {
      this.soon();
    }
  }

  /** Only a keyboard's focus opens it: focus a tap or the page moves there leaves it shut. */
  protected focusIn(event: FocusEvent): void {
    if ((event.target as HTMLElement | null)?.matches(':focus-visible')) {
      this.soon();
    }
  }

  protected soon(): void {
    clearTimeout(this.timer);
    if (!this.open()) {
      this.timer = setTimeout(() => this.show(), SHOW_AFTER_MS);
    }
  }

  protected stay(): void {
    clearTimeout(this.timer);
  }

  protected later(): void {
    clearTimeout(this.timer);
    this.timer = setTimeout(() => this.hide(), HIDE_AFTER_MS);
  }

  private show(): void {
    const card = this.card().nativeElement;
    if (!card.showPopover) {
      return;
    }
    this.open.set(true);
    card.showPopover();
    this.place(card);
  }

  private hide(): void {
    const card = this.card().nativeElement;
    if (this.open()) {
      card.hidePopover?.();
      this.open.set(false);
    }
  }

  /** Under the trigger, its nearer edge lined up; above it when below has no room; on screen. */
  private place(card: HTMLElement): void {
    const trigger = card.previousElementSibling?.getBoundingClientRect();
    const view = this.document.defaultView;
    if (!trigger || !view) {
      return;
    }
    const { width, height } = card.getBoundingClientRect();
    const fromRight = trigger.left + trigger.width / 2 > view.innerWidth / 2;
    let left = fromRight ? trigger.right - width : trigger.left;
    left = Math.min(Math.max(EDGE_PX, left), view.innerWidth - width - EDGE_PX);
    const below = trigger.bottom + GAP_PX;
    const top =
      below + height <= view.innerHeight - EDGE_PX ? below : trigger.top - GAP_PX - height;
    card.style.left = `${Math.round(left)}px`;
    card.style.top = `${Math.round(Math.max(EDGE_PX, top))}px`;
  }
}
