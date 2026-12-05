import type { SpellMessages } from '../../sections/spell.model';

const min = (left: number) => (left === 1 ? '1 minuto' : `${left} minutos`);
const places = (found: number) => (found === 1 ? 'una vez' : `${found} veces`);

export const spellEs: SpellMessages = {
  flap: { set: 'DESTINO', guess: 'LETRA', hit: 'SÍ', miss: 'NO', aboard: 'A BORDO', gone: 'SALIÓ' },
  destination: 'Destino',
  leavesIn: 'Sale en',
  minutes: 'min',
  misses: 'Fallos',
  setYours: 'Escribe el destino: de 3 a 14 letras.',
  setLocal: (setter, speller) => `${setter} escribe el destino. ${speller}, no mires.`,
  rivalSets: (rival) => `${rival} elige el destino.`,
  guessYours: (left) => `Adivina el destino letra a letra. El tren sale en ${min(left)}.`,
  rivalGuesses: (rival, left) => `${rival} deletrea tu destino. Sale en ${min(left)}.`,
  yourLetter: (letter, found, left) =>
    found > 0
      ? `La ${letter} está ${places(found)}. Sale en ${min(left)}.`
      : `No hay ${letter}. Sale en ${min(left)}.`,
  theirLetter: (who, letter, found, left) =>
    found > 0
      ? `${who} prueba la ${letter}: está ${places(found)}. Sale en ${min(left)}.`
      : `${who} prueba la ${letter}: no está. Sale en ${min(left)}.`,
  pending: (letter) => `Probando la ${letter}…`,
  youSpelt: '¡A bordo! Deletreaste el destino a tiempo.',
  youHeld: (rival) => `El tren salió sin ${rival}: tu destino aguantó.`,
  youMissed: (word) => `El tren salió sin ti. Iba a ${word}.`,
  theySpelt: (rival) => `${rival} deletreó tu destino a tiempo.`,
  localSpelt: (speller) => `¡${speller} sube a bordo! Destino deletreado a tiempo.`,
  localHeld: (setter, word) => `El tren salió: ${setter} gana. Iba a ${word}.`,
  rejected: (reason) =>
    reason === 'already-guessed'
      ? 'Esa letra ya la probaste.'
      : reason === 'invalid-word'
        ? 'El destino lleva de 3 a 14 letras, sin espacios ni números.'
        : reason === 'game-over'
          ? 'La partida terminó.'
          : 'Ahora no se puede.',
  board: 'Panel de salidas',
  place: (place, letter) => `Letra ${place}: ${letter ?? 'oculta'}`,
  clock: (left) => `El tren sale en ${min(left)}`,
  keyboard: 'Teclado de taquilla',
  key: (letter, state) =>
    state === 'found' ? `${letter}, está` : state === 'missed' ? `${letter}, no está` : letter,
  erase: 'Borrar',
  set: 'Fijar destino',
  yourWord: 'Tu destino',
  sealed: 'Destino precintado',
  curtain: {
    title: (speller) => `Turno de ${speller}`,
    body: (setter) =>
      `${setter} ya eligió el destino. Toma el móvil y deletréalo antes de que salga el tren.`,
    ready: 'Listo, a deletrear',
  },
  howToPlay: {
    title: 'Cómo se juega',
    intro: 'Deletrea el destino antes de que salga el tren.',
    set: 'El destino es una palabra oculta en el panel de salidas.',
    guess: 'Prueba letras: cada acierto aparece en todos sus huecos.',
    clock: 'Cada fallo adelanta un minuto el reloj de salida.',
    win: 'Completa el destino a tiempo y subes a bordo; a cero, el tren sale sin ti.',
  },
};
