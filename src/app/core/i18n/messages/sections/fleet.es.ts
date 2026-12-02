import type { FleetMessages } from '../../sections/fleet.model';

export const fleetEs: FleetMessages = {
  flap: {
    water: 'AGUA',
    hit: 'TOCADO',
    sunk: 'HUNDIDO',
    fleet: 'FLOTA',
    fire: 'FUEGO',
    won: 'VICTORIA',
    lost: 'DERROTA',
  },
  placing: 'Toca un barco y su nuevo sitio. Gira, baraja y confirma.',
  waitingFleet: (rival) => `${rival} coloca su flota…`,
  yourTurn: 'Tu turno: dispara.',
  rivalTurn: (rival) => `Dispara ${rival}…`,
  yourMiss: (cell) => `${cell}: agua.`,
  aiming: (cell) => `Apuntas a ${cell}: toca otra vez.`,
  aimingAfterMiss: (rival, missed, cell) => `${rival}: agua en ${missed}. Apuntas a ${cell}.`,
  pending: (cell) => `Disparo a ${cell}…`,
  yourShot: (cell, outcome, ship) =>
    outcome === 'water'
      ? `${cell}: agua.`
      : outcome === 'hit'
        ? `${cell}: tocado. Repites.`
        : `${cell}: ¡${ship} hundido! Repites.`,
  rivalShot: (rival, cell, outcome, ship) =>
    outcome === 'water'
      ? `${rival}: agua en ${cell}. Tu turno.`
      : outcome === 'hit'
        ? `${rival} te toca en ${cell}.`
        : `${rival} hunde tu ${ship}.`,
  won: (rival) => `¡Hundiste la flota de ${rival}!`,
  lost: (rival) => `${rival} hundió tu flota.`,
  rejected: (reason) =>
    reason === 'already-shot'
      ? 'Ya disparaste ahí.'
      : reason === 'game-over'
        ? 'La partida terminó.'
        : reason === 'invalid-fleet'
          ? 'Flota no válida: hay barcos que se tocan.'
          : reason === 'pending'
            ? 'Espera tu último disparo.'
            : reason === 'placing'
              ? 'Falta colocar una flota.'
              : 'Ahora no.',
  problem: (problem) =>
    problem === 'touching'
      ? 'Los barcos no se tocan, ni en diagonal.'
      : problem === 'overlap'
        ? 'Dos barcos en una casilla.'
        : problem === 'out-of-bounds'
          ? 'Se sale del tablero.'
          : 'Faltan barcos.',
  ships: {
    carrier: 'portaaviones',
    battleship: 'acorazado',
    cruiser: 'crucero',
    submarine: 'submarino',
    destroyer: 'destructor',
  },
  rivalFleet: 'Flota rival',
  yourFleet: 'Tu flota',
  afloat: (count) => (count === 1 ? '1 a flote' : `${count} a flote`),
  rivalWaters: 'Aguas enemigas',
  yourWaters: 'Tus aguas',
  cell: (cell, state) =>
    `${cell}, ${
      {
        unknown: 'sin disparar',
        water: 'agua',
        rim: 'zona sin barcos',
        hit: 'tocado',
        sunk: 'hundido',
        pending: 'disparo en camino',
        ship: 'barco',
        shipHit: 'barco tocado',
      }[state]
    }`,
  shipState: (ship, length, hits, sunk) =>
    sunk
      ? `${ship}, ${length} casillas, hundido`
      : `${ship}, ${length} casillas${hits > 0 ? `, ${hits} tocadas` : ''}`,
  fire: 'Disparar',
  lookAtOwn: 'Ver tus aguas',
  lookAtRival: 'Ver aguas enemigas',
  shuffle: 'Al azar',
  rotate: 'Girar',
  confirmFleet: 'Confirmar',
  awaitingRival: 'Confirma cuando entre el rival.',
  selected: (ship) => `${ship[0]?.toUpperCase() ?? ''}${ship.slice(1)} seleccionado`,
  howToPlay: {
    title: 'Cómo se juega',
    intro: 'Gana quien hunda primero la flota rival.',
    place:
      'Coloca barcos de 5, 4, 3, 3 y 2. No se tocan, ni en diagonal: lo rayado está prohibido.',
    fire: 'Toca una casilla enemiga para apuntar y otra vez para disparar.',
    again: 'Si tocas, repites. Con agua, pasa el turno.',
    win: 'Hunde sus cinco barcos antes que él los tuyos.',
  },
};
