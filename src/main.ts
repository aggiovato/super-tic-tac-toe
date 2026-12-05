import { bootstrapApplication } from '@angular/platform-browser';
import { detectLang, LANG_KEY, loadMessages, provideMessages } from '@i18n';
import { appConfig } from './app/app.config';
import { App } from './app/app';

/** The choice of language kept on this device; none where storage is blocked (private mode). */
function savedLang(): string | null {
  try {
    return localStorage.getItem(LANG_KEY);
  } catch {
    return null;
  }
}

// The app starts with only the language it opens in: its messages are fetched first (one small
// chunk, cached by the service worker), the other language only if the person switches.
const lang = detectLang(savedLang(), navigator.language);
loadMessages(lang)
  .then((messages) =>
    bootstrapApplication(App, {
      ...appConfig,
      providers: [...appConfig.providers, provideMessages({ [lang]: messages })],
    }),
  )
  .catch((err: unknown) => console.error(err));
