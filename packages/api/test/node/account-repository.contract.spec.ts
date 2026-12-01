import { afterEach, describe, expect, it } from 'vitest';
import type { Passkey, User } from '../../src/models';
// Straight from their files: the repositories' index also brings the Durable Object's SQLite one,
// which needs the Workers runtime's types.
import type { AccountRepository } from '../../src/repositories/account.repository';
import { MemoryAccountRepository } from '../../src/repositories/memory/account.memory-repository';
import { PostgresAccountRepository } from '../../src/repositories/postgres/account.postgres-repository';
import { freshDatabase } from './pglite';

const DAY = 24 * 60 * 60 * 1000;

const key: Passkey = {
  id: 'cred-1',
  userId: '00000000-0000-4000-8000-000000000001',
  publicKey: 'pk',
  counter: 0,
  transports: ['internal', 'hybrid'],
  createdAt: 5,
  lastUsedAt: null,
};

const ana: User = {
  id: '00000000-0000-4000-8000-000000000001',
  alias: 'Ana',
  email: 'ana@example.com',
  emailVerifiedAt: null,
  avatar: 'neutral',
  createdAt: 1_000,
};
const bea: User = {
  id: '00000000-0000-4000-8000-000000000002',
  alias: 'Bea',
  email: 'bea@example.com',
  emailVerifiedAt: null,
  avatar: 'neutral',
  createdAt: 2_000,
};

let close: (() => Promise<void>) | null = null;

afterEach(async () => {
  await close?.();
  close = null;
});

/** A fresh repository of each kind: memory must behave as Postgres (PGlite, real migrations). */
const kinds: [string, () => Promise<AccountRepository>][] = [
  ['memory', () => Promise.resolve(new MemoryAccountRepository())],
  [
    'postgres',
    async () => {
      const database = await freshDatabase();
      close = database.close;
      return new PostgresAccountRepository(database.db);
    },
  ],
];

