// « Les jeunes sapeurs-pompiers »: the scene box, the pale decors (A2), the geometry of the places — the ladder's
// scale, the bâche and the cup on one scale, the pump's dial, the tank and the bâche on one scale, the road — the
// algebra of units (re-computed by an oracle of the test's own) and the benches of the fiche.
import { describe, expect, it } from 'vitest';
import {
  BACHE,
  CUP,
  DIAL,
  GROUND,
  H,
  KL,
  LAD,
  POOL,
  TANK,
  W,
  boardDecor,
  dialAngle,
  dialAt,
  groundDecor,
  kindOf,
  knobAt,
  labelSvg,
  ly,
  magnetSvg,
  road,
  roadAt,
  rx,
  snapTo,
  stackSvg,
  tankSvg,
  ty,
  unitDiv,
  unitMul,
  unitOf,
  unitText,
  yardDecor,
} from './field';
import { UNITS, benchOf, resultUnit } from './labs';
import { proveBench } from '../../../../test/benchProof';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
/**
 * The oracle's own unit algebra: a unit as a list of [symbol, power] read by hand (« m/s » → m¹ s⁻¹), a product adds
 * the powers, the writing puts the positive powers over the negative ones.
 */
const powers = (u) => {
  const out = new Map();
  const [up, down = ''] = u.split('/');
  for (const [part, sign] of [
    [up, 1],
    [down, -1],
  ])
    for (const tok of part.split('·').filter((t) => t && t !== '1')) {
      const e = tok.endsWith('²') ? 2 : 1;
      const s = tok.replace('²', '');
      out.set(s, (out.get(s) ?? 0) + sign * e);
    }
  return out;
};
const oracleUnit = (a, op, b) => {
  const out = new Map(powers(a));
  for (const [s, e] of powers(b)) out.set(s, (out.get(s) ?? 0) + (op === '×' ? e : -e));
  const up = [...out].filter(([, e]) => e > 0).map(([s, e]) => s + (e === 2 ? '²' : ''));
  const down = [...out].filter(([, e]) => e < 0).map(([s, e]) => s + (e === -2 ? '²' : ''));
  if (!down.length) return up.join('·') || '1';
  return `${up.join('·') || '1'}/${down.join('·')}`;
};

describe('fire-cadets: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [yardDecor(), groundDecor(), boardDecor()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
    }
  });
  it('no text under 13 px in the drawings', () => {
    const all = [
      yardDecor(),
      groundDecor(),
      boardDecor(),
      tankSvg({ v: 1200, w: 1800 }),
      labelSvg([10, 10], '1,5', ['m', 's']),
    ].join('');
    for (const m of all.matchAll(/font-size="(\d+)"/g)) expect(Number(m[1])).toBeGreaterThanOrEqual(13);
  });
});

describe('fire-cadets: the yard', () => {
  it('the ladder: 20 px a metre, 30 m inside the scene', () => {
    expect(ly(0)).toBe(GROUND);
    expect(ly(1) - ly(2)).toBe(LAD.k);
    expect(ly(LAD.top)).toBeGreaterThan(0);
    // the test: 24 m in 16 s, ONE second's piece of 1,5 m stacked 16 times reaches the ladder's top exactly
    expect(16 * 1.5).toBe(24);
    const svg = stackSvg({ p: 1.5, shown: 16, label: ' m' });
    expect((svg.match(/class="fc-piece[ "]/g) ?? []).length).toBe(16);
    expect(svg).toContain('16 × 1,5 m');
  });
  it('the cup and the bâche share one scale; a slice snaps to 10 L', () => {
    expect(CUP.k).toBe(BACHE.k);
    expect(5 * 150).toBe(750);
    expect(GROUND - BACHE.cap * BACHE.k).toBeGreaterThan(0);
    expect(snapTo(147, 10, 10, 250)).toBe(150);
    expect(snapTo(1.63, 0.1, 0.1, 3)).toBe(1.6);
    expect(snapTo(1.4, 0.5, 0.5, 3)).toBe(1.5);
  });
});

