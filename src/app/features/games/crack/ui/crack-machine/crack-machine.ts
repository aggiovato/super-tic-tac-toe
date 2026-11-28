import { Component, computed, inject } from '@angular/core';
import { CrackStore } from '@crack/state';
import { Translator } from '@i18n';
import { slotsOf } from '../crack-views';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'] as const;

/** Whether a key press belongs to something else: a field, or a dialog over the game. */
function elsewhere(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || !!target.closest('input, textarea, select, dialog');
}

/**
 * The ticket machine: the blank ticket's slots (the next one in the departure's accent) and a 0–9
 * keypad closed by Borrar. Typing digits, Backspace and Enter work too, unless a field or a dialog has
 * the keyboard. A digit already on the ticket cannot go on it twice.
 */
@Component({
  selector: 'app-crack-machine',
  templateUrl: './crack-machine.html',
  styleUrl: './crack-machine.css',
  host: { '(document:keydown)': 'onKey($event)' },
})
export class CrackMachine {
  protected readonly store = inject(CrackStore);
  protected readonly t = inject(Translator).t;
  protected readonly keys = KEYS;

  protected readonly slots = computed(() =>
    slotsOf(this.store.typed(), this.store.view().length, this.store.typing()),
  );

  /** What the ticket is for: the code being set, or the guess's number out of the limit. */
  protected readonly heading = computed(() => {
    const view = this.store.view();
    const t = this.t().crack;
    if (view.phase === 'setting') return t.codeTicket;
    return t.ticketNumber(Math.min(view.guesses.length + 1, view.limit), view.limit);
  });

  protected used(key: string): boolean {
    return this.store.typed().includes(key);
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.altKey || event.ctrlKey || event.metaKey || elsewhere(event.target)) return;
    if (!this.store.typing()) return;
    if (/^[0-9]$/.test(event.key)) {
      this.store.type(event.key);
    } else if (event.key === 'Backspace') {
      this.store.erase();
    } else if (event.key === 'Enter' && !(event.target instanceof HTMLButtonElement)) {
      this.store.submit();
    } else {
      return;
    }
    event.preventDefault();
  }
}
