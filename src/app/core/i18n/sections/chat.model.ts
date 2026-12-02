/** The chat between the two players of an online room. */
export interface ChatMessages {
  /** The floating button's name, with the unread count when there is one. */
  readonly open: (unread: number) => string;
  readonly title: string;
  readonly close: string;
  readonly empty: string;
  readonly placeholder: string;
  readonly send: string;
  /** Characters left, shown near the limit. */
  readonly left: (count: number) => string;
  readonly sending: string;
  readonly refused: (reason: 'too-fast' | 'invalid') => string;
  readonly retry: string;
  readonly discard: string;
  /** Who wrote a message, for screen readers: this player or the rival. */
  readonly you: string;
  readonly rival: string;
  /** The glimpse of a message that just came in. */
  readonly incoming: (text: string) => string;
}
