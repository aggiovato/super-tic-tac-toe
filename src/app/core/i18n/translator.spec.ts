import { TestBed } from '@angular/core/testing';
import { MESSAGES } from '@i18n/testing';
import { detectLang } from './lang';
import { provideMessages } from './load-messages';
import { Translator } from './translator';

describe('the translator’s dates', () => {
  beforeEach(() => localStorage.clear());

  it('says a month and year, and how long ago, in the page’s language', () => {
    const translator = TestBed.inject(Translator);
    translator.setLang('es');
    const now = Date.UTC(2026, 11, 2, 12);
    expect(translator.monthYear(now)).toMatch(/dic.*2026/);
    expect(translator.ago(now - 5 * 60_000, now)).toBe('hace 5 minutos');
    expect(translator.ago(now - 3 * 3_600_000, now)).toBe('hace 3 horas');
    expect(translator.ago(now - 24 * 3_600_000, now)).toBe('ayer');
    translator.setLang('en');
    expect(translator.ago(now - 2 * 86_400_000, now)).toBe('2 days ago');
  });
});

describe('the translator’s languages', () => {
  beforeEach(() => localStorage.clear());

  it('opens in the device’s choice, else the browser’s, Spanish for any Spanish', () => {
    expect(detectLang('en', 'es-ES')).toBe('en');
    expect(detectLang(null, 'es-MX')).toBe('es');
    expect(detectLang(null, 'fr-FR')).toBe('en');
    expect(detectLang('xx', undefined)).toBe('en');
  });

  it('starts with only the language loaded, and fetches the other before switching to it', async () => {
    localStorage.setItem('super3t.lang', 'es');
    TestBed.configureTestingModule({ providers: [provideMessages({ es: MESSAGES.es })] });
    const translator = TestBed.inject(Translator);
    expect(translator.lang()).toBe('es');
    expect(translator.t()).toBe(MESSAGES.es);
    translator.setLang('en');
    // Not yet switched: still whole in Spanish while English loads.
    expect(translator.t()).toBe(MESSAGES.es);
    await vi.waitFor(() => expect(translator.lang()).toBe('en'));
    expect(translator.t().games.dots).toBe('Boxes');
    expect(localStorage.getItem('super3t.lang')).toBe('en');
  });
});
