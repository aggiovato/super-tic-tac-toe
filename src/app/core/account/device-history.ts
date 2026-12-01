import { DOCUMENT } from '@angular/common';
import {
  type EnvironmentProviders,
  Injectable,
  effect,
  inject,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
} from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { GAME_IDS } from '@catalog';
import { IMPORT_BATCH, type ImportedGame } from '@protocol';
import { DEVICE_PLAYER, type GameRecord, GameRepository } from '@storage';
import { AccountApi } from './account-api';
import { Account } from './account-session';

/** Whose a finished game is: the account that played it here, a guest (null), or nobody's. */
type Owner = string | null | undefined;

/** The side played on this device (the first person here), or null when nobody played here. */
function deviceSide(record: GameRecord): 0 | 1 | null {
  if (record.seats.some((seat) => seat.kind === 'remote')) {
    return null;
  }
  return record.seats[0].kind === 'local' ? 0 : record.seats[1].kind === 'local' ? 1 : null;
}

/**
 * Whose a game is: the account signed in when it was played, null for a guest's, undefined for
 * one no account can take (played online: its room already kept it).
 */
export function ownerOf(record: GameRecord): Owner {
  const side = deviceSide(record);
  return side === null ? undefined : (record.seats[side].playerId ?? null);
}

/**
 * A finished game as the account imports it, or null when it cannot be: one played online (its
 * room already kept it, verified), or with no one on this device. The device's player goes on
 * side 0: the first side played here (in a game for two on one device, the first).
 */
export function importedGameOf(record: GameRecord): ImportedGame | null {
  const { seats, result, finishedAt } = record;
  const mine = deviceSide(record);
  if (result === null || finishedAt === null || mine === null) {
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
 * This device's finished games and the accounts. A game played signed in is the account's and goes
 * to it by itself (`sync`); a guest's games go only when the account asks (`importGuest`), since
 * someone else may have played them here. Each kind remembers, per account, the newest game sent;
 * the server keeps each game once, so a batch sent twice counts nothing new.
 */
@Injectable({ providedIn: 'root' })
export class DeviceHistory {
  private readonly api = inject(AccountApi);
  private readonly repository = inject(GameRepository);
  private readonly storage = inject(DOCUMENT).defaultView?.localStorage ?? null;
  private syncing: Promise<number | null> | null = null;

  /** This device's guest games the account has not taken, oldest first. */
  guestGames(userId: string): Promise<ImportedGame[]> {
    return this.games(null, this.mark('guest', userId));
  }

  /** Brings the guest's games to `userId`'s account; how many were new, or null when it failed. */
  importGuest(userId: string): Promise<number | null> {
    return this.send('guest', userId, null);
  }

  /** Sends the account's own games not sent yet, once at a time; quietly, it runs again later. */
  sync(userId: string): Promise<number | null> {
    this.syncing ??= this.send('own', userId, userId).finally(() => (this.syncing = null));
    return this.syncing;
  }

  private async send(
    kind: 'guest' | 'own',
    userId: string,
    owner: string | null,
  ): Promise<number | null> {
    const games = await this.games(owner, this.mark(kind, userId));
    let imported = 0;
    for (let start = 0; start < games.length; start += IMPORT_BATCH) {
      const batch = games.slice(start, start + IMPORT_BATCH);
      const answer = await this.api.importGames(batch);
      if (!answer.ok) {
        return null;
      }
      imported += answer.value.imported;
      const newest = batch[batch.length - 1]?.finishedAt ?? 0;
      this.storage?.setItem(`super3t.imported.${kind}.${userId}`, String(newest));
    }
    return imported;
  }

  private mark(kind: 'guest' | 'own', userId: string): number {
    return Number(this.storage?.getItem(`super3t.imported.${kind}.${userId}`) ?? 0);
  }

  /** The finished games of `owner` after `since`, oldest first. */
  private async games(owner: string | null, since: number): Promise<ImportedGame[]> {
    const records = (await Promise.all(GAME_IDS.map((id) => this.repository.finished(id)))).flat();
    return records
      .filter((record) => ownerOf(record) === owner)
      .map(importedGameOf)
      .filter((game): game is ImportedGame => game !== null && game.finishedAt > since)
      .sort((a, b) => a.finishedAt - b.finishedAt);
  }
}

/**
 * Accounts on this device: a game saved while signed in carries the account, and those games go to
 * it by themselves, when the account signs in and after each page change (a game just left).
 */
export function provideAccountGames(): EnvironmentProviders {
  return makeEnvironmentProviders([
    {
      provide: DEVICE_PLAYER,
      useFactory: () => {
        const account = inject(Account);
        return () => account.me()?.id ?? null;
      },
    },
    provideEnvironmentInitializer(() => {
      const account = inject(Account);
      const history = inject(DeviceHistory);
      const sync = () => {
        const id = account.me()?.id;
        if (id) {
          void history.sync(id);
        }
      };
      effect(sync);
      inject(Router).events.subscribe((event) => {
        if (event instanceof NavigationEnd) {
          sync();
        }
      });
    }),
  ]);
}
