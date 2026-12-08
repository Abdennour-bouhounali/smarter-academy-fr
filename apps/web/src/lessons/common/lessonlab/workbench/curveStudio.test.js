// « Le studio des courbes »: every situation's data holds on its own axes, every reading (the image, EVERY antecedent,
// the zones, the highest and lowest, rises and falls, crossings, the vertical sweep), every sentence in French
// typography — and the studio drawn in each of its views, with its hooks and no raw formula.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./curveStudio');
const { CurveStudio } = await import('./tools/CurveStudio');
const { BATTERY, HIKE } = await import(
  '../../../college/3e/organisation_gestion_donnees_fonctions/la-notion-de-fonction/lire-une-fonction/world/yard'
);
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const N = ' ';
const sitOf = (id) => L.situationById(id);
const curve = (id, own) => L.curveOf(sitOf(id), own ?? L.START.own);
const xs = (hits) =>
  hits.map((h) => (h.from !== undefined ? [h.from, h.to] : h.exact ? h.x : Math.round(h.x * 100) / 100));
const draw = (state) =>
  renderToString(createElement(CurveStudio, { state, setState: () => {}, play: () => {} })).replaceAll('<!-- -->', '');
const sample = (c, n = 400) => Array.from({ length: n + 1 }, (_, i) => c.f(c.lo + ((c.hi - c.lo) * i) / n));

describe('the wall of situations', () => {
  it('« À moi » first, at least ten real curves of several kinds, girls and boys in equal number', () => {
    expect(L.SITUATIONS[0].id).toBe('mine');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(L.SITUATIONS.length);
    expect(new Set(L.SITUATIONS.map((s) => s.kind))).toEqual(new Set(['own', 'formula', 'data', 'lines']));
    const text = JSON.stringify(L.SITUATIONS.map((s) => [s.line, s.read, s.twin.label]));
    const girls = ['Lina', 'Inès', 'Chloé'].filter((n) => text.includes(n));
    const boys = ['Hugo', 'Nathan', 'Théo'].filter((n) => text.includes(n));
    expect(girls.length).toBe(3);
    expect(boys.length).toBe(3);
  });
  it('the battery and the hike are the lesson’s own curves', () => {
    for (const [id, C] of [
      ['battery', BATTERY],
      ['hike', HIKE],
    ]) {
      const s = sitOf(id);
      expect(s.tex).toBe(C.tex);
      expect(s.fn).toBe(C.name);
      expect(s.yUnit).toBe(C.yUnit);
      for (let x = 0; x <= 8; x += 0.5) expect(s.f(x)).toBe(C.f(x));
    }
  });
  it('each one holds on its own axes: its curve, its table, its twin, its start; units, axes and words', () => {
    for (const s of L.SITUATIONS) {
      const c = L.curveOf(s, L.START.own);
      const t = L.twinOf(s);
      for (const v of [...sample(c), ...sample(t), ...c.table.map((r) => r[1]), ...t.table.map((r) => r[1])]) {
        expect(v, s.id).toBeGreaterThanOrEqual(s.y.lo - 1e-9);
        expect(v, s.id).toBeLessThanOrEqual(s.y.hi + 1e-9);
      }
      for (const r of [s.x, s.y]) {
        expect(r.lo).toBeLessThan(r.hi);
        expect(Math.abs((r.hi - r.lo) / r.tick - Math.round((r.hi - r.lo) / r.tick))).toBeLessThan(1e-9);
        expect(Math.abs(r.key / r.step - Math.round(r.key / r.step))).toBeLessThan(1e-9);
      }
      expect(L.settle({ sit: s.id, x: s.start.x, y: s.start.y })).toMatchObject({ x: s.start.x, y: s.start.y });
      expect(c.table.length).toBeGreaterThanOrEqual(6);
      expect(c.table.length).toBeLessThanOrEqual(13);
      expect(s.at).toContain('{x}');
      if (s.kind !== 'own') {
        expect(s.xUnit && s.yUnit, s.id).toBeTruthy();
        expect(s.read).toContain('{x}');
        expect(s.read).toContain('{y}');
        expect(s.yAxis).toContain(`(${s.yUnit})`);
      }
      if (s.pts) s.pts.slice(1).forEach(([x], i) => expect(x).toBeGreaterThan(s.pts[i][0]));
    }
  });
  it('measures joined smoothly pass through every measure and never overshoot between two', () => {
    for (const s of L.SITUATIONS.filter((k) => k.kind === 'data')) {
      const c = L.curveOf(s);
      s.pts.forEach(([x, y]) => expect(c.f(x)).toBe(y));
      for (let i = 0; i < s.pts.length - 1; i++) {
        const [[a, ya], [b, yb]] = [s.pts[i], s.pts[i + 1]];
        for (let k = 1; k < 20; k++) {
          const v = c.f(a + ((b - a) * k) / 20);
          expect(v).toBeGreaterThanOrEqual(Math.min(ya, yb) - 1e-9);
          expect(v).toBeLessThanOrEqual(Math.max(ya, yb) + 1e-9);
        }
      }
    }
    // the tide: a wave of period 12 h 24 min, measured every hour
    expect(sitOf('tide').pts.map((p) => p[1])).toEqual([6, 5.7, 4.9, 3.7, 2.5, 1.6, 1.2, 1.4, 2.1, 3.2, 4.4, 5.4, 6]);
  });
});

