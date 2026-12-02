import type { LauncherMessages } from '../../sections/launcher.model';

export const launcherEs: LauncherMessages = {
  trip: 'Tu próximo viaje',
  play: 'Jugar',
  resume: 'Continuar',
  boardGame: (action, game) => `${action}: ${game}`,
  over: 'Terminada',
  score: (first, second, draws) => `${first}–${second}` + (draws ? ` · ${draws} tablas` : ''),
  departures: 'Próximas salidas',
  otherLang: 'English',
};
