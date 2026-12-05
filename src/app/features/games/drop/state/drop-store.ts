import { signalStore } from '@ngrx/signals';
import { DROP_GAME } from '@catalog';
import { type GameState, type Move, type RejectionReason } from '@drop/core';
import { withMatch } from '@match';

/** The Disc Drop store: a match and nothing else; the yard has no views of its own. */
export const DropStore = signalStore(withMatch<GameState, Move, RejectionReason>(DROP_GAME.rules));

export type DropStore = InstanceType<typeof DropStore>;
