import { Component, computed, inject, linkedSignal, untracked } from '@angular/core';
import { CrackStore } from '@crack/state';
import { Translator } from '@i18n';
import { CrackTicket } from '../crack-ticket/crack-ticket';
import { ticketsOf } from '../crack-views';

/**
 * The roll of tickets tried, newest on top, under the code's stub while the game goes on: this
 * player's own code, or the sealed one they are cracking (once over, the departure row shows it).
 */
@Component({
  selector: 'app-crack-roll',
  imports: [CrackTicket],
  templateUrl: './crack-roll.html',
  styleUrl: './crack-roll.css',
})
export class CrackRoll {
  protected readonly store = inject(CrackStore);
  protected readonly t = inject(Translator).t;

  /** Guesses on the roll when it appeared, or when a new game began: shown without motion. */
  private readonly settled = linkedSignal({
    source: this.store.id,
    computation: () => untracked(() => this.store.view().guesses.length),
  });

  protected readonly tickets = computed(() =>
    ticketsOf(this.store.view(), this.t(), this.settled(), this.store.helpCode()),
  );

  /** The stub's digits: the code when this screen may show it, sealed slots otherwise. */
  protected readonly stub = computed((): readonly (string | null)[] => {
    const code = this.store.shownCode();
    return code ? [...code] : Array.from({ length: this.store.view().length }, () => null);
  });

  protected readonly stubLabel = computed((): string => {
    const t = this.t().crack;
    return this.store.shownCode() ? t.yourCode : t.sealed;
  });
}
