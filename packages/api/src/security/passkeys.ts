import {
  type AuthenticationResponseJSON,
  generateAuthenticationOptions,
  generateRegistrationOptions,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
  type RegistrationResponseJSON,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from '@simplewebauthn/server';
import { isoBase64URL, isoUint8Array } from '@simplewebauthn/server/helpers';
import type { Passkey } from '../models';

/** The page a ceremony runs for: its origin, and the domain passkeys are bound to (its host). */
export interface RelyingParty {
  readonly origin: string;
  readonly id: string;
}

/** A passkey the authenticator just made, as the repository keeps it (base64url). */
export interface NewCredential {
  readonly id: string;
  readonly publicKey: string;
  readonly counter: number;
  readonly transports: readonly string[];
}

/**
 * The WebAuthn ceremonies the accounts need, behind one seam: the service is tested with a fake,
 * and only this file knows the library (`@simplewebauthn/server`). Every answer that does not
 * verify comes back as null, never as an exception.
 */
export interface PasskeyCeremonies {
  registrationOptions(
    rp: RelyingParty,
    user: { readonly id: string; readonly alias: string },
  ): Promise<PublicKeyCredentialCreationOptionsJSON>;
  verifyRegistration(
    rp: RelyingParty,
    response: unknown,
    challenge: string,
  ): Promise<NewCredential | null>;
  signInOptions(rp: RelyingParty): Promise<PublicKeyCredentialRequestOptionsJSON>;
  verifySignIn(
    rp: RelyingParty,
    response: unknown,
    challenge: string,
    passkey: Passkey,
  ): Promise<{ readonly counter: number } | null>;
}

const RP_NAME = 'Super 3T';

/** The credential id an answer names, to find its passkey; null if it names none. */
export function credentialIdOf(response: unknown): string | null {
  const id = (response as { id?: unknown } | null)?.id;
  return typeof id === 'string' && id.length > 0 ? id : null;
}

export const webAuthn: PasskeyCeremonies = {
  registrationOptions: (rp, user) =>
    generateRegistrationOptions({
      rpName: RP_NAME,
      rpID: rp.id,
      userName: user.alias,
      userDisplayName: user.alias,
      userID: isoUint8Array.fromUTF8String(user.id),
      attestationType: 'none',
      // A discoverable credential: signing in needs no alias or email first.
      authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' },
    }),

  async verifyRegistration(rp, response, challenge) {
    try {
      const { verified, registrationInfo } = await verifyRegistrationResponse({
        response: response as RegistrationResponseJSON,
        expectedChallenge: challenge,
        expectedOrigin: rp.origin,
        expectedRPID: rp.id,
        requireUserVerification: false,
      });
      if (!verified) {
        return null;
      }
      const { credential } = registrationInfo;
      return {
        id: credential.id,
        publicKey: isoBase64URL.fromBuffer(credential.publicKey),
        counter: credential.counter,
        transports: credential.transports ?? [],
      };
    } catch {
      return null;
    }
  },

  signInOptions: (rp) =>
    generateAuthenticationOptions({ rpID: rp.id, userVerification: 'preferred' }),

  async verifySignIn(rp, response, challenge, passkey) {
    try {
      const { verified, authenticationInfo } = await verifyAuthenticationResponse({
        response: response as AuthenticationResponseJSON,
        expectedChallenge: challenge,
        expectedOrigin: rp.origin,
        expectedRPID: rp.id,
        requireUserVerification: false,
        credential: {
          id: passkey.id,
          publicKey: isoBase64URL.toBuffer(passkey.publicKey),
          counter: passkey.counter,
          transports: [...passkey.transports],
        },
      });
      return verified ? { counter: authenticationInfo.newCounter } : null;
    } catch {
      return null;
    }
  },
};
