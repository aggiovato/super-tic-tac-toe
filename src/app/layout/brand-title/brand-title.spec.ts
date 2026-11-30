import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { BrandTitle } from './brand-title';

@Component({
  imports: [BrandTitle],
  template: `<app-brand-title [wonBoards]="won()" />`,
})
class Host {
  readonly won = signal<number | null>(null);
}

@Component({
  imports: [BrandTitle],
  template: `<app-brand-title [display]="true" />`,
})
class LauncherHost {}

describe('the brand title', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  const flapsShown = (fixture: { nativeElement: HTMLElement }) =>
    fixture.nativeElement.querySelector('.flaps')?.classList.contains('shown');

  it('takes a restored game as its baseline, and unfolds only when a board is won after', () => {
    const fixture = TestBed.createComponent(Host);
    fixture.detectChanges();
    // The saved game comes back with two boards won: not a closing.
    fixture.componentInstance.won.set(2);
    fixture.detectChanges();
    TestBed.tick();
    expect(flapsShown(fixture)).toBe(false);
    fixture.componentInstance.won.set(3);
    fixture.detectChanges();
    TestBed.tick();
    expect(flapsShown(fixture)).toBe(true);
  });

  it('leads home from a game, and is the plain title on the launcher, which it greets once', () => {
    vi.useFakeTimers();
    try {
      const game = TestBed.createComponent(Host);
      game.detectChanges();
      const home = (game.nativeElement as HTMLElement).querySelector('h1 a')!;
      expect(home.getAttribute('href')).toBe('/');

      const launcher = TestBed.createComponent(LauncherHost);
      launcher.detectChanges();
      expect((launcher.nativeElement as HTMLElement).querySelector('h1 a')).toBeNull();
      expect(flapsShown(launcher)).toBe(false);
      vi.advanceTimersByTime(500);
      launcher.detectChanges();
      expect(flapsShown(launcher)).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});
