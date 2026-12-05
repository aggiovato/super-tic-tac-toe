import { afterNextRender, Component, computed, ElementRef, inject, viewChild } from '@angular/core';
import { BREAKER, type Player, SETTER } from '@crack/core';
import { CrackStore } from '@crack/state';
import { Translator } from '@i18n';
import { playerLabel } from '@layout';
import { Preferences } from '@preferences';
import { Button } from '@ui';

/**
 * Between two people on one device: the code is set, the phone goes to the breaker. Covers the
 * arena until the breaker says they have it; the code was never on screen.
 */
@Component({
  selector: 'app-crack-curtain',
  imports: [Button],
  template: `
    <h2 class="title" tabindex="-1">{{ t().crack.curtain.title(name(breaker)) }}</h2>
    <p class="body">{{ t().crack.curtain.body(name(setter)) }}</p>
    <button #ready app-button="primary" (click)="store.handOver()">
      {{ t().crack.curtain.ready }}
    </button>
  `,
  styleUrl: './crack-curtain.css',
})
export class CrackCurtain {
  protected readonly store = inject(CrackStore);
  protected readonly t = inject(Translator).t;
  private readonly preferences = inject(Preferences);
  // Read as its element: the button is the shared Button component's host.
  private readonly ready = viewChild.required<string, ElementRef<HTMLButtonElement>>('ready', {
    read: ElementRef,
  });
  protected readonly breaker = BREAKER;
  protected readonly setter = SETTER;

  private readonly names = computed(() => this.preferences.names());

  constructor() {
    // The setter pressed Fijar código: the keyboard goes on to the one action here.
    afterNextRender(() => this.ready().nativeElement.focus());
  }

  protected name(symbol: Player): string {
    const store = this.store;
    const participant = symbol === 'X' ? store.xPlayer() : store.xPlayer() === 0 ? 1 : 0;
    const side = {
      mode: store.mode(),
      level: store.level(),
      seat: store.seat(),
      aliases: store.aliases(),
    };
    return playerLabel(this.t(), this.names(), side, participant);
  }
}
