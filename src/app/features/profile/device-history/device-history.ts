import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { AccountApi } from '@account';
import { GAME_IDS } from '@catalog';
import { IMPORT_BATCH, type ImportedGame } from '@protocol';
import { type GameRecord, GameRepository } from '@storage';

/** Where the newest game already imported for each account is remembered on this device. */
const MARK_KEY = (userId: string) => `super3t.imported.${userId}`;

/**
 * A finished game as the account imports it, or null when it cannot be: one played online (its
 * room already kept it, verified), or with no one on this device. The device's player goes on
 * side 0: the first side played here (in a game for two on one device, the first).
 */
export function importedGameOf(record: GameRecord): ImportedGame | null {
  const { seats, result, finishedAt } = record;
  if (result === null || finishedAt === null || seats.some((seat) => seat.kind === 'remote')) {
    return null;
  }
  const mine = seats[0].kind === 'local' ? 0 : seats[1].kind === 'local' ? 1 : null;
  if (mine === null) {
    return null;
  }
  const rival = seats[mine === 0 ? 1 : 0];
  const seat1 = rival.kind === 'local' ? 'local' : rival.level ? `computer:${rival.level}` : null;
  if (seat1 === null) {
    return null;
  }
  const winner = result === 'draw' ? null : Number(result.slice('won-'.length)) === mine ? 0 : 1;
  return {
    recordId: record.id,
    gameId: record.gameId,
    variant: record.variant ?? '',
    seat1,
    winner,
    moves: record.moves.length,
    finishedAt,
  };
}

/**
 * This device's finished games and the signed-in account: which are still to import (those after
 * the newest one already sent), and sending them in batches. The server keeps each game once, so a
 * batch sent twice (another tab, a lost answer) counts nothing new.
 */
@Injectable({ providedIn: 'root' })
export class DeviceHistory {
  private readonly api = inject(AccountApi);
  private readonly repository = inject(GameRepository);
  private readonly storage = inject(DOCUMENT).defaultView?.localStorage ?? null;

  /** The games this device can still bring to `userId`'s account, oldest first. */
  async pending(userId: string): Promise<ImportedGame[]> {
    const mark = Number(this.storage?.getItem(MARK_KEY(userId)) ?? 0);
    const records = (await Promise.all(GAME_IDS.map((id) => this.repository.finished(id)))).flat();
    return records
      .map(importedGameOf)
      .filter((game): game is ImportedGame => game !== null && game.finishedAt > mark)
      .sort((a, b) => a.finishedAt - b.finishedAt);
  }

  /** Imports every pending game; how many the account had not seen, or null when it failed. */
  async importAll(userId: string): Promise<number | null> {
    const games = await this.pending(userId);
    let imported = 0;
    for (let start = 0; start < games.length; start += IMPORT_BATCH) {
      const batch = games.slice(start, start + IMPORT_BATCH);
      const answer = await this.api.importGames(batch);
      if (!answer.ok) {
        return null;
      }
      imported += answer.value.imported;
      this.storage?.setItem(MARK_KEY(userId), String(batch[batch.length - 1]?.finishedAt ?? 0));
    }
    return imported;
  }
}
