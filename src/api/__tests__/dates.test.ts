import { daysLeft, leavingSoon, showingUntil } from '../dates';

const now = new Date(2026, 11, 15, 22, 30);

describe('leavingSoon', () => {
  it('describes films leaving within a week', () => {
    expect(leavingSoon(new Date(2026, 11, 15, 0, 0), now)).toBe('Last day today');
    expect(leavingSoon(new Date(2026, 11, 16), now)).toBe('Leaving tomorrow');
    expect(leavingSoon(new Date(2026, 11, 20), now)).toBe('Leaving in 5 days');
  });

  it('stays quiet for later, past or unknown dates', () => {
    expect(leavingSoon(new Date(2026, 11, 30), now)).toBeNull();
    expect(leavingSoon(new Date(2026, 11, 10), now)).toBeNull();
    expect(leavingSoon(null, now)).toBeNull();
  });
});

describe('showingUntil', () => {
  it('formats the end date', () => {
    expect(showingUntil(new Date(2026, 11, 24), now)).toMatch(/^Showing until .*24.*Dec/);
    expect(showingUntil(new Date(2026, 11, 1), now)).toBeNull();
  });

  it('counts calendar days, ignoring the time', () => {
    expect(daysLeft(new Date(2027, 0, 1, 0, 1), now)).toBe(17);
  });
});
