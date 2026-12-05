import { TestBed } from '@angular/core/testing';
import { Translator } from '@i18n';
import { ComputerPlayer, GameSession } from '@match';
import type { Move } from '@spell/core';
import { SpellSession } from '@spell/session';
import { SpellStore } from '@spell/state';
import { SpellCurtain } from './spell-curtain/spell-curtain';
import { SpellKeyboard } from './spell-keyboard/spell-keyboard';

/** A computer that sets the word it is given, at once. */
class WordComputer extends ComputerPlayer<Move> {
  word = 'TREN';
  reply(): Promise<Move | null> {
    return Promise.resolve({ kind: 'set', word: this.word });
  }
  cancel(): void {
    // Nothing in flight to drop.
  }
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

function setUp(mode: 'local' | 'computer', lang: 'es' | 'en' = 'en') {
  TestBed.configureTestingModule({
    providers: [
      { provide: GameSession, useClass: SpellSession },
      { provide: ComputerPlayer, useClass: WordComputer },
      SpellStore,
    ],
  });
  TestBed.inject(Translator).setLang(lang);
  const store = TestBed.inject(SpellStore);
  TestBed.tick();
  store.setMode(mode, 'beginner');
  return store;
}

function keyboard() {
  const fixture = TestBed.createComponent(SpellKeyboard);
  fixture.detectChanges();
  const keys = () => [
    ...(fixture.nativeElement as HTMLElement).querySelectorAll<HTMLButtonElement>('.key'),
  ];
  const key = (letter: string) => keys().find((button) => button.textContent?.trim() === letter);
  return { fixture, keys, key };
}

const press = (key: string) => document.dispatchEvent(new KeyboardEvent('keydown', { key }));

describe('Stop Spell’s keyboard', () => {
  beforeEach(() => localStorage.clear());

  it('has Ñ in Spanish, and in English whenever a person may set the word', async () => {
    setUp('local', 'en');
    expect(keyboard().key('Ñ')).toBeDefined();
    TestBed.resetTestingModule();
    setUp('computer', 'en');
    await flush();
    expect(keyboard().key('Ñ')).toBeUndefined();
    TestBed.resetTestingModule();
    setUp('computer', 'es');
    await flush();
    expect(keyboard().key('Ñ')).toBeDefined();
  });

  it('types the word with keys and the physical keyboard, Backspace erasing, Enter setting', () => {
    const store = setUp('local');
    const { fixture, key } = keyboard();
    key('S')?.click();
    press('o');
    press('x');
    press('Backspace');
    press('l');
    expect(store.typed()).toBe('SOL');
    press('Enter');
    fixture.detectChanges();
    expect(store.view().phase).toBe('guessing');
  });

  it('keeps how each tried key went, and lets no key be tried twice', async () => {
    const store = setUp('computer');
    await flush();
    const { fixture, key } = keyboard();
    key('E')?.click();
    press('z');
    fixture.detectChanges();
    expect(key('E')?.getAttribute('aria-label')).toBe('E, there');
    expect(key('Z')?.getAttribute('aria-label')).toBe('Z, not there');
    expect(key('E')?.disabled).toBe(true);
    expect(key('Z')?.classList).toContain('missed');
    expect(store.view().misses).toBe(1);
  });
});

describe('Stop Spell’s curtain', () => {
  beforeEach(() => localStorage.clear());

  it('names who takes the phone, takes the focus, and lifts when they are ready', () => {
    const store = setUp('local');
    for (const char of 'sol') store.type(char);
    store.submit();
    expect(store.curtain()).toBe(true);
    const fixture = TestBed.createComponent(SpellCurtain);
    fixture.autoDetectChanges();
    TestBed.tick();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.querySelector('.title')?.textContent).toContain('Player 1');
    const ready = host.querySelector('button');
    expect(document.activeElement).toBe(ready);
    ready?.click();
    expect(store.curtain()).toBe(false);
  });
});
