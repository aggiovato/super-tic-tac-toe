import { DeviceStore } from '@device';
import { DOCUMENT, computed, effect, inject, Injectable, signal } from '@angular/core';
import { MESSAGES } from './messages';
import type { Lang } from './messages.model';

const STORAGE_KEY = 'super3t.lang';

/** Current language and its messages. Follows the browser until the player picks one. */
@Injectable({ providedIn: 'root' })
export class Translator {
  private readonly document = inject(DOCUMENT);
  private readonly device = inject(DeviceStore);

  readonly languages: readonly Lang[] = ['es', 'en'];
  readonly lang = signal<Lang>(this.initialLang());
  readonly t = computed(() => MESSAGES[this.lang()]);

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.lang();
    });
  }

  setLang(lang: Lang): void {
    this.lang.set(lang);
    // Where storage is blocked (private mode), the choice lasts for this visit only.
    this.device.write(STORAGE_KEY, lang);
  }

  private initialLang(): Lang {
    const saved = this.device.read(STORAGE_KEY);
    if (saved === 'es' || saved === 'en') {
      return saved;
    }
    const browser = this.document.defaultView?.navigator.language ?? 'en';
    return browser.toLowerCase().startsWith('es') ? 'es' : 'en';
  }
}
