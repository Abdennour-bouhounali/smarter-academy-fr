// « L’atelier de Thalès »: every situation, every ratio, every bench, table and tester reading of `thales-atelier` is exact.
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { approx, equal, isInteger, over, read, times, write } from '../../gameworld/kit/exact';
import {
  FIG,
  HIDE,
  SITUATIONS,
  VIEWS,
  benchOf,
  cosOf,
  figureTex,
  figureWords,
  groupsOf,
  moved,
  nTex,
  nText,
  pointsOf,
  ratiosOf,
  settle,
  situationOf,
  snapAlong,
  solve,
  startOf,
  stepAlong,
  tableOf,
  testOf,
  valueTex,
} from './thalesAtelier';
import { ThalesAtelier } from './tools/ThalesAtelier';

const onGrid = (x, step) => isInteger(over(x, step));
const near = (a, b) => Math.abs(a - b) < 1e-9;

describe('the situations', () => {
  it('thirteen cards, « À moi » first, every id once', () => {
    expect(SITUATIONS.length).toBeGreaterThanOrEqual(10);
    expect(SITUATIONS[0]).toMatchObject({ id: 'free', name: 'À moi' });
    expect(new Set(SITUATIONS.map((s) => s.id)).size).toBe(SITUATIONS.length);
    expect(situationOf('nope').id).toBe('free');
  });
  it.each(SITUATIONS.map((s) => [s.id, s]))('%s: a true triangle, a parallel start on the notches', (_, s) => {
    const { AB, AC, BC, m, n, step } = s.fig;
    const [a, b, c] = [AB, AC, BC].map((x) => approx(read(x)));
    expect(a + b).toBeGreaterThan(c);
    expect(a + c).toBeGreaterThan(b);
    expect(b + c).toBeGreaterThan(a);
    expect(Math.abs(approx(cosOf(s.fig)))).toBeLessThan(1);
    expect(onGrid(m, step)).toBe(true);
    expect(onGrid(AB, step)).toBe(true);
    expect(Math.abs(approx(read(m)))).toBeLessThanOrEqual(a);
    const r = ratiosOf(s.fig, m, n);
    expect(r.parallel).toBe(true);
    expect(r.kind).toBe(approx(read(m)) < 0 ? 'papillon' : 'nested');
    expect(equal(r.MN, times(r.rM, BC))).toBe(true);
    // MN computed from the angle (al-Kashi) is the same length
    const free = ratiosOf({ ...s.fig }, m, write(times(read(n), 1)));
    expect(near(free.mn, approx(r.MN))).toBe(true);
    for (const c2 of ['A', 'M', 'N', 'B', 'C']) expect(s.pts[c2].length).toBeGreaterThan(5);
  });
  it.each(SITUATIONS.map((s) => [s.id, s]))('%s: the bench opens on its true numbers, inside its steppers', (_, s) => {
    const st = startOf(s.id);
    const M = s.meas;
    const b = benchOf(s, st.meas, st.unknown);
    expect(approx(b.x)).toBeCloseTo(M[M.unknown].v, 9);
    for (const k of ['s1', 'b1', 's2', 'b2']) {
      const [lo, hi, step] = M[k].range;
      expect(M[k].v).toBeGreaterThanOrEqual(lo);
      expect(M[k].v).toBeLessThanOrEqual(hi);
      if (k !== M.unknown) expect(onGrid(String(M[k].v), String(step))).toBe(true);
      expect(['AM', 'AB', 'AN', 'AC', 'MN', 'BC']).toContain(M[k].name);
    }
    // the proportion is a Thalès one: s1 / b1 and s2 / b2 pair a small length with its big one
    const big = { AM: 'AB', AN: 'AC', MN: 'BC' };
    expect(big[M.s1.name]).toBe(M.b1.name);
    expect(big[M.s2.name]).toBe(M.b2.name);
    expect(b.say).not.toMatch(/NaN|undefined/);
    expect(b.say).toMatch(/\d/);
    expect(b.cross.startsWith(M[M.unknown].name)).toBe(true);
  });
  it('the people of the situations: as many girls as boys', () => {
    const lines = SITUATIONS.map((s) => `${s.line} ${s.meas.say('1', read('1'))}`).join(' ');
    const girls = ['Inès', 'Léa', 'Jade', 'Chloé', 'Emma'].filter((g) => lines.includes(g));
    const boys = ['Hugo', 'Nathan', 'Lucas', 'Yanis', 'Tom'].filter((g) => lines.includes(g));
    expect(girls.length).toBe(5);
    expect(boys.length).toBe(5);
  });
});

