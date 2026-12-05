import { CODE, play } from '@crack/core/testing';
import { MESSAGES } from '@i18n/testing';
import { marksOf, ticketsOf } from './crack-views';

describe("the beginner's marks", () => {
  it('marks each digit in its seat, on the train elsewhere, or off it', () => {
    // The code is 0193.
    expect(CODE).toBe('0193');
    expect(marksOf('0123', CODE)).toEqual(['seat', 'seat', 'off', 'seat']);
    expect(marksOf('9301', CODE)).toEqual(['coach', 'coach', 'coach', 'coach']);
    expect(marksOf('4567', CODE)).toEqual(['off', 'off', 'off', 'off']);
  });

  it('puts the marks on a ticket and in its name only when helping', () => {
    const view = play(CODE, '0123');
    const helped = ticketsOf(view, MESSAGES.en, 1, CODE)[0];
    expect(helped?.marks).toEqual(['seat', 'seat', 'off', 'seat']);
    expect(helped?.label).toBe(
      'Ticket 1: 0 1 2 3, 3 seats, 0 coaches; 0 in its seat, 1 in its seat, 2 off the train, 3 in its seat',
    );
    const plain = ticketsOf(view, MESSAGES.en, 1)[0];
    expect(plain?.marks).toBeNull();
    expect(plain?.label).toBe('Ticket 1: 0 1 2 3, 3 seats, 0 coaches');
  });
});
