import { describe, expect, it } from 'vitest';
import { GAME_IDS } from './definitions';
import { GAME_ID_LIST } from './game-ids';

describe('the games’ ids without their rules', () => {
  it('are the catalog’s games, in its order', () => {
    expect(GAME_ID_LIST).toEqual(GAME_IDS);
  });
});
