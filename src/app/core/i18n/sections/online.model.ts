/** Online play by invitation: a private room and its link. */
export interface OnlineMessages {
  readonly title: string;
  /** The masthead's button that opens the room's details; its state for screen readers. */
  readonly room: string;
  /** The room button's name: all well, or the room's note. */
  readonly roomState: (note: string | null) => string;
  readonly invite: string;
  readonly inviteHint: string;
  readonly creating: string;
  readonly createFailed: string;
  /** This device's player, when no name was typed. */
  readonly you: string;
  readonly rival: string;
  readonly waitingHint: string;
  readonly link: string;
  readonly share: string;
  readonly copy: string;
  readonly copied: string;
  readonly shareText: (game: string) => string;
  readonly connecting: string;
  readonly reconnecting: string;
  readonly rivalAway: string;
  readonly leave: string;
  readonly retry: string;
  /**
   * On phones, the room's bar: short lines that fit one line beside its action, for the states
   * whose sentence is long (the rest say the panel's own).
   */
  readonly dock: {
    readonly waiting: string;
    readonly away: string;
    readonly reconnecting: string;
    readonly unreachable: string;
  };
  readonly playHere: string;
  /** This device left the room and came back (the browser's back button, the link again). */
  readonly left: string;
  readonly leftHint: string;
  readonly rejoin: string;
  /** A player's presence, after their name: connected, gone, or not in the room yet. */
  readonly here: string;
  readonly away: string;
  readonly notYet: string;
  /** Why this device cannot play in the room. */
  readonly problems: Readonly<Record<'missing' | 'full' | 'expired' | 'unreachable', string>>;
}
