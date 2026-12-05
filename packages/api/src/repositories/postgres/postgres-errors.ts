/** Whether Postgres refused with `code` (SQLSTATE), whichever driver raised it (cause chain). */
export function hasPostgresCode(error: unknown, code: (value: string) => boolean): boolean {
  for (let cause = error; cause instanceof Object; cause = (cause as { cause?: unknown }).cause) {
    const found = (cause as { code?: unknown }).code;
    if (typeof found === 'string' && code(found)) {
      return true;
    }
  }
  return false;
}

/** A unique index refused the row (23505). */
export const isUniqueViolation = (error: unknown): boolean =>
  hasPostgresCode(error, (code) => code === '23505');

/** A row points at one that is gone (23503: an account deleted). */
export const isForeignKeyViolation = (error: unknown): boolean =>
  hasPostgresCode(error, (code) => code === '23503');

/** Any integrity rule refused the row (class 23): writing it again cannot succeed. */
export const isIntegrityViolation = (error: unknown): boolean =>
  hasPostgresCode(error, (code) => code.startsWith('23'));
