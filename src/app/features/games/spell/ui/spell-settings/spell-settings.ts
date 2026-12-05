import { Component, inject, output } from '@angular/core';
import { Translator } from '@i18n';
import { SettingsSheet } from '@layout';
import { Button } from '@ui';

/** Stop Spell's own settings, projected into the shared sheet's Game tab: how to play. */
@Component({
  selector: 'app-spell-settings',
  imports: [Button],
  template: `
    <button app-button="secondary" class="w-full" (click)="openHowToPlay()">
      {{ t().settings.howToPlay }}
    </button>
  `,
})
export class SpellSettings {
  protected readonly t = inject(Translator).t;
  private readonly sheet = inject(SettingsSheet);

  /** Asks the page to show the how-to-play ticket again. */
  readonly howToPlay = output();

  protected openHowToPlay(): void {
    this.sheet.close();
    this.howToPlay.emit();
  }
}
