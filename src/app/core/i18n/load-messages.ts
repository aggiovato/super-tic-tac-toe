import { InjectionToken, type Provider } from '@angular/core';
import type { Lang, Messages } from './messages.model';

/**
 * One language's messages, loaded on demand: each is its own chunk, so the app starts with only
 * the language it opens in and fetches the other when the person switches (the service worker has
 * both cached once installed, so switching works offline too).
 */
export function loadMessages(lang: Lang): Promise<Messages> {
  return lang === 'es'
    ? import('./messages/es').then((module) => module.es)
    : import('./messages/en').then((module) => module.en);
}

/** The languages whose messages are already at hand: the start-up one (or, in tests, both). */
export const LOADED_MESSAGES = new InjectionToken<Partial<Record<Lang, Messages>>>(
  'LOADED_MESSAGES',
);

/** Hands the Translator the messages loaded before the app started. */
export const provideMessages = (loaded: Partial<Record<Lang, Messages>>): Provider => ({
  provide: LOADED_MESSAGES,
  useValue: loaded,
});
