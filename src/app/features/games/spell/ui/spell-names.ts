import { type Player } from '@spell/core';
import type { SpellStore } from '@spell/state';
import type { Messages } from '@i18n';
import { playerLabel } from '@layout';

/** How a player is named on the Stop Spell screen: their own name, "Jugador n", the computer… */
export function nameOf(
  store: SpellStore,
  t: Messages,
  names: Parameters<typeof playerLabel>[1],
  symbol: Player,
): string {
  const participant = symbol === 'X' ? store.xPlayer() : store.xPlayer() === 0 ? 1 : 0;
  const side = {
    mode: store.mode(),
    level: store.level(),
    seat: store.seat(),
    aliases: store.aliases(),
  };
  return playerLabel(t, names, side, participant);
}
