import type { AccountMessages } from './account-messages.model';
import type { RoomsMessages } from './rooms-messages.model';

/** The app's sections with copy of their own, each in its own file. */
export interface SectionMessages {
  readonly account: AccountMessages;
  readonly rooms: RoomsMessages;
}