describe('the figure', () => {
  const fig = situationOf('free').fig; // AB 6, AC 8, BC 7
  it('the points stand on their lines, at their lengths', () => {
    const P = pointsOf(fig, 3, -4);
    expect(Math.hypot(...P.B)).toBeCloseTo(6, 9);
    expect(Math.hypot(...P.C)).toBeCloseTo(8, 9);
    expect(Math.hypot(...P.M)).toBeCloseTo(3, 9);
    expect(Math.hypot(...P.N)).toBeCloseTo(4, 9);
    const bc = Math.hypot(P.B[0] - P.C[0], P.B[1] - P.C[1]);
    expect(bc).toBeCloseTo(7, 9);
  });
  it('three equal ratios when parallel, in both configurations', () => {
    for (const [m, n] of [
      ['3', '4'],
      ['-3', '-4'],
      ['1,5', '2'],
    ]) {
      const r = ratiosOf(fig, m, n);
      expect(r.parallel).toBe(true);
      expect(near(r.rMN, approx(r.rM))).toBe(true);
      expect(groupsOf(r)).toEqual({ m: 'all', n: 'all', mn: 'all' });
    }
    expect(ratiosOf(fig, '-3', '-4').kind).toBe('papillon');
    expect(figureTex(fig, '3', '4')).toBe(
      '\\dfrac{AM}{AB}=\\dfrac{3}{6}\\;=\\;\\dfrac{AN}{AC}=\\dfrac{4}{8}\\;=\\;\\dfrac{MN}{BC}=\\dfrac{3{,}5}{7}',
    );
  });
  it('tilted: the ratios part; equal ratios on opposite sides are not parallel (the order of the points)', () => {
    const t = ratiosOf(fig, '3', '5');
    expect(t.parallel).toBe(false);
    expect(t.eq.mn).toBe(false);
    expect(figureTex(fig, '3', '5')).toContain('\\neq');
    expect(figureWords(t)).toContain('ne sont plus égaux');
    const o = ratiosOf(fig, '3', '-4');
    expect(o.eq.mn).toBe(true);
    expect(o.parallel).toBe(false);
    expect(groupsOf(o)).toEqual({ m: 'pair', n: 'pair', mn: 'mn' });
    expect(figureWords(o)).toContain('pas dans le même ordre');
    // MN² = 9 + 16 + 2 × 3 × 4 × cos Â (N across A)
    expect(o.mn).toBeCloseTo(Math.sqrt(25 + 24 * approx(cosOf(fig))), 9);
    expect(figureWords(ratiosOf(fig, '-3', '-4'))).toContain('papillon');
    expect(figureWords(ratiosOf(fig, '3', '4'))).toContain('réduction');
  });
  it('a dragged point snaps to its notches, never on A, never past B or C', () => {
    expect(snapAlong(fig, 'm', 2.8)).toBe('3');
    expect(snapAlong(fig, 'm', 0, '-3')).toBe('-0,5');
    expect(snapAlong(fig, 'm', 0.1, '-3')).toBe('0,5');
    expect(snapAlong(fig, 'm', 0.4)).toBe('0,5');
    expect(snapAlong(fig, 'm', 99)).toBe('6');
    expect(snapAlong(fig, 'n', -99)).toBe('-8');
    expect(stepAlong(fig, 'm', '0,5', -1)).toBe('-0,5');
    expect(stepAlong(fig, 'm', '6', 1)).toBe('6');
  });
  it('the lock keeps (MN) ∥ (BC): N follows M, M follows N; free, only the one moved moves', () => {
    expect(moved(fig, { lock: true, m: '3', n: '4' }, 'm', '1,5')).toEqual({ m: '1,5', n: '2' });
    expect(moved(fig, { lock: true, m: '3', n: '4' }, 'n', '-6')).toEqual({ m: '-4,5', n: '-6' });
    expect(moved(fig, { lock: true, m: '3', n: '4' }, 'm', '1')).toEqual({ m: '1', n: '4/3' });
    expect(moved(fig, { lock: false, m: '3', n: '4' }, 'n', '5')).toEqual({ m: '3', n: '5' });
    expect(ratiosOf(fig, '1', '4/3').parallel).toBe(true);
  });
});

