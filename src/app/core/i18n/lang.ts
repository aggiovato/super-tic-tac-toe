import type { Lang } from './messages.model';

/** Where the person's choice of language is kept on this device. */
export const LANG_KEY = 'super3t.lang';

/** Every language, in the order the settings offer them. */
export const LANGS: readonly Lang[] = ['es', 'en'];

/** Each language's own name, as the settings show it: known without loading its messages. */
export const LANG_NAMES: Readonly<Record<Lang, string>> = { es: 'Español', en: 'English' };

/**
 * The language to open in: the one chosen on this device, else the browser's (Spanish for any
 * Spanish, English otherwise). The same at start-up (`main.ts`, before the app exists) and in the
 * Translator, so both agree.
 */
export function detectLang(saved: string | null, browser: string | undefined): Lang {
  if (saved === 'es' || saved === 'en') {
    return saved;
  }
  return (browser ?? 'en').toLowerCase().startsWith('es') ? 'es' : 'en';
}
