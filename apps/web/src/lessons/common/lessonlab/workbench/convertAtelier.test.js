// « L’atelier des conversions »: the numbers in French, a rate said in another unit (the upper measure converted,
// then the duration), the power of ten of an area and of a volume, a measure converted both ways, every situation's
// data — and the atelier drawn in each view, with its hooks and French typography.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./convertAtelier');
const { ConvertAtelier } = await import('./tools/ConvertAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(createElement(ConvertAtelier, { state, setState: () => {} })).replaceAll('<!-- -->', '');
const NB = ' ';
const NN = ' ';

describe('the numbers in French', () => {
  it('exact when six decimals say it, rounded otherwise', () => {
    expect(L.numText(54000)).toBe(`54${NN}000`);
    expect(L.numTex(54000)).toBe('54\\,000');
    expect(L.numText(0.045)).toBe('0,045');
    expect(L.numTex(0.0006)).toBe('0{,}0006');
    expect(L.eqTex(0.045)).toBe('=');
    // 100 km/h = 27,777… m/s
    expect(L.numText(100000 / 3600)).toBe('27,78');
    expect(L.eqTex(100000 / 3600)).toBe('\\approx');
    // 1 cm/s = 0,036 km/h; 1 ÷ 3 600 under a tenth: six decimals
    expect(L.numText(0.036)).toBe('0,036');
    expect(L.numText(1 / 3600)).toBe('0,000278');
    expect(L.shown(7.2)).toEqual({ s: '7.2', exact: true });
  });
});

describe('a rate said in another unit', () => {
  it('km/h to m/s: the metres, then the seconds', () => {
    const R = L.rateOf(90, 'km/h', 'm/s');
    expect(R).toMatchObject({ k: 1000, upper: 90000, f: 3600, time: 'shorter', den: 3600, out: 25 });
    expect(R).toMatchObject({ long: 'h', short: 's', perLong: 90000, perShort: 25 });
    expect(L.rateTex(90, 'km/h', 'm/s')).toBe(
      `90\\text{${NB}km/h} = \\dfrac{90\\text{${NB}km}}{1\\text{${NB}h}} = \\dfrac{90\\,000\\text{${NB}m}}{3\\,600\\text{${NB}s}} = 25\\text{${NB}m/s}`,
    );
    expect(L.rateRows(90, 'km/h', 'm/s')).toEqual({
      top: `90\\text{${NB}km} = 90\\,000\\text{${NB}m}`,
      bottom: `1\\text{${NB}h} = 3\\,600\\text{${NB}s}`,
      calc: '90\\,000 \\div 3\\,600 = 25',
    });
  });
  it('m/s to km/h: a longer duration, the number is multiplied', () => {
    const R = L.rateOf(30, 'm/s', 'km/h');
    expect(R).toMatchObject({ k: 0.001, upper: 0.03, f: 3600, time: 'longer', den: 1, out: 108 });
    expect(R).toMatchObject({ long: 'h', short: 's', perLong: 108, perShort: 0.03 });
    expect(L.rateRows(30, 'm/s', 'km/h').calc).toBe('0{,}03 \\times 3\\,600 = 108');
    expect(L.rateTex(30, 'm/s', 'km/h')).toContain(`\\dfrac{0{,}03 \\times 3600\\text{${NB}km}}{3600\\text{${NB}s}}`);
  });
  it('every situation of the wall, by hand', () => {
    // 72 km/h = 20 m/s ; 30 m/s = 108 km/h ; 4 cm/s = 2,4 m/min ; 12 L/min = 720 L/h ; 6 m³/h = 100 L/min ;
    // 2 cm³/s = 7,2 L/h
    const rates = L.SITUATIONS.filter((s) => s.view === 'rate').map((s) => L.rateOf(s.v, s.from, s.to).out);
    expect(rates).toEqual([25, 20, 108, 2.4, 720, 100, 7.2]);
  });
  it('only the duration, only the upper measure, nothing at all', () => {
    expect(L.rateOf(12, 'L/min', 'L/h')).toMatchObject({ k: 1, time: 'longer', f: 60, out: 720 });
    expect(L.rateOf(300, 'L/min', 'L/s')).toMatchObject({ k: 1, time: 'shorter', f: 60, out: 5 });
    expect(L.rateOf(6, 'm³/h', 'L/h')).toMatchObject({ k: 1000, time: 'same', f: 1, out: 6000 });
    expect(L.rateRows(6, 'm³/h', 'L/h')).toEqual({
      top: `6\\text{${NB}m³} = 6\\,000\\text{${NB}L}`,
      bottom: `1\\text{${NB}h}`,
      calc: '6\\,000',
    });
    expect(L.rateOf(50, 'km/h', 'km/h')).toMatchObject({ k: 1, time: 'same', out: 50 });
    // a result that is not written whole
    expect(L.rateRows(100, 'km/h', 'm/s').calc).toBe('100\\,000 \\div 3\\,600 \\approx 27{,}78');
  });
  it('a unit says its kind; every unit of a kind converts to every other', () => {
    expect(L.kindOf('m/min')).toBe('speed');
    expect(L.kindOf('cm³/s')).toBe('flow');
    for (const kind of Object.values(L.RATES))
      for (const from of kind.units)
        for (const to of kind.units) {
          const there = L.rateOf(7, from, to).out;
          expect(there, `${from} ${to}`).toBeGreaterThan(0);
          expect(L.rateOf(there, to, from).out, `${from} ${to}`).toBeCloseTo(7, 6);
        }
  });
  it('the stepper of a value: 1, then 2, then 10', () => {
    expect([L.stepOf(6), L.stepOf(19), L.stepOf(20), L.stepOf(90), L.stepOf(100), L.stepOf(400)]).toEqual([
      1, 1, 2, 2, 10, 10,
    ]);
  });
});

describe('an area, a volume', () => {
  it('the exponent: the side counted two or three times', () => {
    expect(L.shapeOf('area', 1, 2, 'down')).toMatchObject({ bigU: 'm²', smallU: 'cm²', p: 2, n: 4, per: 100 });
    expect(L.shapeOf('area', 1, 2, 'down').out).toBe(20000);
    expect(L.shapeOf('volume', 0, 3, 'down')).toMatchObject({ bigU: 'm³', smallU: 'dm³', p: 1, n: 3, litre: true });
    expect(L.shapeOf('volume', 0, 3, 'down').out).toBe(3000);
    expect(L.shapeOf('volume', 1, 45000, 'up')).toMatchObject({ n: 6, out: 0.045, litre: false });
    expect(L.shapeOf('area', 1, 600, 'up').out).toBe(0.06);
    expect(L.shapeOf('area', 0, 1, 'down').litre).toBe(false);
    // every pair: the exponents of the area and of the volume
    expect(L.PAIRS.map((_, i) => L.shapeOf('area', i, 1, 'down').n)).toEqual([2, 4, 2, 2, 6, 6]);
    expect(L.PAIRS.map((_, i) => L.shapeOf('volume', i, 1, 'down').n)).toEqual([3, 6, 3, 3, 9, 9]);
    // a view offers the pairs whose number is read: a volume stops at 10^6
    expect(L.pairsOf('area')).toEqual([0, 1, 2, 3, 4, 5]);
    expect(L.pairsOf('volume')).toEqual([0, 1, 2, 3]);
  });
  it('the line on top and the rows', () => {
    expect(L.shapeTex('area', 1, 2, 'down')).toBe(
      `2\\text{${NB}m²} = 2 \\times 10^{4}\\text{${NB}cm²} = 20\\,000\\text{${NB}cm²}`,
    );
    expect(L.shapeTex('volume', 1, 45000, 'up')).toBe(
      `45\\,000\\text{${NB}cm³} = 45\\,000 \\div 10^{6}\\text{${NB}m³} = 0{,}045\\text{${NB}m³}`,
    );
    expect(L.shapeRows('area', 1)).toEqual({
      side: `1\\text{${NB}m} = 10^{2}\\text{${NB}cm}`,
      unit: `1\\text{${NB}m²} = 10^{2} \\times 10^{2} = 10^{4}\\text{${NB}cm²}`,
    });
    expect(L.shapeRows('volume', 0)).toEqual({
      side: `1\\text{${NB}m} = 10\\text{${NB}dm}`,
      unit: `1\\text{${NB}m³} = 10 \\times 10 \\times 10 = 10^{3}\\text{${NB}dm³}`,
    });
  });
  it('a direction starts from a value whose result is read at once', () => {
    expect(L.shapeStart('area', 1, 'down')).toEqual({ v: 3, step: 1, max: 60 });
    expect(L.shapeStart('area', 1, 'up')).toEqual({ v: 2500, step: 100, max: 10000 });
    expect(L.shapeStart('area', 0, 'up')).toEqual({ v: 25, step: 1, max: 100 });
    expect(L.shapeStart('volume', 1, 'up')).toEqual({ v: 250000, step: 10000, max: 1000000 });
    for (const view of ['area', 'volume'])
      for (const i of L.PAIRS.keys()) {
        const { v } = L.shapeStart(view, i, 'up');
        expect(L.shapeOf(view, i, v, 'up').out, `${view} ${i}`).toBe(0.25);
      }
  });
});

describe('the words', () => {
  it('a rate: what is converted, and why the number grows or shrinks', () => {
    expect(L.rateWords(90, 'km/h', 'm/s')).toBe(
      `Je convertis d’abord la distance${NN}; puis, en 1${NB}s, il passe 3${NN}600 fois moins qu’en 1${NB}h${NB}: je divise.`,
    );
    expect(L.rateWords(12, 'L/min', 'L/h')).toBe(
      `En 1${NB}h, il passe 60 fois plus qu’en 1${NB}min${NB}: je multiplie.`,
    );
    expect(L.rateWords(6, 'm³/h', 'L/h')).toBe(`Je convertis d’abord le volume${NN}; puis, la durée ne change pas.`);
    expect(L.rateWords(6, 'L/h', 'L/h')).toContain('rien ne change');
  });
  it('a shape: rows, layers, the litre', () => {
    expect(L.shapeWords('area', 1, 'down')).toBe(
      `Un côté de 1${NB}m mesure 100${NB}cm${NB}: le carré compte 100 rangées de 100 carrés de 1${NB}cm².`,
    );
    expect(L.shapeWords('volume', 0, 'down')).toBe(
      `Une arête de 1${NB}m mesure 10${NB}dm${NB}: le cube compte 10 couches de 10 rangées de 10 cubes de 1${NB}dm³. Et 1${NB}dm³, c’est 1${NB}L.`,
    );
    expect(L.shapeWords('area', 1, 'up')).toContain('il en faut moins');
    expect(L.shapeWords('volume', 4, 'down')).toContain(`1${NN}000 couches`);
  });
  it('every sentence is French: its spaces, no money, never « faux »', () => {
    const said = [
      ...L.SITUATIONS.flatMap((s) => [s.name, s.line]),
      ...Object.values(L.RATES).flatMap((k) => k.units.flatMap((a) => k.units.map((b) => L.rateWords(7, a, b)))),
      ...['area', 'volume'].flatMap((view) =>
        L.PAIRS.flatMap((_, i) => [L.shapeWords(view, i, 'down'), L.shapeWords(view, i, 'up')]),
      ),
    ];
    for (const t of said) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t).not.toMatch(/€|euro|\bprix\b|\bpari\b|\bfaux\b/i);
    }
  });
});

