import { describe, expect, it } from 'vitest';
import { isAlias, isAvatar, isEmailAddress } from './account-rules';

describe('the account rules both ends keep', () => {
  it('takes aliases of 3 to 20 letters, digits and underscores, in any case', () => {
    expect(isAlias('Ana')).toBe(true);
    expect(isAlias('ana_92')).toBe(true);
    expect(isAlias('x'.repeat(20))).toBe(true);
    expect(isAlias('ab')).toBe(false);
    expect(isAlias('x'.repeat(21))).toBe(false);
    expect(isAlias('ana maría')).toBe(false);
    expect(isAlias('añá')).toBe(false);
    expect(isAlias(42)).toBe(false);
  });

  it('takes an email by its shape, trimmed', () => {
    expect(isEmailAddress(' ana@example.com ')).toBe(true);
    expect(isEmailAddress('ana@example')).toBe(false);
    expect(isEmailAddress('ana example.com')).toBe(false);
    expect(isEmailAddress(`${'a'.repeat(250)}@x.es`)).toBe(false);
    expect(isEmailAddress(null)).toBe(false);
  });

  it('takes only the avatars the app draws', () => {
    expect(isAvatar('neutral')).toBe(true);
    expect(isAvatar('sailor')).toBe(true);
    expect(isAvatar('pirate')).toBe(false);
    expect(isAvatar(undefined)).toBe(false);
  });
});
