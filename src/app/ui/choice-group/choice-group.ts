import { Component, input, output } from '@angular/core';
import { Choice } from '../choice/choice';
import { LevelBars } from '../level-bars/level-bars';
import { PlayerFace } from '../player-face/player-face';
import { HoverCard } from '../hover-card/hover-card';
import { FaceCard } from '../face-card/face-card';
import { NgTemplateOutlet } from '@angular/common';
import type { ChoiceOption } from './choice-option.model';

/**
 * A titled set of radios: one option of `options` is `selected`; picking another emits `chosen`.
 * `segmented` lays short options side by side on one track; the radios stay native underneath.
 */
@Component({
  selector: 'app-choice-group',
  imports: [NgTemplateOutlet, HoverCard, FaceCard, Choice, LevelBars, PlayerFace],
  templateUrl: './choice-group.html',
  styleUrl: './choice-group.css',
})
export class ChoiceGroup<T extends string> {
  readonly legend = input.required<string>();
  /** Radio group name, unique on the page. */
  readonly name = input.required<string>();
  readonly options = input.required<readonly ChoiceOption<T>[]>();
  readonly selected = input.required<T>();
  readonly layout = input<'list' | 'segmented'>('list');

  readonly chosen = output<T>();
}