describe('fire-cadets: the drill ground', () => {
  it('the tank and the bâche on one scale: 3 000 L at the tank’s top, 2 100 L at the bâche’s brim', () => {
    expect(ty(TANK.cap)).toBe(TANK.top);
    expect(ty(POOL.cap)).toBe(POOL.brim);
    expect(300 * KL).toBeCloseTo(56, 9);
    expect(7 * 300).toBe(POOL.cap);
  });
  it('the dial: 0 and 10 apart, each minute 30°, the pointer names the nearest minute', () => {
    expect(dialAngle(0)).toBe(-150);
    expect(dialAngle(10)).toBe(150);
    for (let m = 0; m <= DIAL.max; m += 1) expect(dialAt(knobAt(m)), `${m}`).toBe(m);
  });
  it('the road: every 100 m, its km marks inside the scene', () => {
    const R = road(9);
    expect(rx(R, 0)).toBe(30);
    expect(rx(R, 9000)).toBe(930);
    expect(roadAt(R, rx(R, 4200) + 3)).toBe(4200);
    expect(roadAt(R, 2000)).toBe(9000);
    // the trip: 6 min at 750 then 2 min at 1 350 reach the station; the mean of the speeds overshoots it
    expect(750 * 6 + 1350 * 2).toBe(7200);
    expect(7200 / 8).toBe(900);
    expect(((750 + 1350) / 2) * 8).toBeGreaterThan(7200);
  });
});

describe('fire-cadets: the units, against the oracle', () => {
  it('every product and quotient of the board’s units', () => {
    for (const a of UNITS)
      for (const b of UNITS)
        for (const op of ['×', '÷']) {
          const ours = unitText((op === '×' ? unitMul : unitDiv)(unitOf(a), unitOf(b)));
          expect(ours, `${a} ${op} ${b}`).toBe(oracleUnit(a, op, b));
          expect(resultUnit(a, op, b)).toBe(ours);
        }
  });
  it('the story’s calculations', () => {
    expect(resultUnit('m/s', '×', 's')).toBe('m');
    expect(resultUnit('L', '÷', 'L/min')).toBe('min');
    expect(resultUnit('L', '×', 'L/min')).toBe('L²/min');
    expect(resultUnit('L/min', '÷', 'L')).toBe('1/min');
    expect(resultUnit('L/min', '×', 'h')).toBe('L·h/min');
    expect(kindOf(unitOf('L/min'))).toBe('un débit');
    expect(kindOf(unitOf('L²/min'))).toBe('rien de connu');
  });
  it('a magnet card: its tokens, one cancelled', () => {
    const svg = magnetSvg('a', '1,5', { top: ['m'], bot: ['s'] }, { gone: ['a-bot-0'] });
    expect(svg).toContain('data-fc-piece="a-top-0"');
    expect(svg).not.toContain('data-fc-piece="a-bot-0"');
    expect(svg).toContain('fc-strike');
  });
});

describe('fire-cadets: the benches of the fiche', () => {
  it('composee: ONE piece of the measure', () => {
    const spec = benchOf({ kind: 'composee', first: [24, 16] });
    expect(spec.draw(spec.first).formula).toContain('1{,}5');
    proveBench(
      spec,
      [
        { a: 24, n: 12 },
        { mode: 'D', a: 750, n: 6 },
      ],
      [
        { a: 60, n: 1 },
        { a: 1, n: 30 },
        { mode: 'rho', a: 100, n: 30 },
      ],
    );
    // the piece dragged sets the measure: 2 m a second for 16 s is 32 m
    expect(spec.drag.piece([0, 340 - 2 * 5], { mode: 'v', a: 24, n: 16 }).a).toBe(32);
  });
  it('mesure: the pump’s slices', () => {
    const spec = benchOf({ kind: 'mesure', first: [300, 6] });
    proveBench(
      spec,
      [
        { mode: 'duree', V: 2700, D: 300 },
        { mode: 'duree', V: 2100, D: 350 },
      ],
      [
        { D: 50, t: 40 },
        { D: 600, t: 0.1 },
        { mode: 'duree', D: 70, V: 4000 },
      ],
    );
    const s = { ...spec.first, ...spec.settle(spec.first) };
    expect(s.V).toBe(1800);
  });
  it('unites: the magnets and their cards', () => {
    const spec = benchOf({ kind: 'unites', first: 0 });
    proveBench(
      spec,
      [
        { ua: UNITS.indexOf('kg/L'), op: '×', ub: UNITS.indexOf('L') },
        { ua: UNITS.indexOf('m'), op: '÷', ub: UNITS.indexOf('s') },
      ],
      [
        { op: '÷', flip: 1, ua: UNITS.indexOf('L'), ub: UNITS.indexOf('L/min') },
        { ua: UNITS.indexOf('L/min'), ub: UNITS.indexOf('h') },
      ],
    );
  });
});
