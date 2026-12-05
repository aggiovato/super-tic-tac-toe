import * as classic from '@classic/core';
import * as crack from '@crack/core';
import * as dots from '@dots/core';
import * as drop from '@drop/core';
import * as fleet from '@fleet/core';
import * as spell from '@spell/core';
import * as super3t from '@super3t/core';
import type { GameDefinition } from './game-definition.model';
import { COMPUTER_LEVELS } from './levels';

/** Two people on one device by default, or the computer player. */
const BOTH_MODES = ['local', 'computer'] as const;

/** A game played in one shape: every value reads as the only variant. */
const ONE_SHAPE: Pick<GameDefinition, 'variants' | 'variantOf'> = {
  variants: [''],
  variantOf: () => '',
};

export const SUPER3T_GAME = {
  id: 'super3t',
  rulesVersion: super3t.RULES_VERSION,
  ...ONE_SHAPE,
  modes: BOTH_MODES,
  draws: true,
  online: true,
  levels: COMPUTER_LEVELS,
  featured: true,
  minutes: 10,
  difficulty: 3,
  rules: {
    legalMoves: super3t.legalMoves,
    replay: super3t.replay,
    sameMove: super3t.sameMove,
    apply: super3t.applyMove,
  },
} as const satisfies GameDefinition<'super3t', super3t.Move, super3t.GameState>;

export const CLASSIC_GAME = {
  id: 'classic',
  rulesVersion: classic.RULES_VERSION,
  ...ONE_SHAPE,
  modes: BOTH_MODES,
  draws: true,
  online: true,
  levels: COMPUTER_LEVELS,
  featured: false,
  minutes: 1,
  difficulty: 1,
  rules: {
    legalMoves: classic.legalMoves,
    replay: classic.replay,
    sameMove: classic.sameMove,
    apply: classic.applyMove,
  },
} as const satisfies GameDefinition<'classic', classic.Move, classic.GameState>;

export const DOTS_GAME = {
  id: 'dots',
  rulesVersion: dots.RULES_VERSION,
  // Board sizes; an empty or unknown size (older saves) is the default board.
  variants: dots.SIZES.map(dots.variantOf),
  variantOf: (raw: string | undefined) => dots.variantOf(dots.sizeOfVariant(raw ?? '')),
  modes: BOTH_MODES,
  // Every size has an odd number of boxes (9, 25): one player always holds more.
  draws: false,
  online: true,
  levels: COMPUTER_LEVELS,
  featured: false,
  minutes: 5,
  difficulty: 2,
  rules: {
    legalMoves: dots.legalMoves,
    replay: dots.replay,
    sameMove: dots.sameMove,
    apply: dots.applyMove,
  },
} as const satisfies GameDefinition<'dots', dots.Move, dots.GameState>;

export const FLEET_GAME = {
  id: 'fleet',
  rulesVersion: fleet.RULES_VERSION,
  ...ONE_SHAPE,
  // Hidden fleets: never two people on one screen; online, the server sends each seat its view.
  modes: ['computer'],
  draws: false,
  online: true,
  levels: COMPUTER_LEVELS,
  featured: false,
  minutes: 10,
  difficulty: 2,
  rules: {
    legalMoves: fleet.legalMoves,
    replay: fleet.replay,
    sameMove: fleet.sameMove,
    apply: fleet.applyMove,
    mayMove: fleet.mayMove,
    moverOf: fleet.moverOf,
    hidden: {
      redact: fleet.redactMoves,
      replayView: (moves, rulesVersion, _variant, viewer) =>
        fleet.replayView(moves, rulesVersion, viewer),
    },
  },
} as const satisfies GameDefinition<'fleet', fleet.Move, fleet.GameState>;

