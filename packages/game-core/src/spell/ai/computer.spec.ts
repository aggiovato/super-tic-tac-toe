import { isWord, letterOf, startOf } from '@spell/core';
import { play } from '@spell/core/testing';
import { describe, expect, it } from 'vitest';
import { chooseMove, chooseWord, LEVELS } from './computer';
import { loadWords } from './words';

describe('Stop Spell’s words', () => {
  it.each(['es', 'en'] as const)(
    'lists about three thousand fit %s words, none twice',
    async (lang) => {
      const words = await loadWords(lang);
      expect(words.length).toBeGreaterThan(2900);
      expect(new Set(words).size).toBe(words.length);
      for (const word of words) {
        expect(isWord(word), word).toBe(true);
        expect([...word].length, word).toBeGreaterThanOrEqual(4);
        expect([...word].length, word).toBeLessThanOrEqual(12);
        expect(word, word).toBe(word.toLowerCase());
      }
    },
  );

  it('keeps Ñ and accents to Spanish, plain letters to English', async () => {
    const english = await loadWords('en');
    expect(english.every((word) => /^[a-z]+$/.test(word))).toBe(true);
    const spanish = await loadWords('es');
    expect(spanish.some((word) => word.includes('ñ'))).toBe(true);
    expect(spanish.some((word) => /[áéíóú]/.test(word))).toBe(true);
  });
});

describe('the Stop Spell computer', () => {
  const letters = (word: string) => [...word].filter((char) => letterOf(char)).length;

  it('sets a word of its level’s lengths: short first, long last', async () => {
    const words = await loadWords('es');
    const lengths = LEVELS.map((level) =>
      Array.from({ length: 40 }, (_, seed) => letters(chooseWord(words, level, seed))),
    );
    expect(lengths[0]?.every((n) => n >= 4 && n <= 6)).toBe(true);
    expect(lengths[1]?.every((n) => n >= 6 && n <= 8)).toBe(true);
    expect(lengths[2]?.every((n) => n >= 8 && n <= 12)).toBe(true);
  });

  it('picks at random by the seed, the same seed the same word', async () => {
    const words = await loadWords('en');
    const picks = new Set(
      Array.from({ length: 30 }, (_, seed) => chooseWord(words, 'beginner', seed)),
    );
    expect(picks.size).toBeGreaterThan(20);
    expect(chooseWord(words, 'advanced', 7)).toBe(chooseWord(words, 'advanced', 7));
  });

  it('only ever sets the word', async () => {
    const words = await loadWords('en');
    const move = chooseMove(startOf('7'), { level: 'intermediate', seed: 3, words });
    expect(move?.kind).toBe('set');
    expect(chooseMove(play('tren'), { level: 'advanced', seed: 3, words })).toBeNull();
  });
});

describe('the Stop Spell computer’s edges', () => {
  it('falls back to any word when none fits its level, and needs at least one', () => {
    expect(chooseWord(['sol', 'mar'], 'advanced', 1)).toMatch(/^(sol|mar)$/);
    expect(() => chooseWord([], 'beginner', 1)).toThrow();
  });

  it('refuses an unknown level', () => {
    const level = 'expert' as unknown as 'beginner';
    expect(() => chooseMove(startOf('7'), { level, seed: 1, words: ['tren'] })).toThrow();
  });
});
