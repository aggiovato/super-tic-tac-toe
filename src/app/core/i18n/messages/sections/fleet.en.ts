import type { FleetMessages } from '../../sections/fleet.model';

export const fleetEn: FleetMessages = {
  flap: {
    water: 'MISS',
    hit: 'HIT',
    sunk: 'SUNK',
    fleet: 'FLEET',
    fire: 'FIRE',
    won: 'VICTORY',
    lost: 'DEFEAT',
  },
  placing: 'Tap a ship, then its spot. Turn, shuffle, confirm.',
  waitingFleet: (rival) => `${rival} places their fleet…`,
  yourTurn: 'Your turn: fire.',
  rivalTurn: (rival) => `${rival} fires…`,
  yourMiss: (cell) => `${cell}: miss.`,
  aiming: (cell) => `Aiming at ${cell}: tap again.`,
  aimingAfterMiss: (rival, missed, cell) => `${rival} missed at ${missed}. Aiming at ${cell}.`,
  pending: (cell) => `Shot at ${cell}…`,
  yourShot: (cell, outcome, ship) =>
    outcome === 'water'
      ? `${cell}: miss.`
      : outcome === 'hit'
        ? `${cell}: hit. Go again.`
        : `${cell}: ${ship} sunk! Go again.`,
  rivalShot: (rival, cell, outcome, ship) =>
    outcome === 'water'
      ? `${rival} misses at ${cell}. Your turn.`
      : outcome === 'hit'
        ? `${rival} hits you at ${cell}.`
        : `${rival} sinks your ${ship}.`,
  won: (rival) => `You sank ${rival}'s fleet!`,
  lost: (rival) => `${rival} sank your fleet.`,
  rejected: (reason) =>
    reason === 'already-shot'
      ? 'Already fired there.'
      : reason === 'game-over'
        ? 'The game is over.'
        : reason === 'invalid-fleet'
          ? 'Invalid fleet: ships touch.'
          : reason === 'pending'
            ? 'Wait for your last shot.'
            : reason === 'placing'
              ? 'A fleet is not placed yet.'
              : 'Not now.',
  problem: (problem) =>
    problem === 'touching'
      ? 'Ships never touch, not even corners.'
      : problem === 'overlap'
        ? 'Two ships on one cell.'
        : problem === 'out-of-bounds'
          ? 'Off the board.'
          : 'Ships are missing.',
  ships: {
    carrier: 'carrier',
    battleship: 'battleship',
    cruiser: 'cruiser',
    submarine: 'submarine',
    destroyer: 'destroyer',
  },
  rivalFleet: 'Rival fleet',
  yourFleet: 'Your fleet',
  afloat: (count) => `${count} afloat`,
  rivalWaters: 'Enemy waters',
  yourWaters: 'Your waters',
  cell: (cell, state) =>
    `${cell}, ${
      {
        unknown: 'not fired at',
        water: 'miss',
        rim: 'no ship can be here',
        hit: 'hit',
        sunk: 'sunk',
        pending: 'shot on its way',
        ship: 'ship',
        shipHit: 'ship hit',
      }[state]
    }`,
  shipState: (ship, length, hits, sunk) =>
    sunk
      ? `${ship}, ${length} cells, sunk`
      : `${ship}, ${length} cells${hits > 0 ? `, ${hits} hit` : ''}`,
  fire: 'Fire',
  lookAtOwn: 'Show your waters',
  lookAtRival: 'Show enemy waters',
  shuffle: 'Shuffle',
  rotate: 'Turn',
  confirmFleet: 'Confirm',
  awaitingRival: 'Confirm once your rival is in.',
  selected: (ship) => `${ship[0]?.toUpperCase() ?? ''}${ship.slice(1)} selected`,
  howToPlay: {
    title: 'How to play',
    intro: 'First to sink the rival fleet wins.',
    place:
      'Place ships of 5, 4, 3, 3 and 2. They never touch, not even corners: hatched water is off limits.',
    fire: 'Tap an enemy cell to aim, again to fire.',
    again: 'A hit goes again. A miss passes the turn.',
    win: 'Sink their five ships before they sink yours.',
  },
};
