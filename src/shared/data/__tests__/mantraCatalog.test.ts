import { BUNDLED_CATALOG } from '@/shared/data/mantraCatalog';
import { MANTRA_CATEGORIES } from '@/shared/types/models';

describe('bundled mantra catalog', () => {
  it('has unique ids', () => {
    const ids = BUNDLED_CATALOG.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('gives every mantra a name, Devanagari, chant, description and known category', () => {
    for (const m of BUNDLED_CATALOG) {
      expect(m.name.trim()).not.toBe('');
      expect(m.deva).toMatch(/[ऀ-ॿ]/);
      expect(m.chant.trim()).not.toBe('');
      expect(m.description?.trim()).toBeTruthy();
      expect(MANTRA_CATEGORIES).toContain(m.category);
    }
  });

  it('keeps ids that existing users may have stored', () => {
    const ids = new Set(BUNDLED_CATALOG.map((m) => m.id));
    for (const id of ['om-namah-shivaya', 'gayatri-mantra', 'hare-krishna', 'waheguru']) {
      expect(ids.has(id)).toBe(true);
    }
  });
});
