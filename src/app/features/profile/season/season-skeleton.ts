import { Component, inject, input } from '@angular/core';
import { Translator } from '@i18n';

/**
 * The season's outline in dashed lines, where its figures and games will go: while they load (a
 * slow pulse, still under reduced motion) and before any game (with a line saying what comes).
 */
@Component({
  selector: 'app-season-skeleton',
  template: `
    <div class="shape" [class.loading]="loading()" [attr.aria-busy]="loading()">
      <p class="heading">{{ t().account.stats.byGame }}</p>
      <div class="pills" aria-hidden="true">
        <span class="pill"></span><span class="pill"></span><span class="pill short"></span>
      </div>
      <div class="figures" aria-hidden="true">
        @for (n of four; track n) {
          <span class="figure"></span>
        }
      </div>
      <div class="rows" aria-hidden="true">
        @for (n of three; track n) {
          <span class="row"><span class="face"></span><span class="line"></span></span>
        }
      </div>
      <p class="note" role="status">
        {{ loading() ? t().account.stats.loading : t().account.stats.empty }}
      </p>
    </div>
  `,
  styleUrl: './season-skeleton.css',
})
export class SeasonSkeleton {
  protected readonly t = inject(Translator).t;
  readonly loading = input(false);
  protected readonly four = [0, 1, 2, 3];
  protected readonly three = [0, 1, 2];
}
