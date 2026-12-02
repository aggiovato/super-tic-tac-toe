import type { DotsMessages } from '../../sections/dots.model';

export const dotsEs: DotsMessages = {
  flapTurn: 'JUEGA',
  opening: 'Une dos puntos. Quien cierra una caja repite.',
  drew: (mover) => `${mover} trazó una línea.`,
  closed: (mover, boxes) =>
    boxes === 1 ? `${mover} cierra una caja y repite.` : `${mover} cierra ${boxes} cajas y repite.`,
  won: (winner, theirs, others) => `${winner} gana ${theirs} a ${others}.`,
  drawn: 'Tablas.',
  rejected: (reason) =>
    reason === 'line-taken'
      ? 'Línea ya trazada.'
      : reason === 'game-over'
        ? 'La partida terminó.'
        : 'Línea no válida.',
  status: {
    turn: (next) => `Turno de ${next}.`,
    won: (winner) => `Partida terminada. Gana ${winner}.`,
    drawn: 'Partida terminada en tablas.',
  },
  tallyStatus: (x, o) => `Cajas: X ${x}, O ${o}.`,
  board: 'Tablero de puntos',
  line: (orientation, row, col, owner) =>
    (orientation === 'h'
      ? `Línea horizontal, fila ${row}, puntos ${col} y ${col + 1}`
      : `Línea vertical, columna ${col}, puntos ${row} y ${row + 1}`) +
    (owner ? `, de ${owner}` : ', libre'),
  size: 'Tablero',
  sizeName: (boxes) => `${boxes}×${boxes}`,
  confirmSize: 'Cambiar y borrar',
  howToPlay: {
    title: 'Cómo se juega',
    intro: 'Gana quien cierre más cajas.',
    draw: 'En tu turno, une dos puntos vecinos.',
    close: 'Si cierras el cuarto lado de una caja, es tuya y repites.',
    careful: 'Ojo con el tercer lado: regalas la caja.',
    win: 'Sin líneas libres, gana quien tenga más cajas.',
  },
};
