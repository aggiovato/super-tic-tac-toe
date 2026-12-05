import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { SPELL_GAME } from '@catalog';
import { type Participant, withMatch } from '@match';
import {
  type GameState,
  isWord,
  letterOf,
  MAX_WORD,
  type Move,
  other,
  type Player,
  type RejectionReason,
  SETTER,
  viewOf,
} from '@spell/core';

/** What the setter has typed: the word so far, and the turn it was typed in. */
interface Draft {
  readonly draft: string;
  /** The game and revision the letters belong to: a new turn or game starts blank. */
  readonly draftFor: string;
  /** On one device, the game whose word was handed over (the curtain lifted) to the speller. */
  readonly handedIn: string | null;
}

/**
 * Stop Spell's store: a match, plus what this device's player may see of it and the word being
 * typed. Against the computer the match holds the whole game (its word too, for saving) and the
 * screen shows the person's view; online the match holds this seat's view already. Between two
 * people on one device the match is the whole game and the screen shows the word to nobody until
 * the end: the setter types it behind a curtain.
 */
export const SpellStore = signalStore(
  withMatch<GameState, Move, RejectionReason>(SPELL_GAME.rules),
  withState<Draft>({ draft: '', draftFor: '', handedIn: null }),
  withComputed(({ game, mode, seat, xPlayer, toMove }) => {
    /** The participant at this device: this seat online, the person, or whoever is to move. */
    const person = computed((): Participant => {
      if (mode() === 'online') return seat() ?? 0;
      return mode() === 'computer' ? 0 : toMove();
    });
    const me = computed((): Player => (person() === xPlayer() ? 'X' : 'O'));
    const view = computed((): GameState => {
      const state = game();
      if (state.viewer !== null || mode() === 'local') return state;
      return viewOf(state, me());
    });
    return {
      person,
      me,
      rival: computed((): Player => other(me())),
      view,
      /** Whether this device's player sets the word in this game (the roles swap each rematch). */
      setting: computed(() => me() === SETTER),
    };
  }),
  withComputed(({ view, mode, setting, handedIn, id }) => ({
    /**
     * The word this screen may show: the setter's own against the computer and online; on one
     * device only once over, as the speller holds the phone.
     */
    shownWord: computed((): string | null => {
      const { word, phase } = view();
      if (phase === 'over') return word;
      return mode() !== 'local' && setting() ? word : null;
    }),
    /** On one device, the word is set and the phone goes to the speller: the curtain is down. */
    curtain: computed(
      () =>
        mode() === 'local' &&
        view().phase === 'guessing' &&
        view().guesses.length === 0 &&
        handedIn() !== id(),
    ),
  })),
  withComputed(({ view, personTurn, ready, curtain, draft, draftFor, id }) => {
    /** Whether this device's player acts now: nothing in the way, nothing waiting. */
    const acting = computed(() => {
      const { phase, guesses } = view();
      return (
        ready() &&
        personTurn() &&
        phase !== 'over' &&
        guesses.at(-1)?.found !== 'pending' &&
        !curtain()
      );
    });
    const turnKey = computed(() => `${id()}:${view().revision}`);
    /** The word typed so far: none once the turn or the game changed. */
    const typed = computed(() =>
      acting() && view().phase === 'setting' && draftFor() === turnKey() ? draft() : '',
    );
    return {
      /** The setter types the word now. */
      typing: computed(() => acting() && view().phase === 'setting'),
      /** The speller guesses a letter now. */
      guessing: computed(() => acting() && view().phase === 'guessing'),
      typed,
      /** The word typed makes a word: it may be set. */
      complete: computed(() => isWord(typed())),
      _turnKey: turnKey,
    };
  }),
  withMethods((store) => ({
    /** Types a letter of the word being set: ignored when it is full, no letter, or not now. */
    type(char: string): void {
      const typed = store.typed();
      if (!store.typing() || [...char.normalize('NFC')].length !== 1 || letterOf(char) === null) {
        return;
      }
      if ([...typed].length >= MAX_WORD) return;
      const letter = char.normalize('NFC').toUpperCase();
      patchState(store, { draft: typed + letter, draftFor: store._turnKey() });
    },

    /** Takes the last letter off the word being set. */
    erase(): void {
      if (!store.typing()) return;
      patchState(store, {
        draft: [...store.typed()].slice(0, -1).join(''),
        draftFor: store._turnKey(),
      });
    },

    /** Sets the word typed, once it makes one. */
    submit(): void {
      if (!store.complete()) return;
      const word = store.typed();
      patchState(store, { draft: '' });
      store.play({ kind: 'set', word });
    },

    /** Guesses a letter (accents fold to their letter): ignored when not now or no letter. */
    guess(char: string): void {
      const letter = letterOf(char);
      if (!store.guessing() || letter === null) return;
      store.play({ kind: 'guess', letter });
    },

    /** On one device: the speller has the phone, the curtain lifts. */
    handOver(): void {
      patchState(store, { handedIn: store.id() });
    },
  })),
);

export type SpellStore = InstanceType<typeof SpellStore>;
