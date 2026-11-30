import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
  untracked,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { RouterLink } from '@angular/router';
import { SplitFlap } from '@ui';

/** The name read with its two flaps: T·IP, T·AP, T·OE. */
const ENDINGS = ['IP', 'AP', 'OE'] as const;
/** Blank flaps: what they turn to before folding away. */
const REST = '  ';
/** Time each ending stays up, travel included, before the flaps turn to the next one. */
const ENDING_MS = 1000;
/** The last ending holds a little longer before the flaps clear. */
const LAST_HOLD_MS = 1400;
/** Time for the flaps to turn blank before they fold away. */
const CLEAR_MS = 450;
/** Fewest drum characters each flap cycles through on its way to a letter. */
const FLAP_STEPS = 5;
/** The launcher's greeting waits this long after the page shows before the flaps unfold. */
const GREET_DELAY_MS = 400;

/**
 * The app's name: the word "Super" followed by the 3T mark, which stands for "3T" (its alt text, so
 * the heading reads "Super 3T"). Each time `wonBoards` grows (a game's boards won), two split-flap
 * tiles unfold right
 * after the mark's T, as two more tiles of the same board, and spell the three words the name
 * stands for (TIP, TAP, TOE), then turn blank and fold away. They stay in the DOM while hidden, so
 * they flip from blank instead of popping in.
 *
 * In a game's masthead the name is the way home (the launcher, `/`); on the launcher itself it is
 * the page's display title (`display`) and greets the player once by spelling the three words.
 */
@Component({
  selector: 'app-brand-title',
  imports: [NgTemplateOutlet, RouterLink, SplitFlap],
  styleUrl: './brand-title.css',
  host: { '[class.display]': 'display()' },
  template: `
    <ng-template #name>
      Super
      <img class="mark" src="icons/mark-small.svg" alt="3T" width="40" height="40" />
      <span class="flaps" [class.shown]="shown()" aria-hidden="true">
        @for (char of letters(); track $index) {
          <app-split-flap [char]="char" [index]="$index" [maxSteps]="flapSteps" />
        }
      </span>
    </ng-template>
    <h1 class="brand">
      @if (display()) {
        <ng-container [ngTemplateOutlet]="name" />
      } @else {
        <a class="home" routerLink="/"><ng-container [ngTemplateOutlet]="name" /></a>
      }
    </h1>
  `,
})
export class BrandTitle {
  protected readonly flapSteps = FLAP_STEPS;
  private readonly ending = signal<string>(REST);
  protected readonly shown = signal(false);
  protected readonly letters = computed(() => [...this.ending()]);

  /**
   * Boards won in the current game (draws do not count); the endings play when it grows. Null while
   * the game is still being restored: the first count after it is the baseline, so a saved game
   * coming back (from the history, a reload) never plays the endings.
   */
  readonly wonBoards = input<number | null>(null);
  /** The launcher's title: larger, no link (it is home), and the three words spelled once. */
  readonly display = input(false);

  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    // The first count a game is shown with (a resumed one) is the baseline, not a closing. Inputs
    // are not set yet in the constructor, so the effect's first run takes it.
    let seen: number | null = null;
    // Drives timers only: the flaps change in the timer callbacks.
    effect(() => {
      const won = this.wonBoards();
      if (won === null) {
        return;
      }
      const grew = seen !== null && won > seen;
      seen = won;
      if (grew) {
        untracked(() => this.play());
      }
    });
    inject(DestroyRef).onDestroy(() => this.clear());
    afterNextRender(() => {
      if (this.display()) {
        this.timers = [setTimeout(() => this.play(), GREET_DELAY_MS)];
      }
    });
  }

  /** Unfold, TIP, TAP, TOE, blank, fold away; another board won meanwhile starts over. */
  private play(): void {
    this.clear();
    this.shown.set(true);
    const cleared = (ENDINGS.length - 1) * ENDING_MS + LAST_HOLD_MS;
    this.timers = [
      ...ENDINGS.map((ending, i) => setTimeout(() => this.ending.set(ending), i * ENDING_MS)),
      setTimeout(() => this.ending.set(REST), cleared),
      setTimeout(() => this.shown.set(false), cleared + CLEAR_MS),
    ];
  }

  private clear(): void {
    this.timers.forEach((timer) => clearTimeout(timer));
    this.timers = [];
  }
}
