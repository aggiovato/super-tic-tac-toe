import type { ClassicMessages } from '../../sections/classic.model';

export const classicEs: ClassicMessages = {
  flapTurn: 'JUEGA',
  opening: 'Tres en línea gana. Empieza X.',
  played: (mover, cell) => `${mover} jugó la ${cell}.`,
  won: (winner) => `${winner} gana: tres en línea.`,
  drawn: 'Tablas: tablero lleno.',
  rejected: (reason) =>
    reason === 'cell-occupied'
      ? 'Casilla ocupada.'
      : reason === 'game-over'
        ? 'La partida terminó.'
        : 'Jugada no válida.',
  status: {
    turn: (next) => `Turno de ${next}.`,
    won: (winner) => `Partida terminada. Gana ${winner}.`,
    drawn: 'Partida terminada en tablas.',
  },
  board: 'Tablero',
  cell: (cell, mark) => `Casilla ${cell}, ${mark ?? 'vacía'}`,
};
