---
paths:
  - 'packages/game-core/src/crack/**'
  - 'src/app/features/games/crack/**'
---

# Code Crack · rulesVersion 1 (first version)

Shown as "Code Crack" (mark CC); id, folder and alias prefix `crack`. Bulls and cows in the family's
world: the code is a train, each digit a passenger and its place its seat. A clue counts `seats`
(ASIENTO / SEAT: a digit in its place) and `coaches` (VAGÓN / COACH: on the train, another seat).

- A code is `length` distinct digits as text, a leading zero allowed (`'0193'`). `length` is the
  game's `variant` (`'3'`, `'4'`, `'5'`; empty or unknown is 4: `lengthOfVariant`). The catalog
  lists `['4', '3', '5']`. Between people (and online) the breaker has `limitOf(length)` =
  2·length + 2 guesses (8, 10, 12). Against the computer the guesses go by its level,
  `computerLimitOf(length, level)` = 2·length − 1 + level (3 digits: 5, 6, 7; 4: 7, 8, 9; 5: 9,
  10, 11), carried in the variant after a slash (`'4/9'`: `computerVariantOf`, read back by
  `lengthOfVariant` and `limitOfVariant`), so every replay (saves, undo, the Worker, each view)
  agrees; a variant without one (every game saved before) keeps the usual limit.
- One half per game: O (`SETTER`) sets the code first, then X (`BREAKER`) guesses. Moves:
  `{ kind: 'set', code }` and `{ kind: 'guess', code }`, each by the player to move (no `mayMove`
  or `moverOf`). A guess that cracks the code wins for X; the last guess spent without cracking it
  wins for O. No draws. Between people the symbols swap on each rematch, and so do the roles.
  Against the computer it always sets the code and the person always cracks it: the catalog's
  `rules.againstComputer` (`fixedSides`, and `variant` for the limit) keeps the person on X.
- Rejections, in order: `game-over`; for a setting `already-set`, `invalid-code`; for a guess
  `setting`, `pending` (a view only), `invalid-code`, `already-guessed`. A rejection keeps the state.
  `phase` is `setting` → `guessing` → `over`. `legalMoves` lists every fresh guess while guessing
  (up to 30240), none while setting.
- Hidden information: the whole game (`viewer` null) holds the code; the setter's view holds it
  too; the breaker's view has `code` null and `set` true until the end. `redactMoves(state,
viewer)` sends every guess with its `clue`, and the setting with its code to the setter (to both
  once over). A view keeps the clues it was given; a guess of its own without one is `pending`
  until the room answers. The whole game stores bare guesses.
- The catalog declares `hidden` and, unlike Ship Sink, `modes: ['local', 'computer']`: on one device
  only the setter's code is secret, typed before a pass-the-phone curtain. Its `hidden` says
  `undo: true`: against the computer at its first level a guess may be taken back, as in every
  game there (its clue was already read; Ship Sink keeps no undo).
- Fixtures (`@crack/core/testing`): `play('0193', '0123 4567')` sets the code (its length is the
  game's) and makes the guesses, failing on the first refusal; `CODE`, `OPENING`, `MISSES`.

- `@crack/ai`: `chooseMove(view, { level, seed })` reads only the computer's view (throws on a
  whole game). As the setter it sets `randomCode(length, seed)`; as the breaker it guesses, and is
  null while its last guess is pending, out of turn or once over.
  - Beginner: anything its last `BEGINNER_MEMORY` (3) clues allow.
  - Intermediate: a random code every clue allows.
  - Advanced: the guess whose clue leaves the fewest candidates on average (sum of squared group
    sizes; a candidate on a tie), from every code under `WHOLE_POOL_BELOW` candidates, else a seeded
    sample of `SAMPLE_SIZE`. Clues counted with digit arrays and bit masks.
  - Measured on 60 seeded codes (guesses to crack, mean / max, wins within the limit): 4 digits
    6.88 / 10 (53/60), 5.45 / 7, 5.22 / 7; 5 digits 8.28 / 12 (50/60), 5.95 / 8, 5.90 / 7. The
    slowest advanced turn on five digits takes about 120–170 ms in Node.

- `@crack/session`: `CrackSession` (`startOf(variant)`) and `CrackComputer` (the Worker replays the
  whole game and passes `chooseMove` only `viewOf(state, player)`).
- `@crack/state`: `CrackStore` = `withMatch(CRACK_GAME.rules)` + `person` (on one device, whoever is
  to move), `me`, `view` (the whole game on one device, the person's view against the computer, the
  match itself online), `setting`, `shownCode` (the setter's own against the computer and online;
  on one device only once over), `curtain`, and the machine: `typed`, `type`, `erase`, `submit`,
  `handOver`. Digits typed belong to one game and revision (`draftFor`): a new turn starts blank.
- `@crack/ui`: `/crack` and `/crack/online/:roomId`. `CrackPage`: the status row, the roll (or the
  curtain) in the arena, the machine and its one primary action (Fijar código / Probar) in the
  controls while this device has a code to type. Design: `.impeccable/surfaces/` (ticket roll);
  punches drawn in SVG by `CrackPunch` (a round hole ringed in Chalk per seat, a closed V ringed in
  Seagrass per coach, both centred on one line and the same size), never glyphs; against the
  computer at its first level, while the person cracks its code (`helpCode` in the store), each
  digit of a ticket carries its own punch under it and a digit off the train dims (`marksOf`); Apricot only on the next slot, the primary
  action and a win (the cracking ticket's digits, the result flaps). Typing digits, Backspace and
  Enter work unless a field or dialog has the keyboard; Enter on a focused button stays that
  button's.
