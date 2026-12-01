import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { AccountAvatar } from '@account';
import { Translator } from '@i18n';
import type { AccountStats, GameStats, PlayedGame } from '@protocol';
import { FaceCard, HoverCard, PlayerFace, type PlayerFaceId, SplitFlap } from '@ui';
import { COMPUTER_LEVELS } from '@catalog';

const NONE: GameStats = { played: 0, won: 0, lost: 0, drawn: 0, verified: 0 };
const GAME_ORDER = ['super3t', 'fleet', 'crack', 'dots', 'classic'];

/**
 * The season by game: a pill per game the account played (the most played first chosen), its four
 * figures in split-flap digits, and its latest games, each with its rival and how it ended.
 */
@Component({
  selector: 'app-season',
  imports: [AccountAvatar, FaceCard, HoverCard, PlayerFace, SplitFlap],
  templateUrl: './season.html',
  styleUrl: './season.css',
})
export class Season {
  private readonly translator = inject(Translator);
  protected readonly t = this.translator.t;
  readonly stats = input.required<AccountStats>();

  /** The games played, in the library's order. */
  protected readonly games = computed(() =>
    GAME_ORDER.filter((id) => (this.stats().games[id]?.played ?? 0) > 0),
  );
  protected readonly chosen = linkedSignal(() => {
    const games = this.stats().games;
    return (
      [...this.games()].sort((a, b) => (games[b]?.played ?? 0) - (games[a]?.played ?? 0))[0] ?? null
    );
  });

  protected readonly figures = computed(() => {
    const id = this.chosen();
    const stats = (id && this.stats().games[id]) || NONE;
    const words = this.t().account.stats;
    return [
      { label: words.played, digits: this.digits(stats.played) },
      { label: words.won, digits: this.digits(stats.won) },
      { label: words.lost, digits: this.digits(stats.lost) },
      { label: words.drawn, digits: this.digits(stats.drawn) },
    ];
  });

  protected readonly latest = computed(() => {
    const id = this.chosen();
    return this.stats()
      .latest.filter((game) => game.gameId === id)
      .map((game) => ({
        ...game,
        rivalName: this.rivalName(game),
        date: this.dateOf(game),
        face: game.rival.kind === 'computer' ? this.faceOf(game.rival.level) : 'player-2',
        note: game.rival.kind === 'computer' ? this.noteOf(game.rival.level) : '',
      }));
  });

  protected nameOf(id: string): string {
    return (this.t().games as Record<string, string>)[id] ?? id;
  }

  private noteOf(level: string): string {
    const known = COMPUTER_LEVELS.find((candidate) => candidate === level) ?? 'beginner';
    return this.t().opponentNotes[known];
  }

  /** The computer's face at a level; an unknown level shows the beginner's. */
  private faceOf(level: string): PlayerFaceId {
    const known = COMPUTER_LEVELS.find((candidate) => candidate === level) ?? 'beginner';
    return `computer-${known}`;
  }

  private digits(n: number): string[] {
    return [...String(n).padStart(2, '0')];
  }

  private rivalName(game: PlayedGame): string {
    const words = this.t().account.stats;
    const rival = game.rival;
    switch (rival.kind) {
      case 'account':
        return rival.alias;
      case 'computer': {
        const level = (this.t().opponents as Record<string, string>)[rival.level] ?? rival.level;
        return words.computer(level);
      }
      case 'local':
        return words.local;
      default:
        return words.guest;
    }
  }

  private dateOf(game: PlayedGame): string {
    return new Intl.DateTimeFormat(this.translator.lang(), {
      day: 'numeric',
      month: 'short',
    }).format(game.finishedAt);
  }
}
