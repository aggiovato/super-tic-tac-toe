import type { ChallengeMessages } from '../../sections/challenge.model';

export const challengeEs: ChallengeMessages = {
  title: 'Reto táctico',
  picker: 'Reto',
  levels: { easy: 'Fácil', medium: 'Medio', hard: 'Difícil' },
  solvedMark: ' ✓',
  goal: 'Juegas con X. Manda al rival donde cualquier jugada te dé la partida: ganas en dos.',
  findKey: 'Busca la jugada clave.',
  defending: 'El rival busca salida…',
  finish: '¡Esa era! Remata la partida.',
  saved: (board, cell) => `El rival se salva en el tablero ${board}, casilla ${cell}. Prueba otra.`,
  missed: 'Había una jugada ganadora. Reinténtalo.',
  solved: '¡Reto resuelto!',
  retry: 'Reintentar',
  next: 'Siguiente reto',
  exit: 'Volver',
};
