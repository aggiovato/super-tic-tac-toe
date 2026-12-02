import type { LauncherMessages } from '../../sections/launcher.model';

export const launcherEn: LauncherMessages = {
  trip: 'Your next trip',
  play: 'Play',
  resume: 'Continue',
  boardGame: (action, game) => `${action}: ${game}`,
  over: 'Finished',
  score: (first, second, draws) => `${first}–${second}` + (draws ? ` · ${draws} drawn` : ''),
  departures: 'Departures',
  otherLang: 'Español',
};
