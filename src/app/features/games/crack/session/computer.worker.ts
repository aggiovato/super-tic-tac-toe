/// <reference lib="webworker" />
// Worker entry: runs the Code Crack computer player off the UI thread (its advanced guess on a
// five-digit code weighs millions of clues). It rebuilds the whole game from the moves, then hands
// the computer only its own view: as the breaker, never the person's code.
import { chooseMove } from '@crack/ai';
import { type Move, replay, RULES_VERSION, viewOf } from '@crack/core';
import type { ComputerReplyMessage, ComputerRequestMessage } from '@match/worker';

addEventListener('message', ({ data }: MessageEvent<ComputerRequestMessage<Move>>) => {
  const { id, moves, level, seed, player, variant } = data;
  let reply: ComputerReplyMessage<Move>;
  try {
    const game = replay(moves, RULES_VERSION, variant);
    reply = game.ok
      ? { id, move: chooseMove(viewOf(game.state, player), { level, seed }) }
      : { id, error: `The moves do not replay: ${game.reason}` };
  } catch (error) {
    reply = { id, error: error instanceof Error ? error.message : String(error) };
  }
  postMessage(reply);
});