describe('readings', () => {
  const B = curve('battery');
  it('the image under the cursor: exact on a formula, « ≈ » between two measures, unknown off the table', () => {
    expect(L.imageAt(B, 3)).toEqual({ y: 75, exact: true, known: true });
    expect(L.imageAt(B, 2.3)).toEqual({ y: 65.55, exact: true, known: true });
    expect(L.imageAt(B, 2.37)).toEqual({ y: 66.7, exact: false, known: true });
    expect(L.imageAt(B, 2.5, 1, true)).toEqual({ y: null, exact: false, known: false });
    expect(L.imageAt(B, 2, 1, true)).toEqual({ y: 60, exact: true, known: true });
    const D = curve('day');
    expect(L.imageAt(D, 16)).toEqual({ y: 23, exact: true, known: true });
    expect(L.imageAt(D, 13).exact).toBe(false);
  });
  it('EVERY antecedent: two, one, none, read ones, and a whole stretch when the curve stays on the line', () => {
    expect(xs(L.levelHits(B, 60))).toEqual([2, 6]);
    expect(xs(L.levelHits(B, 80))).toEqual([4]);
    expect(L.levelHits(B, 90)).toEqual([]);
    const read = L.levelHits(B, 65);
    expect(read.map((h) => h.exact)).toEqual([false, false]);
    expect(xs(read)).toEqual([2.27, 5.73]);
    expect(L.hitsAttr(read)).toBe('~2.27;~5.73');
    expect(xs(L.levelHits(curve('hike'), 21))).toEqual([3, 7]);
    const bath = L.levelHits(curve('bath'), 30);
    expect(bath).toEqual([{ from: 6, to: 8, exact: true }]);
    expect(L.countOf(bath)).toBe(Infinity);
    expect(L.hitsAttr(bath)).toBe('6..8');
    expect(xs(L.levelHits(curve('download'), 1.3))).toEqual([[3, 4]]);
    expect(xs(L.levelHits(curve('bike'), 18))).toEqual([2, 3.6, 5.63, 8]);
    expect(L.levelHits(curve('bike'), 16).length).toBe(4);
    expect(xs(L.levelHits(B, 60, true))).toEqual([2, 6]);
    expect(L.levelHits(B, 65, true)).toEqual([]);
  });
  it('the zones above and under the line', () => {
    expect(L.zonesOf(B, 60, true)).toEqual([
      { from: 2, to: 6, fromExact: true, toExact: true, fromIn: false, toIn: false },
    ]);
    const under = L.zonesOf(B, 60, false);
    expect(under.map((z) => [z.from, z.to, z.fromIn, z.toIn])).toEqual([
      [0, 2, true, false],
      [6, 8, false, true],
    ]);
    // touching the summit is not crossing it: one stretch under 80
    expect(L.zonesOf(B, 80, false).map((z) => [z.from, z.to])).toEqual([[0, 8]]);
    expect(L.zonesOf(B, 85, true)).toEqual([]);
    expect(L.zoneTex('f', 60, L.zonesOf(B, 60))).toBe('f(x) > 60 \\text{ pour } 2 < x < 6');
    expect(L.zoneTex('f', 60, under, false)).toBe('f(x) < 60 \\text{ pour } 0 \\leq x < 2 \\text{ ou } 6 < x \\leq 8');
    expect(L.zoneTex('f', 65, L.zonesOf(B, 65))).toBe(
      'f(x) > 65 \\text{ pour } x \\text{ entre } \\approx 2{,}3 \\text{ et } \\approx 5{,}7',
    );
  });
  it('the highest, the lowest, where it rises and falls, where two curves cross', () => {
    expect(L.extremeOf(B, true)).toEqual({ y: 80, at: [{ x: 4, exact: true }] });
    expect(L.extremeOf(B, false)).toEqual({
      y: 0,
      at: [
        { x: 0, exact: true },
        { x: 8, exact: true },
      ],
    });
    expect(L.extremeOf(curve('bath'), true)).toEqual({ y: 30, at: [{ from: 6, to: 8, exact: true }] });
    expect(L.extremeOf(curve('heart'), true).at).toEqual([{ x: 8, exact: true }]);
    expect(L.extremeOf(curve('basket'), true)).toEqual({ y: 3.975, at: [{ x: 2.5, exact: true }] });
    expect(L.variationsOf(B)).toEqual([
      { dir: 'up', from: 0, to: 4 },
      { dir: 'down', from: 4, to: 8 },
    ]);
    expect(L.variationsOf(curve('bath')).map((v) => [v.dir, v.from, v.to])).toEqual([
      ['up', 0, 6],
      ['flat', 6, 8],
      ['down', 8, 12],
    ]);
    const cross = L.crossingsOf(B, L.twinOf(sitOf('battery')));
    expect(cross).toEqual([
      { x: 0, exact: true, y: 0 },
      { x: 4, exact: true, y: 80 },
    ]);
    expect(L.crossingsOf(curve('taxi'), L.twinOf(sitOf('taxi')))).toEqual([{ x: 4, exact: true, y: 10 }]);
    expect(xs(L.crossingsOf(curve('basket'), L.twinOf(sitOf('basket'))))).toEqual([0.59, 3.41]);
  });
  it('« Une seule image »: what the vertical meets', () => {
    const at = (x) => Object.fromEntries(L.sweepOf(x).map((m) => [m.id, m.ys.length]));
    expect(at(5)).toEqual({ curve: 1, circle: 2, side: 2, zigzag: 3 });
    expect(at(0.5)).toEqual({ curve: 1, circle: 0, side: 0, zigzag: 0 });
    expect(at(1.5)).toEqual({ curve: 1, circle: 1, side: 1, zigzag: 2 });
    expect(at(9.5)).toEqual({ curve: 1, circle: 0, side: 0, zigzag: 0 });
    for (let x = 0; x <= 10; x += 0.1) expect(L.sweepOf(x)[0].ys.length).toBe(1);
  });
});

