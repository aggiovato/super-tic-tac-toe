import { Component, computed, DOCUMENT, inject, linkedSignal, signal } from '@angular/core';
import {
  BOARD_SIZE,
  type Fleet,
  type FleetProblem,
  randomFleet,
  shipAt,
  type ShipId,
} from '@fleet/core';
import { FleetStore } from '@fleet/state';
import { Translator } from '@i18n';
import { createRandom } from '@tictac';
import { Button } from '@ui';
import { placeCovering, placeNear, turnNear } from '../fleet-placing';
import { overlay, waterCells } from '../fleet-views';
import { FleetWaters } from '../fleet-waters/fleet-waters';

/** Mixed into the game's seed so the person's first fleet is not the computer's. */
const PERSON_SALT = 0x5bd1e995;
/** Distance in px a press must travel before it drags, so a tap still picks the ship. */
const SLOP = 8;

/** A ship held by a finger or the mouse: which, and which of its cells was grabbed. */
interface Hold {
  readonly ship: ShipId;
  /** The grabbed cell's place along the ship, counted from its bow. */
  readonly along: number;
  readonly pointer: number;
  readonly x: number;
  readonly y: number;
  moved: boolean;
}

/**
 * The quick placement: the fleet arrives placed at random. A ship can be dragged (finger or mouse)
 * to where it should go, and settles in the nearest room that fits (`placeNear`). A tap on a ship
 * picks it; a tap on the water moves it there, its bow on the cell or slid back from the edge so it
 * ends there (`placeCovering`). Turn rotates it about its middle, settling nearby if it does not fit
 * as it stands (`turnNear`); Shuffle deals a new fleet, Confirm places it. By keyboard: arrows move
 * over the board, Enter picks or moves, R turns. A move that breaks a rule is not made, and the
 * sentence under the board says why.
 */
@Component({
  selector: 'app-fleet-placement',
  imports: [Button, FleetWaters],
  templateUrl: './fleet-placement.html',
  styleUrl: './fleet-placement.css',
  // R turns the chosen ship wherever focus is in the placement.
  host: { '(keydown)': 'onKey($event)' },
})
export class FleetPlacement {
  protected readonly store = inject(FleetStore);
  protected readonly t = inject(Translator).t;
  private readonly document = inject(DOCUMENT);

  /** The fleet being arranged: a new random one with every game (the same after a reload). */
  protected readonly draft = linkedSignal<string, Fleet>({
    source: () => this.store.id(),
    computation: () => randomFleet(createRandom((this.store.seed() ^ PERSON_SALT) >>> 0)),
  });
  protected readonly selected = signal<ShipId | null>('carrier');
  protected readonly problem = signal<FleetProblem | null>(null);
  /** Where the dragged ship would land if dropped now: shown in place of the draft. */
  protected readonly preview = signal<Fleet | null>(null);
  private hold: Hold | null = null;
  /** A drag just ended: the click its release may fire is not a tap. */
  private dropped = false;

  /** Placed already: the fleet waits for the rival's, and can no longer change. */
  protected readonly placed = computed(() => this.store.view().placed[this.store.me()]);
  private readonly shown = computed(
    () => this.store.view().fleets[this.store.me()] ?? this.preview() ?? this.draft(),
  );

  /** The board, with the water around each ship: where no other ship may be placed. */
  protected readonly cells = computed(() =>
    waterCells(this.t(), { fleet: this.shown(), shots: [], rims: true }),
  );
  protected readonly ships = computed(() =>
    this.shown().map((ship) => overlay(ship, !this.placed() && ship.ship === this.selected())),
  );

  protected pick(index: number): void {
    if (this.placed() || this.dropped) return;
    const cell = { row: Math.floor(index / BOARD_SIZE), col: index % BOARD_SIZE };
    const ship = shipAt(this.draft(), cell);
    if (ship) {
      this.selected.set(ship.ship);
      this.problem.set(null);
      return;
    }
    const chosen = this.selected();
    if (!chosen) return;
    // The ship goes where the player taps, sliding back from the edge if it would not fit.
    const landing = placeCovering(this.draft(), chosen, cell);
    this.problem.set(landing.ok ? null : landing.problem);
    if (landing.ok) this.draft.set(landing.fleet);
  }

  protected rotate(): void {
    const chosen = this.selected();
    if (!chosen || this.placed()) return;
    const landing = turnNear(this.draft(), chosen);
    this.problem.set(landing.ok ? null : landing.problem);
    if (landing.ok) this.draft.set(landing.fleet);
  }

  /** A press on a ship holds it; it drags once the pointer travels past the slop. */
  protected grab(event: PointerEvent): void {
    if (this.placed() || !event.isPrimary || event.button !== 0) return;
    const cell = this.cellAt(event);
    const ship = cell && shipAt(this.draft(), cell);
    if (!cell || !ship) return;
    const along = ship.orientation === 'h' ? cell.col - ship.col : cell.row - ship.row;
    this.hold = {
      ship: ship.ship,
      along,
      pointer: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
    };
  }

  protected drag(event: PointerEvent): void {
    const hold = this.hold;
    if (hold?.pointer !== event.pointerId) return;
    if (!hold.moved) {
      if (Math.hypot(event.clientX - hold.x, event.clientY - hold.y) < SLOP) return;
      hold.moved = true;
      (event.currentTarget as HTMLElement).setPointerCapture(event.pointerId);
      this.selected.set(hold.ship);
      this.problem.set(null);
    }
    const cell = this.cellAt(event);
    if (!cell) return;
    const way = this.draft().find((p) => p.ship === hold.ship)?.orientation;
    const bow =
      way === 'h'
        ? { row: cell.row, col: cell.col - hold.along }
        : { row: cell.row - hold.along, col: cell.col };
    const landing = placeNear(this.draft(), hold.ship, bow);
    if (landing.ok) this.preview.set(landing.fleet);
  }

  /** Releasing a dragged ship leaves it where it was last shown. */
  protected drop(event: PointerEvent): void {
    if (this.hold?.pointer !== event.pointerId) return;
    const moved = this.hold.moved;
    const landed = this.preview();
    this.cancelDrag();
    if (!moved) return;
    if (landed) this.draft.set(landed);
    // The release's click (on the cell under it) must not move the ship again.
    this.dropped = true;
    setTimeout(() => (this.dropped = false));
  }

  protected cancelDrag(): void {
    this.hold = null;
    this.preview.set(null);
  }

  protected shuffle(): void {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
    this.draft.set(randomFleet(createRandom(seed)));
    this.problem.set(null);
  }

  protected confirm(): void {
    this.store.play({ kind: 'place', player: this.store.me(), fleet: this.draft() });
  }

  protected onKey(event: KeyboardEvent): void {
    if (event.key === 'r' || event.key === 'R') {
      event.preventDefault();
      this.rotate();
    }
  }

  /** The board's cell under the pointer, if any. */
  private cellAt(event: PointerEvent): { row: number; col: number } | null {
    const target = this.document.elementFromPoint(event.clientX, event.clientY);
    const index = Number(target?.closest<HTMLElement>('[data-cell]')?.dataset['cell'] ?? NaN);
    if (Number.isNaN(index)) return null;
    return { row: Math.floor(index / BOARD_SIZE), col: index % BOARD_SIZE };
  }
}
