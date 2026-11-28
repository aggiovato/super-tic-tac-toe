import { computed } from '@angular/core';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { CRACK_GAME } from '@catalog';
import {
  type GameState,
  type Move,
  other,
  type Player,
  type RejectionReason,
  SETTER,
  viewOf,
} from '@crack/core';
import { type Participant, withMatch } from '@match';

/** What the machine holds: the digits typed so far, and the turn they were typed in. */
interface Draft {
  readonly draft: string;
  /** The game and revision the digits belong to: a new turn or game starts a blank ticket. */
  readonly draftFor: string;
  /** On one device, the game whose code was handed over (the curtain lifted) to the breaker. */
  readonly handedIn: string | null;
}

/**
 * Code Crack's store: a match, plus what this device's player may see of it and the digits on the
 * ticket machine. Against the computer the match holds the whole game (the computer's code too,
 * for saving and replaying) and the screen shows the person's view of it; online the match holds
 * this seat's view already. Between two people on one device the match is the whole game and the
 * screen shows the code to nobody until the end: the setter types it behind a curtain.
 */
export const CrackStore = signalStore(
  withMatch<GameState, Move, RejectionReason>(CRACK_GAME.rules),
  withState<Draft>({ draft: '', draftFor: '', handedIn: null }),
  withComputed(({ game, mode, seat, xPlayer, toMove }) => {
    /**
     * The participant at this device: this seat online, the person against the computer, and on
     * one device whoever is to move.
     */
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
      /** Whether this device's player sets the code in this game (the roles swap each rematch). */
      setting: computed(() => me() === SETTER),
    };
  }),
  withComputed(({ view, mode, setting, handedIn, id, game, level }) => ({
    /**
     * The beginner's help: against the computer at its first level, while the person cracks its
     * code, the screen may mark each digit of a ticket (in its seat, elsewhere, off the train). The
     * match holds the whole game there; nowhere else does this screen know the code.
     */
    helpCode: computed((): string | null =>
      mode() === 'computer' && level() === 'beginner' && !setting() ? game().code : null,
    ),
    /**
     * The code this screen may show: the setter's own against the computer and online; on one
     * device only once the game is over, as the breaker holds the phone.
     */
    shownCode: computed((): string | null => {
      const { code, phase } = view();
      if (phase === 'over') return code;
      return mode() !== 'local' && setting() ? code : null;
    }),
    /** On one device, the code is set and the phone goes to the breaker: the curtain is down. */
    curtain: computed(
      () =>
        mode() === 'local' &&
        view().phase === 'guessing' &&
        view().guesses.length === 0 &&
        handedIn() !== id(),
    ),
  })),
  withComputed(({ view, personTurn, ready, curtain, draft, draftFor, id }) => {
    /** The machine takes digits now: this device's player sets or guesses, nothing in the way. */
    const typing = computed(() => {
      const { phase, guesses } = view();
      const waiting = guesses.at(-1)?.clue === 'pending';
      return ready() && personTurn() && phase !== 'over' && !waiting && !curtain();
    });
    const turnKey = computed(() => `${id()}:${view().revision}`);
    /** The digits on the blank ticket: none once the turn or the game changed. */
    const typed = computed(() => (typing() && draftFor() === turnKey() ? draft() : ''));
    return {
      typing,
      typed,
      /** The ticket is full: it may be set or tried. */
      complete: computed(() => typed().length === view().length),
      _turnKey: turnKey,
    };
  }),
  withMethods((store) => ({
    /** Types a digit onto the ticket: ignored when it is full, the digit is on it, or not now. */
    type(digit: string): void {
      const typed = store.typed();
      if (!store.typing() || !/^[0-9]$/.test(digit) || typed.includes(digit)) return;
      if (typed.length >= store.view().length) return;
      patchState(store, { draft: typed + digit, draftFor: store._turnKey() });
    },

    /** Takes the last digit off the ticket. */
    erase(): void {
      if (!store.typing()) return;
      patchState(store, { draft: store.typed().slice(0, -1), draftFor: store._turnKey() });
    },

    /** Sets the code or tries the guess on the ticket, once it is full. */
    submit(): void {
      if (!store.complete()) return;
      const code = store.typed();
      patchState(store, { draft: '' });
      store.play(
        store.view().phase === 'setting' ? { kind: 'set', code } : { kind: 'guess', code },
      );
    },

    /** On one device: the breaker has the phone, the curtain lifts. */
    handOver(): void {
      patchState(store, { handedIn: store.id() });
    },
  })),
);

export type CrackStore = InstanceType<typeof CrackStore>;
