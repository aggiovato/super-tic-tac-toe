import { Component, computed, DestroyRef, inject, output, signal } from '@angular/core';
import { LENGTHS, type Length, lengthOfVariant, variantOf } from '@crack/core';
import { CrackStore } from '@crack/state';
import { Translator } from '@i18n';
import { Button, ChoiceGroup, type ChoiceOption } from '@ui';
import { Preferences } from '@preferences';
import { CONFIRM_WINDOW_MS, SettingsSheet } from '@layout';

/**
 * Code Crack's own settings, projected into the shared sheet's Game tab: how to play and the
 * code length. A new length starts a new series, so with a game under way it waits for a second press.
 */
@Component({
  selector: 'app-crack-settings',
  imports: [Button, ChoiceGroup],
  templateUrl: './crack-settings.html',
  styleUrl: './crack-settings.css',
})
export class CrackSettings {
  protected readonly t = inject(Translator).t;
  private readonly store = inject(CrackStore);
  private readonly preferences = inject(Preferences);
  private readonly sheet = inject(SettingsSheet);

  /** Asks the page to show the how-to-play ticket again. */
  readonly howToPlay = output();

  protected readonly pending = signal<Length | null>(null);
  private timer: ReturnType<typeof setTimeout> | undefined;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  protected readonly shown = computed(
    () => this.pending() ?? lengthOfVariant(this.store.variant()),
  );

  protected readonly options = computed((): readonly ChoiceOption<string>[] =>
    LENGTHS.map((length) => ({
      value: variantOf(length),
      label: this.t().crack.lengthName(length),
    })),
  );

  protected openHowToPlay(): void {
    this.sheet.close();
    this.howToPlay.emit();
  }

  /** Ignored until the saved match is back: the store would drop it and the restore overwrite it. */
  protected choose(variant: string): void {
    if (!this.store.ready()) {
      return;
    }
    clearTimeout(this.timer);
    const length = lengthOfVariant(variant);
    if (length === lengthOfVariant(this.store.variant())) {
      this.pending.set(null);
      return;
    }
    if (!this.store.seriesStarted()) {
      this.apply(length);
      return;
    }
    this.pending.set(length);
    this.timer = setTimeout(() => this.pending.set(null), CONFIRM_WINDOW_MS);
  }

  protected confirm(): void {
    const length = this.pending();
    if (length) {
      this.apply(length);
    }
  }

  private apply(length: Length): void {
    clearTimeout(this.timer);
    this.pending.set(null);
    const variant = variantOf(length);
    const { mode, level } = this.preferences.play().crack;
    this.preferences.setPlay('crack', { mode, level, variant });
    this.store.setMode(this.store.mode(), this.store.level(), variant);
  }
}
