import { Injectable, type Provider } from '@angular/core';
import {
  applyMove,
  initialState,
  type GameState,
  type Move,
  type MoveResult,
  type RejectionReason,
} from '@drop/core';
import { ComputerPlayer, GameSession, WorkerComputer, type ComputerPace } from '@match';

/** Every Disc Drop move is applied by its engine. */
@Injectable()
export class DropSession extends GameSession<GameState, Move, RejectionReason> {
  start(): GameState {
    return initialState();
  }

  play(state: GameState, move: Move): MoveResult {
    return applyMove(state, move);
  }
}

/** The Disc Drop computer player in its module Worker (`computer.worker.ts`). */
@Injectable()
export class DropComputer extends WorkerComputer<Move> {
  /** A look along the tracks, as a person would take. */
  protected override readonly pace: ComputerPace = { min: 600, max: 1100 };
  protected createWorker(): Worker {
    return new Worker(new URL('./computer.worker', import.meta.url), { type: 'module' });
  }
}

/** The Disc Drop route's session and opponent. */
export function provideDropMatch(): Provider[] {
  return [
    { provide: GameSession, useClass: DropSession },
    { provide: ComputerPlayer, useClass: DropComputer },
  ];
}
