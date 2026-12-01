import { Location } from '@angular/common';
import { Component, computed, inject, resource, signal } from '@angular/core';
import { form, FormField, submit, validate } from '@angular/forms/signals';
import { Router } from '@angular/router';
import {
  Account,
  AccountApi,
  AccountAvatar,
  DeviceHistory,
  AccountTicket,
  type AccountProblem,
} from '@account';
import { Season } from '../season/season';
import { SeasonSkeleton } from '../season/season-skeleton';
import { AvatarPicker } from '../avatar-picker/avatar-picker';
import { AvatarViewer } from '../avatar-viewer/avatar-viewer';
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
    AvatarViewer,
    Backdrop,
    Button,
    FormField,
    Icon,
    Season,
    SeasonSkeleton,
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
  private readonly location = inject(Location);

  /**
   * Back to the screen the pass was opened from (a game, the launcher); opened straight from an
   * address, with nothing of the app behind it, to the launcher.
   */
  protected back(): void {
    const state = this.location.getState() as { navigationId?: number } | null;
    if ((state?.navigationId ?? 1) > 1) {
      this.location.back();
    } else {
      void this.router.navigate(['/']);
    }
  }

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

  private readonly api = inject(AccountApi);
  private readonly history = inject(DeviceHistory);
  /** The account's season, read again whenever another account signs in (its games sent first). */
  protected readonly stats = resource({
    params: () => this.account.me()?.id,
    loader: async ({ params: userId }) => {
      // The season and this device's games go at once; only new games ask for the season again.
      const [answer, synced] = await Promise.all([this.api.stats(), this.history.sync(userId)]);
      const again = synced ? await this.api.stats() : answer;
      return again.ok ? again.value : null;
    },
  });

  /** How many of the guest's games on this device the account has not taken. */
  protected readonly pending = resource({
    params: () => this.account.me()?.id,
    loader: async ({ params: userId }) => (await this.history.guestGames(userId)).length,
  });
  protected readonly importing = signal(false);
  /** What the last import said, read out once. */
  protected readonly importNote = signal('');

  /** Brings this device's games to the account, then reads the season again. */
  protected async importDevice(): Promise<void> {
    const userId = this.account.me()?.id;
    if (!userId || this.importing()) {
      return;
    }
    this.importing.set(true);
    const imported = await this.history.importGuest(userId);
    this.importing.set(false);
    const words = this.t().account.importing;
    this.importNote.set(imported === null ? words.failed : words.done(imported));
    this.pending.reload();
    this.stats.reload();
  }

  /** Whether the account has played any game yet (unknown while the season loads). */
  protected readonly hasGames = computed(() => {
    const season = this.stats.value();
    return season ? Object.keys(season.games).length > 0 : null;
  });

  /** The pass's totals over every game, and how many a room saw. */
  protected readonly totals = computed(() => {
    const games = Object.values(this.stats.value()?.games ?? {});
    const sum = (pick: (game: (typeof games)[number]) => number) =>
      games.reduce((total, game) => total + pick(game), 0);
    const played = sum((game) => game.played);
    const verified = sum((game) => game.verified);
    const words = this.t().account.stats;
    // Until the season arrives the flaps stay blank, then turn to its figures.
    const ready = this.stats.value() !== undefined;
    const digits = (n: number) => (ready ? [...String(n).padStart(2, '0')] : [' ', ' ']);
    return {
      played,
      verified,
      imported: played - verified,
      figures: [
        { label: words.played, digits: digits(played) },
        { label: words.won, digits: digits(sum((game) => game.won)) },
        { label: words.online, digits: digits(verified) },
      ],
    };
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
