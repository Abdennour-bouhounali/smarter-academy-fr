// What kind of world a lesson plays in (worldKinds.js): a flat world gives no kit tool but the lab; every 3D world does.
import { describe, it, expect } from 'vitest';
import { isFlatWorld, worldHasKitTools } from './worldKinds';
import { WORLDS } from './worlds';

// every flat world a lesson opens: the road still shared by the lessons not rebuilt yet, then one world per lesson on kit2d
const FLAT = [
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
  'schoolbag-day',
  'honey-harvest',
  'nest-boxes',
  'mural-wall',
  'automata-museum',
  'water-jets',
  'island-day',
  'reuse-workshop',
  'skate-park',
  'orienteering-race',
  'giant-game',
  'water-service',
  'fire-cadets',
  'chocolate-workshop',
  'preau-site',
  'agility-club',
  'games-saturday',
  'aquarium-backstage',
  'sailing-base',
  'school-fablab',
  'paper-mill',
  'park-model',
  'shadow-light',
  'school-chime',
  'dip-dye',
  'pen-pal-globe',
  'soapbox-race',
  'marking-robot',
  'fun-fair',
  'tile-workshop',
  'soap-workshop',
  'tennis-club',
  'moving-day',
  'game-jam',
];
// the former flat worlds, deleted on 2026-12-10 (a lesson has ONE world): none may come back by its name
const GONE = ['slab-yard', 'vault', 'riddle-isle', 'grand-zoom', 'number-gallery'];

describe('world kinds', () => {
  it('a kit2d world is flat: no training space, no knowledge sheets of the kit', () => {
    expect(isFlatWorld('talent-show')).toBe(true);
    expect(worldHasKitTools('talent-show')).toBe(false);
  });
  it('every other world of WORLDS has the kit’s tools; no world, no tools', () => {
    for (const id of Object.keys(WORLDS).filter((w) => !FLAT.includes(w))) {
      expect(isFlatWorld(id), id).toBe(false);
      expect(worldHasKitTools(id), id).toBe(true);
    }
    expect(worldHasKitTools(null)).toBe(false);
    expect(worldHasKitTools(undefined)).toBe(false);
  });
  it('a flat world is a world that exists', () => {
    for (const id of FLAT) {
      expect(Object.keys(WORLDS), id).toContain(id);
      expect(isFlatWorld(id), id).toBe(true);
    }
  });
  it('a deleted world is neither a world nor flat', () => {
    for (const id of GONE) {
      expect(Object.keys(WORLDS), id).not.toContain(id);
      expect(isFlatWorld(id), id).toBe(false);
    }
  });
});
