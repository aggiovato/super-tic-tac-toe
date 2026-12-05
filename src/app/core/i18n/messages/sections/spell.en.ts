import type { SpellMessages } from '../../sections/spell.model';

const min = (left: number) => (left === 1 ? '1 minute' : `${left} minutes`);
const times = (found: number) => (found === 1 ? 'once' : `${found} times`);

export const spellEn: SpellMessages = {
  flap: { set: 'ROUTE', guess: 'LETTER', hit: 'YES', miss: 'NO', aboard: 'ABOARD', gone: 'GONE' },
  destination: 'Destination',
  leavesIn: 'Leaves in',
  minutes: 'min',
  misses: 'Misses',
  setYours: 'Type the destination: 3 to 14 letters.',
  setLocal: (setter, speller) => `${setter} types the destination. ${speller}, look away.`,
  rivalSets: (rival) => `${rival} picks the destination.`,
  guessYours: (left) => `Spell the destination letter by letter. The train leaves in ${min(left)}.`,
  rivalGuesses: (rival, left) => `${rival} spells your destination. Leaves in ${min(left)}.`,
  yourLetter: (letter, found, left) =>
    found > 0
      ? `${letter} is there ${times(found)}. Leaves in ${min(left)}.`
      : `No ${letter}. Leaves in ${min(left)}.`,
  theirLetter: (who, letter, found, left) =>
    found > 0
      ? `${who} tries ${letter}: there ${times(found)}. Leaves in ${min(left)}.`
      : `${who} tries ${letter}: not there. Leaves in ${min(left)}.`,
  pending: (letter) => `Trying ${letter}…`,
  youSpelt: 'All aboard! You spelt the destination in time.',
  youHeld: (rival) => `The train left without ${rival}: your destination held.`,
  youMissed: (word) => `The train left without you. It was going to ${word}.`,
  theySpelt: (rival) => `${rival} spelt your destination in time.`,
  localSpelt: (speller) => `${speller} is aboard! Destination spelt in time.`,
  localHeld: (setter, word) => `The train left: ${setter} wins. It was going to ${word}.`,
  rejected: (reason) =>
    reason === 'already-guessed'
      ? 'You tried that letter already.'
      : reason === 'invalid-word'
        ? 'A destination takes 3 to 14 letters, no spaces or digits.'
        : reason === 'game-over'
          ? 'The game is over.'
          : 'Not now.',
  board: 'Departure board',
  place: (place, letter) => `Letter ${place}: ${letter ?? 'hidden'}`,
  clock: (left) => `The train leaves in ${min(left)}`,
  keyboard: 'Ticket office keyboard',
  key: (letter, state) =>
    state === 'found' ? `${letter}, there` : state === 'missed' ? `${letter}, not there` : letter,
  erase: 'Erase',
  set: 'Set destination',
  yourWord: 'Your destination',
  sealed: 'Destination sealed',
  curtain: {
    title: (speller) => `${speller}’s turn`,
    body: (setter) =>
      `${setter} has picked the destination. Take the phone and spell it before the train leaves.`,
    ready: 'Ready, spell it',
  },
  howToPlay: {
    title: 'How to play',
    intro: 'Spell the destination before the train leaves.',
    set: 'The destination is a word hidden on the departure board.',
    guess: 'Try letters: each one found shows in every place it is.',
    clock: 'Each miss moves the departure clock a minute on.',
    win: 'Spell it in time and you are aboard; at zero the train leaves without you.',
  },
};
