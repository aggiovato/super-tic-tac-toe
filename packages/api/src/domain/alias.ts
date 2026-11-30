/**
 * The key an alias is unique by: compatibility-normalised (so look-alike forms of one letter are
 * one) and lowercased, so "Heber" and "heber" cannot both exist.
 */
export function aliasKey(alias: string): string {
  return alias.normalize('NFKC').toLowerCase();
}

/** An email as stored and compared: trimmed and lowercased. */
export function emailKey(email: string): string {
  return email.trim().toLowerCase();
}
