import type { CatalogueMessages } from '../../sections/catalogue.model';

export const catalogueEn: CatalogueMessages = {
  title: 'Games',
  open: 'All the games',
  back: 'Back to the start',
  minutes: (minutes) => `≈ ${minutes} min`,
  difficulty: (level) => `difficulty ${level} of 3`,
  record: (won, lost) => `${won} won, ${lost} lost`,
  unplayed: 'Not played',
  playing: 'Playing',
  cardLabel: (game, minutes, difficulty, record) => `${game}: ${minutes}, ${difficulty}, ${record}`,
};
