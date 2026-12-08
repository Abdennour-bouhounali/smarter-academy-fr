// Lesson `notion-de-fonction`, « La halte s’ouvre »: its three stops played in « L’atelier des machines », mission mode
// (`yard.js › MISSIONS`, `lessonlab/workbench/machineMission.js`). Every value the student meets is recomputed here
// by plain arithmetic from the real situations (France, 2026 prices of the atelier), and the stops keep their keys.
import { describe, it, expect } from 'vitest';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { namesNumber } from '../../../../../../common/gameworld/numberGallery/functions';
import {
  bandOf,
  enter,
  exprChipsOf,
  screenOf,
  sealOf,
  stopsOf,
  ticketsOf,
} from '../../../../../../common/lessonlab/workbench/machineMission';
import { MISSIONS, ORDERS, SCREENS, TICKETS, YARD } from './yard';

// the machines of the orders, written again by hand
const F = {
  menus: (x) => 4 * x + 3,
  bowling: (x) => 6 * x + 2,
  parking: (x) => 2 * x + 1,
  taxi: (x) => 1.5 * x + 4,
  savings: (x) => 10 * x + 40,
  phone: (x) => 2 * x + 10,
};
const STOPS = stopsOf(MISSIONS);

describe('the three stops keep their keys, their order and what each proves', () => {
  it('k1 image, k2 notation, k3 mots — each machine step opts in, the kiosk levels stay', () => {
    const steps = YARD.steps.filter((s) => s.machine);
    expect(steps.map((s) => [s.id, s.key.id, s.machine.kind, s.machine.mission.id])).toEqual([
      ['k1', 'image', 'kiosk', 'k1'],
      ['k2', 'notation', 'kiosk', 'k2'],
      ['k3', 'mots', 'kiosk', 'k3'],
    ]);
    expect(STOPS.map((s) => [s.id, s.mode])).toEqual([
      ['k1', 'ticket'],
      ['k2', 'write'],
      ['k3', 'find'],
    ]);
    expect(STOPS.map((s) => s.key.name)).toEqual(steps.map((s) => s.key.name));
  });
  it('the views arrive as he earns them, earlier ones staying', () => {
    expect(STOPS.map((s) => s.views)).toEqual([['table'], ['table', 'screen'], ['table', 'screen', 'graph']]);
  });
  it('the orders reuse the kiosk levels’ own numbers, and draw on more real situations', () => {
    const k1 = STOPS[0].orders;
    expect(k1.filter((o) => ['menus', 'bowling', 'parking'].includes(o.sit)).map((o) => o.x)).toEqual(
      TICKETS.map((l) => l.x),
    );
    expect(STOPS[1].orders.filter((o) => o.sit !== 'savings').map((o) => o.x)).toEqual(SCREENS.map((l) => l.x));
    expect(STOPS[2].orders.filter((o) => o.sit !== 'phone').map((o) => o.target)).toEqual(
      ORDERS.filter((l) => l.mode === 'order').map((l) => l.target),
    );
    const sits = new Set(STOPS.flatMap((s) => s.orders.map((o) => o.sit)));
    expect([...sits].sort()).toEqual(['bowling', 'menus', 'parking', 'phone', 'savings', 'taxi']);
  });
});

describe('every value, recomputed', () => {
  it('k1 — the tickets: g(3) = 15, t(10) = 19, g(5) = 23, h(4) = 26, p(1,5) = 4, with two known mistakes each', () => {
    const k1 = STOPS[0].orders;
    expect(k1.map((o) => ticketsOf(o.mods, o.x).right)).toEqual([15, 19, 23, 26, 4]);
    expect(k1.map((o) => ticketsOf(o.mods, o.x).right)).toEqual(k1.map((o) => F[o.sit](o.x)));
    expect(k1.map((o) => ticketsOf(o.mods, o.x).wrongs.map((w) => w.v))).toEqual([
      [(3 + 3) * 4, 43 + 3],
      [(10 + 4) * 1.5, 1.5 * 10],
      [(5 + 3) * 4, 45 + 3],
      [(4 + 2) * 6, 64 + 2],
      [(1.5 + 1) * 2, 2 * 1.5],
    ]);
  });
  it('k2 — the screens: g(2) = 11, l(3) = 70, h(3) = 20; then h : x ↦ 6x + 2', () => {
    const k2 = STOPS[1].orders;
    expect(k2.map((o) => screenOf(o).tokens.find((t) => t.id === 'y').v)).toEqual([11, 70, 20]);
    expect(k2.map((o) => F[o.sit](o.x))).toEqual([11, 70, 20]);
    expect(k2.map((o) => screenOf(o).tokens.map((t) => t.v))).toEqual([
      [2, 4, 11, (2 + 3) * 4, 42 + 3],
      [3, 10, 70, (3 + 40) * 10, 103 + 40],
      [3, 6, 20, (3 + 2) * 6, 63 + 2],
    ]);
    expect(exprChipsOf(STOPS[1].rule.mods).map((c) => c.tex)).toEqual(['6x + 2', '6(x + 2)', 'x + 62']);
  });
  it('k3 — the prices known: 31 € is 7 menus, 18 € is 4 Go, 38 € is 6 games — one antecedent each', () => {
    const k3 = STOPS[2].orders;
    expect(k3.map((o) => o.x)).toEqual([7, 4, 6]);
    expect(k3.map((o) => F[o.sit](o.x))).toEqual(k3.map((o) => o.target));
    for (const o of k3) {
      const xs = [];
      for (let x = o.range[0]; x <= o.range[1]; x += o.range[2]) if (F[o.sit](x) === o.target) xs.push(x);
      expect(xs).toEqual([o.x]);
    }
  });
  it('the seals: numbers he has not run, never one a later stop reserves', () => {
    const k1 = STOPS[0];
    const avoid = [4, ...k1.reserved.bowling];
    const s = sealOf({ truth: k1.rule.mods, his: k1.rule.mods, range: k1.rule.range, avoid, near: 4 });
    expect(s).toEqual({ x: 5, his: F.bowling(5), truth: 32, ok: true });
    expect(k1.reserved.bowling).toEqual([4, 3, 6]);
    expect(k1.reserved.menus).toEqual([3, 5, 2, 7]);
  });
});

describe('the words', () => {
  it('French typography in every sentence of the missions', () => {
    for (const s of stringsIn(MISSIONS)) expect(typographyErrors(s), s).toEqual([]);
    for (const st of STOPS) {
      let w = enter(null, st, () => 0.5);
      for (const t of [bandOf(w, st, false).say, bandOf(w, st, false).hint]) expect(typographyErrors(t), t).toEqual([]);
      w = { ...w, m: { ...w.m, moment: 'rule' } };
    }
  });
  it('an order never names the value he must predict', () => {
    for (const st of STOPS)
      for (const o of st.orders) {
        const y = st.mode === 'find' ? o.x : F[o.sit](o.x);
        expect(namesNumber(o.say, y), `${o.sit}: ${o.say}`).toBe(false);
      }
  });
});
