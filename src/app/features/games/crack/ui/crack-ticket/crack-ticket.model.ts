/** One ticket of the roll, as the ticket component draws it. */
export interface TicketView {
  /** Its number in the roll, from 1. */
  readonly number: number;
  readonly digits: readonly string[];
  /** Null while the ticket waits for its punches (online, until the room answers). */
  readonly seats: number | null;
  readonly coaches: number | null;
  /** What screen readers hear: its number, its digits and its clue. */
  readonly label: string;
  /** The newest ticket, printed while the roll was on screen: it slides in and is punched. */
  readonly fresh: boolean;
  /** This ticket cracked the code. */
  readonly cracked: boolean;
}
