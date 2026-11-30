import type { RelyingParty } from './passkeys';

/** A development server on this machine (ng serve, the e2e build): always one of ours. */
const LOCAL = /^http:\/\/(?:localhost|127\.0\.0\.1)(?::\d{1,5})?$/;

/** Where the API may be called from: the app's own address and, for a PR, its preview's pattern. */
export interface OriginRules {
  /** The environment's app (production, pre). */
  readonly APP_ORIGIN?: string;
  /** A PR preview's version aliases on workers.dev, as a regular expression. */
  readonly APP_ORIGIN_PATTERN?: string;
}

/**
 * The page a request comes from, when it is one of the app's own (its `Origin` header): the
 * origin passkeys are verified against, and its host, the domain they are bound to. Null for any
 * other origin, or none: a request that changes something must come from the app.
 */
export function relyingPartyOf(
  origin: string | undefined,
  rules: OriginRules,
): RelyingParty | null {
  if (!origin) {
    return null;
  }
  const allowed =
    LOCAL.test(origin) ||
    origin === rules.APP_ORIGIN ||
    (!!rules.APP_ORIGIN_PATTERN && new RegExp(rules.APP_ORIGIN_PATTERN).test(origin));
  return allowed ? { origin, id: new URL(origin).hostname } : null;
}
