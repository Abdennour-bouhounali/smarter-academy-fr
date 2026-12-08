// « L’atelier des machines » in MISSION mode — the pure part (`machineMission.js`): tickets, screens, the price known,
// the seal, and the four moments played as gestures on the atelier's state. Values recomputed here by plain arithmetic.
import { describe, it, expect } from 'vitest';
import { parseMods, outOf } from './machineAtelier';
import {
  bandOf,
  canLaunch,
  canSeal,
  deal,
  enter,
  exprChipsOf,
  findOf,
  formulaOf,
  freshX,
  gridOf,
  lay,
  next,
  pickExpr,
  placeWord,
  ran,
  rebuild,
  screenOf,
  seal,
  sealed,
  sealOf,
  setX,
  stopsOf,
  ticketsOf,
  writeIn,
} from './machineMission';

const rnd = (() => {
  let s = 7;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
})();
const g = parseMods('times:4|plus:3');
const say = 'Une commande de test, assez longue.';
const STOPS = stopsOf([
  {
    id: 'a',
    mode: 'ticket',
    views: ['table'],
    key: { name: 'la clé' },
    orders: [
      { sit: 'menus', name: 'g', x: 3, say },
      { sit: 'taxi', name: 't', x: 10, say },
    ],
    rule: { sit: 'bowling', name: 'h' },
  },
  {
    id: 'b',
    mode: 'write',
    views: ['screen'],
    key: { name: 'la clé' },
    orders: [
      { sit: 'menus', name: 'g', x: 2, say },
      { sit: 'bowling', name: 'h', x: 3, say },
    ],
    rule: { sit: 'bowling', name: 'h' },
  },
  {
    id: 'c',
    mode: 'find',
    views: ['graph'],
    key: { name: 'la clé' },
    orders: [
      { sit: 'menus', name: 'g', target: 31, say },
      { sit: 'phone', name: 'm', target: 18, say },
    ],
    rule: { sit: 'menus', name: 'g' },
  },
]);
const [A, B, C] = STOPS;

describe('the orders', () => {
  it('three tickets: the right one, the order reversed, 4x read as 43', () => {
    const t = ticketsOf(g, 3);
    expect(t.right).toBe(4 * 3 + 3);
    expect(t.wrongs.map((w) => [w.kind, w.v])).toEqual([
      ['order', (3 + 3) * 4],
      ['glued', 43 + 3],
    ]);
    // a decimal multiplier is never glued: what leaves the first module instead (the taxi)
    const taxi = ticketsOf(parseMods('times:1.5|plus:4'), 10);
    expect([taxi.right, ...taxi.wrongs.map((w) => w.v)]).toEqual([1.5 * 10 + 4, (10 + 4) * 1.5, 1.5 * 10]);
  });
  it('the screen: five different tokens, the gaps are x and the output', () => {
    const o = A.orders[0];
    const S = screenOf({ ...o, x: 2 });
    expect(S.tokens.map((t) => t.v)).toEqual([2, 4, 11, 20, 45]);
    expect(S.gaps).toEqual({ in: 'x', out: 'y' });
  });
  it('the price known: one antecedent on the range, else refused', () => {
    expect(findOf({ sit: 'menus', target: 31 })).toBe(7);
    expect(findOf({ sit: 'phone', target: 18 })).toBe(4);
    expect(() => findOf({ sit: 'menus', target: 30 })).toThrow();
  });
  it('the views are cumulative, and every situation keeps its reserved numbers', () => {
    expect(STOPS.map((s) => s.views)).toEqual([['table'], ['table', 'screen'], ['table', 'screen', 'graph']]);
    expect(A.reserved.menus).toEqual([3, 2, 7]);
    expect(freshX(A.orders[0], [{ x: 3, n: 1 }], A.reserved.menus, 'ticket')).toBe(4);
  });
  it('the expressions after x ↦: the machine, the order reversed, the numbers glued', () => {
    expect(exprChipsOf(parseMods('times:6|plus:2')).map((c) => c.tex)).toEqual(['6x + 2', '6(x + 2)', 'x + 62']);
  });
  it('the seal never passes a wrong machine by luck, and never uses a number he ran', () => {
    const h = parseMods('times:6|plus:2');
    const ok = sealOf({ truth: h, his: parseMods('times:6|plus:2'), range: [1, 8, 1], avoid: [4], near: 4 });
    expect(ok).toEqual({ x: 3, his: 20, truth: 20, ok: true });
    // 2x + 14 meets 6x + 2 at x = 3 only: the seal picks another number
    const luck = sealOf({ truth: h, his: parseMods('times:2|plus:14'), range: [1, 8, 1], avoid: [4], near: 4 });
    expect(luck.ok).toBe(false);
    expect(luck.x).not.toBe(3);
    expect(luck.his).toBe(2 * luck.x + 14);
    expect(luck.truth).toBe(6 * luck.x + 2);
  });
  it('a stop replayed with every number of the range in his table: the seal tests just beyond, never one he ran', () => {
    const h = parseMods('times:6|plus:2');
    const all = [1, 2, 3, 4, 5, 6, 7, 8];
    const s = sealOf({ truth: h, his: h, range: [1, 8, 1], avoid: all, near: 4 });
    expect(s).toEqual({ x: 9, his: 56, truth: 56, ok: true });
    const wrong = sealOf({ truth: h, his: parseMods('times:2|plus:14'), range: [1, 8, 1], avoid: all, near: 4 });
    expect(wrong.ok).toBe(false);
    expect(all).not.toContain(wrong.x);
  });
  it('the grid of a range', () => {
    expect(gridOf([0.5, 2, 0.5])).toEqual([0.5, 1, 1.5, 2]);
  });
});

