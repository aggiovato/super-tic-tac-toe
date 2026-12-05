import { DOCUMENT, inject, Injectable, type Provider } from '@angular/core';
import {
  ComputerPlayer,
  type ComputerPace,
  type ComputerRequest,
  GameSession,
  thinkingTime,
} from '@match';
import { chooseMove, FALLBACK_WORDS, loadWords, type WordsLang } from '@spell/ai';
import {
  applyMove,
  type GameState,
  type Move,
  type MoveResult,
  type RejectionReason,
  replayView,
  RULES_VERSION,
  startOf,
} from '@spell/core';

/** Every Stop Spell move is applied by its engine, with the misses the game allows. */
@Injectable()
export class SpellSession extends GameSession<GameState, Move, RejectionReason> {
  start(variant: string): GameState {
    return startOf(variant);
  }

  play(state: GameState, move: Move): MoveResult {
    return applyMove(state, move);
  }
}

/**
 * The Stop Spell computer: it only ever sets the word, picked at random for its level from the
 * words of the language the person plays in (loaded on demand, then kept). Choosing is instant, so
 * it runs on the main thread, at a person's pace.
 */
@Injectable()
export class SpellComputer extends ComputerPlayer<Move> {
  /** The page's language (the Translator keeps `<html lang>` in step): the words it sets. */
  private readonly document = inject(DOCUMENT);
  /** A word takes a moment to think of, as it would a person. */
  private readonly pace: ComputerPace = { min: 700, max: 1200 };
  private request = 0;

  async reply({
    moves,
    level,
    player,
    seed,
    variant,
  }: ComputerRequest<Move>): Promise<Move | null> {
    const asked = ++this.request;
    const view = replayView(moves, RULES_VERSION, variant, player);
    if (!view.ok || !view.state) return null;
    const lang: WordsLang = this.document.documentElement.lang === 'es' ? 'es' : 'en';
    const [words] = await Promise.all([
      // A list that cannot load (offline before it was fetched, a chunk gone after a deploy)
      // leaves a few words at hand: the game never waits for a word that cannot come.
      loadWords(lang).catch(() => FALLBACK_WORDS[lang]),
      new Promise((resolve) => setTimeout(resolve, thinkingTime(this.pace))),
    ]);
    // A newer request, or a cancel, made this one stale.
    if (asked !== this.request) return null;
    return chooseMove(view.state, { level, seed, words });
  }

  cancel(): void {
    this.request++;
  }
}

/** The Stop Spell route's session and computer player. */
export function provideSpellMatch(): Provider[] {
  return [
    { provide: GameSession, useClass: SpellSession },
    { provide: ComputerPlayer, useClass: SpellComputer },
  ];
}
