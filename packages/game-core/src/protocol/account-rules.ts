import { ALIAS_MAX, ALIAS_MIN, AVATARS, type AvatarId } from './account.model';

const ALIAS = new RegExp(`^[A-Za-z0-9_]{${ALIAS_MIN},${ALIAS_MAX}}$`);
/** One @, something before it, a dot in what follows, no spaces; the link proves the rest. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const EMAIL_MAX = 254;

/** An alias both ends accept: 3–20 letters a–z (any case), digits or `_`. */
export function isAlias(value: unknown): value is string {
  return typeof value === 'string' && ALIAS.test(value);
}

/** An email address both ends accept, as typed (trimmed): its shape only. */
export function isEmailAddress(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length <= EMAIL_MAX && EMAIL.test(value.trim());
}

/** One of the avatars an account may wear. */
export function isAvatar(value: unknown): value is AvatarId {
  return AVATARS.some((avatar) => avatar === value);
}
