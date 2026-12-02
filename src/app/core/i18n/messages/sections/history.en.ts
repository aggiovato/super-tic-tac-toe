import type { HistoryMessages } from '../../sections/history.model';

export const historyEn: HistoryMessages = {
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
};
