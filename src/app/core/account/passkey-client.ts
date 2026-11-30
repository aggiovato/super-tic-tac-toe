import { InjectionToken } from '@angular/core';
import {
  type AuthenticationResponseJSON,
  browserSupportsWebAuthn,
  type PublicKeyCredentialCreationOptionsJSON,
  type PublicKeyCredentialRequestOptionsJSON,
  type RegistrationResponseJSON,
  startAuthentication,
  startRegistration,
} from '@simplewebauthn/browser';

/** The browser's passkey dialogs: one seam, so tests can answer for the device. */
export interface PasskeyClient {
  supported(): boolean;
  register(options: PublicKeyCredentialCreationOptionsJSON): Promise<RegistrationResponseJSON>;
  authenticate(options: PublicKeyCredentialRequestOptionsJSON): Promise<AuthenticationResponseJSON>;
}

/** The device's own passkeys, through `@simplewebauthn/browser`. */
export const PASSKEY_CLIENT = new InjectionToken<PasskeyClient>('PASSKEY_CLIENT', {
  providedIn: 'root',
  factory: () => ({
    supported: browserSupportsWebAuthn,
    register: (optionsJSON) => startRegistration({ optionsJSON }),
    authenticate: (optionsJSON) => startAuthentication({ optionsJSON }),
  }),
});
