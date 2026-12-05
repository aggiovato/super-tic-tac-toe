import {
  Component,
  computed,
  ElementRef,
  inject,
  linkedSignal,
  signal,
  untracked,
} from '@angular/core';
import { cellAt, COLUMNS, landingRow, type Player, ROWS } from '@drop/core';
import { DropStore } from '@drop/state';
import { Translator } from '@i18n';
import { Preferences } from '@preferences';
import { clampSegment, overshoot, type Segment, SplitFlap, StrikeLine } from '@ui';

interface TrackView {
  readonly column: number;
  /** The flap number over the track, from 1. */
  readonly number: string;
  readonly full: boolean;
  /** The person may drop a coach here now. */
  readonly legal: boolean;
  readonly label: string;
}

interface CoachView {
  readonly cell: number;
  readonly column: number;
  readonly row: number;
  readonly owner: Player;
  /** Rolled in since the yard appeared: it falls (a restored game shows still). */
  readonly fresh: boolean;
  readonly last: boolean;
  /** Part of the winning train. */
  readonly train: boolean;
}

/** Arrow keys move along the tracks, without wrapping; Home and End jump to the first and last. */
const STEPS: Readonly<Record<string, (column: number) => number>> = {
  ArrowRight: (column) => Math.min(COLUMNS - 1, column + 1),
  ArrowLeft: (column) => Math.max(0, column - 1),
  Home: () => 0,
  End: () => COLUMNS - 1,
};

/** The centre of a place, in percent of the places' area. */
const centreOf = (cell: number): { x: number; y: number } => ({
  x: ((cell % COLUMNS) + 0.5) * (100 / COLUMNS),
  y: (Math.floor(cell / COLUMNS) + 0.5) * (100 / ROWS),
});

/**
 * Disc Drop's yard: seven numbered tracks of six punched places on one platform, closed below by
 * the buffers. Each track is one button from its number to the buffers (a finger has the whole
 * column), one in the tab order: arrows move, Home and End jump, 1–7 pick a track, Enter and Space
 * drop. Under the pointer or the focus the track's number is ringed in Chalk and a dotted Chalk
 * coach shows where one would come to rest. A coach dropped here falls down its track and bumps
 * the buffers; the winning train is struck through in Apricot and the yard flashes, as every win
 * of the family.
 */
@Component({
  selector: 'app-drop-board',
  imports: [SplitFlap, StrikeLine],
  templateUrl: './drop-board.html',
  styleUrl: './drop-board.css',
})
export class DropBoard {
  protected readonly store = inject(DropStore);
  protected readonly t = inject(Translator).t;
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly reducedMotion = inject(Preferences).reducedMotion;

  /** Moves already on the yard when it appeared, or when a new game began: shown without motion. */
  private readonly settled = linkedSignal({
    source: () => this.store.id(),
    computation: () => untracked(() => this.store.game().moves.length),
  });

  protected readonly places = Array.from({ length: COLUMNS * ROWS }, (_, cell) => cell);

  protected readonly tracks = computed((): readonly TrackView[] => {
    const { cells } = this.store.game();
    return Array.from({ length: COLUMNS }, (_, column) => {
      const coaches = Array.from({ length: ROWS }, (__, row) => cells[cellAt(row, column)]).filter(
        (mark) => mark !== null,
      ).length;
      const full = coaches === ROWS;
      return {
        column,
        number: String(column + 1),
        full,
        legal: this.store.isLegal({ column }),
        label: this.t().drop.track(column + 1, coaches, full),
      };
    });
  });

  protected readonly coaches = computed((): readonly CoachView[] => {
    const game = this.store.game();
    const settled = this.settled();
    // The coach each move rolled in, in order: the n-th coach down a track rests n places up.
    const heights = new Array<number>(COLUMNS).fill(0);
    const train = new Set(game.status.kind === 'won' ? game.status.line : []);
    return game.moves.map((move, index) => {
      const row = ROWS - 1 - heights[move.column];
      heights[move.column]++;
      const cell = cellAt(row, move.column);
      return {
        cell,
        column: move.column,
        row,
        owner: game.cells[cell] ?? 'X',
        fresh: index >= settled,
        last: index === game.moves.length - 1,
        train: train.has(cell),
      };
    });
  });

  /** The track under the pointer, or holding the focus: its number ringed, its ghost coach shown. */
  protected readonly hovered = signal<number | null>(null);
  protected readonly focused = signal<number | null>(null);
  protected readonly aimed = computed(() => this.hovered() ?? this.focused());

  /** Where a coach down the aimed track would rest, while the person may drop one there. */
  protected readonly ghost = computed((): { row: number; column: number } | null => {
    const column = this.aimed();
    if (column === null || !this.store.isLegal({ column })) {
      return null;
    }
    const row = landingRow(this.store.game().cells, column);
    return row < 0 ? null : { row, column };
  });

  /** The winning train, through the centres of its end coaches. */
  protected readonly strike = computed((): Segment | null => {
    const status = this.store.game().status;
    if (status.kind !== 'won') {
      return null;
    }
    const line = status.line;
    return clampSegment(overshoot(centreOf(line[0]), centreOf(line.at(-1)!), 0.12));
  });

  protected readonly won = computed(() => this.store.game().status.kind === 'won');

  /** A win made here, motion allowed: the yard flashes three times as the train is struck. */
  protected readonly celebrate = computed(
    () => this.won() && this.store.game().moves.length > this.settled() && !this.reducedMotion(),
  );

  /** The track in the tab order: the last one played, or the centre. */
  protected readonly roving = linkedSignal(() => this.store.lastMove()?.column ?? 3);

  protected play(column: number): void {
    this.roving.set(column);
    this.store.play({ column });
  }

  protected onKey(event: KeyboardEvent): void {
    const digit = Number(event.key);
    const step = STEPS[event.key];
    let column: number;
    if (Number.isInteger(digit) && digit >= 1 && digit <= COLUMNS) {
      column = digit - 1;
    } else if (step) {
      column = step(this.roving());
    } else {
      return;
    }
    event.preventDefault();
    this.roving.set(column);
    this.host.nativeElement.querySelector<HTMLElement>(`[data-roving="${column}"]`)?.focus();
  }

  /** Only the keyboard's focus aims a track: a tap or click drops at once, leaving no ring. */
  protected onFocus(event: FocusEvent, column: number): void {
    if ((event.target as HTMLElement).matches(':focus-visible')) {
      this.focused.set(column);
    }
  }

  /** Only a pointer that hovers (a mouse) previews: a finger's tap drops at once. */
  protected enter(event: PointerEvent, column: number): void {
    if (event.pointerType === 'mouse') {
      this.hovered.set(column);
    }
  }
}