describe('the four moments, as gestures', () => {
  it('ticket: predict, run (his ticket stays beside), a new order after a mismatch, the rule, the seal', () => {
    let w = enter(null, A, rnd);
    expect(w.sit).toBe('menus');
    expect(w.m.moment).toBe('predict');
    expect(canLaunch(w, A)).toBe(false);
    // the band and the formula never hold the ticket to predict
    expect(bandOf(w, A, false).say).not.toMatch(/\$15\$/);
    expect(formulaOf(w, A, false)).toBe('g(3) = \\,?');
    w = lay(w, 24);
    expect(canLaunch(w, A)).toBe(true);
    w = ran(w, A);
    expect([w.m.moment, w.m.out, w.m.his, w.m.match, w.m.miss]).toEqual(['ran', 15, 24, false, 1]);
    // what was SEEN only (his ticket is another one), never how the machine computes (review of 2026-12-03)
    expect(w.m.why).toMatch(/Ton ticket disait \$24\$/);
    expect(w.m.why).not.toMatch(/faux|ordre|d’abord|puis|\\times|\+\s*3/);
    expect(w.m.why).not.toMatch(/\$15\$/);
    // the run is recorded by the atelier itself; here, by hand
    w = { ...w, runs: [{ x: 3, n: 1 }] };
    w = next(w, A, rnd);
    expect(w.m.order.x).not.toBe(3);
    expect(w.m.order.again).toBe(true);
    expect(w.m.queue).toHaveLength(3);
    w = ran(lay(w, outOf(g, w.m.order.x)), A);
    expect(w.m.match).toBe(true);
    w = next(w, A, rnd);
    expect(w.sit).toBe('taxi');
    w = next(ran(lay(w, 19), A), A, rnd);
    // the rule: the bowling's modules have left
    expect([w.m.moment, w.sit, w.mods.length]).toEqual(['rule', 'bowling', 0]);
    expect(canSeal(w, A)).toBe(false);
    // he builds 6x + 2 in the wrong order first
    w = { ...w, mods: parseMods('plus:2|times:6', 'u') };
    w = sealed(seal(w, A));
    expect(w.m.seal.ok).toBe(false);
    expect(w.m.seal.his).toBe((w.m.seal.x + 2) * 6);
    expect(w.m.seal.truth).toBe(6 * w.m.seal.x + 2);
    const tried = w.m.seal.x;
    w = rebuild(w);
    expect(w.m.moment).toBe('rule');
    w = { ...w, mods: parseMods('times:6|plus:2', 'u') };
    w = sealed(seal(w, A));
    expect(w.m.moment).toBe('sealed');
    expect(w.m.seal.x).not.toBe(tried);
    expect(w.built.bowling.map((m) => m.k)).toEqual(['times', 'plus']);
    expect(w.m.miss).toBe(2);
  });
  it('write: two numbers in the screen, the kiosk writes its own beside; then x ↦ □; the memory of C', () => {
    let w = enter({ sit: 'menus', runs: [{ x: 3, n: 1 }], runsBy: { bowling: [{ x: 4, n: 1 }] } }, B, rnd);
    expect(w.runs).toEqual([{ x: 3, n: 1 }]);
    w = writeIn(w, 'in', 'y');
    w = writeIn(w, 'out', 'y'); // a token is in one gap at a time
    expect(w.m.his).toEqual({ in: null, out: 'y' });
    w = writeIn(w, 'in', 'x');
    w = ran(w, B);
    expect([w.m.match, w.m.out]).toEqual([true, 11]);
    expect(w.notes.at(-1)).toMatchObject({ name: 'g', x: 2, y: 11 });
    w = next(w, B, rnd);
    expect(w.sit).toBe('bowling');
    expect(w.runs).toEqual([{ x: 4, n: 1 }]);
    w = next(ran(writeIn(writeIn(w, 'in', 'k'), 'out', 'y'), B), B, rnd);
    // a mismatch: one more order of the bowling, then the rule
    expect(w.m.order.again).toBe(true);
    w = next(ran(writeIn(writeIn(w, 'in', 'x'), 'out', 'y'), B), B, rnd);
    expect(w.m.moment).toBe('rule');
    w = pickExpr(w, 'rev');
    expect(formulaOf(w, B, false)).toBe('h : x \\mapsto 6(x + 2)');
    w = sealed(seal(w, B));
    expect(w.m.seal.ok).toBe(false);
    w = sealed(seal(pickExpr(rebuild(w), 'expr'), B));
    expect(w.m.moment).toBe('sealed');
  });
  it('find: tries stay, the first two are free, then the two words on his own column', () => {
    let w = enter(null, C, rnd);
    expect(w.x).toBe(1);
    for (const x of [5, 6, 8]) w = ran(setX(w, x), C);
    expect([w.m.moment, w.m.tries, w.m.miss]).toEqual(['predict', 3, 1]);
    expect(w.m.why).toMatch(/plus grand, ou plus petit/);
    expect(w.m.why).not.toMatch(/\$7\$/);
    w = ran(setX(w, 7), C);
    expect([w.m.moment, w.m.found]).toEqual(['ran', { menus: 7 }]);
    w = next(w, C, rnd);
    expect(w.sit).toBe('phone');
    w = next(ran(setX(w, 4), C), C, rnd);
    expect([w.m.moment, w.sit, w.m.col]).toEqual(['rule', 'menus', 7]);
    w = placeWord(placeWord(w, 'img', 'x:7'), 'ant', 'y:7');
    expect(canSeal(w, C)).toBe(true);
    w = sealed(seal(w, C));
    expect(w.m.seal.ok).toBe(false);
    expect(w.m.seal.truth).toBe(4 * w.m.seal.x + 3);
    w = placeWord(placeWord(rebuild(w), 'img', 'y:7'), 'ant', 'x:7');
    w = sealed(seal(w, C));
    expect(w.m.moment).toBe('sealed');
  });
  it('a dealt number already in his table is replaced: the table never shows the answer', () => {
    const w0 = enter(null, A, rnd);
    const w = deal({ ...w0, sit: 'taxi', runs: [], runsBy: { menus: [{ x: 3, n: 1 }] } }, A, rnd);
    expect(w.m.order.x).not.toBe(3);
  });
});
