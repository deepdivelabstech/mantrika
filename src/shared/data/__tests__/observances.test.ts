import { BUNDLED_CATALOG } from '@/shared/data/mantraCatalog';
import { OBSERVANCES, upcomingObservances } from '@/shared/data/observances';

describe('observances table', () => {
  it('is in strictly increasing date order with real dates', () => {
    for (let i = 0; i < OBSERVANCES.length; i++) {
      const { date } = OBSERVANCES[i]!;
      expect(date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(new Date(`${date}T00:00:00`).getTime())).toBe(false);
      if (i > 0) expect(date > OBSERVANCES[i - 1]!.date).toBe(true);
    }
  });

  it('only suggests mantras that exist in the catalog', () => {
    const ids = new Set(BUNDLED_CATALOG.map((m) => m.id));
    for (const o of OBSERVANCES) expect(ids.has(o.mantraId)).toBe(true);
  });

  it('covers through the end of 2027 with every Ekadashi', () => {
    expect(OBSERVANCES[OBSERVANCES.length - 1]!.date >= '2027-12-01').toBe(true);
    const ekadashis2027 = OBSERVANCES.filter(
      (o) => o.kind === 'ekadashi' && o.date.startsWith('2027'),
    );
    expect(ekadashis2027.length).toBeGreaterThanOrEqual(24);
  });

  it('has a Hindi name for every entry', () => {
    for (const o of OBSERVANCES) expect(o.nameHi.trim()).not.toBe('');
  });
});

describe('upcomingObservances', () => {
  it('includes today and respects the window and limit', () => {
    const list = upcomingObservances('2027-03-04', { limit: 3, windowDays: 30 });
    expect(list[0]!.date).toBe('2027-03-04');
    expect(list).toHaveLength(3);
    expect(list.every((o) => o.date <= '2027-04-03')).toBe(true);
  });

  it('returns nothing once the table runs out', () => {
    expect(upcomingObservances('2028-06-01')).toEqual([]);
  });
});
