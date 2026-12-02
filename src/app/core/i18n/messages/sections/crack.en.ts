import type { CrackMessages } from '../../sections/crack.model';

export const crackEn: CrackMessages = {
  flap: {
    code: 'CODE',
    guess: 'GUESS',
  },
  clue: (seats, coaches) =>
    `${seats === 1 ? '1 seat' : `${seats} seats`}, ${coaches === 1 ? '1 coach' : `${coaches} coaches`}`,
  setYours: (length) => `Set your code: ${length} different digits.`,
  setLocal: (setter, breaker, length) =>
    `${setter} sets the code (${length} different digits). ${breaker}, look away.`,
  rivalSets: (rival) => `${rival} sets their code…`,
  guessYours: (left) => `Try a code: you have ${left} tickets.`,
  rivalGuesses: (rival, left) => `${rival} tries codes: ${left} tickets to go.`,
  yourClue: (code, clue, left) =>
    `${code}: ${clue}. ${left === 1 ? '1 ticket left.' : `${left} tickets left.`}`,
  theirClue: (who, code, clue, left) =>
    `${who} tries ${code}: ${clue}. ${left === 1 ? '1 ticket left.' : `${left} left.`}`,
  pending: (code) => `Punching ticket ${code}…`,
  youCracked: (guesses) =>
    guesses === 1 ? 'Cracked with the first ticket!' : `Cracked in ${guesses} tickets!`,
  youHeld: (rival) => `${rival} did not crack your code.`,
  youFailed: (code) => `Out of tickets. The code was ${code}.`,
  theyCracked: (rival, guesses) => `${rival} cracked your code in ${guesses} tickets.`,
  localCracked: (breaker, guesses) => `${breaker} cracked the code in ${guesses} tickets.`,
  localHeld: (setter, code) => `${setter}'s code held: it was ${code}.`,
  rejected: (reason) =>
    reason === 'already-guessed'
      ? 'You tried that code already.'
      : reason === 'invalid-code'
        ? 'Each seat needs a different digit.'
        : reason === 'game-over'
          ? 'The game is over.'
          : reason === 'pending'
            ? 'Wait for your last ticket to be punched.'
            : reason === 'setting'
              ? 'There is no code yet.'
              : 'The code is set already.',
  machine: 'Ticket machine',
  ticketNumber: (number, limit) =>
    `Ticket ${String(number).padStart(2, '0')} / ${String(limit).padStart(2, '0')}`,
  codeTicket: 'Your code',
  slot: (seat, digit) => `Seat ${seat}, ${digit ?? 'empty'}`,
  erase: 'Erase',
  try: 'Try',
  set: 'Set code',
  roll: 'Tickets tried',
  ticket: (number, code, clue) => `Ticket ${number}: ${[...code].join(' ')}, ${clue}`,
  marks: (marks) =>
    marks
      .map(({ digit, mark }) =>
        mark === 'seat'
          ? `${digit} in its seat`
          : mark === 'coach'
            ? `${digit} in another seat`
            : `${digit} off the train`,
      )
      .join(', '),
  emptyRoll: (limit) => `No ticket punched yet. There are ${limit} to crack it.`,
  yourCode: 'Your code',
  sealed: 'Sealed code',
  curtain: {
    title: (breaker) => `${breaker}'s turn`,
    body: (setter) => `${setter} has set the code. Pass the phone without looking.`,
    ready: 'Ready to crack it',
  },
  length: 'Code digits',
  lengthName: (digits) => `${digits} digits`,
  confirmLength: 'Start with these digits',
  howToPlay: {
    title: 'How to play',
    intro: 'One sets a code of different digits; the other has a few tickets to crack it.',
    set: 'Each digit is a passenger, and its place is its seat.',
    seat: 'A round hole: SEAT, a right digit in its place.',
    coach: 'A notch in the edge: COACH, the digit is on the train, in another seat.',
    win: 'Crack it before the last ticket. Against the computer, it sets the code.',
  },
};
