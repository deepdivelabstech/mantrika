import { snapshotFrom } from '@/widget/widgetData';

const now = new Date('2026-12-07T10:00:00');

describe('widget snapshot', () => {
  it("shows today's rounds and the live streak", () => {
    expect(
      snapshotFrom(
        { streakDays: 9, roundsToday: 2, lastActiveDate: '2026-12-07' },
        { dailyGoalMalas: 3, lang: 'hi' },
        now,
      ),
    ).toEqual({ streakDays: 9, roundsToday: 2, goalMalas: 3, lang: 'hi' });
  });

  it("keeps yesterday's streak but not yesterday's rounds", () => {
    const s = snapshotFrom(
      { streakDays: 9, roundsToday: 2, lastActiveDate: '2026-12-06' },
      {},
      now,
    );
    expect(s.streakDays).toBe(9);
    expect(s.roundsToday).toBe(0);
  });

  it('shows 0 for a lapsed streak', () => {
    expect(snapshotFrom({ streakDays: 9, lastActiveDate: '2026-12-01' }, {}, now).streakDays).toBe(
      0,
    );
  });

  it('falls back to defaults with nothing stored', () => {
    expect(snapshotFrom(undefined, undefined, now)).toEqual({
      streakDays: 0,
      roundsToday: 0,
      goalMalas: 1,
      lang: 'en',
    });
  });
});
