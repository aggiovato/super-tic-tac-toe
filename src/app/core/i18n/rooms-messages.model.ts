/** The rooms screen: every room this device holds a seat in, to enter, leave or close. */
export interface RoomsMessages {
  readonly title: string;
  readonly back: string;
  /** The masthead's way to the rooms, and the launcher's. */
  readonly open: string;
  readonly openCount: (count: number) => string;
  readonly empty: string;
  readonly emptyHint: string;
  readonly loading: string;
  /** Whose the room is, and when this device last used it. */
  readonly mine: (when: string) => string;
  readonly theirs: (when: string) => string;
  /** How the room stands. */
  readonly waiting: string;
  readonly against: (rival: string) => string;
  readonly guest: string;
  readonly rivalOnline: string;
  readonly rivalAway: string;
  readonly gone: string;
  readonly unreachable: string;
  readonly score: (yours: number, theirs: number) => string;
  /** The actions. */
  readonly enter: string;
  readonly copy: string;
  readonly copied: string;
  readonly leave: string;
  readonly leaveConfirm: string;
  readonly close: string;
  readonly closeConfirm: string;
  readonly forget: string;
  readonly closeFailed: string;
}
