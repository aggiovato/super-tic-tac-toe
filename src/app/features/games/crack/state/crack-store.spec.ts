import { createEnvironmentInjector, EnvironmentInjector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { Move } from '@crack/core';
import { CODE } from '@crack/core/testing';
import { CrackSession } from '@crack/session';
import { ComputerPlayer, type ComputerRequest, GameSession } from '@match';
import { CrackStore } from './crack-store';

/** A computer the test answers by hand. */
class FakeComputer extends ComputerPlayer<Move> {
  readonly requests: ComputerRequest<Move>[] = [];
  private settle: ((move: Move | null) => void) | undefined;

  reply(request: ComputerRequest<Move>): Promise<Move | null> {
    this.requests.push(request);
    return new Promise((resolve) => (this.settle = resolve));
  }

  cancel(): void {
    this.settle?.(null);
  }

  answer(move: Move): void {
    this.settle?.(move);
  }
}

function open(
  mode: 'local' | 'computer' = 'computer',
  level: 'beginner' | 'advanced' = 'advanced',
) {
  const computer = new FakeComputer();
  const injector = createEnvironmentInjector(
    [
      { provide: GameSession, useClass: CrackSession },
      { provide: ComputerPlayer, useValue: computer },
      CrackStore,
    ],
    TestBed.inject(EnvironmentInjector),
  );
  const store = injector.get(CrackStore);
  TestBed.tick();
  store.setMode(mode, level);
  return { store, computer };
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

/** Types a code on the machine and presses its action. */
function key(store: CrackStore, code: string): void {
  for (const digit of code) store.type(digit);
  store.submit();
}

describe("Code Crack's store", () => {
  it('asks the computer for its code at once, and shows the person only its view', async () => {
    const { store, computer } = open();
    expect(computer.requests.at(-1)?.player).toBe('O');
    expect(store.typing()).toBe(false);
    computer.answer({ kind: 'set', code: CODE });
    await flush();
    expect(store.game().code).toBe(CODE);
    expect(store.view()).toMatchObject({ viewer: 'X', code: null, phase: 'guessing' });
    expect(store.shownCode()).toBeNull();
    expect(store.setting()).toBe(false);
  });

  it('types distinct digits up to the length, erases, and tries the ticket', async () => {
    const { store, computer } = open();
    computer.answer({ kind: 'set', code: CODE });
    await flush();
    for (const digit of '011223') store.type(digit);
    expect(store.typed()).toBe('0123');
    expect(store.complete()).toBe(true);
    store.erase();
    expect(store.typed()).toBe('012');
    store.submit();
    expect(store.view().guesses).toEqual([]);
    store.type('8');
    store.submit();
    expect(store.view().guesses).toEqual([{ code: '0128', clue: { seats: 2, coaches: 0 } }]);
    // A blank ticket for the next guess.
    expect(store.typed()).toBe('');
  });

  it('shows the code once the person cracks it, and counts the result once', async () => {
    const { store, computer } = open();
    computer.answer({ kind: 'set', code: CODE });
    await flush();
    key(store, CODE);
    expect(store.view().status).toEqual({ kind: 'won', winner: 'X' });
    expect(store.shownCode()).toBe(CODE);
    expect(store.wins()).toEqual([1, 0]);
    expect(store.typing()).toBe(false);
  });

  it('swaps the roles on a rematch between two people', () => {
    const { store } = open('local');
    expect(store.xPlayer()).toBe(0);
    store.rematch();
    expect(store.xPlayer()).toBe(1);
  });

  it('on one device, lets the setter type the code, then lowers the curtain until handed over', () => {
    const { store } = open('local');
    expect(store.me()).toBe('O');
    key(store, CODE);
    expect(store.curtain()).toBe(true);
    expect(store.typing()).toBe(false);
    // The code is never on screen for the breaker.
    expect(store.shownCode()).toBeNull();
    store.handOver();
    expect(store.curtain()).toBe(false);
    expect(store.me()).toBe('X');
    key(store, '4567');
    expect(store.view().guesses).toHaveLength(1);
    expect(store.shownCode()).toBeNull();
  });

  it('forgets a half-typed ticket when a new game begins', async () => {
    const { store, computer } = open();
    computer.answer({ kind: 'set', code: CODE });
    await flush();
    store.type('1');
    store.newSeries();
    computer.answer({ kind: 'set', code: '4567' });
    await flush();
    expect(store.typed()).toBe('');
  });

  it("helps with each digit only at the computer's first level, while the person cracks its code", async () => {
    const beginner = open('computer', 'beginner');
    beginner.computer.answer({ kind: 'set', code: CODE });
    await flush();
    expect(beginner.store.helpCode()).toBe(CODE);

    const advanced = open('computer', 'advanced');
    advanced.computer.answer({ kind: 'set', code: CODE });
    await flush();
    expect(advanced.store.helpCode()).toBeNull();
    // Between two people the code is the setter's secret.
    expect(open('local').store.helpCode()).toBeNull();
  });

  it("takes a guess back at the computer's first level, as every game does there", async () => {
    const { store, computer } = open('computer', 'beginner');
    computer.answer({ kind: 'set', code: CODE });
    await flush();
    expect(store.canUndo()).toBe(false);
    key(store, '4567');
    key(store, '0128');
    expect(store.canUndo()).toBe(true);
    store.undo();
    await flush();
    expect(store.view().guesses.map((guess) => guess.code)).toEqual(['4567']);
    // The computer's code stays as it was.
    expect(store.game().code).toBe(CODE);
  });

  it('against the computer always lets it set the code, with guesses by its level', async () => {
    const { store, computer } = open('computer', 'advanced');
    expect(store.variant()).toBe('4/9');
    computer.answer({ kind: 'set', code: CODE });
    await flush();
    expect(store.view().limit).toBe(9);
    // A rematch keeps the roles: the computer sets the next code too.
    store.rematch();
    expect(computer.requests.at(-1)?.player).toBe('O');
    expect(store.xPlayer()).toBe(0);
    // Between people the usual guesses, and the roles swap again.
    store.setMode('local', 'advanced');
    expect(store.variant()).toBe('4');
    expect(store.game().limit).toBe(10);
  });
});
