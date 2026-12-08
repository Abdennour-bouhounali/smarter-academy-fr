// « Le carré et sa racine »: every frame, every reading and every situation of the atelier `root-ruler` is exact.
import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import {
  AREA_MAX,
  SNAIL_MAX,
  VIEWS,
  SITUATIONS,
  isqrt,
  isPerfect,
  fixedTex,
  fixedText,
  numTex,
  relTex,
  squareOf,
  areaTex,
  exactLevel,
  frameAt,
  rulerAt,
  simplestOf,
  exactTex,
  roundedRootTex,
  calculatorOf,
  snailOf,
  pythFigure,
  situationOf,
  triesOf,
  paramsOf,
  rootSet,
} from './rootAtelier';
import { RootAtelier } from './tools/RootAtelier';

describe('the numbers of the atelier', () => {
  it('whole roots and fixed decimals are exact', () => {
    for (let n = 0; n <= 2000; n += 1) expect(isqrt(n)).toBe(Math.floor(Math.sqrt(n) + 1e-9));
    expect(isPerfect(144)).toBe(true);
    expect(isPerfect(50)).toBe(false);
    expect(fixedTex(707, 2)).toBe('7{,}07');
    expect(fixedTex(70, 1)).toBe('7{,}0');
    expect(fixedTex(5, 3)).toBe('0{,}005');
    expect(fixedText(7071, 3)).toBe('7,071');
    expect(numTex(7.0710678)).toBe('7{,}07');
    expect(relTex(7.0710678)).toBe('\\approx');
    expect(relTex(7.07)).toBe('=');
  });
});

describe('the square he pulls', () => {
  it('an area of 50: 7 × 7 full cells and a strip of 1', () => {
    const sq = squareOf('area', 70, 50);
    expect(sq).toMatchObject({ n: 7, whole: false, strip: 1, areaH: 5000 });
    expect(sq.side).toBeCloseTo(7.0710678, 6);
  });
  it('a side of 7,3: its area 53,29, a strip of 4,29', () => {
    const sq = squareOf('side', 73, 1);
    expect(sq).toMatchObject({ side: 7.3, area: 53.29, n: 7, whole: false, strip: 4.29 });
    expect(areaTex(sq.areaH)).toBe('53{,}29');
  });
  it('every perfect square up to 144 is whole, and nothing else is', () => {
    for (let a = 1; a <= AREA_MAX; a += 1) expect(squareOf('area', 1, a).whole).toBe(isPerfect(a));
    expect(squareOf('side', 80, 1).whole).toBe(true);
  });
});

describe('the double ruler that zooms', () => {
  it('frames √50 tighter at each zoom', () => {
    expect(frameAt(5000, 0)).toMatchObject({ low: 7, high: 8, exact: false, tex: '7 < \\sqrt{50} < 8' });
    expect(frameAt(5000, 0).squaresTex).toBe('7^2 = 49 < 50 < 64 = 8^2');
    expect(frameAt(5000, 1).tex).toBe('7{,}0 < \\sqrt{50} < 7{,}1');
    expect(frameAt(5000, 2).tex).toBe('7{,}07 < \\sqrt{50} < 7{,}08');
    expect(frameAt(5000, 3)).toMatchObject({ low: 7.071, high: 7.072 });
    expect(exactLevel(5000)).toBe(null);
  });
  it('every frame holds the root, for every area and every zoom', () => {
    for (let a = 1; a <= AREA_MAX; a += 1)
      for (let z = 0; z <= 3; z += 1) {
        const f = frameAt(a * 100, z);
        const r = Math.sqrt(a);
        if (f.exact) expect(f.low).toBeCloseTo(r, 9);
        else {
          expect(f.low).toBeLessThan(r);
          expect(f.high).toBeGreaterThan(r);
          expect(f.high - f.low).toBeCloseTo(10 ** -z, 9);
        }
      }
  });
  it('a perfect square or a side in tenths stops the zoom on its exact value', () => {
    expect(frameAt(4900, 0)).toMatchObject({ exact: true, tex: '\\sqrt{49} = 7' });
    expect(exactLevel(4900)).toBe(0);
    expect(exactLevel(73 * 73)).toBe(1);
    expect(frameAt(73 * 73, 3).tex).toBe('\\sqrt{53{,}29} = 7{,}3');
  });
  it('the ruler: 0…12 then eleven ticks between the bounds; the pin stands where A is', () => {
    const r0 = rulerAt(5000, 0);
    expect(r0.ticks).toHaveLength(13);
    expect(r0.ticks[8]).toMatchObject({ label: '8', square: 64 });
    expect(r0.pin).toBeCloseTo(7 + 1 / 15, 9);
    const r2 = rulerAt(5000, 2);
    expect(r2.ticks.map((t) => t.label)).toEqual([
      '7,00',
      '7,01',
      '7,02',
      '7,03',
      '7,04',
      '7,05',
      '7,06',
      '7,07',
      '7,08',
      '7,09',
      '7,10',
    ]);
    expect(r2.ticks[7].squareLabel).toBe('49,9849');
    expect(Math.floor(r2.pin)).toBe(7);
    for (let a = 1; a <= AREA_MAX; a += 1)
      for (let z = 0; z <= 3; z += 1) {
        const { ticks, pin } = rulerAt(a * 100, z);
        expect(pin).toBeGreaterThanOrEqual(0);
        expect(pin).toBeLessThanOrEqual(ticks.length - 1);
      }
  });
});

