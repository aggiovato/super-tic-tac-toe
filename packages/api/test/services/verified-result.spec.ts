import { describe, expect, it } from 'vitest';
import { verifiedResultOf } from '../../src/services/verified-result';

describe('a room’s verified result', () => {
  it('is the room and its game, by seat, with a guest on side 1 named so', () => {
    const row = verifiedResultOf(
      'room-1',
      {
        gameId: 'crack',
        variant: '',
        game: 3,
        users: ['u-ana', null],
        winner: null,
        moves: 9,
        finishedAt: 7,
      },
      () => 'id-1',
    );
    expect(row).toEqual({
      id: 'id-1',
      gameId: 'crack',
      // The catalog's own variant: Code Crack's default length.
      variant: '4',
      source: 'online',
      origin: 'room-1#3',
      users: ['u-ana', null],
      seat1: 'guest',
      winner: null,
      moves: 9,
      finishedAt: 7,
    });
  });
});
