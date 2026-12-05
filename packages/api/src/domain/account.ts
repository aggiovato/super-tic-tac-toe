import { type AccountError, DEFAULT_AVATAR, isAvatar, type Me } from '@protocol';
import type { User } from '../models';

/** A use case's refusal, as an `Outcome`. */
export const refuse = (error: AccountError) => ({ ok: false as const, error });

/** The account as its owner sees it. */
export const meOf = (user: User): Me => ({
  id: user.id,
  alias: user.alias,
  email: user.email,
  emailVerified: user.emailVerifiedAt !== null,
  avatar: isAvatar(user.avatar) ? user.avatar : DEFAULT_AVATAR,
  createdAt: user.createdAt,
});