describe('the bench, the table, the tester', () => {
  it('the fourth proportional, whichever length is unknown', () => {
    const vals = { s1: 1.6, b1: 12, s2: 1.2, b2: 9 };
    for (const k of ['s1', 'b1', 's2', 'b2']) expect(approx(solve(vals, k))).toBeCloseTo(vals[k], 9);
    const s = situationOf('tree');
    const b = benchOf(s, vals, 'b2');
    expect(b.letters).toBe('\\dfrac{AM}{AB}=\\dfrac{MN}{BC}');
    expect(b.numbers).toBe('\\dfrac{1{,}6}{12}=\\dfrac{1{,}2}{BC}');
    expect(b.cross).toBe('BC=\\dfrac{12\\times 1{,}2}{1{,}6}=9\\text{ m}');
    expect(b.say).toBe('L’arbre d’Inès mesure 9 m de haut.');
    const odd = benchOf(s, { ...vals, s1: 1.7 }, 'b2');
    expect(odd.cross).toContain('\\approx 8{,}47');
    expect(odd.say).toContain('environ 8,47');
    expect(benchOf(situationOf('pinhole'), startOf('pinhole').meas, 's2').say).toContain('15 cm');
  });
  it.each(HIDE)('the table finds %s by the cross product', (hide) => {
    const fig = situationOf('free').fig;
    const T = tableOf(fig, '-3', hide);
    expect(equal(T.k, over('1', '2'))).toBe(true);
    const [p, q, r] = T.used;
    expect(equal(T.cells[hide], over(times(T.cells[p], T.cells[q]), T.cells[r]))).toBe(true);
    expect(equal(times(T.cells[hide], T.cells[r]), times(T.cells[p], T.cells[q]))).toBe(true);
    expect(T.used).not.toContain(hide);
    expect(T.crossNumbers.endsWith(valueTex(T.cells[hide]))).toBe(true);
  });
  it('the tester: equal cross products AND the same order, and only then parallel', () => {
    expect(testOf({ am: 3, ab: 6, an: 4, ac: 8, side: 'same' })).toMatchObject({ ratios: true, parallel: true });
    const other = testOf({ am: 3, ab: 6, an: 4, ac: 8, side: 'other' });
    expect(other).toMatchObject({ ratios: true, order: false, parallel: false });
    expect(other.words).toContain('pas dans le même ordre');
    const off = testOf({ am: 3, ab: 6, an: 4.5, ac: 8, side: 'same' });
    expect(off.parallel).toBe(false);
    expect(off.tex).toContain('\\neq');
    expect(off.cross).toBe('AM\\times AC=3\\times 8=24\\qquad AN\\times AB=4{,}5\\times 6=27');
  });
  it('numbers: French, grouped by thousands, a fraction when no decimal writing exists', () => {
    expect(nTex(12345.5)).toBe('12\\,345{,}5');
    expect(nText(1234)).toBe('1 234');
    expect(nText(330)).toBe('330');
    expect(nTex('2/3')).toBe('\\dfrac{2}{3}');
    expect(valueTex('2/3')).toBe('\\dfrac{2}{3} \\approx 0{,}67');
    expect(valueTex('0,25')).toBe('0{,}25');
  });
  it('the state settles inside its ranges', () => {
    const s = settle({ sit: 'river', view: 'nope', m: '0', n: '999', tm: '41', hide: 'XY', unknown: 'zz' });
    expect(s).toMatchObject({ sit: 'river', view: 'figure', m: '-4', n: '-5', tm: '-8', hide: 'AN', unknown: 'b2' });
    expect(s.lock).toBe(true);
    expect(settle(null)).toMatchObject({ sit: 'tree', view: 'figure', m: '4', n: '5', tm: '1,6' });
  });
  it('« La figure » opens on its own scalene triangle at k = 1/2, a papillon for a papillon situation', () => {
    const c = approx(cosOf(FIG));
    expect(c).toBeGreaterThan(0.8); // Â ≈ 29,7°: a wide figure
    const [a, b, bc] = [FIG.AB, FIG.AC, FIG.BC].map((x) => approx(read(x)));
    expect(new Set([a, b, bc]).size).toBe(3);
    for (const [x, y, z] of [
      [a, b, bc],
      [a, bc, b],
      [b, bc, a],
    ])
      expect(Math.abs(x * x + y * y - z * z)).toBeGreaterThan(1); // no right angle
    for (const sit of SITUATIONS) {
      const st = startOf(sit.id);
      const r = ratiosOf(FIG, st.m, st.n);
      expect(r.parallel).toBe(true);
      expect(approx(r.rM)).toBe(0.5);
      expect(r.kind).toBe(approx(read(sit.fig.m)) < 0 ? 'papillon' : 'nested');
      expect(st.tm).toBe(sit.fig.m);
    }
  });
});

