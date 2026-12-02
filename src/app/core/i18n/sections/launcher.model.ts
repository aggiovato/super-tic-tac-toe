/** The screen every start lands on: the next trip (a game to resume or start) and every game. */
export interface LauncherMessages {
  /** The next trip's region. */
  readonly trip: string;
  readonly play: string;
  readonly resume: string;
  /** The primary action's accessible name, with the game it boards. */
  readonly boardGame: (action: string, game: string) => string;
  readonly over: string;
  /** The series so far: a person's wins, the other side's, the draws. */
  readonly score: (first: number, second: number, draws: number) => string;
  /** The moving tape behind the games: the hall's announcement before the games' names. */
  readonly departures: string;
  /** The other language, offered from the launcher's head. */
  readonly otherLang: string;
}
