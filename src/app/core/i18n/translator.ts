import { DeviceStore } from '@device';
import { DOCUMENT, computed, effect, inject, Injectable, signal } from '@angular/core';
import { detectLang, LANG_KEY, LANGS } from './lang';
import { LOADED_MESSAGES, loadMessages } from './load-messages';
import type { Lang, Messages } from './messages.model';

/**
 * Current language and its messages. Follows the browser until the person picks one. It starts
 * with the messages `main.ts` loaded for the opening language (`LOADED_MESSAGES`); switching to a
 * language not yet loaded fetches it first, then switches, so a sentence is never half in one.
 */
@Injectable({ providedIn: 'root' })
export class Translator {
  private readonly document = inject(DOCUMENT);
  private readonly device = inject(DeviceStore);
  private readonly loaded = signal<Partial<Record<Lang, Messages>>>(inject(LOADED_MESSAGES));

  /** The language last asked for, which a slower load must not override. */
  private wanted: Lang | null = null;

  readonly languages: readonly Lang[] = LANGS;
  readonly lang = signal<Lang>(this.initialLang());
  readonly t = computed((): Messages => {
    const loaded = this.loaded();
    const messages = loaded[this.lang()] ?? LANGS.map((lang) => loaded[lang]).find(Boolean);
    if (!messages) {
      throw new Error('No messages were loaded before the app started');
    }
    return messages;
  });

  constructor() {
    effect(() => {
      this.document.documentElement.lang = this.lang();
    });
  }

  /** Switches the language, fetching its messages first when they are not at hand. */
  setLang(lang: Lang): void {
    // Where storage is blocked (private mode), the choice lasts for this visit only.
    this.device.write(LANG_KEY, lang);
    this.wanted = lang;
    if (this.loaded()[lang]) {
      this.lang.set(lang);
      return;
    }
    void loadMessages(lang).then((messages) => {
      this.loaded.update((loaded) => ({ ...loaded, [lang]: messages }));
      // Only if no other language was chosen meanwhile.
      if (this.wanted === lang) {
        this.lang.set(lang);
      }
    });
  }

  private initialLang(): Lang {
    const lang = detectLang(
      this.device.read(LANG_KEY),
      this.document.defaultView?.navigator.language,
    );
    // The opening language is the one loaded; should they ever differ, the loaded one wins.
    return this.loaded()[lang] ? lang : (LANGS.find((other) => this.loaded()[other]) ?? lang);
  }

  /** "dic 2026": a month and year in the page's language. */
  monthYear(at: number): string {
    return new Intl.DateTimeFormat(this.lang(), { month: 'short', year: 'numeric' }).format(at);
  }

  /** "hace 2 h", "ayer": how long ago `at` was, in minutes, hours or days. */
  ago(at: number, now = Date.now()): string {
    const format = new Intl.RelativeTimeFormat(this.lang(), { numeric: 'auto' });
    const minutes = Math.round((now - at) / 60_000);
    if (minutes < 60) return format.format(-minutes, 'minute');
    const hours = Math.round(minutes / 60);
    return hours < 24
      ? format.format(-hours, 'hour')
      : format.format(-Math.round(hours / 24), 'day');
  }
}
