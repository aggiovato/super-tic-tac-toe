import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ComputerPlayer, type ComputerRequest, GameSession } from '@match';
import type { Move } from '@spell/core';
import { SpellSession } from '@spell/session';
import { SpellStore } from './spell-store';

/** A computer the test answers by hand, the latest request or an earlier one (a late reply). */
class FakeComputer extends ComputerPlayer<Move> {
  readonly requests: ComputerRequest<Move>[] = [];
  private readonly settles: ((move: Move | null) => void)[] = [];

  reply(request: ComputerRequest<Move>): Promise<Move | null> {
    this.requests.push(request);
    return new Promise((resolve) => this.settles.push(resolve));
  }

  /** Nothing is dropped here: an earlier request may still answer, late. */
  cancel(): void {
    // A late reply is the store's to ignore.
  }

  answer(move: Move, request = this.settles.length - 1): void {
    this.settles[request]?.(move);
  }
}

function open(
  mode: 'local' | 'computer' = 'computer',
  level: 'beginner' | 'advanced' = 'advanced',
) {
  const computer = new FakeComputer();
  const injector = createEnvironmentInjector(
    [
      { provide: GameSession, useClass: SpellSession },
      { provide: ComputerPlayer, useValue: computer },
      SpellStore,
    ],
    TestBed.inject(EnvironmentInjector),
  );
  const store = injector.get(SpellStore);
  TestBed.tick();
  store.setMode(mode, level);
  return { store, computer };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Types a word on the keyboard and sets it. */
function set(store: SpellStore, word: string): void {
  for (const char of word) store.type(char);
  store.submit();
}

describe("Stop Spell's store", () => {
  it('asks the computer for its word at once, and shows the person only the length', async () => {
    const { store, computer } = open();
    expect(computer.requests.at(-1)?.player).toBe('O');
    expect(store.typing()).toBe(false);
    expect(store.guessing()).toBe(false);
    computer.answer({ kind: 'set', word: 'TREN' });
    await flush();
    expect(store.game().word).toBe('TREN');
    expect(store.view()).toMatchObject({ viewer: 'X', word: null, length: 4 });
    expect(store.shownWord()).toBeNull();
    expect(store.guessing()).toBe(true);
  });

  it('guesses a letter once: a second tap on it is refused and changes nothing', async () => {
    const { store, computer } = open();
    computer.answer({ kind: 'set', word: 'TREN' });
    await flush();
    store.guess('e');
    store.guess('E');
    expect(store.view().guesses).toHaveLength(1);
    expect(store.lastRejection()).toBe('already-guessed');
    expect(store.view().shown).toEqual([null, null, 'E', null]);
  });

  it('takes no undo: a miss keeps its minute', async () => {
    const { store, computer } = open('computer', 'beginner');
    computer.answer({ kind: 'set', word: 'TREN' });
    await flush();
    store.guess('z');
    expect(store.view().misses).toBe(1);
    expect(store.canUndo()).toBe(false);
  });

  it('shows the word once the train leaves, and counts the result once', async () => {
    const { store, computer } = open();
    computer.answer({ kind: 'set', word: 'SOL' });
    await flush();
    for (const letter of 'BCDEFG') store.guess(letter);
    expect(store.view().status).toEqual({ kind: 'won', winner: 'O' });
    expect(store.shownWord()).toBe('SOL');
    expect(store.wins()).toEqual([0, 1]);
    expect(store.guessing()).toBe(false);
  });

  it('ignores a late computer reply once a new game began', async () => {
    const { store, computer } = open();
    const asked = computer.requests.length - 1;
    store.newSeries();
    computer.answer({ kind: 'set', word: 'TREN' });
    await flush();
    // The first game's word comes late: the new game keeps its own.
    computer.answer({ kind: 'set', word: 'TARDE' }, asked);
    await flush();
    expect(store.game().word).toBe('TREN');
  });

  it('on one device, types the word (letters only, up to 14), lowers the curtain until handed over', () => {
    const { store } = open('local');
    expect(store.me()).toBe('O');
    for (const char of 'ca1 m-') store.type(char);
    expect(store.typed()).toBe('CAM');
    store.erase();
    expect(store.typed()).toBe('CA');
    // Too short: nothing is set.
    store.submit();
    expect(store.view().phase).toBe('setting');
    // Ñ sent in two parts still types as one letter.
    store.type('ñ');
    store.type('a');
    expect(store.typed()).toBe('CAÑA');
    for (const char of 'abcdefghijklmn') store.type(char);
    expect([...store.typed()]).toHaveLength(14);
    for (let i = 0; i < 10; i++) store.erase();
    store.submit();
    expect(store.curtain()).toBe(true);
    expect(store.guessing()).toBe(false);
    // The word is never on screen for the speller.
    expect(store.shownWord()).toBeNull();
    store.handOver();
    expect(store.curtain()).toBe(false);
    expect(store.me()).toBe('X');
    store.guess('a');
    expect(store.view().shown).toEqual([null, 'A', null, 'A']);
  });

  it('forgets a half-typed word when a new game begins, and swaps the roles between people', () => {
    const { store } = open('local');
    store.type('t');
    store.newSeries();
    expect(store.typed()).toBe('');
    set(store, 'sol');
    store.handOver();
    expect(store.xPlayer()).toBe(0);
    store.rematch();
    expect(store.xPlayer()).toBe(1);
  });

  it('against the computer always lets it set the word, with misses by its level', async () => {
    const { store, computer } = open('computer', 'advanced');
    expect(store.variant()).toBe('6');
    computer.answer({ kind: 'set', word: 'TREN' });
    await flush();
    expect(store.view().limit).toBe(6);
    store.rematch();
    expect(computer.requests.at(-1)?.player).toBe('O');
    store.setMode('local', 'advanced');
    expect(store.variant()).toBe('7');
  });
});
