/// <reference lib="webworker" />
// Worker entry: runs the Disc Drop opponent off the UI thread (its deepest search takes a moment on
// a phone). Rebuilds the position from the moves.
import { chooseMove } from '@drop/ai';
import { type Move, replay, RULES_VERSION } from '@drop/core';
import type { ComputerReplyMessage, ComputerRequestMessage } from '@match/worker';

addEventListener('message', ({ data }: MessageEvent<ComputerRequestMessage<Move>>) => {
  const { id, moves, level, seed } = data;
  let reply: ComputerReplyMessage<Move>;
  try {
    const game = replay(moves, RULES_VERSION);
    reply = game.ok
      ? { id, move: chooseMove(game.state, { level, seed }) }
      : { id, error: `The moves do not replay: ${game.reason}` };
  } catch (error) {
    reply = { id, error: error instanceof Error ? error.message : String(error) };
  }
  postMessage(reply);
});
