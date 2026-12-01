import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Translator } from '@i18n';
import { HoverCard } from '@ui';
import { AccountAvatar } from '../account-avatar/account-avatar';
import { AccountCard } from '../account-card/account-card';
import { Account } from '../account-session';
import { AccountTicket } from '../account-ticket/account-ticket';

/**
 * The account, always in sight: a pill with its avatar and alias that opens the pass, or for a
 * guest the faceless traveller and "Entrar", which opens the ticket to sign in or create one.
 * `compact` keeps only the avatar on phones (the games' masthead), the alias from 48rem.
 */
@Component({
  selector: 'app-account-button',
  imports: [AccountAvatar, AccountCard, AccountTicket, HoverCard, RouterLink],
  templateUrl: './account-button.html',
  styleUrl: './account-button.css',
  host: { '[class.compact]': 'compact()' },
})
export class AccountButton {
  protected readonly t = inject(Translator).t;
  protected readonly account = inject(Account);
  /** Only the avatar on narrow screens. */
  readonly compact = input(false);
  /** The game being played, for its figures on the card. */
  readonly gameId = input<string | null>(null);
}
