import fc from 'fast-check';
import { MISSES, play, SPELT, WORD } from '@spell/core/testing';
import { describe, expect, it } from 'vitest';
import { applyMove, legalMoves, missesLeft, other, sameMove, startOf } from './engine';
import { ALPHABET, SETTER, SPELLER } from './models';
import { redactMoves, replay, replayView, viewOf } from './view';
import { isWord, letterOf, limitOfVariant, variantOf } from './word';

describe('Stop Spell’s letters and words', () => {
  it('folds accents to their letter and keeps Ñ its own', () => {
    expect(['á', 'É', 'ü', 'ñ', 'Ñ', 'z', '1', '-', ' '].map(letterOf)).toEqual([
      'A',
      'E',
      'U',
      'Ñ',
      'Ñ',
      'Z',
      null,
      null,
      null,
    ]);
  });

  it('takes 3 to 14 letters, accents allowed, nothing else', () => {
    expect(['sol', 'Camión', 'pingüino', ' año '].every(isWord)).toBe(true);
    expect(['no', 'dos palabras', 'r2d2', 'abcdefghijklmno', 42].some(isWord)).toBe(false);
  });

  it('reads the misses a variant allows, 7 by default', () => {
    expect([undefined, '', '7', '6', '11', 'x'].map(limitOfVariant)).toEqual([7, 7, 7, 6, 7, 7]);
    expect(variantOf('9')).toBe('9');
  });
});

describe('the Stop Spell engine', () => {
  it('opens with the setter to set a word, then the speller guesses', () => {
    const start = startOf('7');
    expect(start).toMatchObject({ phase: 'setting', turn: SETTER, length: 0 });
    expect(legalMoves(start)).toEqual([]);
    const set = play('Camión');
    expect(set).toMatchObject({ phase: 'guessing', turn: SPELLER, word: 'CAMIÓN', length: 6 });
    expect(set.shown).toEqual([null, null, null, null, null, null]);
    expect(legalMoves(set)).toHaveLength(ALPHABET.length);
  });

  it('shows every place of a letter found, accents as written, and counts misses', () => {
    const state = play('ANANÁ', 'a z');
    expect(state.shown).toEqual(['A', null, 'A', null, 'Á']);
    expect(state.misses).toBe(1);
    expect(missesLeft(state)).toBe(6);
  });

  it('wins for the speller once every letter shows, for the setter once the misses run out', () => {
    expect(play('sol', 's o l').status).toEqual({ kind: 'won', winner: SPELLER });
    const lost = play('sol', 'a b c d', '4');
    expect(lost.status).toEqual({ kind: 'won', winner: SETTER });
    expect(lost.phase).toBe('over');
    expect(lost.shown).toEqual(['S', 'O', 'L']);
  });

  it('refuses in order: over, then a second setting or a bad word, then a bad or repeated letter', () => {
    const over = play('sol', 's o l');
    expect(applyMove(over, { kind: 'guess', letter: 'x' })).toMatchObject({ reason: 'game-over' });
    expect(applyMove(startOf('7'), { kind: 'set', word: 'no' })).toMatchObject({
      reason: 'invalid-word',
    });
    expect(applyMove(startOf('7'), { kind: 'guess', letter: 'a' })).toMatchObject({
      reason: 'setting',
    });
    const set = play('casa', 'a');
    expect(applyMove(set, { kind: 'set', word: 'otra' })).toMatchObject({ reason: 'already-set' });
    expect(applyMove(set, { kind: 'guess', letter: 'á' })).toMatchObject({
      reason: 'already-guessed',
    });
    for (const letter of ['ab', '1', '']) {
      expect(applyMove(set, { kind: 'guess', letter })).toMatchObject({ reason: 'invalid-letter' });
    }
  });
});