export const CRACK_GAME = {
  id: 'crack',
  rulesVersion: crack.RULES_VERSION,
  // Code lengths; an empty or unknown length (older saves) is the default code.
  variants: crack.VARIANTS,
  variantOf: (raw: string | undefined) => crack.variantOf(crack.lengthOfVariant(raw ?? '')),
  // A hidden code, yet playable on one device: the setter types it behind a pass-the-phone curtain
  // and the breaker never sees it until the end.
  modes: BOTH_MODES,
  // The code is cracked within the tickets, or it is not.
  draws: false,
  online: true,
  levels: COMPUTER_LEVELS,
  featured: false,
  minutes: 5,
  difficulty: 2,
  rules: {
    legalMoves: crack.legalMoves,
    replay: crack.replay,
    sameMove: crack.sameMove,
    apply: crack.applyMove,
    hidden: {
      redact: crack.redactMoves,
      replayView: crack.replayView,
      // Taking a guess back shows nothing its clue had not shown already.
      undo: true,
    },
    // Against the computer it always sets the code and the person cracks it, with guesses by
    // its level; between people the roles swap each game and the guesses go by length.
    againstComputer: {
      variant: (variant, level) =>
        level === null
          ? crack.variantOf(crack.lengthOfVariant(variant))
          : crack.computerVariantOf(variant, COMPUTER_LEVELS.indexOf(level)),
      fixedSides: true,
    },
  },
} as const satisfies GameDefinition<'crack', crack.Move, crack.GameState>;

export const DROP_GAME = {
  id: 'drop',
  rulesVersion: drop.RULES_VERSION,
  ...ONE_SHAPE,
  modes: BOTH_MODES,
  draws: true,
  online: true,
  levels: COMPUTER_LEVELS,
  featured: false,
  minutes: 5,
  difficulty: 1,
  rules: {
    legalMoves: drop.legalMoves,
    replay: drop.replay,
    sameMove: drop.sameMove,
    apply: drop.applyMove,
  },
} as const satisfies GameDefinition<'drop', drop.Move, drop.GameState>;

export const SPELL_GAME = {
  id: 'spell',
  rulesVersion: spell.RULES_VERSION,
  // The misses allowed; an empty or unknown value (older saves) is the default.
  variants: spell.VARIANTS,
  variantOf: (raw: string | undefined) => spell.variantOf(raw),
  // A hidden word, yet playable on one device: the setter types it behind a pass-the-phone
  // curtain and the speller never sees it until the end.
  modes: BOTH_MODES,
  // The word is spelt out before the train leaves, or it is not.
  draws: false,
  online: true,
  levels: COMPUTER_LEVELS,
  featured: false,
  minutes: 5,
  difficulty: 1,
  rules: {
    legalMoves: spell.legalMoves,
    replay: spell.replay,
    sameMove: spell.sameMove,
    apply: spell.applyMove,
    // No undo: taking a miss back would give its minute back while the speller keeps what it
    // taught them, so the train would never leave.
    hidden: {
      redact: spell.redactMoves,
      replayView: spell.replayView,
    },
    // Against the computer it always sets the word and the person spells it, with the misses its
    // level allows (8, 7, 6); between people the roles swap each game.
    againstComputer: {
      variant: (variant, level) =>
        // Between people the usual misses, whatever a game against the computer left.
        level === null
          ? spell.variantOf('')
          : spell.computerVariantOf(COMPUTER_LEVELS.indexOf(level)),
      fixedSides: true,
    },
  },
} as const satisfies GameDefinition<'spell', spell.Move, spell.GameState>;

/** The games of the app, in the order the library lists them. */
export const GAMES = [
  SUPER3T_GAME,
  FLEET_GAME,
  CRACK_GAME,
  DOTS_GAME,
  CLASSIC_GAME,
  DROP_GAME,
  SPELL_GAME,
] as const;

/** A game of the app; each has its own route and its own way of playing. */
export type GameId = (typeof GAMES)[number]['id'];

export const GAME_IDS: readonly GameId[] = GAMES.map((game) => game.id);

/** A game's definition by id. */
export function gameById(id: GameId): GameDefinition<GameId> {
  const game = GAMES.find((candidate) => candidate.id === id);
  if (!game) {
    throw new Error(`Unknown game: ${String(id)}`);
  }
  return game;
}

/** Whether a stored value names a game of the app. */
export const isGameId = (value: unknown): value is GameId => GAME_IDS.some((id) => id === value);