describe('words', () => {
  const S = sitOf('battery');
  const B = curve('battery');
  it('every reading as a sentence with its units, and as mathematics', () => {
    expect(L.readWords(S, 3, L.imageAt(B, 3))).toBe(`Au bout de $3$${N}h, la batterie est à $75$${N}%.`);
    expect(L.levelWords(S, 60, L.levelHits(B, 60))).toBe(`La batterie est à $60$${N}% à $2$${N}h et à $6$${N}h.`);
    expect(L.levelVocab(S, 60, L.levelHits(B, 60))).toBe(`$60$ a deux antécédents par $f$${N}: $2$ et $6$.`);
    expect(L.levelVocab(S, 65, L.levelHits(B, 65))).toBe(
      `$65$ a deux antécédents par $f$${N}: $\\approx 2{,}3$ et $\\approx 5{,}7$.`,
    );
    expect(L.levelWords(S, 90, [])).toBe(`La batterie n’est jamais à $90$${N}% sur ce graphique.`);
    expect(L.zoneWords(S, 60, L.zonesOf(B, 60))).toBe(`La batterie dépasse $60$${N}% entre $2$${N}h et $6$${N}h.`);
    expect(L.extremeWords(S, L.extremeOf(B))).toBe(`Au plus haut, la batterie est à $80$${N}%, à $4$${N}h.`);
    expect(L.variationWords(S, L.variationsOf(B))).toBe(
      `La batterie monte de $0$${N}h à $4$${N}h, puis descend de $4$${N}h à $8$${N}h.`,
    );
    expect(L.crossWords(S, L.crossingsOf(B, L.twinOf(S)))).toBe(
      `Les deux courbes se croisent à $0$${N}h ($0$${N}%) et à $4$${N}h ($80$${N}%).`,
    );
    expect(L.imageTex(S, 'f', 3, L.imageAt(B, 3))).toBe('f(3) = 75');
    expect(L.levelTex('f', 60, L.levelHits(B, 60))).toBe('f(x) = 60 \\text{ pour } x = 2 \\text{ ou } x = 6');
    const hike = sitOf('hike');
    expect(L.readWords(hike, 2.5, L.imageAt(curve('hike'), 2.5))).toBe(
      `Au bout de $2{,}5$${N}h de marche, il fait $18{,}75$${N}°C.`,
    );
    const day = sitOf('day');
    expect(L.readWords(day, 14.5, { y: 22.5, exact: false, known: true })).toBe(
      `À $14$${N}h${N}$30$, il fait environ $22{,}5$${N}°C.`,
    );
    const bath = sitOf('bath');
    expect(L.levelWords(bath, 30, L.levelHits(curve('bath'), 30))).toBe(
      `L’eau est à $30$${N}cm de $6$${N}min à $8$${N}min.`,
    );
    expect(L.levelVocab(bath, 30, L.levelHits(curve('bath'), 30))).toBe(
      `$30$ a une infinité d’antécédents par $n$${N}: tous les nombres de $6$ à $8$.`,
    );
    expect(L.levelWords(hike, 20, L.levelHits(curve('hike'), 20))).toBe(
      `La température est de $20$${N}°C au bout d’environ $2{,}8$${N}h et au bout d’environ $7{,}2$${N}h.`,
    );
    expect(L.readWords(S, 2.5, L.imageAt(B, 2.5, 1, true))).toBe(
      `Le tableau ne dit rien pour $2{,}5$${N}h${N}: entre deux colonnes, il faut la courbe.`,
    );
  });
  it('every sentence of every situation keeps French typography', () => {
    const said = [];
    for (const s of L.SITUATIONS) {
      for (const st of [
        { sit: s.id },
        { sit: s.id, x: s.x.hi, y: s.y.hi },
        { sit: s.id, x: (s.x.lo + s.x.hi) / 2 + s.x.step, y: (s.y.lo + s.y.hi) / 2 + s.y.step, mode: 'zone' },
        { sit: s.id, y: s.y.lo, mode: 'zone', above: false, compare: true, marks: ['max', 'min', 'vary'] },
        { sit: s.id, points: true, x: s.x.lo + s.x.step, marks: ['max'] },
      ]) {
        const v = L.studioOf(st);
        said.push(...Object.values(v.words).flat().filter(Boolean));
      }
      said.push(s.line, s.name);
    }
    for (const t of said) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t).not.toMatch(/undefined|NaN|null|Infinity/);
    }
  });
});