describe('Stop Spell’s hidden word', () => {
  it('sends the speller the length and what each letter found, the word only once over', () => {
    const state = play('PERRO', 'r x');
    const sent = redactMoves(state, SPELLER);
    expect(sent[0]).toEqual({ kind: 'set', length: 5 });
    expect(sent[1]).toEqual({
      kind: 'guess',
      letter: 'R',
      found: [
        [2, 'R'],
        [3, 'R'],
      ],
    });
    const view = viewOf(state, SPELLER);
    expect(view).toMatchObject({ word: null, length: 5, misses: 1 });
    expect(view.shown).toEqual([null, null, 'R', 'R', null]);
    expect(redactMoves(state, SETTER)[0]).toEqual({ kind: 'set', word: 'PERRO' });
    const over = play('sol', 's o l');
    expect(viewOf(over, SPELLER).word).toBe('SOL');
  });

  it('keeps the speller’s own guess pending until the answer comes', () => {
    const view = viewOf(play('casa'), SPELLER);
    const sent = applyMove(view, { kind: 'guess', letter: 'a' });
    expect(sent.ok && sent.state.guesses.at(-1)?.found).toBe('pending');
    expect(sent.ok && applyMove(sent.state, { kind: 'guess', letter: 'c' })).toMatchObject({
      reason: 'pending',
    });
  });

  it('replays any game to the same state, and every view agrees with the whole', () => {
    fc.assert(
      fc.property(
        fc.constantFrom('sol', 'camión', 'pingüino', 'ñandú', 'ferrocarril'),
        fc.array(fc.constantFrom(...ALPHABET), { maxLength: 20 }),
        (word, letters) => {
          let state = play(word);
          for (const letter of letters) {
            const result = applyMove(state, { kind: 'guess', letter });
            if (result.ok) state = result.state;
          }
          expect(replay(state.moves, 1, '7')).toEqual({ ok: true, state });
          const view = viewOf(state, SPELLER);
          expect(view.shown).toEqual(state.shown);
          expect(view.status).toEqual(state.status);
        },
      ),
    );
  });
});

describe('Stop Spell’s edges', () => {
  it('names the other player and tells moves apart', () => {
    expect([other('X'), other('O')]).toEqual(['O', 'X']);
    expect(sameMove({ kind: 'set', word: 'SOL' }, { kind: 'set', word: 'MAR' })).toBe(true);
    expect(sameMove({ kind: 'guess', letter: 'A' }, { kind: 'guess', letter: 'A' })).toBe(true);
    expect(sameMove({ kind: 'guess', letter: 'A' }, { kind: 'guess', letter: 'B' })).toBe(false);
    expect(sameMove({ kind: 'guess', letter: 'A' }, { kind: 'set', word: 'SOL' })).toBe(false);
  });

  it('refuses a length alone outside the speller’s view or past a word’s, and a letter not text', () => {
    expect(applyMove(startOf('7'), { kind: 'set', length: 4 })).toMatchObject({
      reason: 'invalid-word',
    });
    const view = startOf('7', SPELLER);
    for (const length of [2, 15, 1000, 4.5]) {
      expect(applyMove(view, { kind: 'set', length })).toMatchObject({ reason: 'invalid-word' });
    }
    const letter = 7 as unknown as string;
    expect(applyMove(play('casa'), { kind: 'guess', letter })).toMatchObject({
      reason: 'invalid-letter',
    });
  });

  it('replays only its own rules, stops at the first refused move, and hides nothing twice', () => {
    expect(replay([], 2, '7')).toEqual({ ok: false, reason: 'unsupported-rules-version' });
    const stopped = replay(
      [
        { kind: 'set', word: 'SOL' },
        { kind: 'guess', letter: 'S' },
        { kind: 'guess', letter: 'S' },
      ],
      1,
      '7',
    );
    expect(stopped).toMatchObject({ ok: false, reason: 'already-guessed', index: 2 });
    expect(replayView([{ kind: 'set', length: 3 }], 1, '7', SPELLER).ok).toBe(true);
    const view = viewOf(play('sol'), SPELLER);
    expect(() => redactMoves(view, SETTER)).toThrow();
  });
});

describe('Stop Spell’s reference games', () => {
  it('spells the word with two misses, and loses on the seventh', () => {
    expect(play(WORD, SPELT)).toMatchObject({
      misses: 2,
      status: { kind: 'won', winner: SPELLER },
    });
    expect(play(WORD, MISSES)).toMatchObject({
      misses: 7,
      status: { kind: 'won', winner: SETTER },
    });
  });

  it('takes a word whose Ñ or accent the keyboard sent in two parts', () => {
    expect(isWord('NIN\u0303O')).toBe(true);
    expect(play('NIN\u0303O', 'ñ').shown).toEqual([null, null, 'Ñ', null]);
    expect(letterOf('N\u0303')).toBe('Ñ');
  });

  it('keeps any mix of legal and refused moves replayable from the opening', () => {
    fc.assert(
      fc.property(
        fc.array(
          fc.oneof(fc.constantFrom(...ALPHABET), fc.constantFrom('á', 'ü', '1', '', 'ab', ' ')),
          { maxLength: 30 },
        ),
        (letters) => {
          let state = play('pingüino');
          for (const letter of letters) {
            const result = applyMove(state, { kind: 'guess', letter });
            if (result.ok) state = result.state;
            else expect(result.state).toBe(state);
          }
          expect(replay(state.moves, 1, '7')).toEqual({ ok: true, state });
          expect(state.misses).toBeLessThanOrEqual(state.limit);
        },
      ),
    );
  });
});
