import { TestBed } from '@angular/core/testing';
import { Preferences } from './player-preferences';

const KEY = 'super3t.preferences';

describe('reading saved preferences', () => {
  beforeEach(() => localStorage.clear());

  it('reads the modes stored before schema 2 as today’s', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        play: {
          super3t: { mode: 'opponent', level: 'advanced' },
          classic: { mode: 'humans', level: 'beginner' },
        },
      }),
    );
    const play = TestBed.inject(Preferences).play();
    expect(play.super3t).toEqual({ mode: 'computer', level: 'advanced' });
    expect(play.classic).toEqual({ mode: 'local', level: 'beginner' });
  });

  it('falls back to the computer at Veterano for a mode or level it does not know', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ play: { dots: { mode: 'chess', level: 'genius' } } }),
    );
    expect(TestBed.inject(Preferences).play().dots).toEqual({
      mode: 'computer',
      level: 'intermediate',
    });
  });

  it('plays a game of hidden information against the computer, whatever was saved', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ play: { fleet: { mode: 'local', level: 'advanced' } } }),
    );
    const preferences = TestBed.inject(Preferences);
    expect(preferences.play().fleet).toEqual({ mode: 'computer', level: 'advanced' });
    // Two people on one device are not offered: asking for it changes nothing.
    preferences.setPlay('fleet', { mode: 'local', level: 'beginner' });
    expect(preferences.play().fleet.mode).toBe('computer');
  });

  it('starts a new player of every game against the computer at Veterano', () => {
    const play = TestBed.inject(Preferences).play();
    for (const setup of Object.values(play)) {
      expect(setup).toEqual({ mode: 'computer', level: 'intermediate' });
    }
  });
});
