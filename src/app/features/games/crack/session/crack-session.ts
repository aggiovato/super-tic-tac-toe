import { Injectable, type Provider } from '@angular/core';
import {
  applyMove,
  type GameState,
  type Move,
  type MoveResult,
  type RejectionReason,
  startOf,
} from '@crack/core';
import { ComputerPlayer, GameSession, WorkerComputer, type ComputerPace } from '@match';

/** Every Code Crack move is applied by its engine, on a code of the game's length. */
@Injectable()
export class CrackSession extends GameSession<GameState, Move, RejectionReason> {
  start(variant: string): GameState {
    return startOf(variant);
  }

  play(state: GameState, move: Move): MoveResult {
    return applyMove(state, move);
  }
}

/** The Code Crack computer player in its module Worker (`computer.worker.ts`). */
@Injectable()
export class CrackComputer extends WorkerComputer<Move> {
  /** Choosing the code takes a moment, as it would a person. */
  protected override readonly pace: ComputerPace = { min: 900, max: 1600 };
  protected createWorker(): Worker {
    return new Worker(new URL('./computer.worker', import.meta.url), { type: 'module' });
  }
}

/** The Code Crack route's session and computer player. */
export function provideCrackMatch(): Provider[] {
  return [
    { provide: GameSession, useClass: CrackSession },
    { provide: ComputerPlayer, useClass: CrackComputer },
  ];
}
