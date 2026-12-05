import type { CatalogueMessages } from '../../sections/catalogue.model';

export const catalogueEs: CatalogueMessages = {
  title: 'Juegos',
  open: 'Todos los juegos',
  back: 'Volver al inicio',
  minutes: (minutes) => `≈ ${minutes} min`,
  difficulty: (level) => `dificultad ${level} de 3`,
  record: (won, lost) => `${won} ganadas, ${lost} perdidas`,
  unplayed: 'Sin jugar',
  playing: 'En juego',
  cardLabel: (game, minutes, difficulty, record) => `${game}: ${minutes}, ${difficulty}, ${record}`,
};
