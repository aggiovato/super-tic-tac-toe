import { Component, input } from '@angular/core';

export type IconName =
  | 'settings'
  | 'undo'
  | 'grid'
  | 'games'
  | 'fold'
  | 'close'
  | 'history'
  | 'check'
  | 'zoom'
  | 'chat'
  | 'expand'
  | 'shrink'
  | 'arrow';

/** Authored line icons in one stroke weight; decorative, so hidden from assistive tech. */
@Component({
  selector: 'app-icon',
  host: { 'aria-hidden': 'true', class: 'inline-flex' },
  styles: `
    svg {
      width: 1.1em;
      height: 1.1em;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
  `,
  template: `
    <svg viewBox="0 0 24 24">
      @switch (name()) {
        @case ('settings') {
          <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
          <circle cx="16" cy="7" r="2" />
          <circle cx="10" cy="17" r="2" />
        }
        @case ('undo') {
          <path d="M9 14 4 9l5-5" />
          <path d="M4 9h10a6 6 0 0 1 0 12h-3" />
        }
        @case ('grid') {
          <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
        }
        @case ('games') {
          <!-- A game controller: its body, the cross pad at the left, two buttons at the right. -->
          <path
            d="M7.5 6.5h9a4.5 4.5 0 0 1 4.4 3.6l1 5.2a2.6 2.6 0 0 1-4.5 2.2l-2-2.5h-6.8l-2 2.5a2.6 2.6 0 0 1-4.5-2.2l1-5.2a4.5 4.5 0 0 1 4.4-3.6z"
          />
          <path d="M7.5 9.5v4M5.5 11.5h4" />
          <circle cx="16" cy="10.5" r="0.6" />
          <circle cx="17.6" cy="12.6" r="0.6" />
        }
        @case ('fold') {
          <rect x="3" y="4" width="18" height="16" rx="2" />
          <path d="M9 4v16M16 9l-3 3 3 3" />
        }
        @case ('close') {
          <path d="M6 6l12 12M18 6 6 18" />
        }
        @case ('history') {
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5M12 7v5l3 2" />
        }
        @case ('check') {
          <path d="m5 12 5 5 9-10" />
        }
        @case ('chat') {
          <path
            d="M5 5h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8l-4 3.5V17H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z"
          />
        }
        @case ('expand') {
          <!-- Four corners opening out: the game takes the screen. -->
          <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
        }
        @case ('shrink') {
          <!-- The same corners turned in: the page comes back. -->
          <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" />
        }
        @case ('arrow') {
          <!-- Pointing right; turned by its parent where the way goes elsewhere. -->
          <path d="M5 12h14M13 6l6 6-6 6" />
        }
        @case ('zoom') {
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        }
      }
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
}