describe.each(kinds)('the %s account repository', (_kind, fresh) => {
  it('stores a user, found by id, by email and by alias without regard to case', async () => {
    const accounts = await fresh();
    expect(await accounts.createUser(ana)).toBe('created');
    expect(await accounts.userById(ana.id)).toEqual(ana);
    expect(await accounts.userByEmail(' ANA@example.com ')).toEqual(ana);
    expect(await accounts.userByAlias('aNA')).toEqual(ana);
    expect(await accounts.userByAlias('bea')).toBeNull();
  });

  it('keeps aliases and emails unique, telling which one was taken', async () => {
    const accounts = await fresh();
    await accounts.createUser(ana);
    expect(await accounts.createUser({ ...bea, alias: 'ANA' })).toBe('alias-taken');
    expect(await accounts.createUser({ ...bea, email: 'Ana@Example.com' })).toBe('email-taken');
    expect(await accounts.createUser(bea)).toBe('created');
  });

  it('stores emails lowercased', async () => {
    const accounts = await fresh();
    await accounts.createUser({ ...ana, email: 'Ana@Example.COM' });
    expect((await accounts.userById(ana.id))?.email).toBe('ana@example.com');
  });

  it('gives a session’s user until it expires, and renews it', async () => {
    const accounts = await fresh();
    await accounts.createUser(ana);
    await accounts.createSession({ tokenHash: 'h1', userId: ana.id, createdAt: 0, expiresAt: DAY });
    expect(await accounts.sessionUser('h1', DAY - 1)).toEqual({ user: ana, expiresAt: DAY });
    expect(await accounts.sessionUser('h1', DAY)).toBeNull();
    expect(await accounts.sessionUser('nope', 0)).toBeNull();
    await accounts.renewSession('h1', 3 * DAY);
    expect(await accounts.sessionUser('h1', 2 * DAY)).toEqual({ user: ana, expiresAt: 3 * DAY });
  });

  it('ends a session, and clears the expired ones', async () => {
    const accounts = await fresh();
    await accounts.createUser(ana);
    await accounts.createSession({ tokenHash: 'h1', userId: ana.id, createdAt: 0, expiresAt: DAY });
    await accounts.createSession({ tokenHash: 'h2', userId: ana.id, createdAt: 0, expiresAt: 5 });
    await accounts.createSession({ tokenHash: 'h3', userId: ana.id, createdAt: 0, expiresAt: 9 });
    await accounts.deleteSession('h1');
    expect(await accounts.sessionUser('h1', 0)).toBeNull();
    expect(await accounts.deleteExpiredSessions(9)).toBe(2);
    expect(await accounts.deleteExpiredSessions(9)).toBe(0);
  });

  it('deletes a user with their sessions', async () => {
    const accounts = await fresh();
    await accounts.createUser(ana);
    await accounts.createUser(bea);
    await accounts.createSession({ tokenHash: 'h1', userId: ana.id, createdAt: 0, expiresAt: DAY });
    await accounts.deleteUser(ana.id);
    expect(await accounts.userById(ana.id)).toBeNull();
    expect(await accounts.sessionUser('h1', 0)).toBeNull();
    expect(await accounts.userById(bea.id)).toEqual(bea);
    // The alias and the email are free again.
    expect(await accounts.createUser({ ...ana, id: '00000000-0000-4000-8000-000000000003' })).toBe(
      'created',
    );
  });

  it('marks the email verified once, and renames the alias unless someone else has it', async () => {
    const accounts = await fresh();
    await accounts.createUser(ana);
    await accounts.createUser(bea);
    await accounts.markEmailVerified(ana.id, 7);
    await accounts.markEmailVerified(ana.id, 9);
    expect((await accounts.userById(ana.id))?.emailVerifiedAt).toBe(7);
    expect(await accounts.setAlias(ana.id, 'BEA')).toBe('taken');
    expect(await accounts.setAlias(ana.id, 'ANA')).toBe('ok');
    expect(await accounts.setAlias(ana.id, 'Anita')).toBe('ok');
    expect((await accounts.userByAlias('anita'))?.id).toBe(ana.id);
    expect(await accounts.userByAlias('ana')).toBeNull();
  });

  it('changes the avatar it wears', async () => {
    const accounts = await fresh();
    await accounts.createUser(ana);
    await accounts.setAvatar(ana.id, 'sailor');
    expect((await accounts.userById(ana.id))?.avatar).toBe('sailor');
  });

  it('keeps a passkey, records its use, and drops it with its user', async () => {
    const accounts = await fresh();
    await accounts.createUser(ana);
    await accounts.addPasskey(key);
    expect(await accounts.passkeyById('cred-1')).toEqual(key);
    await accounts.usePasskey('cred-1', 4, 50);
    expect(await accounts.passkeyById('cred-1')).toMatchObject({ counter: 4, lastUsedAt: 50 });
    await accounts.deleteUser(ana.id);
    expect(await accounts.passkeyById('cred-1')).toBeNull();
  });

  it('gives a challenge back once, and only while it is valid', async () => {
    const accounts = await fresh();
    const challenge = {
      id: '00000000-0000-4000-8000-0000000000c1',
      challenge: 'abc',
      purpose: 'register' as const,
      userId: ana.id,
      alias: 'Ana',
      email: 'ana@example.com',
      expiresAt: 100,
    };
    await accounts.saveChallenge(challenge);
    expect(await accounts.takeChallenge(challenge.id, 99)).toEqual(challenge);
    expect(await accounts.takeChallenge(challenge.id, 99)).toBeNull();
    await accounts.saveChallenge({ ...challenge, purpose: 'sign-in', userId: null });
    expect(await accounts.takeChallenge(challenge.id, 100)).toBeNull();
  });

  it('uses an email link once, before it expires', async () => {
    const accounts = await fresh();
    const link = {
      tokenHash: 'lh',
      email: 'Ana@Example.com',
      purpose: 'sign-up' as const,
      alias: 'Ana',
      expiresAt: 100,
    };
    await accounts.saveEmailLink(link);
    expect(await accounts.takeEmailLink('lh', 99)).toEqual({ ...link, email: 'ana@example.com' });
    expect(await accounts.takeEmailLink('lh', 99)).toBeNull();
    await accounts.saveEmailLink({ ...link, tokenHash: 'old' });
    expect(await accounts.takeEmailLink('old', 100)).toBeNull();
  });
});
