import type { AccountError } from '@protocol';

/**
 * Why an account action did not happen: the API's refusal, the passkey dialog ending without a
 * passkey (closed, or no authenticator), or a device that keeps no passkeys.
 */
export type AccountProblem = AccountError | 'cancelled' | 'no-passkey';

/** An account action: done, or why not. */
export type AccountResult =
  { readonly ok: true } | { readonly ok: false; readonly problem: AccountProblem };
