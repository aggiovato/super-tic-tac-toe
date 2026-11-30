import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Translator } from '@i18n';
import type { Trip } from '../launcher.model';
import { NextTrip } from './next-trip';

describe('the next trip', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    TestBed.inject(Translator).setLang('en');
  });

  function render(trip: Trip, room = false) {
    const fixture = TestBed.createComponent(NextTrip);
    fixture.componentRef.setInput('trip', trip);
    if (room) {
      fixture.componentRef.setInput('room', {
        roomId: 'r00m',
        gameId: 'fleet',
        seat: 0,
        token: 't',
        savedAt: 0,
      });
    }
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  it('boards the main game the first time, with its blurb and no score', () => {
    const view = render({ kind: 'first', gameId: 'super3t' });
    expect(view.querySelector('h2')?.textContent).toBe('Super 3T');
    expect(view.querySelector('.score')).toBeNull();
    const board = view.querySelector('a.board')!;
    expect(board.getAttribute('aria-label')).toBe('Play: Super 3T');
    expect(board.getAttribute('href')).toBe('/super3t');
  });

  it('resumes the last game with who plays, the score and where it stands', () => {
    const view = render({
      kind: 'resume',
      gameId: 'dots',
      computer: 'advanced',
      wins: [4, 2],
      draws: 1,
      status: 'over',
    });
    expect(view.querySelector('.line')?.textContent).toContain('Computer');
    expect(view.querySelector('.score')?.textContent).toBe('4–2 · 1 drawn');
    expect(view.querySelector('.badge')?.textContent).toBe('Finished');
    expect(view.querySelector('a.board')?.getAttribute('aria-label')).toBe('Continue: Boxes');
  });

  it('offers the room this device holds a seat in as the way back', () => {
    const view = render({ kind: 'first', gameId: 'super3t' }, true);
    const room = view.querySelector('a.room')!;
    expect(room.textContent?.trim()).toBe('Ship Sink room');
    expect(room.getAttribute('href')).toBe('/fleet/online/r00m');
  });
});
