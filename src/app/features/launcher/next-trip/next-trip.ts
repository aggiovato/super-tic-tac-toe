import { NgComponentOutlet } from '@angular/common';
import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Translator } from '@i18n';
import { GAME_PREVIEWS } from '@library';
import type { RememberedRoom } from '@online';
import { Button, SplitFlap } from '@ui';
import type { Trip } from '../launcher.model';

/**
 * The launcher's ticket: the next trip (the last game to resume, or the main game the first time)
 * above its perforation, as the game's scene, its name, who plays and the series' score in
 * split-flap digits; below it the one primary action, with a room this device holds a seat in as
 * the quiet way back to it.
 */
@Component({
  selector: 'app-next-trip',
  imports: [NgComponentOutlet, RouterLink, Button, SplitFlap],
  templateUrl: './next-trip.html',
  styleUrl: './next-trip.css',
})
export class NextTrip {
  protected readonly t = inject(Translator).t;

  readonly trip = input.required<Trip>();
  /** The latest room this device holds a seat in, if any. */
  readonly room = input<RememberedRoom | null>(null);

  private readonly previews = inject(GAME_PREVIEWS);
  /** The game's scene from the library, framed square. */
  protected readonly scene = computed(() => this.previews[this.trip().gameId]);
  protected readonly square = { square: true };

  protected readonly name = computed(() => this.t().games[this.trip().gameId]);
  protected readonly action = computed(() =>
    this.trip().kind === 'resume' ? this.t().launcher.resume : this.t().launcher.play,
  );

  /** One line under the name: who plays (two people, or the computer at its level), or the blurb. */
  protected readonly line = computed(() => {
    const trip = this.trip();
    const t = this.t();
    if (trip.kind === 'first') {
      return t.library.blurbs[trip.gameId];
    }
    return trip.computer
      ? `${t.settings.modes.computer} · ${t.opponents[trip.computer]}`
      : t.settings.modes.local;
  });

  /** The series' score once anything has been played in it: read whole, shown as flap digits. */
  protected readonly score = computed(() => {
    const trip = this.trip();
    if (trip.kind === 'first') {
      return null;
    }
    const [first, second] = trip.wins;
    if (first + second + trip.draws === 0) {
      return null;
    }
    return {
      text: this.t().launcher.score(first, second, trip.draws),
      first: [...String(first)],
      second: [...String(second)],
      draws: trip.draws ? `${this.t().draws} ${trip.draws}` : null,
    };
  });

  protected readonly badge = computed(() => {
    const trip = this.trip();
    if (trip.kind === 'first') {
      return null;
    }
    return trip.status === 'over'
      ? this.t().launcher.over
      : trip.status === 'playing'
        ? this.t().library.playing
        : null;
  });

  protected readonly roomLink = computed(() => {
    const room = this.room();
    return room ? ['/', room.gameId, 'online', room.roomId] : null;
  });
}