describe('the calculator and the exact value', () => {
  it('√50 = 5√2, √72 = 6√2, √49 = 7, √30 has no other writing', () => {
    expect(simplestOf(50)).toEqual({ a: 5, b: 2 });
    expect(exactTex(50)).toBe('5\\sqrt{2}');
    expect(exactTex(72)).toBe('6\\sqrt{2}');
    expect(exactTex(49)).toBe('7');
    expect(exactTex(30)).toBe(null);
  });
  it('the rounded values of √50', () => {
    expect([0, 1, 2, 3].map((d) => roundedRootTex(50, d))).toEqual(['7', '7{,}1', '7{,}07', '7{,}071']);
    expect(roundedRootTex(2, 3)).toBe('1{,}414');
    expect(roundedRootTex(3, 2)).toBe('1{,}73');
  });
  it('9 decimals on the screen; their square gives 50 back only nearly', () => {
    const c = calculatorOf(50);
    expect(c.screen).toBe('7,071067812');
    expect(c.backExact).toBe(false);
    expect(c.back).toBe('50,000000001902…');
    expect(calculatorOf(49)).toEqual({ screen: '7', back: '49', backExact: true });
    expect(calculatorOf(0)).toEqual({ screen: '0', back: '0', backExact: true });
    expect(calculatorOf(2).screen).toBe('1,414213562');
  });
});

describe('the snail and the squares on the sides', () => {
  it('each hypotenuse of the snail measures √(k + 1), with one leg 1 at a right angle', () => {
    const p = snailOf(SNAIL_MAX);
    expect(p).toHaveLength(SNAIL_MAX + 1);
    p.forEach(([x, y], k) => expect(x * x + y * y).toBeCloseTo(k + 1, 9));
    for (let k = 1; k <= SNAIL_MAX; k += 1) {
      const [a, b] = [p[k - 1], p[k]];
      expect(Math.hypot(b[0] - a[0], b[1] - a[1])).toBeCloseTo(1, 9);
      expect(a[0] * (b[0] - a[0]) + a[1] * (b[1] - a[1])).toBeCloseTo(0, 9);
    }
  });
  it('the three squares fit their box and the big one has the area of the two others', () => {
    const area = (q) => Math.abs(q.reduce((s, [x, y], i) => s + x * q[(i + 1) % 4][1] - q[(i + 1) % 4][0] * y, 0) / 2);
    for (const [a, b] of [
      [3, 4],
      [105, 68],
      [80, 12],
      [6.5, 14.1],
    ]) {
      const f = pythFigure(a, b, 260, 200);
      for (const q of [f.tri, f.sa, f.sb, f.sc])
        for (const [x, y] of q) {
          expect(x).toBeGreaterThanOrEqual(0);
          expect(x).toBeLessThanOrEqual(260);
          expect(y).toBeGreaterThanOrEqual(0);
          expect(y).toBeLessThanOrEqual(200);
        }
      expect(area(f.sc) / (area(f.sa) + area(f.sb))).toBeCloseTo(1, 2);
    }
  });
});

