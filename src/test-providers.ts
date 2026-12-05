import { provideAllMessages } from '@i18n/testing';

// Providers for every spec's TestBed (angular.json `test.options.providersFile`): the Translator
// with both languages loaded, as the app has the one it opened in.
export default [provideAllMessages()];
