import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Account, type AccountProblem } from '@account';
import { Translator } from '@i18n';
import { Backdrop, Button } from '@ui';

/**
 * Where an emailed link lands (`/account/link?token=…`): it opens the link once, then goes to the
 * profile in place of this page; a link used or expired says so and leads home.
 */
@Component({
  selector: 'app-link-page',
  imports: [Backdrop, Button, RouterLink],
  template: `
    <app-backdrop />
    <main class="page">
      @if (problem(); as problem) {
        <p class="note" role="alert">{{ words().errors[problem] ?? words().errors.unavailable }}</p>
        <a app-button="secondary" routerLink="/">{{ words().home }}</a>
      } @else {
        <p class="note" role="status">{{ words().opening }}</p>
      }
    </main>
  `,
  styles: `
    .page {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: var(--spacing-stack);
      min-height: 100dvh;
      padding: var(--spacing-gutter);
      text-align: center;
    }
    .note {
      margin: 0;
      color: var(--color-fg-strong);
      font-size: var(--text-body);
    }
  `,
})
export class LinkPage {
  private readonly t = inject(Translator).t;
  protected readonly words = computed(() => this.t().account);
  protected readonly problem = signal<Exclude<AccountProblem, 'cancelled' | 'no-passkey'> | null>(
    null,
  );

  constructor() {
    const token = inject(ActivatedRoute).snapshot.queryParamMap.get('token') ?? '';
    const router = inject(Router);
    void inject(Account)
      .openLink(token)
      .then((result) => {
        if (result.ok) {
          void router.navigate(['/account'], { replaceUrl: true });
        } else {
          this.problem.set(
            result.problem === 'cancelled' || result.problem === 'no-passkey'
              ? 'unavailable'
              : result.problem,
          );
        }
      });
  }
}
