import { DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DeviceStore } from './device-store';

describe('what the device keeps', () => {
  beforeEach(() => localStorage.clear());

  it('keeps text and JSON by key, and forgets them', () => {
    const device = TestBed.inject(DeviceStore);
    expect(device.write('a', 'uno')).toBe(true);
    expect(device.read('a')).toBe('uno');
    device.writeJson('b', { n: 1 });
    expect(device.readJson('b')).toEqual({ n: 1 });
    device.remove('a');
    expect(device.read('a')).toBeNull();
  });

  it('reads nothing from what is not JSON', () => {
    localStorage.setItem('broken', '{not json');
    expect(TestBed.inject(DeviceStore).readJson('broken')).toBeNull();
  });

  it('where storage is blocked, finds nothing and says it could not keep anything', () => {
    const blocked = {
      get localStorage(): Storage {
        throw new Error('SecurityError');
      },
    };
    TestBed.configureTestingModule({
      providers: [{ provide: DOCUMENT, useValue: { defaultView: blocked } }],
    });
    const device = TestBed.inject(DeviceStore);
    expect(device.write('a', 'uno')).toBe(false);
    expect(device.read('a')).toBeNull();
    expect(() => device.remove('a')).not.toThrow();
  });
});
