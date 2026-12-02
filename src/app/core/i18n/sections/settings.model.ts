import type { PlayMode } from '@preferences';

/** The settings sheet: who plays, the level, the board, the names, the app (language, motion, colour). */
export interface SettingsMessages {
  readonly open: string;
  readonly title: string;
  readonly close: string;
  /** Who this device plays against: the computer, a second person here, or someone online. */
  readonly mode: string;
  readonly modes: Readonly<Record<PlayMode, string>>;
  /** The third answer to `mode`: a private room, created only from its invitation button. */
  readonly onlineMode: string;
  readonly level: string;
  readonly levels: {
    readonly beginner: string;
    readonly intermediate: string;
    readonly advanced: string;
  };
  /** The players' names. */
  readonly players: string;
  readonly playerName: (index: number) => string;
  readonly language: string;
  readonly motion: string;
  readonly motionSystem: string;
  readonly motionFull: string;
  readonly motionReduced: string;
  readonly autoZoom: string;
  readonly autoZoomHint: string;
  readonly hints: string;
  readonly hintsHint: string;
  readonly design: string;
  readonly designs: { readonly departures: string; readonly 'departures-contrast': string };
  readonly newSeries: string;
  readonly confirmNewSeries: string;
  /** Second press that applies a new mode or level and clears the score. */
  readonly confirmModeChange: string;
  /** Reopens the how-to-play ticket. */
  readonly howToPlay: string;
  readonly challenges: string;
  /** The tab list's accessible name. */
  readonly sections: string;
  readonly sectionNames: {
    readonly game: string;
    readonly players: string;
    readonly app: string;
  };
}
