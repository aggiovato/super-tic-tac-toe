import {
  BOARD_SIZE,
  type Cell,
  type Fleet,
  fleetProblem,
  type FleetProblem,
  SHIP_LENGTHS,
  type ShipId,
  type ShipPlacement,
} from '@fleet/core';

/** Where a ship lands when a player taps a cell for it, or why it cannot go there. */
export type Landing =
  | { readonly ok: true; readonly fleet: Fleet }
  | { readonly ok: false; readonly problem: FleetProblem };

/**
 * Moves `ship` so that it covers `cell`, keeping its orientation (turning is the player's own
 * choice): the tapped cell as its bow first, then sliding back one cell at a time (the bow up or
 * left of it) until the ship fits on the board and touches no other. So a tap near the edge places
 * the ship ending there instead of refusing it. When no position fits, the reason given is a
 * neighbour's (`touching`, `overlap`) over the board's edge, since that is what stands in the way.
 */
export function placeCovering(fleet: Fleet, ship: ShipId, cell: Cell): Landing {
  const current = fleet.find((placement) => placement.ship === ship);
  if (!current) return { ok: false, problem: 'composition' };
  const problems: FleetProblem[] = [];
  for (let back = 0; back < SHIP_LENGTHS[ship]; back++) {
    const moved: ShipPlacement =
      current.orientation === 'h'
        ? { ...current, row: cell.row, col: cell.col - back }
        : { ...current, row: cell.row - back, col: cell.col };
    const next = fleet.map((placement) => (placement.ship === ship ? moved : placement));
    const problem = fleetProblem(next);
    if (!problem) return { ok: true, fleet: next };
    problems.push(problem);
  }
  return { ok: false, problem: problems.find((p) => p !== 'out-of-bounds') ?? 'out-of-bounds' };
}

/** How far (in cells, either way) a dragged or turned ship may land from where it was meant to go. */
export const NEAR = 2;

/**
 * Moves `ship` with its bow as close to `bow` as the rules allow, in `orientation` (its own by
 * default): `bow` itself when the ship fits there, else the nearest position within `NEAR` cells
 * that touches no other ship and stays on the board (the closest by straight-line distance; on a
 * tie, the first in reading order). So a ship dropped beside another, or turned against the edge,
 * settles in the room next to it instead of being refused. When none is near, the reason given is
 * the one at `bow` itself.
 */
export function placeNear(
  fleet: Fleet,
  ship: ShipId,
  bow: Cell,
  orientation?: ShipPlacement['orientation'],
): Landing {
  const current = fleet.find((placement) => placement.ship === ship);
  if (!current) return { ok: false, problem: 'composition' };
  const way = orientation ?? current.orientation;
  const at = (row: number, col: number): Fleet =>
    fleet.map((placement) =>
      placement.ship === ship ? { ...placement, row, col, orientation: way } : placement,
    );
  const wanted = at(bow.row, bow.col);
  const problem = fleetProblem(wanted);
  if (!problem) return { ok: true, fleet: wanted };
  let best: { fleet: Fleet; distance: number } | null = null;
  for (let row = bow.row - NEAR; row <= bow.row + NEAR; row++) {
    for (let col = bow.col - NEAR; col <= bow.col + NEAR; col++) {
      if (row < 0 || col < 0 || row >= BOARD_SIZE || col >= BOARD_SIZE) continue;
      const distance = (row - bow.row) ** 2 + (col - bow.col) ** 2;
      if (best && distance >= best.distance) continue;
      const next = at(row, col);
      if (!fleetProblem(next)) best = { fleet: next, distance };
    }
  }
  return best ? { ok: true, fleet: best.fleet } : { ok: false, problem };
}

/**
 * Turns `ship` about its middle (a carrier lying on C3–C7 stands on A5–E5) and lets it settle in
 * the nearest room that fits (`placeNear`), so turning a ship by the edge or beside another works.
 */
export function turnNear(fleet: Fleet, ship: ShipId): Landing {
  const current = fleet.find((placement) => placement.ship === ship);
  if (!current) return { ok: false, problem: 'composition' };
  const half = Math.floor(SHIP_LENGTHS[ship] / 2);
  const horizontal = current.orientation === 'h';
  const middle = horizontal
    ? { row: current.row, col: current.col + half }
    : { row: current.row + half, col: current.col };
  const bow = horizontal
    ? { row: middle.row - half, col: middle.col }
    : { row: middle.row, col: middle.col - half };
  return placeNear(fleet, ship, bow, horizontal ? 'v' : 'h');
}
