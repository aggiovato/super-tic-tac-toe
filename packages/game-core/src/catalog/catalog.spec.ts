import { describe, expect, it } from 'vitest';
import {
  CLASSIC_GAME,
  CRACK_GAME,
  DOTS_GAME,
  FLEET_GAME,
  GAME_IDS,
  GAMES,
  gameById,
  isGameId,
  SUPER3T_GAME,
} from './index';

describe('the catalog', () => {
  it('lists each game once, with Super 3T as the one featured game', () => {
    expect(new Set(GAME_IDS).size).toBe(GAMES.length);
    expect(GAMES.filter((game) => game.featured).map((game) => game.id)).toEqual(['super3t']);
  });

  it('finds a game by id and refuses an unknown one', () => {
    expect(gameById('dots')).toBe(DOTS_GAME);
    expect(() => gameById('chess' as never)).toThrow('Unknown game: chess');
    expect(isGameId('classic')).toBe(true);
    expect(isGameId('chess')).toBe(false);
  });

  it('reads an empty or unknown variant as the default board', () => {
    expect(DOTS_GAME.variants).toEqual(['3', '5']);
    expect(DOTS_GAME.variantOf(undefined)).toBe('3');
    expect(DOTS_GAME.variantOf('')).toBe('3');
    expect(DOTS_GAME.variantOf('7')).toBe('3');
    expect(DOTS_GAME.variantOf('5')).toBe('5');
    expect(SUPER3T_GAME.variants).toEqual(['']);
    expect(CLASSIC_GAME.variantOf('5')).toBe('');
  });

  it("plays each game's engine: a legal move applies and equals itself", () => {
    for (const game of GAMES) {
      const rules = gameById(game.id).rules;
      const start = rules.replay([], game.rulesVersion, game.variants[0] ?? '');
      expect(start.ok).toBe(true);
      if (!start.state) {
        throw new Error(`${game.id} did not start`);
      }
      // A game that opens with a move too varied to list (a fleet, a code) lists none yet: both
      // place at once in Ship Sink, and O alone sets the code in Code Crack.
      const [move] = rules.legalMoves(start.state);
      if (move === undefined) {
        if (rules.mayMove) {
          expect(rules.mayMove(start.state, 'X'), game.id).toBe(true);
          expect(rules.mayMove(start.state, 'O'), game.id).toBe(true);
        } else {
          expect(start.state.turn, game.id).toBe('O');
        }
        continue;
      }
      expect(rules.sameMove(move, move)).toBe(true);
      expect(rules.apply(start.state, move).ok).toBe(true);
    }
  });

  it('offers each game in at least one mode, and Ship Sink never to two people on a device', () => {
    for (const game of GAMES) {
      const { modes } = gameById(game.id);
      expect(modes.length, game.id).toBeGreaterThan(0);
      expect(new Set(modes).size, game.id).toBe(modes.length);
    }
    expect(FLEET_GAME.modes).not.toContain('local');
    // Code Crack hides only the setter's code, typed behind a curtain: two people may share it.
    expect(CRACK_GAME.rules.hidden).toBeDefined();
    expect(CRACK_GAME.modes).toEqual(['local', 'computer']);
  });

  it('reads an empty or unknown Code Crack length as four digits', () => {
    expect(CRACK_GAME.variants).toEqual(['4', '3', '5']);
    expect(CRACK_GAME.variantOf(undefined)).toBe('4');
    expect(CRACK_GAME.variantOf('9')).toBe('4');
    expect(CRACK_GAME.variantOf('3')).toBe('3');
  });
});
