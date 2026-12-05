import type { Messages } from '../messages.model';
import { accountEn } from './sections/account.en';
import { catalogueEn } from './sections/catalogue.en';
import { roomsEn } from './sections/rooms.en';
import { challengeEn } from './sections/challenge.en';
import { chatEn } from './sections/chat.en';
import { classicEn } from './sections/classic.en';
import { dropEn } from './sections/drop.en';
import { spellEn } from './sections/spell.en';
import { crackEn } from './sections/crack.en';
import { dotsEn } from './sections/dots.en';
import { fleetEn } from './sections/fleet.en';
import { historyEn } from './sections/history.en';
import { howToPlayEn } from './sections/how-to-play.en';
import { launcherEn } from './sections/launcher.en';
import { libraryEn } from './sections/library.en';
import { onlineEn } from './sections/online.en';
import { settingsEn } from './sections/settings.en';

/** English: the default for every other locale. */
export const en: Messages = {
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
  howToPlay: howToPlayEn,
  challenge: challengeEn,
  classic: classicEn,
  drop: dropEn,
  spell: spellEn,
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
  history: historyEn,
  dots: dotsEn,
  fleet: fleetEn,
  crack: crackEn,
  games: {
    super3t: 'Super 3T',
    classic: 'Classic',
    dots: 'Boxes',
    fleet: 'Ship Sink',
    crack: 'Code Crack',
    drop: 'Disc Drop',
    spell: 'Stop Spell',
  },
  players: { won: 'Won' },
  chat: chatEn,
  online: onlineEn,
  focus: { enter: 'Focus mode', exit: 'Leave focus mode', unread: 'unread messages' },
  library: libraryEn,
  account: accountEn,
  catalogue: catalogueEn,
  rooms: roomsEn,
  launcher: launcherEn,
  settings: settingsEn,
};
