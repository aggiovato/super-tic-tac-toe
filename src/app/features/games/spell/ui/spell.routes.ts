import type { Routes } from '@angular/router';
import { gameRoutes } from '@games';
import { provideSpellMatch } from '@spell/session';
import { SpellStore } from '@spell/state';

/**
 * Stop Spell's routes, under `/spell`. Online, the room sends this seat only its view of the game:
 * the speller never the word.
 */
export const SPELL_ROUTES: Routes = gameRoutes({
  id: 'spell',
  page: () => import('./spell-page/spell-page').then((m) => m.SpellPage),
  store: SpellStore,
  session: () => [provideSpellMatch()],
});
