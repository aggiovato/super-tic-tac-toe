import { Component, input } from '@angular/core';
import { Icon } from '../icon/icon';

/**
 * The floating disc that turns the deck of pages (the launcher and the catalogue), the same on
 * both sides, mirrored: `forward` at the right edge half-way down on wide screens and at the bottom
 * centre on phones (its arrow down: the next page comes from below); `back` at the left edge and
 * at the top centre (its arrow up). Its arrow nudges toward the way it goes under the pointer and
 * follows the finger while a page is pulled past its edge (`pull`, 0–1, from `edgeSwipe`). The
 * host is the link or button that turns the page, named by the page.
 */
@Component({
  selector: 'a[app-deck-arrow], button[app-deck-arrow]',
  imports: [Icon],
  host: {
    class: 'deck-arrow',
    '[class.back]': "way() === 'back'",
    '[style.--pull]': 'pull()',
  },
  template: '<app-icon name="arrow" />',
  styleUrl: './deck-arrow.css',
})
export class DeckArrow {
  /** Which way the page turns. */
  readonly way = input<'forward' | 'back'>('forward', { alias: 'app-deck-arrow' });
  /** How far the page is pulled past its edge, 0–1. */
  readonly pull = input(0);
}
