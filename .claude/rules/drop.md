---
paths:
  - 'packages/game-core/src/drop/**'
  - 'src/app/features/games/drop/**'
---

# Disc Drop · rulesVersion 1

Four in a row, dressed as a hump yard: seven tracks (columns 0–6) of six places (rows 0–5, row 0
on top), cells row by row (`cell = row × 7 + column`). A move is `{ column }`: the coach rolls to
the lowest free place. X starts, players alternate. Four or more of a player's coaches in a line
(across, down, either diagonal) make a train and win at once; a full yard with no train is a draw.
Rejections, in order: `game-over`, `invalid-coordinates`, `column-full`; a rejection keeps the state.
A won status names the whole run (`line`, four or more cells in order along it).

- `@drop/core`: `initialState`, `legalMoves`, `applyMove`, `replay`, `landingRow`, `trainThrough`,
  `cellAt`. Tested in Node, with a fast-check replay invariant.
- `@drop/ai`: `chooseMove(state, { level, seed })` on a mutable `Yard` (Int8Array cells and track
  heights, played and undone in place). Beginner makes a train when it can, blocks one time in two,
  else a pick weighted to the centre; intermediate is negamax with alpha-beta four moves deep;
  advanced eight. Centre-first ordering; a leaf scores the 69 windows of four and the centre track.
  The root searches each move only as far as it could tie the best (ties come back exact), and the
  seed picks among the best. Under 200 ms a move in Node; it runs in a Worker.
- `@drop/session`: `DropSession` and `DropComputer` (a `WorkerComputer`, `computer.worker.ts`).
  `@drop/state`: `DropStore` is `withMatch` alone.
- `@drop/ui`: `/drop`, the shared `GameLayout`, `DropStatus`, `DropBoard` (one button per track,
  roving focus, 1–7 keys), `DropHowToPlay`, `DropSettings`. Players' inks as Dots and Boxes
  (`marks="ink"`). Mode and level are `Preferences.play().drop`.
