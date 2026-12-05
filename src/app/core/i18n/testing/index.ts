// Every language's messages at once, for specs (`@i18n/testing`): the app itself loads one at a
// time (`loadMessages`), so these never reach its bundle.
import { provideMessages } from '../load-messages';
import { MESSAGES } from '../messages';

export { MESSAGES };

/** The Translator with every language at hand, as specs expect to switch at once. */
export const provideAllMessages = () => provideMessages(MESSAGES);
