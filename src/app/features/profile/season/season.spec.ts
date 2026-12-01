import { TestBed } from '@angular/core/testing';
import type { AccountStats } from '@protocol';
import { Season } from './season';

const stats: AccountStats = {
  games: {
    classic: { played: 1, won: 1, lost: 0, drawn: 0, verified: 1 },
    dots: { played: 3, won: 1, lost: 1, drawn: 1, verified: 0 },
  },
  latest: [
    { gameId: 'dots', outcome: 'lost', rival: { kind: 'local' }, verified: false, finishedAt: 3 },
    {
      gameId: 'classic',
      outcome: 'won',
      rival: { kind: 'account', alias: 'Leo', avatar: 'sailor' },
      verified: true,
      finishedAt: 2,
    },
  ],
};

function render() {
  const fixture = TestBed.createComponent(Season);
  fixture.componentRef.setInput('stats', stats);
  fixture.detectChanges();
  return { el: fixture.nativeElement as HTMLElement, fixture };
}

const text = (el: Element | null) => el?.textContent?.replace(/\s+/g, ' ').trim() ?? '';

describe('the season by game', () => {
  it('opens on the most played game and shows its figures and games', () => {
    const { el } = render();
    expect(text(el.querySelector('[aria-pressed="true"]'))).toBe('Boxes');
    expect([...el.querySelectorAll('.figure .sr-only')].map(text)).toEqual([
      '03',
      '01',
      '01',
      '01',
    ]);
    expect([...el.querySelectorAll('.game .name')].map(text)).toEqual(['Two players']);
  });

  it('switches to another game with its pill', () => {
    const { el, fixture } = render();
    [...el.querySelectorAll<HTMLButtonElement>('.pill')]
      .find((pill) => text(pill) === 'Classic')
      ?.click();
    fixture.detectChanges();
    expect(text(el.querySelector('[aria-pressed="true"]'))).toBe('Classic');
    expect([...el.querySelectorAll('.game .name')].map(text)).toEqual(['Leo']);
    expect(text(el.querySelector('.game .when'))).toContain('online');
  });
});
