import type {
  PublicKeyCredentialCreationOptionsJSON,
  PublicKeyCredentialRequestOptionsJSON,
} from '@simplewebauthn/server';
import type { LinkMail, Mailer } from '../../src/email/mailer';
import { MemoryAccountRepository } from '../../src/repositories';
import type { PasskeyCeremonies } from '../../src/security/passkeys';
import { AccountService } from '../../src/services/account.service';

/**
 * A device's passkey answers, faked: an answer is `{ id, ok }`, and it verifies when `ok` is true
 * and the challenge is the one issued. Each new options call issues the next challenge.
 */
export function fakeCeremonies(): PasskeyCeremonies & { issued: string[] } {
  const issued: string[] = [];
  const issue = () => {
    const challenge = `challenge-${issued.length + 1}`;
    issued.push(challenge);
    return challenge;
  };
  const answer = (response: unknown) => response as { id?: string; ok?: boolean } | null;
  return {
    issued,
    registrationOptions: () =>
      Promise.resolve({ challenge: issue() } as PublicKeyCredentialCreationOptionsJSON),
    verifyRegistration: (_rp, response, challenge) => {
      const { id, ok } = answer(response) ?? {};
      return Promise.resolve(
        ok && id && issued.includes(challenge)
          ? { id, publicKey: `pk-${id}`, counter: 0, transports: ['internal'] }
          : null,
      );
    },
    signInOptions: () =>
      Promise.resolve({ challenge: issue() } as PublicKeyCredentialRequestOptionsJSON),
    verifySignIn: (_rp, response, challenge, passkey) =>
      Promise.resolve(
        answer(response)?.ok && issued.includes(challenge)
          ? { counter: passkey.counter + 1 }
          : null,
      ),
  };
}

/** The emails sent, kept for the test to read the link in. */
export class MemoryMailer implements Mailer {
  readonly sent: LinkMail[] = [];

  sendLink(mail: LinkMail): Promise<void> {
    this.sent.push(mail);
    return Promise.resolve();
  }

  /** The token of the last link sent. */
  lastToken(): string {
    const url = this.sent.at(-1)?.url ?? '';
    return new URL(url).searchParams.get('token') ?? '';
  }
}

/** The accounts' service on memory, faked passkeys, a mailbox and a clock the test moves. */
export function accountsHarness() {
  let time = 1_000_000;
  let ids = 0;
  const repository = new MemoryAccountRepository();
  const ceremonies = fakeCeremonies();
  const mailer = new MemoryMailer();
  const service = new AccountService(repository, ceremonies, mailer, {
    clock: () => time,
    newId: () => `00000000-0000-4000-8000-${String(++ids).padStart(12, '0')}`,
  });
  return {
    service,
    repository,
    ceremonies,
    mailer,
    later: (ms: number) => {
      time += ms;
    },
    now: () => time,
  };
}

export const RP = { origin: 'https://super3t.aggiovato.dev', id: 'super3t.aggiovato.dev' };
