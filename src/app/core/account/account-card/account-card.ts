import { Component, computed, inject, input, resource } from '@angular/core';
import { Translator } from '@i18n';
import { AccountApi } from '../account-api';
import { AccountAvatar } from '../account-avatar/account-avatar';
import { Account } from '../account-session';

/**
 * The account's card, under the mouse on its avatar: the avatar large, the alias, which traveller
 * it wears and since when; under the tear the season's totals and, in a game, that game's figures
 * (read when the card opens). A guest's says what an account would add.
 */
@Component({
  selector: 'app-account-card',
  imports: [AccountAvatar],
  templateUrl: './account-card.html',
  styleUrl: './account-card.css',
})
export class AccountCard {
  private readonly translator = inject(Translator);
  protected readonly t = this.translator.t;
  protected readonly account = inject(Account);
  private readonly api = inject(AccountApi);
  /** The card is shown: the season is read then, once per opening. */
  readonly active = input(false);
  /** The game being played, if any: its figures and name. */
  readonly gameId = input<string | null>(null);

  protected readonly season = resource({
    params: () => (this.active() && this.account.me() ? this.account.me()?.id : undefined),
    loader: async () => {
      const answer = await this.api.stats();
      return answer.ok ? answer.value : null;
    },
  });

  protected readonly since = computed(() => {
    const me = this.account.me();
    if (!me) return '';
    const month = new Intl.DateTimeFormat(this.translator.lang(), {
      month: 'short',
      year: 'numeric',
    });
    return this.t().account.since(month.format(me.createdAt));
  });

  protected readonly lines = computed((): readonly string[] => {
    const season = this.season.value();
    if (!season) return [];
    const games = Object.values(season.games);
    const sum = (pick: (game: (typeof games)[number]) => number) =>
      games.reduce((total, game) => total + pick(game), 0);
    const card = this.t().account.card;
    const lines = [
      card.totals(
        sum((g) => g.played),
        sum((g) => g.won),
        sum((g) => g.verified),
      ),
    ];
    const id = this.gameId();
    if (id) {
      const here = season.games[id];
      const name = (this.t().games as Record<string, string>)[id] ?? id;
      lines.push(card.inGame(name, here?.played ?? 0, here?.won ?? 0));
    }
    return lines;
  });
}
