import { TestBed } from '@angular/core/testing';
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
