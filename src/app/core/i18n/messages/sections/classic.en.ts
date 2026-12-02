import type { ClassicMessages } from '../../sections/classic.model';

export const classicEn: ClassicMessages = {
  flapTurn: 'PLAYS',
  opening: 'Three in a line wins. X starts.',
  played: (mover, cell) => `${mover} played ${cell}.`,
  won: (winner) => `${winner} wins: three in a line.`,
  drawn: 'Draw: the board is full.',
  rejected: (reason) =>
    reason === 'cell-occupied'
      ? 'Cell taken.'
      : reason === 'game-over'
        ? 'The game is over.'
        : 'Not a valid move.',
  status: {
    turn: (next) => `${next} to move.`,
    won: (winner) => `Game over. ${winner} wins.`,
    drawn: 'Game over, a draw.',
  },
  board: 'Board',
  cell: (cell, mark) => `Cell ${cell}, ${mark ?? 'empty'}`,
};