describe('the wall of situations', () => {
  it('« À moi » first, at least ten real ones, six girls and six boys', () => {
    expect(SITUATIONS[0].id).toBe('own');
    expect(SITUATIONS.length).toBeGreaterThanOrEqual(11);
    expect(new Set(SITUATIONS.map((s) => s.id)).size).toBe(SITUATIONS.length);
    const girls = ['Léa', 'Inès', 'Chloé', 'Jade', 'Emma', 'Manon'];
    const boys = ['Hugo', 'Nathan', 'Adam', 'Louis', 'Gabriel', 'Raphaël'];
    const text = SITUATIONS.map((s) => `${s.line} ${s.solve(paramsOf(s)).story}`).join(' ');
    for (const n of [...girls, ...boys]) expect(text).toContain(n);
  });
  it('every situation, at every setting of its numbers, is consistent', () => {
    for (const s of SITUATIONS) {
      expect(['square', 'pyth', 'leg', 'horizon']).toContain(s.kind);
      const corners = s.params.map((q) => [q.min, q.value, q.max]);
      const combos = corners.reduce((acc, vs) => acc.flatMap((c) => vs.map((v) => [...c, v])), [[]]);
      for (const combo of combos) {
        const p = Object.fromEntries(s.params.map((q, i) => [q.key, combo[i]]));
        const r = s.solve(paramsOf(s, p));
        expect(Number.isFinite(r.value)).toBe(true);
        expect(r.value).toBeGreaterThan(0);
        expect(r.steps.length).toBeGreaterThanOrEqual(2);
        expect(r.main).not.toMatch(/NaN|undefined|\*/);
        expect(r.story).not.toMatch(/NaN|undefined|faux/);
        if (s.kind === 'pyth' || s.kind === 'leg') expect(r.a ** 2 + r.b ** 2).toBeCloseTo(r.c ** 2, 6);
        if (s.kind === 'square') expect(r.side ** 2).toBeCloseTo(p.A, 9);
      }
    }
  });
  it('the true numbers of the defaults', () => {
    const at = (id) => situationOf(id).solve(paramsOf(situationOf(id)));
    expect(at('garden').main).toBe('c = \\sqrt{50} \\approx 7{,}07~\\text{m}');
    expect(at('garden').more[0]).toContain('28{,}28');
    expect(at('own').c).toBe(5);
    expect(at('pitch').value).toBeCloseTo(125.1, 1);
    expect(at('phone').value / 2.54).toBeCloseTo(6.1, 1);
    expect(at('tv').value / 2.54).toBeCloseTo(55, 0);
    expect(at('horizon').value).toBeCloseTo(4.65, 2);
    expect(at('kite').value).toBe(40);
    expect(at('chess').more[1]).toContain('= 5~\\text{cm}');
    expect(at('tiles').rows).toBe(12);
    expect(at('park').more[1]).toContain('139{,}4');
    expect(at('zip').value).toBeCloseTo(80.9, 1);
    expect(at('ladder').value).toBeCloseTo(4.85, 2);
  });
  it('« Essaie aussi »: five values across the first number’s range, each with what it gives', () => {
    for (const sit of SITUATIONS) {
      const p = paramsOf(sit);
      const t = triesOf(sit, p);
      const q = sit.params[0];
      expect(t).toHaveLength(5);
      expect(t[0].v).toBe(q.min);
      expect(t[4].v).toBe(q.max);
      for (const { v, value } of t) expect(value).toBeCloseTo(sit.solve({ ...p, [q.key]: v }).value, 9);
    }
    expect(triesOf(situationOf('garden'), { A: 50 }).map((t) => t.v)).toEqual([10, 108, 205, 303, 400]);
  });
  it('numbers he sets are brought back inside their range and onto their step', () => {
    const s = situationOf('phone');
    expect(paramsOf(s, { a: 99, b: 12.34 })).toEqual({ a: 9, b: 12.3 });
    expect(paramsOf(s, { a: 'x' })).toEqual({ a: 6.5, b: 14.1 });
  });
});

describe('the state', () => {
  it('opens on the square of area 50, and keeps everything inside its limits', () => {
    expect(rootSet(null)).toMatchObject({
      view: 'square',
      mode: 'area',
      area: 50,
      zoom: 0,
      situation: 'own',
      snail: 5,
    });
    expect(rootSet(null).calc).toBe('50');
    const s = rootSet({ view: 'nope', area: 900, zoom: 9, snail: 99, situation: 'x', calc: '12a' });
    expect(s).toMatchObject({ view: 'square', area: 144, zoom: 0, snail: SNAIL_MAX, situation: 'own', calc: '144' });
    expect(rootSet({ area: 50, zoom: 9 }).zoom).toBe(3);
    expect(rootSet({ mode: 'side', tenths: 73, zoom: 3 }).zoom).toBe(1);
  });
});

describe('every view draws', () => {
  const noop = () => {};
  const draw = (state) =>
    renderToString(createElement(RootAtelier, { state, setState: noop, play: noop })).replaceAll('<!-- -->', '');
  it.each(VIEWS)('the view %s, with its state on the root', (view) => {
    const html = draw({ view, area: 50, zoom: 2, situation: 'phone' });
    expect(html).toContain('data-lab-tool="root-ruler"');
    expect(html).toContain(`data-lab-view="${view}"`);
    expect(html).toContain('data-lab-area="50"');
    expect(html).toContain('data-lab-low="7.07" data-lab-high="7.08"');
    expect(html).not.toContain('NaN');
    expect(html).not.toMatch(/\$[^<]*\$/); // every formula went through KaTeX
  });
  it('the hooks of the walk', () => {
    expect(draw({ view: 'square' })).toContain('data-lab-corner');
    const ruler = draw({ view: 'ruler', area: 50, zoom: 1 });
    expect(ruler).toContain('data-lab-zoom-in');
    expect(ruler).toContain('data-lab-zoom-out');
    expect(draw({ view: 'tiles' })).toContain('data-lab-tile="49"');
    expect(draw({ view: 'tiles', area: 50 })).toContain('data-lab-ghost');
    const snail = draw({ view: 'snail', snail: 3 });
    expect(snail).toContain('data-lab-snail-add');
    expect(snail).toContain('data-lab-snail-remove');
    expect(snail).toContain('data-lab-snail="3"');
    expect(draw({ view: 'calc' })).toContain('7,071067812');
    const life = draw({ view: 'life', situation: 'garden' });
    expect(life).toContain('data-lab-scene="garden"');
    expect(life).toContain('data-lab-try="400"');
  });
});
