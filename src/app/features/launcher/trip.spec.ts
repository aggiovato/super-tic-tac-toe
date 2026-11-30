import type { GameRecord, SeriesRecord } from '@storage';
import { tripOf } from './trip';

const series: SeriesRecord = {
  gameId: 'dots',
  seriesId: 's',
  currentGameId: 'g',
  wins: [4, 2],
  draws: 1,
  version: 3,
};

function game(patch: Partial<GameRecord> = {}): GameRecord {
  return {
    id: 'g',
    gameId: 'dots',
    schemaVersion: 2,
    rulesVersion: 1,
    seriesId: 's',
    seats: [{ kind: 'local' }, { kind: 'computer', level: 'beginner' }],
    seed: 1,
    xPlayer: 0,
    moves: ['a'],
    revision: 1,
    result: null,
    startedAt: 0,
    updatedAt: 0,
    finishedAt: null,
    ...patch,
  };
}

describe('the next trip', () => {
  it('boards the main game when nothing is stored', () => {
    expect(tripOf('dots', null)).toEqual({ kind: 'first', gameId: 'super3t' });
  });

  it('resumes the last game against the computer with its score', () => {
    expect(tripOf('dots', { series, game: game() })).toEqual({
      kind: 'resume',
      gameId: 'dots',
      computer: 'beginner',
      wins: [4, 2],
      draws: 1,
      status: 'playing',
    });
  });

  it('tells a game not started, one over, and two people on one device', () => {
    expect(tripOf('dots', { series, game: game({ revision: 0, moves: [] }) })).toMatchObject({
      status: 'new',
    });
    expect(tripOf('dots', { series, game: game({ result: 'won-0' }) })).toMatchObject({
      status: 'over',
    });
    const people = game({ seats: [{ kind: 'local' }, { kind: 'local' }] });
    expect(tripOf('dots', { series, game: people })).toMatchObject({ computer: null });
    expect(tripOf('dots', { series, game: null })).toMatchObject({ status: 'new' });
  });
});
