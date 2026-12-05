/**
 * The Worker's one way to report what went wrong: a JSON line per event, which Workers Logs index
 * by field, so an alert can watch one `event` (a result given up on, the database away) rather
 * than a sentence. `event` is a stable kebab-case name; `fields` the ids that locate it, never
 * secrets or personal data beyond an account's id.
 */
export function logError(
  event: string,
  error?: unknown,
  fields: Record<string, unknown> = {},
): void {
  console.error(
    JSON.stringify({
      level: 'error',
      event,
      ...fields,
      ...(error === undefined
        ? {}
        : { error: error instanceof Error ? error.message : JSON.stringify(error) }),
    }),
  );
}
