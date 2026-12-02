import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Translator } from '@i18n';
import { Button } from '@ui';
import { OnlineRoom } from '../online-room';
import { roomNote } from '../room-note';

/**
 * The room, in the masthead of an online game: a quiet link with one presence dot (signal green
 * with a halo while both players are connected, a ring otherwise) to your rooms, the screen that
 * lists every room this device holds a seat in. Its name carries the room's note for screen
 * readers; what needs acting on (the link to pass on, a problem, a room left) shows in the page
 * itself, under the score. Renders nothing on a local game.
 */
@Component({
  selector: 'app-online-room-button',
  imports: [Button, RouterLink],
  templateUrl: './online-room-button.html',
  styleUrl: './online-room-button.css',
})
export class OnlineRoomButton {
  protected readonly room = inject(OnlineRoom, { optional: true });
  protected readonly t = inject(Translator).t;

  /** What the room says, for the link's name: null while all is well. */
  protected readonly note = computed(() =>
    this.room ? roomNote(this.room, this.t().online) : null,
  );
  protected readonly allWell = computed(() => !!this.room && this.note() === null);
}
