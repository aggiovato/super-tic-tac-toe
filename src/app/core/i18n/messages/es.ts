import type { Messages } from '../messages.model';
import { accountEs } from './sections/account.es';
import { catalogueEs } from './sections/catalogue.es';
import { roomsEs } from './sections/rooms.es';
import { challengeEs } from './sections/challenge.es';
import { chatEs } from './sections/chat.es';
import { classicEs } from './sections/classic.es';
import { dropEs } from './sections/drop.es';
import { spellEs } from './sections/spell.es';
import { crackEs } from './sections/crack.es';
import { dotsEs } from './sections/dots.es';
import { fleetEs } from './sections/fleet.es';
import { historyEs } from './sections/history.es';
import { howToPlayEs } from './sections/how-to-play.es';
import { launcherEs } from './sections/launcher.es';
import { libraryEs } from './sections/library.es';
import { onlineEs } from './sections/online.es';
import { settingsEs } from './sections/settings.es';

/** Spanish: the default for browsers set to any Spanish locale. */
export const es: Messages = {
  flap: { free: 'LIBRE', wins: 'GANA', draw: 'TABLAS' },
  departureLabel: 'Siguiente turno',
  opening: 'Cierra tres tableros en línea. Tu casilla elige el tablero del rival.',
  forced: (mover, cell, next) => `${mover} jugó la ${cell}: ${next} va al tablero ${cell}.`,
  freeChoice: (mover, cell, next) => `${mover} jugó la ${cell}, tablero cerrado: ${next} elige.`,
  preview: (next, board) =>
    board === null ? `Aquí, ${next} elige tablero.` : `Aquí, ${next} va al tablero ${board}.`,
  rejected: (reason, board) => {
    switch (reason) {
      case 'wrong-board':
        return `Juega en el tablero ${board ?? ''}.`;
      case 'board-closed':
        return 'Tablero cerrado: elige otro.';
      case 'cell-occupied':
        return 'Casilla ocupada.';
      case 'game-over':
        return 'La partida terminó.';
      case 'invalid-coordinates':
        return 'Jugada no válida.';
    }
  },
  won: (winner) => `${winner} gana: tres tableros en línea.`,
  drawn: 'Tablas: nadie hizo línea.',
  status: {
    forced: (next, board) => `Turno de ${next}. Debe jugar en el tablero ${board}.`,
    free: (next) => `Turno de ${next}. Puede elegir cualquier tablero abierto.`,
    won: (winner) => `Partida terminada. Gana ${winner}.`,
    drawn: 'Partida terminada en tablas.',
  },
  boardLabel: 'Tablero de juego',
  board: (board) => `Tablero ${board}`,
  openBoard: (board) => `Abrir el tablero ${board}`,
  cell: (board, cell, mark) => `Tablero ${board}, casilla ${cell}, ${mark ?? 'vacía'}`,
  closedWon: (board, winner) => `Tablero ${board}, ganado por ${winner}`,
  closedDrawn: (board) => `Tablero ${board}, en tablas`,
  showAll: 'Ver todos',
  defaultName: (index) => `Jugador ${index}`,
  opponent: 'Rival',
  opponents: { beginner: 'Novato', intermediate: 'Veterano', advanced: 'Maestro' },
  opponentNotes: {
    beginner: 'Juega rápido y con poca cabeza: se le escapan tus amenazas.',
    intermediate: 'Para lo que ve venir y busca sus propias líneas.',
    advanced: 'Piensa varias jugadas por delante. No regala nada.',
  },
  recordAgainst: (won, drawn, lost) => `Tu balance: ${won} G · ${drawn} E · ${lost} P`,
  draws: 'Tablas',
  score: 'Marcador de la serie',
  turnTag: { yours: 'TU TURNO', theirs: 'SU TURNO', plays: 'JUEGA' },
  // Not "Revancha": that is only the loser's word; the next game is for both.
  rematch: 'Otra partida',
  undo: 'Deshacer',
  howToPlay: howToPlayEs,
  challenge: challengeEs,
  classic: classicEs,
  drop: dropEs,
  spell: spellEs,
  save: {
    quota: 'Sin espacio para guardar.',
    failed: 'No se pudo guardar.',
    unavailable: 'Este navegador no guarda partidas.',
    conflict: 'Partida abierta en otra pestaña.',
    retry: 'Reintentar',
    reload: 'Recargar',
  },
  update: {
    available: 'Hay una versión nueva.',
    apply: 'Actualizar',
    unsaved: 'Versión nueva: si actualizas, pierdes las jugadas sin guardar.',
    applyAnyway: 'Actualizar igual',
    applying: 'Actualizando…',
  },
  history: historyEs,
  dots: dotsEs,
  fleet: fleetEs,
  crack: crackEs,
  games: {
    super3t: 'Super 3T',
    classic: 'Clásico',
    dots: 'Cajas',
    fleet: 'Ship Sink',
    crack: 'Code Crack',
    drop: 'Disc Drop',
    spell: 'Stop Spell',
  },
  players: { won: 'Ganadas' },
  chat: chatEs,
  online: onlineEs,
  focus: { enter: 'Modo foco', exit: 'Salir del modo foco', unread: 'mensajes sin leer' },
  library: libraryEs,
  account: accountEs,
  catalogue: catalogueEs,
  rooms: roomsEs,
  launcher: launcherEs,
  settings: settingsEs,
};
