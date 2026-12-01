import type { Messages } from '@i18n';
import type { Level, Mode, Participant } from '@match';

/** Who plays a game: the mode and, against the computer, its level. */
export interface PlaySide {
  readonly mode: Mode;
  readonly level: Level;
  /** Online, the participant playing on this device. */
  readonly seat?: Participant | null;
  /** Online, each participant's account alias (null for a guest). */
  readonly aliases?: readonly [string | null, string | null];
}

/**
 * A participant's own name: against the computer the opponent's, named after its level (a rank,
 * weakest to strongest), online this device's typed name only, otherwise the custom name the player typed. Null when there is none, so each place picks its own fallback (symbol, "Player n").
 */
export function participantName(
  t: Messages,
  names: readonly [string, string],
  side: PlaySide,
  participant: Participant,
): string | null {
  const { mode, level, seat } = side;
  if (mode === 'computer' && participant === 1) {
    return t.opponents[level];
  }
  // Online, a player signed in goes by their account's alias; otherwise this device's player by
  // the first name typed here, and a guest rival by none: sentences use the symbol ("You" and
  // "Rival" are labels, not subjects).
  if (mode === 'online') {
    const alias = side.aliases?.[participant] ?? null;
    return alias ?? (participant === seat ? names[0] || null : null);
  }
  return names[participant] || null;
}

/**
 * How a player is labelled where they are named in full (the player cards, Ship Sink's quay): their
 * own name, otherwise "You" for this device's player against the computer or online, the computer's
 * level, "Rival" online, and "Player n" between two people here.
 */
export function playerLabel(
  t: Messages,
  names: readonly [string, string],
  side: PlaySide,
  participant: Participant,
): string {
  const own = participantName(t, names, side, participant);
  if (own) return own;
  if (side.mode === 'computer') return participant === 0 ? t.online.you : t.defaultName(2);
  if (side.mode === 'online') {
    if (side.seat === null || side.seat === undefined) return t.defaultName(participant + 1);
    return participant === side.seat ? t.online.you : t.online.rival;
  }
  return t.defaultName(participant + 1);
}
