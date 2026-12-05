import { Component, computed, inject } from '@angular/core';
import { Translator } from '@i18n';
import { SpellStore } from '@spell/state';

/** The rows of the keyboard, as on a phone's: Ñ at the middle row's end when it may be needed. */
const rowsOf = (withÑ: boolean): readonly (readonly string[])[] => [
  [...'QWERTYUIOP'],
  [...(withÑ ? 'ASDFGHJKLÑ' : 'ASDFGHJKL')],
  [...'ZXCVBNM'],
];

/** Whether a key press belongs to something else: a field, or a dialog over the game. */
function elsewhere(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || !!target.closest('input, textarea, select, dialog');
}

interface Key {
  readonly letter: string;
  readonly state: 'free' | 'found' | 'missed';
  readonly label: string;
}

/**
 * The ticket office keyboard: the letters as on a phone (Ñ whenever the word may hold one). While the word is set its
 * keys type it, with Borrar at the end; while it is spelt each key tries its letter, and a key
 * tried keeps how it went: found (solid, underlined) or missed (struck through). Typing letters,
 * Backspace and Enter work too, unless a field or a dialog has the keyboard.
 */
@Component({
  selector: 'app-spell-keyboard',
  templateUrl: './spell-keyboard.html',
  styleUrl: './spell-keyboard.css',
  host: { '(document:keydown)': 'onKey($event)' },
})
export class SpellKeyboard {
  protected readonly store = inject(SpellStore);
  protected readonly t = inject(Translator).t;
  private readonly lang = inject(Translator).lang;

  /**
   * Whether the keyboard needs Ñ: in Spanish always; in English whenever the word may hold one, as
   * a person (on this device or online) may set any word, and against the computer when its word
   * has one (it was set in Spanish before a switch of language).
   */
  private readonly withÑ = computed(() => {
    const store = this.store;
    if (this.lang() === 'es' || store.mode() !== 'computer') return true;
    return (store.game().word ?? '').includes('Ñ');
  });

  protected readonly rows = computed((): readonly (readonly Key[])[] => {
    const guesses = new Map(this.store.view().guesses.map((guess) => [guess.letter, guess.found]));
    const key = this.t().spell.key;
    return rowsOf(this.withÑ()).map((row) =>
      row.map((letter): Key => {
        const found = guesses.get(letter);
        const state =
          found === undefined || found === 'pending'
            ? 'free'
            : found.length > 0
              ? 'found'
              : 'missed';
        return { letter, state, label: key(letter, state) };
      }),
    );
  });

  protected press(letter: string): void {
    if (this.store.typing()) {
      this.store.type(letter);
    } else {
      this.store.guess(letter);
    }
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || elsewhere(event.target)) return;
    const store = this.store;
    if (!store.typing() && !store.guessing()) return;
    if ([...event.key].length === 1 && /\p{L}/u.test(event.key)) {
      this.press(event.key);
    } else if (event.key === 'Backspace' && store.typing()) {
      store.erase();
    } else if (
      event.key === 'Enter' &&
      store.typing() &&
      !(event.target instanceof HTMLButtonElement)
    ) {
      store.submit();
    } else {
      return;
    }
    event.preventDefault();
  }
}
