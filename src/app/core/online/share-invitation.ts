/** What sharing a room's invitation did: the share sheet opened, the link was copied, or neither. */
export type SharedInvitation = 'shared' | 'copied' | 'failed';

/**
 * Shares a room's link: the device's share sheet where there is one (with a line naming the game),
 * otherwise the clipboard. Dismissing the sheet or a refused clipboard is `failed`.
 */
export async function shareInvitation(
  navigator: Navigator | undefined,
  url: string,
  text: string,
): Promise<SharedInvitation> {
  try {
    if (typeof navigator?.share === 'function') {
      await navigator.share({ url, text });
      return 'shared';
    }
    await navigator?.clipboard.writeText(url);
    return navigator?.clipboard ? 'copied' : 'failed';
  } catch {
    return 'failed';
  }
}