describe('the atelier, drawn', () => {
  it('opens alive on « Vitesses et débits »: 90 km/h is 25 m/s', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="convert-atelier"');
    expect(html).toContain('data-lab-view="rate"');
    expect((html.match(/data-lab-situation=/g) ?? []).length).toBe(12);
    expect((html.match(/data-lab-tab=/g) ?? []).length).toBe(3);
    expect(html).toContain('data-lab-out="25"');
    expect(html).toContain('data-lab-from="km/h"');
    expect(html).toContain('data-lab-to="m/s"');
    expect(html).toContain('data-lab-top="90000"');
    expect(html).toContain('data-lab-bottom="3600"');
    expect(html).toContain('data-lab-result="25"');
    expect(html).toContain('data-lab-slice="3600"');
    expect(html).toContain('data-lab-step="v+"');
    expect(html).toContain('data-lab-chip="kind:flow"');
    expect((html.match(/data-lab-chip="from:/g) ?? []).length).toBe(5);
    expect((html.match(/data-lab-chip="to:/g) ?? []).length).toBe(5);
    expect(html).toContain(`1${NB}s${NB}: 25${NB}m`);
  });
  it('a flow has its own units', () => {
    const html = draw({ sit: 'pump', v: 6, from: 'm³/h', to: 'L/min' });
    expect(html).toContain('data-lab-out="100"');
    expect(html).toContain('data-lab-chip="from:L/s"');
    expect(html).not.toContain('data-lab-chip="from:km/h"');
    expect(html).toContain('le volume');
  });
  it('« Aires »: the square of 1 m² cut in cm², 2 m² converted', () => {
    const html = draw({ view: 'area' });
    expect(html).toContain('data-lab-view="area"');
    expect(html).toContain('data-lab-shape="area"');
    expect(html).toContain('data-lab-per="100"');
    expect(html).toContain('data-lab-n="4"');
    expect(html).toContain('data-lab-out="20000"');
    expect(html).toContain('data-lab-side="2"');
    expect(html).toContain('data-lab-unit="4"');
    expect((html.match(/data-lab-chip="pair:/g) ?? []).length).toBe(6);
    expect(html).toContain('data-lab-chip="dir:up"');
    expect(html).toContain('m² et cm²');
    expect(html).not.toContain('soit');
  });
  it('« Volumes »: the cube of 1 m³ cut in dm³ — and the litre', () => {
    const html = draw({ view: 'volume' });
    expect(html).toContain('data-lab-shape="volume"');
    expect(html).toContain('data-lab-n="3"');
    expect(html).toContain('data-lab-out="3000"');
    expect(html).toContain(`soit 3${NN}000${NB}L`);
    expect((html.match(/data-lab-chip="pair:/g) ?? []).length).toBe(4);
    const up = draw({ view: 'volume', volume: { pair: 1, v: 45000, dir: 'up' } });
    expect(up).toContain('data-lab-from="cm³"');
    expect(up).toContain('data-lab-to="m³"');
    expect(up).toContain('data-lab-out="0.045"');
  });
});
