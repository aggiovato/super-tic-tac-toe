import type { CatalogueMessages } from './sections/catalogue.model';
import type { AccountMessages } from './sections/account.model';
import type { ChallengeMessages } from './sections/challenge.model';
import type { ChatMessages } from './sections/chat.model';
import type { ClassicMessages } from './sections/classic.model';
import type { DropMessages } from './sections/drop.model';
import type { SpellMessages } from './sections/spell.model';
import type { CrackMessages } from './sections/crack.model';
import type { DotsMessages } from './sections/dots.model';
import type { FleetMessages } from './sections/fleet.model';
import type { HistoryMessages } from './sections/history.model';
import type { HowToPlayMessages } from './sections/how-to-play.model';
import type { LauncherMessages } from './sections/launcher.model';
import type { LibraryMessages } from './sections/library.model';
import type { OnlineMessages } from './sections/online.model';
import type { RoomsMessages } from './sections/rooms.model';
import type { SettingsMessages } from './sections/settings.model';

/** The app's sections with copy of their own, each in its own file (`sections/`). */
export interface SectionMessages {
  readonly account: AccountMessages;
  readonly catalogue: CatalogueMessages;
  readonly rooms: RoomsMessages;
  readonly crack: CrackMessages;
  readonly fleet: FleetMessages;
  readonly settings: SettingsMessages;
  readonly history: HistoryMessages;
  readonly dots: DotsMessages;
  readonly online: OnlineMessages;
  readonly chat: ChatMessages;
  readonly challenge: ChallengeMessages;
  readonly howToPlay: HowToPlayMessages;
  readonly classic: ClassicMessages;
  readonly drop: DropMessages;
  readonly spell: SpellMessages;
  readonly launcher: LauncherMessages;
  readonly library: LibraryMessages;
}
