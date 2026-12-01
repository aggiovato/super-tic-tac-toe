import { Component, computed, inject, signal } from '@angular/core';
import { form, FormField, submit, validate } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import { Account, AccountAvatar, AccountTicket, type AccountProblem } from '@account';
import { AvatarPicker } from '../avatar-picker/avatar-picker';
import { Translator } from '@i18n';
import { isAlias } from '@protocol';
import { Backdrop, Button, Icon, SplitFlap } from '@ui';

/**
 * The profile (`/account`), the season pass: the alias on its own ticket with the month it joined
 * and the email's state; under it, the account's management (a new alias, signing out, deleting
 * the account after typing its alias). Stats per game and the latest results join the pass with
 * the results' API. A guest gets the way to sign in instead.
 */
@Component({
  selector: 'app-profile-page',
  imports: [
    AccountAvatar,
    AccountTicket,
    AvatarPicker,
    Backdrop,
    Button,
    FormField,
    Icon,
    RouterLink,
    SplitFlap,
  ],
  templateUrl: './profile-page.html',
  styleUrl: './profile-page.css',
})
export class ProfilePage {
  private readonly translator = inject(Translator);
  protected readonly t = this.translator.t;
  protected readonly account = inject(Account);
  private readonly router = inject(Router);

  /** The alias in split-flap tiles, as the departure board would spell it. */
  protected readonly flaps = computed(() => [...(this.account.me()?.alias.toUpperCase() ?? '')]);
  protected readonly since = computed(() => {
    const me = this.account.me();
    if (!me) return '';
    const month = new Intl.DateTimeFormat(this.translator.lang(), {
      month: 'short',
      year: 'numeric',
    });
    return this.t().account.since(month.format(me.createdAt));
  });

  private readonly renameModel = signal({ alias: '' });
  protected readonly renameForm = form(this.renameModel, (path) => {
    validate(path.alias, ({ value }) => (isAlias(value()) ? undefined : { kind: 'alias' }));
  });
  protected readonly renameProblem = signal<AccountProblem | null>(null);
  protected readonly renamed = signal(false);

  /** Deleting asks for the alias, typed: the button works only once it matches. */
  protected readonly confirming = signal(false);
  protected readonly typed = signal('');
  protected readonly canRemove = computed(
    () => this.typed().trim().toLowerCase() === this.account.me()?.alias.toLowerCase(),
  );

  protected rename(event: Event): void {
    event.preventDefault();
    this.renamed.set(false);
    void submit(this.renameForm, async () => {
      const result = await this.account.rename(this.renameModel().alias);
      this.renameProblem.set(result.ok ? null : result.problem);
      this.renamed.set(result.ok);
      if (result.ok) this.renameModel.set({ alias: '' });
    });
  }

  protected async signOut(): Promise<void> {
    await this.account.signOut();
    await this.router.navigate(['/']);
  }

  protected async remove(): Promise<void> {
    if ((await this.account.remove()).ok) {
      await this.router.navigate(['/']);
    }
  }

  protected onTyped(event: Event): void {
    this.typed.set((event.target as HTMLInputElement).value);
  }
}
