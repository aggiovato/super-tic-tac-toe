import type { GameRecord, Seat } from '@storage';
import { importedGameOf, ownerOf } from './device-history';

const record = (seats: [Seat, Seat], patch: Partial<GameRecord> = {}): GameRecord => ({
  id: 'rec-1',
  gameId: 'dots',
  schemaVersion: 2,
  rulesVersion: 1,
  variant: '3',
  seriesId: 's-1',
  seats,
  seed: 1,
  xPlayer: 0,
  moves: [1, 2, 3],
  revision: 3,
  result: 'won-1',
  startedAt: 1,
  updatedAt: 2,
  finishedAt: 2,
  ...patch,
});

const me: Seat = { kind: 'local' };
const computer: Seat = { kind: 'computer', level: 'advanced' };

describe('a device’s game as the account imports it', () => {
  it('puts the device’s player on side 0, and its result with it', () => {
    expect(importedGameOf(record([me, computer]))).toEqual({
      recordId: 'rec-1',
      gameId: 'dots',
      variant: '3',
      seat1: 'computer:advanced',
      winner: 1,
      moves: 3,
      finishedAt: 2,
    });
    // The computer opened on side 0: the player still goes on side 0, and won.
    expect(importedGameOf(record([computer, me]))).toMatchObject({
      seat1: 'computer:advanced',
      winner: 0,
    });
    expect(importedGameOf(record([me, me], { result: 'draw', variant: undefined }))).toMatchObject({
      seat1: 'local',
      winner: null,
      variant: '',
    });
  });

  it('leaves out games played online and games not finished', () => {
    expect(importedGameOf(record([me, { kind: 'remote' }]))).toBeNull();
    expect(importedGameOf(record([me, computer], { result: null, finishedAt: null }))).toBeNull();
  });

  it('knows whose a game is: the account signed in, a guest, or none (online)', () => {
    expect(ownerOf(record([{ kind: 'local', playerId: 'u-ana' }, computer]))).toBe('u-ana');
    expect(ownerOf(record([computer, { kind: 'local', playerId: 'u-ana' }]))).toBe('u-ana');
    expect(ownerOf(record([me, computer]))).toBeNull();
    expect(ownerOf(record([me, { kind: 'remote' }]))).toBeUndefined();
  });
});