describe('the studio’s state', () => {
  it('settles what he holds, picks a card, moves with the arrows', () => {
    const s = L.settle({ sit: 'battery', x: 99, y: -5, mode: 'own' });
    expect([s.x, s.y, s.mode]).toEqual([8, 0, 'read']);
    const mine = L.pick(s, 'mine');
    expect([mine.sit, mine.mode, mine.x, mine.y]).toEqual(['mine', 'own', 3, 5]);
    expect(L.pick({ ...mine }, 'taxi')).toMatchObject({ sit: 'taxi', mode: 'read', x: 4, y: 10 });
    const r = L.settle({ sit: 'battery' });
    expect(L.stepOf(r, 'right').x).toBe(3.5);
    expect(L.stepOf(r, 'right', true).x).toBe(3.1);
    expect(L.stepOf(r, 'up').y).toBe(65);
    expect(L.stepOf(r, 'down', true).y).toBe(59);
    const own = L.settle({ sit: 'mine', mode: 'own', handle: 3 });
    expect(L.stepOf(own, 'right').handle).toBe(4);
    expect(L.stepOf(own, 'up').own[3]).toBe(7.5);
    expect(L.stepOf(L.settle({ mode: 'sweep', sweep: 9.8 }), 'right').sweep).toBe(10);
  });
  it('his own curve is read like the others', () => {
    const v = L.studioOf({ sit: 'mine', mode: 'read', own: [2, 4, 6, 7, 6, 4, 3, 4, 6], x: 3, y: 4 });
    expect(v.img).toEqual({ y: 7, exact: true, known: true });
    expect(xs(v.hits)).toEqual([1, 5, 7]);
    expect(v.attrs['data-lab-hits']).toBe('1;5;7');
    expect(v.words.level).toBeNull();
    expect(v.words.levelVocab).toBe(`$4$ a trois antécédents par $f$${N}: $1$, $5$ et $7$.`);
  });
});

