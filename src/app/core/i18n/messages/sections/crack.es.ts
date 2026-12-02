import type { CrackMessages } from '../../sections/crack.model';

export const crackEs: CrackMessages = {
  flap: {
    code: 'CÓDIGO',
    guess: 'PRUEBA',
  },
  clue: (seats, coaches) =>
    `${seats === 1 ? '1 asiento' : `${seats} asientos`}, ${
      coaches === 1 ? '1 vagón' : `${coaches} vagones`
    }`,
  setYours: (length) => `Fija tu código: ${length} cifras distintas.`,
  setLocal: (setter, breaker, length) =>
    `${setter} fija el código (${length} cifras distintas). ${breaker}, no mires.`,
  rivalSets: (rival) => `${rival} fija su código…`,
  guessYours: (left) => `Prueba un código: tienes ${left} billetes.`,
  rivalGuesses: (rival, left) => `${rival} prueba códigos: tiene ${left} billetes.`,
  yourClue: (code, clue, left) =>
    `${code}: ${clue}. ${left === 1 ? 'Te queda 1 billete.' : `Te quedan ${left} billetes.`}`,
  theirClue: (who, code, clue, left) =>
    `${who} prueba ${code}: ${clue}. ${left === 1 ? 'Le queda 1 billete.' : `Le quedan ${left}.`}`,
  pending: (code) => `Picando el billete ${code}…`,
  youCracked: (guesses) =>
    guesses === 1 ? '¡Descifrado al primer billete!' : `¡Descifrado en ${guesses} billetes!`,
  youHeld: (rival) => `${rival} no descifró tu código.`,
  youFailed: (code) => `Se acabaron los billetes. El código era ${code}.`,
  theyCracked: (rival, guesses) => `${rival} descifró tu código en ${guesses} billetes.`,
  localCracked: (breaker, guesses) => `${breaker} descifró el código en ${guesses} billetes.`,
  localHeld: (setter, code) => `El código de ${setter} aguantó: era ${code}.`,
  rejected: (reason) =>
    reason === 'already-guessed'
      ? 'Ese código ya lo probaste.'
      : reason === 'invalid-code'
        ? 'Hacen falta cifras distintas en cada asiento.'
        : reason === 'game-over'
          ? 'La partida terminó.'
          : reason === 'pending'
            ? 'Espera a que piquen tu último billete.'
            : reason === 'setting'
              ? 'Aún no hay código.'
              : 'El código ya está fijado.',
  machine: 'Máquina de billetes',
  ticketNumber: (number, limit) =>
    `Billete ${String(number).padStart(2, '0')} / ${String(limit).padStart(2, '0')}`,
  codeTicket: 'Tu código',
  slot: (seat, digit) => `Asiento ${seat}, ${digit ?? 'vacío'}`,
  erase: 'Borrar',
  try: 'Probar',
  set: 'Fijar código',
  roll: 'Billetes probados',
  ticket: (number, code, clue) => `Billete ${number}: ${[...code].join(' ')}, ${clue}`,
  marks: (marks) =>
    marks
      .map(({ digit, mark }) =>
        mark === 'seat'
          ? `${digit} en su asiento`
          : mark === 'coach'
            ? `${digit} en otro asiento`
            : `${digit} fuera`,
      )
      .join(', '),
  emptyRoll: (limit) => `Aún no hay billetes picados. Hay ${limit} para descifrarlo.`,
  yourCode: 'Tu código',
  sealed: 'Código precintado',
  curtain: {
    title: (breaker) => `Turno de ${breaker}`,
    body: (setter) => `${setter} ya fijó el código. Pasa el móvil sin mirarlo.`,
    ready: 'Listo, a descifrar',
  },
  length: 'Cifras del código',
  lengthName: (digits) => `${digits} cifras`,
  confirmLength: 'Empezar con estas cifras',
  howToPlay: {
    title: 'Cómo se juega',
    intro:
      'Uno fija un código de cifras distintas; el otro tiene billetes contados para descifrarlo.',
    set: 'Cada cifra es un pasajero y su posición, su asiento.',
    seat: 'Un agujero redondo: ASIENTO, una cifra acertada en su sitio.',
    coach: 'Una muesca en el canto: VAGÓN, la cifra va en el tren, pero en otro asiento.',
    win: 'Descífralo antes del último billete. Contra la máquina, ella fija el código.',
  },
};
