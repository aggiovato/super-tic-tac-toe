/** What the beginner's ticket shows under a digit: in its seat, on the train elsewhere, or off it. */
export type DigitMark = 'seat' | 'coach' | 'off';

/** One ticket of the roll, as the ticket component draws it. */
export interface TicketView {
  /** Its number in the roll, from 1. */
  readonly number: number;
  readonly digits: readonly string[];
  /** Null while the ticket waits for its punches (online, until the room answers). */
  readonly seats: number | null;
  readonly coaches: number | null;
  /**
   * Against the computer at its first level, what each digit is (`DigitMark`), in the digits'
   * order; null everywhere else, where the clue only counts them.
   */
  readonly marks: readonly DigitMark[] | null;
  /** What screen readers hear: its number, its digits and its clue. */
  readonly label: string;
  /** The newest ticket, printed while the roll was on screen: it slides in and is punched. */
  readonly fresh: boolean;
  /** This ticket cracked the code. */
  readonly cracked: boolean;
}
