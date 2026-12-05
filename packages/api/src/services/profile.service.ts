import { isAlias, isAvatar, type Me } from '@protocol';
import { meOf, refuse } from '../domain';
import type { Outcome } from '../models';
import type { AccountRepository } from '../repositories';

/** What a signed-in account shows of itself, and its end: its alias, its avatar, deleting it. */
export class ProfileService {
  constructor(private readonly accounts: AccountRepository) {}

  /** Changes what the account shows: its alias, its avatar, or both; nothing given is kept. */
  async update(
    userId: string,
    changes: { alias?: unknown; avatar?: unknown },
  ): Promise<Outcome<{ me: Me }>> {
    const { alias, avatar } = changes;
    if (avatar !== undefined && !isAvatar(avatar)) {
      return refuse('invalid-avatar');
    }
    if (alias !== undefined) {
      if (!isAlias(alias)) {
        return refuse('invalid-alias');
      }
      if ((await this.accounts.setAlias(userId, alias)) === 'taken') {
        return refuse('alias-taken');
      }
    }
    if (avatar !== undefined) {
      await this.accounts.setAvatar(userId, avatar);
    }
    const user = await this.accounts.userById(userId);
    return user ? { ok: true, me: meOf(user) } : refuse('signed-out');
  }

  async deleteAccount(userId: string): Promise<void> {
    await this.accounts.deleteUser(userId);
  }
}
