import type { Messages } from '../messages.model';
import { accountEn } from './account.en';
import { roomsEn } from './rooms.en';

/** English: the default for every other locale. */
export const en: Messages = {
  langName: 'English',
  flap: { free: 'FREE', wins: 'WINS', draw: 'DRAW' },
  departureLabel: 'Next turn',
  opening: 'Close three boards in a row. Your cell picks the rival’s board.',
  forced: (mover, cell, next) => `${mover} played ${cell}: ${next} goes to board ${cell}.`,
  freeChoice: (mover, cell, next) => `${mover} played ${cell}, board closed: ${next} picks.`,
  preview: (next, board) =>
    board === null ? `Here, ${next} picks a board.` : `Here, ${next} goes to board ${board}.`,
  rejected: (reason, board) => {
    switch (reason) {
      case 'wrong-board':
        return `Play on board ${board ?? ''}.`;
      case 'board-closed':
        return 'Board closed: pick another.';
      case 'cell-occupied':
        return 'Cell taken.';
      case 'game-over':
        return 'The game is over.';
      case 'invalid-coordinates':
        return 'Not a valid move.';
    }
  },
  won: (winner) => `${winner} wins: three boards in a row.`,
  drawn: 'Draw: nobody made a line.',
  status: {
    forced: (next, board) => `${next} to move. Must play on board ${board}.`,
    free: (next) => `${next} to move. May pick any open board.`,
    won: (winner) => `Game over. ${winner} wins.`,
    drawn: 'Game over. Draw.',
  },
  boardLabel: 'Game board',
  board: (board) => `Board ${board}`,
  openBoard: (board) => `Open board ${board}`,
  cell: (board, cell, mark) => `Board ${board}, cell ${cell}, ${mark ?? 'empty'}`,
  closedWon: (board, winner) => `Board ${board}, won by ${winner}`,
  closedDrawn: (board) => `Board ${board}, drawn`,
  showAll: 'Show all',
  defaultName: (index) => `Player ${index}`,
  opponent: 'Opponent',
  opponents: { beginner: 'Rookie', intermediate: 'Veteran', advanced: 'Master' },
  opponentNotes: {
    beginner: 'Plays fast and loose: your threats slip past it.',
    intermediate: 'Stops what it sees coming and builds its own lines.',
    advanced: 'Thinks several moves ahead. Gives nothing away.',
  },
  recordAgainst: (won, drawn, lost) => `Your record: ${won} W · ${drawn} D · ${lost} L`,
  draws: 'Draws',
  score: 'Series score',
  turnTag: { yours: 'YOUR TURN', theirs: 'THEIR TURN', plays: 'TO PLAY' },
  rematch: 'Rematch',
  undo: 'Undo',
  howToPlay: {
    title: 'How to play',
    intro: 'Nine tic tac toes in one.',
    board: 'Three in a row on a small board makes it yours. Full with no line, it is nobody’s.',
    destination: 'Your cell picks the rival’s board: a corner cell sends them to that corner.',
    target: 'Play on the orange board. Sent to a closed one, you pick.',
    win: 'Close three boards in a row to win.',
    guide: 'The board at the top says whose turn it is and where.',
    practise: 'Try a challenge',
    play: 'Play',
    skip: 'Skip',
  },
  challenge: {
    title: 'Tactical challenge',
    picker: 'Challenge',
    levels: { easy: 'Easy', medium: 'Medium', hard: 'Hard' },
    solvedMark: ' ✓',
    goal: 'You play X. Send the rival where any move hands you the game: win in two.',
    findKey: 'Find the key move.',
    defending: 'The rival looks for a way out…',
    finish: 'That was it! Finish the game.',
    saved: (board, cell) => `The rival holds out on board ${board}, cell ${cell}. Try another.`,
    missed: 'One move won it. Try again.',
    solved: 'Challenge solved!',
    retry: 'Try again',
    next: 'Next challenge',
    exit: 'Back',
  },
  classic: {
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
  },
  save: {
    quota: 'No room left to save.',
    failed: 'Could not save.',
    unavailable: 'This browser does not keep games.',
    conflict: 'Game open in another tab.',
    retry: 'Try again',
    reload: 'Reload',
  },
  update: {
    available: 'A new version is ready.',
    apply: 'Update',
    unsaved: 'New version: updating loses unsaved moves.',
    applyAnyway: 'Update anyway',
    applying: 'Updating…',
  },
  history: {
    open: 'History',
    title: (game) => `${game} history`,
    back: 'Back',
    sections: 'History sections',
    results: 'Results',
    byLevel: 'Against the computer',
    level: 'Level',
    wins: 'Wins',
    draws: 'Draws',
    losses: 'Losses',
    humans: (count) => (count === 1 ? '1 game for two people.' : `${count} games for two people.`),
    recent: 'Latest departures',
    empty: (game) => `You have not finished a game of ${game} yet.`,
    won: 'You won',
    lost: 'You lost',
    draw: 'Draw',
    winner: (name) => `${name} wins`,
    moves: (count) => `${count} moves`,
    board: (variant) => `${variant}×${variant}`,
    totals: (wins, draws, losses) =>
      `Against the computer: ${wins} wins, ${draws} draws and ${losses} losses.`,
    flapResult: { won: 'W', drawn: 'D', lost: 'L' },
    strip: (count) =>
      count === 1 ? "The latest game's result" : `The latest ${count} games' results`,
    playFirst: 'Play the first one',
    error: 'The history on this device could not be read.',
    onlineNote: 'Online games are not kept on this device and do not count here.',
    form: 'Form by level',
    formHint: 'The latest games against each level, oldest first.',
    formRow: (name, wins, draws, losses) =>
      `${name}: ${wins} wins, ${draws} draws and ${losses} losses in the latest games.`,
    length: 'Moves per game',
    lengthLabel: (count, least, most) =>
      `The latest ${count} games lasted between ${least} and ${most} moves.`,
    legend: { won: 'Won', drawn: 'Draw', lost: 'Lost', people: 'Two people' },
  },
  dots: {
    flapTurn: 'PLAYS',
    opening: 'Join two dots. Close a box to play again.',
    drew: (mover) => `${mover} drew a line.`,
    closed: (mover, boxes) =>
      boxes === 1
        ? `${mover} closes a box and goes again.`
        : `${mover} closes ${boxes} boxes and goes again.`,
    won: (winner, theirs, others) => `${winner} wins ${theirs} to ${others}.`,
    drawn: 'Draw.',
    rejected: (reason) =>
      reason === 'line-taken'
        ? 'Line already drawn.'
        : reason === 'game-over'
          ? 'The game is over.'
          : 'Not a valid line.',
    status: {
      turn: (next) => `${next} to move.`,
      won: (winner) => `Game over. ${winner} wins.`,
      drawn: 'Game over, a draw.',
    },
    tallyStatus: (x, o) => `Boxes: X ${x}, O ${o}.`,
    board: 'Dot board',
    line: (orientation, row, col, owner) =>
      (orientation === 'h'
        ? `Horizontal line, row ${row}, dots ${col} and ${col + 1}`
        : `Vertical line, column ${col}, dots ${row} and ${row + 1}`) +
      (owner ? `, ${owner}'s` : ', free'),
    size: 'Board',
    sizeName: (boxes) => `${boxes}×${boxes}`,
    confirmSize: 'Switch and clear',
    howToPlay: {
      title: 'How to play',
      intro: 'Whoever closes more boxes wins.',
      draw: 'On your turn, join two neighbouring dots.',
      close: 'Close a box’s fourth side: it is yours and you go again.',
      careful: 'Mind the third side: it gives the box away.',
      win: 'With no lines left, more boxes wins.',
    },
  },
  fleet: {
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
  },
  crack: {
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
  },
  games: {
    super3t: 'Super 3T',
    classic: 'Classic',
    dots: 'Boxes',
    fleet: 'Ship Sink',
    crack: 'Code Crack',
  },
  players: { won: 'Won' },
  chat: {
    open: (unread) => (unread > 0 ? `Chat, ${unread} unread` : 'Chat'),
    title: 'Chat',
    close: 'Close',
    empty: 'No messages yet.',
    placeholder: 'Message',
    send: 'Send',
    left: (count) => (count === 1 ? '1 character left' : `${count} characters left`),
    sending: 'Sending…',
    refused: (reason) => (reason === 'too-fast' ? 'Not sent: too fast.' : 'Not sent.'),
    retry: 'Retry',
    discard: 'Discard',
    you: 'You',
    rival: 'Rival',
    incoming: (text) => `Rival: ${text}`,
  },
  online: {
    title: 'Online',
    room: 'Room',
    roomState: (note) => (note === null ? 'Room: all well' : `Room: ${note}`),
    invite: 'Invite online',
    inviteHint: 'A private room: share its link.',
    creating: 'Creating the room…',
    createFailed: 'Could not create the room.',
    you: 'You',
    rival: 'Rival',
    waitingHint: 'Share the link:',
    link: 'Room link',
    share: 'Share',
    copy: 'Copy',
    copied: 'Copied',
    shareText: (game) => `A game of ${game}?`,
    connecting: 'Connecting…',
    reconnecting: 'Offline. Trying again…',
    rivalAway: 'Rival offline. Waiting…',
    leave: 'Leave',
    retry: 'Try again',
    playHere: 'Play here',
    left: 'You left the room.',
    leftHint: 'Your seat is kept.',
    rejoin: 'Back',
    here: 'connected',
    away: 'offline',
    notYet: 'not in yet',
    problems: {
      missing: 'This room does not exist.',
      full: 'The room is full.',
      expired: 'The room expired.',
      unreachable: 'No connection to the server.',
    },
  },
  focus: { enter: 'Focus mode', exit: 'Leave focus mode', unread: 'unread messages' },
  library: {
    open: 'Games',
    title: 'Games',
    close: 'Close games',
    hide: 'Hide games',
    show: 'Show games',
    playing: 'Playing',
    blurbs: {
      super3t: 'Nine boards: your move picks the rival’s.',
      classic: 'The tic tac toe you know.',
      dots: 'Join dots, close boxes.',
      fleet: 'Sink the rival fleet.',
      crack: 'Crack the rival train’s code.',
    },
  },
  account: accountEn,
  rooms: roomsEn,
  launcher: {
    trip: 'Your next trip',
    play: 'Play',
    resume: 'Continue',
    boardGame: (action, game) => `${action}: ${game}`,
    over: 'Finished',
    score: (first, second, draws) => `${first}–${second}` + (draws ? ` · ${draws} drawn` : ''),
    departures: 'Departures',
    otherLang: 'Español',
  },
  settings: {
    open: 'Settings',
    title: 'Settings',
    close: 'Close settings',
    mode: 'Who plays?',
    modes: { local: 'Two players', computer: 'Computer' },
    onlineMode: 'Online',
    level: 'Level',
    levels: { beginner: 'Beginner', intermediate: 'Intermediate', advanced: 'Advanced' },
    players: 'Names',
    playerName: (index) => `Player ${index}`,
    language: 'Language',
    motion: 'Animations',
    motionSystem: 'System',
    motionFull: 'Full',
    motionReduced: 'Reduced',
    autoZoom: 'Open the forced board',
    autoZoomHint: 'On phones, after each move.',
    hints: 'Hints',
    hintsHint: 'Cell numbers and where your move sends.',
    design: 'Design',
    designs: { departures: 'Departures', 'departures-contrast': 'High contrast' },
    newSeries: 'New series',
    confirmModeChange: 'Switch and clear',
    howToPlay: 'How to play',
    challenges: 'Tactical challenges',
    sections: 'Settings sections',
    sectionNames: { game: 'Game', players: 'Players', app: 'App' },
    confirmNewSeries: 'Clear and start',
  },
};
