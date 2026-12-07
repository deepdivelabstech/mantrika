import { nextStreakRiskTime } from '@/shared/lib/notifications';

const local = (iso: string, hh: number, mm = 0) => {
  const d = new Date(`${iso}T00:00:00`);
  d.setHours(hh, mm, 0, 0);
  return d;
};

describe('nextStreakRiskTime', () => {
  it('nudges tomorrow evening once today is already counted', () => {
    const at = nextStreakRiskTime({
      streakDays: 5,
      lastActiveDate: '2026-12-07',
      now: local('2026-12-07', 9),
    });
    expect(at).toEqual(local('2026-12-08', 20));
  });

  it('nudges tonight when today is not yet counted', () => {
    const at = nextStreakRiskTime({
      streakDays: 5,
      lastActiveDate: '2026-12-06',
      now: local('2026-12-07', 9),
    });
    expect(at).toEqual(local('2026-12-07', 20));
  });

  it('stays quiet after 20:00 when today is not yet counted', () => {
    expect(
      nextStreakRiskTime({
        streakDays: 5,
        lastActiveDate: '2026-12-06',
        now: local('2026-12-07', 20, 30),
      }),
    ).toBeNull();
  });

  it('skips streaks shorter than two days', () => {
    expect(
      nextStreakRiskTime({
        streakDays: 1,
        lastActiveDate: '2026-12-07',
        now: local('2026-12-07', 9),
      }),
    ).toBeNull();
  });

  it('skips a streak that already lapsed', () => {
    expect(
      nextStreakRiskTime({
        streakDays: 9,
        lastActiveDate: '2026-12-04',
        now: local('2026-12-07', 9),
      }),
    ).toBeNull();
  });

  it('rolls over month ends', () => {
    const at = nextStreakRiskTime({
      streakDays: 3,
      lastActiveDate: '2026-12-31',
      now: local('2026-12-31', 22),
    });
    expect(at).toEqual(local('2027-01-01', 20));
  });
});