describe('the studio drawn', () => {
  it('« Lire »: the wall, the graph, the cursor, the line and its flags, the linked table', () => {
    const html = draw(null);
    for (const a of [
      'data-lab-tool="curve-wall"',
      'data-lab-situation="battery"',
      'data-lab-mode="read"',
      'data-lab-x="3"',
      'data-lab-image="75"',
      'data-lab-y="60"',
      'data-lab-hits="2;6"',
      'data-lab-compare="off"',
      'data-lab-points="off"',
    ])
      expect(html).toContain(a);
    for (const s of L.SITUATIONS) expect(html).toContain(`data-lab-situation="${s.id}"`);
    for (const hook of [
      'data-lab-cursor',
      'data-lab-level',
      'data-lab-hit="2"',
      'data-lab-hit="6"',
      'data-lab-cell="3"',
      'data-lab-mark="max"',
      'data-lab-mark="min"',
      'data-lab-mark="vary"',
      'data-lab-toggle="points"',
      'data-lab-toggle="compare"',
      'data-lab-formula',
      'data-lab-tab="sweep"',
    ])
      expect(html).toContain(hook);
    for (const dir of ['left', 'right', 'up', 'down']) expect(html).toContain(`data-lab-move="${dir}"`);
    expect(html).toContain('class="cs-cell is-on" data-lab-cell="3"');
    expect(html).toContain('class="katex"');
    expect(html).not.toMatch(/\$/);
  });
  it('« Au-dessus ? », the points of the table, two curves, the marks', () => {
    const zone = draw({ mode: 'zone', compare: true, marks: ['max', 'vary'] });
    expect(zone).toContain('data-lab-mode="zone"');
    expect(zone).toContain('data-lab-zone="above:2..6"');
    expect(zone).toContain('data-lab-compare="on"');
    expect(zone).toContain('data-lab-crossings="0;4"');
    expect(zone).toContain('data-lab-ext="max"');
    expect(zone).toContain('data-lab-vary="up"');
    expect(zone).not.toMatch(/\$/);
    const pts = draw({ points: true, x: 2.5, y: 65 });
    expect(pts).toContain('data-lab-points="on"');
    expect(pts).toContain('data-lab-image="?"');
    expect(pts).toContain('data-lab-hits=""');
    expect(pts).toContain('data-lab-dot="4"');
    expect(pts).not.toContain('data-lab-curve-path');
  });
  it('« Dessiner » and « Une seule image »', () => {
    const own = draw({ sit: 'mine', mode: 'own' });
    expect(own).toContain('data-lab-mode="own"');
    for (let i = 0; i < 9; i++) expect(own).toContain(`data-lab-handle="${i}"`);
    expect(own).toContain('data-lab-chip="shape:hill"');
    expect(own).toContain('data-lab-own="2;4;6;7;6;4;3;4;6"');
    expect(own).not.toMatch(/\$/);
    const sweep = draw({ mode: 'sweep', sweep: 5 });
    expect(sweep).toContain('data-lab-meets="curve:1;circle:2;side:2;zigzag:3"');
    expect(sweep).toContain('data-lab-go="sweep"');
    expect(sweep).toContain('data-lab-meet="zigzag:3"');
    expect(sweep).not.toMatch(/\$/);
  });
});
