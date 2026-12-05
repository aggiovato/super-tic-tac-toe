import { MESSAGES } from '@i18n/testing';
import { participantName, playerLabel } from './participant-name';

const t = MESSAGES.en;
const none: readonly [string, string] = ['', ''];

describe('how a player is labelled on their card', () => {
  it('calls this device\'s player "You" against the computer, and the computer by its level', () => {
    const side = { mode: 'computer', level: 'beginner' } as const;
    expect(playerLabel(t, none, side, 0)).toBe('You');
    expect(playerLabel(t, none, side, 1)).toBe(t.opponents.beginner);
    expect(playerLabel(t, ['Ana', ''], side, 0)).toBe('Ana');
  });

  it('numbers two people here unless they typed names', () => {
    const side = { mode: 'local', level: 'beginner' } as const;
    expect(playerLabel(t, none, side, 1)).toBe('Player 2');
    expect(playerLabel(t, ['', 'Leo'], side, 1)).toBe('Leo');
  });

  it('online, "You" and "Rival" once the room names the seat', () => {
    expect(playerLabel(t, none, { mode: 'online', level: 'beginner', seat: 1 }, 1)).toBe('You');
    expect(playerLabel(t, none, { mode: 'online', level: 'beginner', seat: 1 }, 0)).toBe('Rival');
    expect(playerLabel(t, none, { mode: 'online', level: 'beginner', seat: null }, 0)).toBe(
      'Player 1',
    );
  });

  it('online, a player signed in by their alias, in sentences too; a guest rival by none', () => {
    const side = {
      mode: 'online',
      level: 'beginner',
      seat: 0,
      aliases: ['Ana', 'Leo'],
    } as const;
    expect(playerLabel(t, none, side, 1)).toBe('Leo');
    expect(participantName(t, none, side, 1)).toBe('Leo');
    // The account's alias, over a name typed on this device.
    expect(playerLabel(t, ['Annie', ''], side, 0)).toBe('Ana');
    const guest = { ...side, aliases: ['Ana', null] } as const;
    expect(playerLabel(t, none, guest, 1)).toBe('Rival');
    expect(participantName(t, none, guest, 1)).toBeNull();
  });
});
