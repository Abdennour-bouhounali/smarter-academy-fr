// « Le plan de la galerie » as an adventure map (map.js) and the road replayed from a place (rules.js › holds,
// gatesOpen): the list's rules kept — a place opens when done, the next one, or in a preview; every name shown.
import { describe, it, expect } from 'vitest';
import { mapOf, mapMarkup, MAP_W, MAP_H } from './map';
import { layout, holds, replays, gatesOpen } from './rules';

const STEPS = [
  { id: 'warm', name: 'L’échauffement', icon: '⚡', quiz: { items: [{}, {}] } },
  { id: 'k1', name: 'La borne', icon: '🗝', key: { id: 'a' }, machine: { kind: 'kiosk' } },
  { id: 'k2', name: 'L’écran', icon: '🗝', key: { id: 'b' }, machine: { kind: 'kiosk' } },
  { id: 'carnet', name: 'Le carnet', icon: '✍️', rounds: [], gatesAfter: true },
  { id: 'fiche', name: 'La fiche avec $x$', icon: '📄', rounds: [] },
];
const L = layout(STEPS, { gates: true });
const ids = (xs) => xs.map((p) => p.id);

describe('mapOf — the places, what is lit, what opens', () => {
  it('done places lit, the next one glowing, the others pale and shut', () => {
    const m = mapOf({ steps: STEPS, L, stars: [3, 2, 0, 0, 0] });
    expect(m.places.map((p) => p.state)).toEqual(['done', 'done', 'next', 'far', 'far']);
    expect(m.places.map((p) => p.open)).toEqual([true, true, true, false, false]);
    expect(m.places.map((p) => p.stars)).toEqual([3, 2, 0, 0, 0]);
  });
  it('a teacher’s preview opens every place', () => {
    expect(mapOf({ steps: STEPS, L, stars: [0, 0, 0, 0, 0], preview: true }).places.every((p) => p.open)).toBe(true);
  });
  it('left to right, alternating sides of the road, all inside the map', () => {
    const { places } = mapOf({ steps: STEPS, L, stars: [0, 0, 0, 0, 0] });
    places.forEach((p, k) => k && expect(p.x).toBeGreaterThan(places[k - 1].x));
    expect(places.map((p) => p.side)).toEqual(['up', 'down', 'up', 'down', 'up']);
    expect(places.every((p) => p.x > 0 && p.x < MAP_W && p.y > 0 && p.y < MAP_H)).toBe(true);
  });
  it('a gate where the layout has gates (after k1, k2 and the opt-in carnet), passed when both sides are done', () => {
    const m = mapOf({ steps: STEPS, L, stars: [3, 3, 3, 0, 0] });
    expect(m.gates.map((g) => g.after)).toEqual([1, 2, 3]);
    expect(m.gates.map((g) => g.passed)).toEqual([true, false, false]);
  });
  it('Zéro stands between the places that frame his x, never on a dot', () => {
    const at = L.steps[2].wall;
    const m = mapOf({ steps: STEPS, L, stars: [3, 3, 0, 0, 0], s: at - 100 });
    expect(m.zero.x).toBeGreaterThan(m.places[1].x);
    expect(m.zero.x).toBeLessThan(m.places[2].x);
    expect(m.places.every((p) => Math.abs(p.x - m.zero.x) >= 46)).toBe(true);
  });
  it('the markup: one button per place, shut ones disabled, every name shown (a formula typeset), no list rows', () => {
    const m = mapOf({ steps: STEPS, L, stars: [3, 0, 0, 0, 0] });
    const html = mapMarkup(m, (t) => t.replace(/\$([^$]+)\$/g, '<i class="tx">$1</i>'));
    expect(html.match(/data-il-go="/g)).toHaveLength(STEPS.length);
    expect(html.match(/disabled/g)).toHaveLength(3);
    for (const s of STEPS) expect(html).toContain(s.name.replace(/\$x\$/, '<i class="tx">x</i>'));
    expect(html).not.toContain('il-maprow');
    expect(html.match(/data-ng-map-gate/g)).toHaveLength(3);
  });
});

describe('going back replays the road from there (holds, gatesOpen)', () => {
  const all = [true, true, true, true, true];
  it('everything done, goTo(k): every stop from k on holds him, none before', () => {
    for (let k = 0; k < STEPS.length; k++) expect(all.map((d, i) => holds(i, d, k))).toEqual(all.map((_, i) => i >= k));
  });
  it('a plain ride holds him only at the stops not done', () => {
    expect([true, true, false, false, false].map((d, i) => holds(i, d, null))).toEqual([
      false,
      false,
      true,
      true,
      true,
    ]);
    expect(replays(3, null)).toBe(false);
  });
  it('gates: a plain ride plays them between a step done and one not done; a replay after every replayed step', () => {
    expect(gatesOpen(1, { done: true, nextDone: false, replay: null, passed: false })).toBe(true);
    expect(gatesOpen(1, { done: true, nextDone: true, replay: null, passed: false })).toBe(false);
    expect(gatesOpen(1, { done: true, nextDone: true, replay: 1, passed: false })).toBe(true);
    expect(gatesOpen(2, { done: true, nextDone: true, replay: 1, passed: false })).toBe(true);
    // replay of k1 done: the engine moves the replay to k2 — the gates after k1 still open, those before k1 no more
    expect(gatesOpen(1, { done: true, nextDone: true, replay: 2, passed: false })).toBe(true);
    expect(gatesOpen(0, { done: true, nextDone: true, replay: 2, passed: false })).toBe(false);
    expect(STEPS.map((_, i) => holds(i, true, 2))).toEqual([false, false, true, true, true]);
    expect(gatesOpen(1, { done: true, nextDone: true, replay: 1, passed: true })).toBe(false);
    expect(ids(STEPS.filter((_, i) => L.steps[i].portiques))).toEqual(['k1', 'k2', 'carnet']);
  });
});

describe('« Recommencer la leçon » — what the save becomes (engine.js › restart: fromSave(null) through toSave)', () => {
  it('stars, gems, best, wallet and slips start again; the keys EVER held stay', async () => {
    const { toSave, fromSave } = await import('../slabYard/engine/rules');
    const before = toSave({ stars: { warm: 3, k1: 2 }, gems: {}, best: {}, wallet: 4, slips: [] }, STEPS, ['a']);
    expect(before.keys).toEqual(['a']);
    const after = toSave(fromSave(null, STEPS), STEPS, before.keysEver);
    expect(after.yard.stars).toEqual({});
    expect(after.yard.wallet).toBe(0);
    expect(after.stage).toBe(0);
    expect(after.keys).toEqual([]);
    expect(after.finished).toBe(false);
    expect(after.keysEver).toEqual(['a']);
  });
});
