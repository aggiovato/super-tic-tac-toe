import { Component, computed, DestroyRef, inject, output, signal, viewChild } from '@angular/core';
import { form, FormField, submit, validate } from '@angular/forms/signals';
import { Translator } from '@i18n';
import { isAlias, isEmailAddress } from '@protocol';
import { Button, ChoiceGroup, type ChoiceOption, Ticket, TicketHead } from '@ui';
import { Account } from '../account-session';
import type { AccountProblem } from '../account.model';

/** The ticket's two ways in. */
export type AccountMode = 'sign-in' | 'sign-up';

/** Seconds before the same link can be asked for again. */
const RESEND_SECONDS = 60;

/**
 * The ticket to sign in or create an account, over the page that opened it. Signing in: the
 * passkey first (the one Apricot action), or a link by email. Creating: an alias and an email,
 * then the device saves a passkey; on a device without them, or when the player closes the
 * passkey dialog, a link creates the account instead. Emits `signedIn` and closes once done.
 */
@Component({
  selector: 'app-account-ticket',
  imports: [TicketHead, Button, ChoiceGroup, FormField, Ticket],
  templateUrl: './account-ticket.html',
  styleUrl: './account-ticket.css',
})
export class AccountTicket {
  private readonly translator = inject(Translator);
  protected readonly t = this.translator.t;
  private readonly account = inject(Account);
  private readonly ticket = viewChild.required(Ticket);

  readonly signedIn = output();

  protected readonly mode = signal<AccountMode>('sign-up');
  protected readonly modes = computed<readonly ChoiceOption<AccountMode>[]>(() => [
    { value: 'sign-up', label: this.t().account.signUp },
    { value: 'sign-in', label: this.t().account.signIn },
  ]);
  protected readonly busy = signal(false);
  protected readonly problem = signal<AccountProblem | null>(null);
  /** Where the last link went; the ticket then says so and offers it again after a while. */
  protected readonly sentTo = signal<string | null>(null);
  protected readonly wait = signal(0);
  private timer: ReturnType<typeof setInterval> | undefined;

  private readonly model = signal({ alias: '', email: '' });
  protected readonly fields = form(this.model, (path) => {
    validate(path.alias, ({ value }) => (isAlias(value()) ? undefined : { kind: 'alias' }));
    validate(path.email, ({ value }) => (isEmailAddress(value()) ? undefined : { kind: 'email' }));
  });

  /** The problem in the player's words; cancelled and no-passkey come with the link offer. */
  protected readonly message = computed(() => {
    const problem = this.problem();
    const words = this.t().account;
    if (!problem) return null;
    if (problem === 'cancelled') return words.cancelled;
    if (problem === 'no-passkey') return words.noPasskey;
    return words.errors[problem];
  });
  /** Creating, the passkey was not saved: the link is offered to create the account instead. */
  protected readonly offerLink = computed(
    () =>
      this.mode() === 'sign-up' &&
      (this.problem() === 'cancelled' || this.problem() === 'no-passkey'),
  );

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  open(mode: AccountMode): void {
    this.choose(mode);
    this.ticket().open();
  }

  protected close(): void {
    this.ticket().close();
  }

  protected choose(mode: AccountMode): void {
    this.mode.set(mode);
    this.problem.set(null);
    this.sentTo.set(null);
  }

  protected signIn(): Promise<void> {
    return this.run(() => this.account.signIn());
  }

  /** Creating: the alias and the email checked, then the device's passkey. */
  protected create(event?: Event): void {
    event?.preventDefault();
    void submit(this.fields, async () => {
      const { alias, email } = this.model();
      await this.run(() => this.account.signUp(alias, email.trim()));
      // No passkey on this device: the link creates the account at once.
      if (this.problem() === 'no-passkey') {
        await this.link();
      }
    });
  }

  /** A link by email: to sign in, or (creating) to create the account with the alias. */
  protected sendLink(event?: Event): void {
    event?.preventDefault();
    const field = this.fields.email;
    field().markAsTouched();
    if (field().invalid() || (this.mode() === 'sign-up' && this.fields.alias().invalid())) {
      this.fields.alias().markAsTouched();
      return;
    }
    void this.link();
  }

  private async link(): Promise<void> {
    const { alias, email } = this.model();
    const to = email.trim();
    this.busy.set(true);
    const result = await this.account.sendLink(
      to,
      this.translator.lang(),
      this.mode() === 'sign-up' ? alias : undefined,
    );
    this.busy.set(false);
    this.problem.set(result.ok ? null : result.problem);
    if (result.ok) {
      this.sentTo.set(to);
      this.countdown();
    }
  }

  private async run(
    action: () => Promise<{ ok: boolean; problem?: AccountProblem }>,
  ): Promise<void> {
    this.busy.set(true);
    this.problem.set(null);
    const result = await action();
    this.busy.set(false);
    if (result.ok) {
      this.close();
      this.signedIn.emit();
    } else {
      this.problem.set(result.problem ?? 'unavailable');
    }
  }

  private countdown(): void {
    clearInterval(this.timer);
    this.wait.set(RESEND_SECONDS);
    this.timer = setInterval(() => {
      this.wait.update((left) => Math.max(0, left - 1));
      if (this.wait() === 0) clearInterval(this.timer);
    }, 1000);
  }
}
