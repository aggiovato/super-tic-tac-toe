import type { DropMessages } from '../../sections/drop.model';

export const dropEs: DropMessages = {
  flapTurn: 'JUEGA',
  opening: 'Cuatro en línea forman un tren. Empieza X.',
  dropped: (mover, track) => `${mover} suelta un vagón en la vía ${track}.`,
  won: (winner) => `${winner} forma un tren de cuatro.`,
  drawn: 'Tablas: la playa está llena.',
  rejected: (reason) =>
    reason === 'column-full'
      ? 'Esa vía está llena: elige otra.'
      : reason === 'game-over'
        ? 'La partida terminó.'
        : 'Jugada no válida.',
  status: {
    turn: (next) => `Turno de ${next}.`,
    won: (winner) => `Partida terminada. Gana ${winner}.`,
    drawn: 'Partida terminada en tablas.',
  },
  board: 'Playa de vías',
  track: (track, coaches, full) =>
    `Vía ${track}, ${full ? 'llena' : coaches === 0 ? 'vacía' : coaches === 1 ? '1 vagón' : `${coaches} vagones`}`,
  howToPlay: {
    title: 'Cómo se juega',
    intro: 'Quien forma antes un tren de cuatro, gana.',
    drop: 'En tu turno, suelta un vagón en una vía: rueda hasta el último.',
    train: 'Cuatro vagones tuyos seguidos forman un tren: en fila, en columna o en diagonal.',
    block: 'Vigila al rival: corta su tren antes de que lo complete.',
    win: 'El primer tren gana; con la playa llena y sin tren, tablas.',
  },
};