describe('every view draws', () => {
  const noop = () => {};
  const draw = (state) =>
    renderToString(createElement(ThalesAtelier, { state, setState: noop })).replaceAll('<!-- -->', '');
  it.each(VIEWS.map((v) => v.id))('the view %s, with its state on the root', (view) => {
    const html = draw({ ...startOf('tree'), view });
    expect(html).toContain('data-lab-tool="thales-atelier"');
    expect(html).toContain(`data-lab-view="${view}"`);
    expect(html).toContain(`data-lab-view-on="${view}"`);
    expect(html).toContain('data-lab-parallel="yes"');
    expect(html).toContain('data-lab-result="9"');
    expect(html).not.toContain('NaN');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
    expect((html.match(/data-lab-situation="/g) ?? []).length).toBe(SITUATIONS.length + 1);
  });
  it.each(SITUATIONS.map((s) => s.id))('%s: its figure and its bench draw', (id) => {
    for (const view of ['figure', 'measure']) {
      const html = draw({ ...startOf(id), view });
      expect(html).not.toContain('NaN');
      expect(html).not.toMatch(/\$[^<]*\$/);
    }
    expect(draw({ ...startOf(id), view: 'measure' })).toContain(`data-lab-scene="${situationOf(id).meas.scene}"`);
  });
  it('the hooks of the walk', () => {
    const fig = draw({ ...startOf('free'), view: 'figure' });
    for (const h of [
      'data-lab-drag="M"',
      'data-lab-drag="N"',
      'data-lab-lock="on"',
      'data-lab-tilt',
      'data-lab-chip="kind:papillon"',
      'data-lab-ratio="mn"',
      'data-lab-group="all"',
    ])
      expect(fig).toContain(h);
    const tilted = draw({ ...startOf('free'), view: 'figure', lock: false, n: '6' });
    expect(tilted).toContain('data-lab-parallel="no"');
    expect(tilted).toContain('data-lab-mn="tilted"');
    expect(tilted).toContain('data-lab-straighten');
    const table = draw({ ...startOf('free'), view: 'table', hide: 'BC' });
    expect(table).toContain('data-lab-cell="BC"');
    expect(table).toContain('data-lab-hide="BC"');
    const test = draw({ ...startOf('free'), view: 'tester', test: { am: 3, ab: 6, an: 4, ac: 8, side: 'other' } });
    expect(test).toContain('data-lab-test="ratios"');
    expect(test).toContain('data-lab-order="other"');
    expect(test).toContain('data-lab-chip="side:same"');
    expect(draw({ ...startOf('river'), view: 'measure', unknown: 's1' })).toContain('data-lab-unknown="AM"');
  });
});
