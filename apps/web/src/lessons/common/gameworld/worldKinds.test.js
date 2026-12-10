// What kind of world a lesson plays in (worldKinds.js): a flat world gives no kit tool but the lab; every 3D world does.
import { describe, it, expect } from 'vitest';
import { isFlatWorld, worldHasKitTools } from './worldKinds';
import { WORLDS } from './worlds';

describe('world kinds', () => {
  it('the slab yard is flat: no training space, no knowledge sheets of the kit', () => {
    expect(isFlatWorld('slab-yard')).toBe(true);
    expect(worldHasKitTools('slab-yard')).toBe(false);
  });
  it('every other world of WORLDS has the kit’s tools; no world, no tools', () => {
    for (const id of Object.keys(WORLDS).filter(
      (w) =>
        ![
          'slab-yard',
          'vault',
          'riddle-isle',
          'grand-zoom',
          'number-gallery',
          'tunable-world',
          'ligne-express',
          'science-stand',
          'party-road',
          'panoramic-tower',
          'affiches-du-vernissage',
          'food-truck',
          'rocket-club',
          'snow-week',
          'orchard-day',
          'bd-festival',
          'cake-frame',
          'judo-tournament',
          'talent-show',
        ].includes(w),
    )) {
      expect(isFlatWorld(id), id).toBe(false);
      expect(worldHasKitTools(id), id).toBe(true);
    }
    expect(worldHasKitTools(null)).toBe(false);
    expect(worldHasKitTools(undefined)).toBe(false);
  });
  it('a flat world is a world that exists', () => {
    expect(Object.keys(WORLDS)).toContain('slab-yard');
    // the vault (unit 4) is the slab yard's engine under a skin: flat too
    expect(Object.keys(WORLDS)).toContain('vault');
    expect(isFlatWorld('vault')).toBe(true);
    // the island (unit 4 since 2026-12-02): its own engine on the slab yard's shell, flat too
    expect(Object.keys(WORLDS)).toContain('riddle-isle');
    expect(isFlatWorld('riddle-isle')).toBe(true);
    // « le monde réglable » (2026-12-03): its own frame on the slab yard's shell, flat too
    expect(Object.keys(WORLDS)).toContain('tunable-world');
    expect(isFlatWorld('tunable-world')).toBe(true);
    // « Ligne Express » (2026-12-06): its own engine on the slab yard's shell, flat too
    expect(Object.keys(WORLDS)).toContain('ligne-express');
    expect(isFlatWorld('ligne-express')).toBe(true);
  });
});
