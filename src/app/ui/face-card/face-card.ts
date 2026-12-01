import { Component, input } from '@angular/core';
import { LevelBars } from '../level-bars/level-bars';
import { PlayerFace, type PlayerFaceId } from '../player-face/player-face';

/**
 * The inside of a face's card: the face large, its name (and level bars), then a line or two under
 * the tear: how it plays, and the player's record against it when there is one.
 */
@Component({
  selector: 'app-face-card',
  imports: [LevelBars, PlayerFace],
  template: `
    <div class="head">
      <app-player-face class="big" [face]="face()" />
      <p class="name">
        {{ name() }}
        @if (bars()) {
          <app-level-bars [value]="bars()" />
        }
      </p>
    </div>
    @if (note() || record()) {
      <div class="body">
        @if (note()) {
          <p>{{ note() }}</p>
        }
        @if (record()) {
          <p class="record">{{ record() }}</p>
        }
      </div>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .head {
      display: flex;
      align-items: center;
      gap: var(--spacing-stack);
    }
    .big {
      width: 4rem;
      height: 4rem;
    }
    .name {
      display: inline-flex;
      align-items: center;
      gap: 0.4em;
      margin: 0;
      color: var(--color-fg-strong);
      font-size: var(--text-body);
      font-weight: 600;
    }
    .body {
      margin: var(--spacing-stack) calc(-1 * var(--spacing-stack)) 0;
      padding: var(--spacing-stack-tight) var(--spacing-stack) 0;
      border-top: var(--border-line) dashed var(--color-surface-raised);
    }
    p {
      margin: 0;
    }
    .record {
      margin-top: calc(var(--spacing) * 1);
      color: var(--color-fg-strong);
      font-weight: 600;
    }
  `,
})
export class FaceCard {
  readonly face = input.required<PlayerFaceId>();
  readonly name = input.required<string>();
  readonly bars = input(0);
  /** How it plays. */
  readonly note = input('');
  /** The player's record against it, in words. */
  readonly record = input('');
}
