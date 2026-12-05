import { afterNextRender, Component, ElementRef, inject, viewChild } from '@angular/core';
import { Translator } from '@i18n';
import { Preferences } from '@preferences';
import { type Player, SETTER, SPELLER } from '@spell/core';
import { SpellStore } from '@spell/state';
import { Button } from '@ui';
import { nameOf } from '../spell-names';

/**
 * Between two people on one device: the word is set, the phone goes to the speller. Covers the
 * arena until the speller says they have it; the word was never on screen for them.
 */
@Component({
  selector: 'app-spell-curtain',
  imports: [Button],
  template: `
    <h2 class="title" tabindex="-1">{{ t().spell.curtain.title(name(speller)) }}</h2>
    <p class="body">{{ t().spell.curtain.body(name(setter)) }}</p>
    <button #ready app-button="primary" (click)="store.handOver()">
      {{ t().spell.curtain.ready }}
    </button>
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-stack);
      height: 100%;
      padding: var(--spacing-stack-loose) var(--spacing-gutter);
      border-radius: var(--radius-control);
      background: var(--color-surface-panel);
      text-align: center;
    }
    .title {
      font-size: var(--text-title);
      line-height: var(--text-title--line-height);
      font-weight: 600;
      color: var(--color-fg-strong);
    }
    .title:focus-visible {
      outline: none;
    }
    .body {
      max-width: 32ch;
      text-wrap: pretty;
    }
  `,
})
export class SpellCurtain {
  protected readonly store = inject(SpellStore);
  protected readonly t = inject(Translator).t;
  private readonly preferences = inject(Preferences);
  // Read as its element: the button is the shared Button component's host.
  private readonly ready = viewChild.required<string, ElementRef<HTMLButtonElement>>('ready', {
    read: ElementRef,
  });
  protected readonly speller = SPELLER;
  protected readonly setter = SETTER;

  constructor() {
    // The setter pressed Fijar destino: the keyboard goes on to the one action here.
    afterNextRender(() => this.ready().nativeElement.focus());
  }

  protected name(symbol: Player): string {
    return nameOf(this.store, this.t(), this.preferences.names(), symbol);
  }
}
