---
paths:
  - 'packages/game-core/src/spell/**'
  - 'src/app/features/games/spell/**'
---

# Stop Spell · rulesVersion 1

Shown as "Stop Spell"; id, folder and alias prefix `spell`. The word game where one hides a word and
the other guesses it letter by letter, told as the family's railway: spell out the train's
destination before it leaves. Never a gallows: a miss moves the departure clock a minute on.

- A word is 3 to 14 letters of A–Z and Ñ, accents allowed (`isWord`), kept uppercase as written
  (`CAMIÓN`). A guess is one letter; accents fold to their letter and Ñ is its own (`letterOf`):
  guessing A shows Á too. The variant is the misses allowed, 4–10 (`limitOfVariant`; empty or
  unknown is 7). Against the computer they go by its level, 8, 7, 6 (`computerVariantOf`).
- One half per game, as Code Crack: O (`SETTER`) sets the word, then X (`SPELLER`) guesses. Moves:
  `{ kind: 'set', word }` and `{ kind: 'guess', letter }`. Showing every place wins for X; the miss
  that spends the last minute wins for O. No draws. Between people the roles swap each rematch;
  against the computer it always sets and the person always spells (`againstComputer.fixedSides`).
- Rejections, in order: `game-over`; a setting `already-set`, `invalid-word`; a guess `setting`,
  `pending` (a view only), `invalid-letter`, `already-guessed`.
- Hidden information: the whole game and the setter's view hold the word; the speller's view has
  `word` null and the `length` until the end. `redactMoves` sends the setting as its length to the
  speller (the word once over) and every guess with what it `found` (each place and the letter as
  written). A guess of the speller's own without it is `pending`. No undo: taking a miss back would
  give its minute back while the speller keeps what it taught them. A length alone is taken only in
  the speller's view and only within a word's (3–14).
- Words are kept composed (`wordOf`, `letterOf`: NFC), so a keyboard sending Ñ as N and a combining
  tilde types one letter.
- `@spell/ai`: the computer only sets the word: `chooseWord(words, level, seed)` picks at random
  (repeats allowed) among the language's words of its level's lengths: beginner 4–6 letters,
  intermediate 6–8, advanced 8–12. `loadWords('es' | 'en')` loads a language's list, each its own
  chunk: about 3000 everyday words per language compiled for the project (no outside list), with
  no proper names and nothing unkind or unfit for a family game; the spec checks every word.
- `@spell/session`: `SpellSession` and `SpellComputer` (main thread: it reads the page's language
  from `<html lang>`, loads its words, waits a person's pace and sets one; a list that cannot load
  falls back to `FALLBACK_WORDS`, a few always at hand, so a game never waits for its word). `@spell/state`:
  `SpellStore` = `withMatch` + `person`, `me`, `view`, `setting`, `shownWord`, `curtain`, the word
  typed (`typed`, `type`, `erase`, `submit`), `guess`, `handOver`.
- `@spell/ui`: `/spell` and `/spell/online/:roomId`. `SpellBoard` (the destination's flaps, the
  departure clock, the misses), `SpellKeyboard` (letters as on a phone; Ñ in Spanish, and in English whenever the
  word may hold one: a person sets it, or the computer's has one; physical keys, Backspace and
  Enter), `SpellCurtain`, `SpellStatus` ("DESTINO", "E SÍ", "X NO", "A BORDO",
  "SALIÓ"), `SpellHowToPlay`, `SpellSettings`.
