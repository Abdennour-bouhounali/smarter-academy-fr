// « L’atelier des grandeurs composées »: the numbers in French, the quotient of two measures (which does not move
// when both are multiplied), a forecast by a product or by a quotient, the strip of cells, the units worked as
// fractions, every situation's data — and the atelier drawn in each view, with its hooks and French typography.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./rateAtelier');
const { RateAtelier } = await import('./tools/RateAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(createElement(RateAtelier, { state, setState: () => {} })).replaceAll('<!-- -->', '');
const S = (id) => L.situationOf(id);

describe('the numbers in French', () => {
  it('a comma, two decimals at most, thousands set apart', () => {
    expect(L.numText(16.666)).toBe('16,67');
    expect(L.numTex(16.666)).toBe('16{,}67');
    expect(L.numTex(30)).toBe('30');
    expect(L.numText(2800)).toBe('2 800');
    expect(L.numTex(10800)).toBe('10\\,800');
    expect(L.eqTex(12)).toBe('=');
    expect(L.eqTex(0.9)).toBe('=');
    expect(L.eqTex(50 / 3)).toBe('\\approx');
  });
});

describe('two measures, their quotient', () => {
  it('the quotient of every situation, by hand', () => {
    // 90 ÷ 3 ; 45 ÷ 3 ; 600 ÷ 2 ; 60 ÷ 4 ; 30 ÷ 20 ; 60 ÷ 5 ; 900 ÷ 3 ; 2 800 ÷ 2 ; 800 ÷ 100 ; 450 ÷ 500
    const rates = [30, 15, 300, 15, 1.5, 12, 300, 1400, 8, 0.9];
    expect(L.SITUATIONS.map((s) => L.quotientOf(s.a, s.b).rate)).toEqual(rates);
    expect(L.SITUATIONS.map(L.unitOf)).toEqual([
      'm/min',
      'km/h',
      'km/h',
      'cm/min',
      'm/s',
      'L/min',
      'L/h',
      'g/L',
      'g/cm³',
      'g/cm³',
    ]);
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(10);
    expect(new Set(L.SITUATIONS.map((s) => s.kind))).toEqual(new Set(['speed', 'flow', 'dens']));
  });
  it('both measures multiplied: the quotient does not move', () => {
    expect(L.quotientOf(90, 3, 1)).toEqual({ a: 90, b: 3, rate: 30 });
    expect(L.quotientOf(90, 3, 2)).toEqual({ a: 180, b: 6, rate: 30 });
    expect(L.quotientOf(90, 3, 3)).toEqual({ a: 270, b: 9, rate: 30 });
  });
  it('every situation can be set: its start is in its range, its steps are round', () => {
    for (const s of L.SITUATIONS) {
      expect(s.a, s.id).toBeLessThanOrEqual(s.maxA);
      expect(s.b, s.id).toBeLessThanOrEqual(s.maxB);
      expect(L.ONE[s.uB], s.id).toBeTruthy();
      for (const max of [s.maxA, s.maxB]) {
        const step = L.stepOf(max);
        expect(step, `${s.id} ${max}`).toBeGreaterThanOrEqual(0.5);
        expect(max / step, `${s.id} ${max}`).toBeLessThanOrEqual(60);
      }
    }
    expect([L.stepOf(600), L.stepOf(20), L.stepOf(6), L.stepOf(2000), L.stepOf(120)]).toEqual([10, 0.5, 0.5, 50, 2]);
  });
});

describe('a forecast', () => {
  it('the lower measure known: a product; the upper one: a quotient', () => {
    expect(L.forecastOf(30, 'times', 7)).toBe(210);
    expect(L.forecastOf(30, 'divide', 360)).toBe(12);
    expect(L.forecastSides(S('tap'), 'times')).toEqual({ knownUnit: 'min', max: 30, foundUnit: 'L' });
    expect(L.forecastSides(S('tap'), 'divide')).toEqual({ knownUnit: 'L', max: 400, foundUnit: 'min' });
  });
  it('the strip: one cell for each unit, a part of a cell at the end, one bar past twelve', () => {
    expect(L.cellsOf(3)).toEqual([1, 1, 1]);
    expect(L.cellsOf(2.5)).toEqual([1, 1, 0.5]);
    expect(L.cellsOf(0.5)).toEqual([0.5]);
    expect(L.cellsOf(12)).toHaveLength(12);
    expect(L.cellsOf(13)).toEqual([]);
    expect(L.cellsOf(0)).toEqual([]);
  });
});

describe('the units, worked as fractions', () => {
  it('a product: written, then simplified', () => {
    expect(L.stepsOf('times')).toBe(2);
    expect(L.unitsTex(S('tap'), 'times', 0)).toBe('\\dfrac{\\text{L}}{\\text{min}} \\times \\text{min}');
    expect(L.unitsTex(S('tap'), 'times', 1)).toBe(
      '\\dfrac{\\text{L}}{\\cancel{\\text{min}}} \\times \\cancel{\\text{min}} = \\text{L}',
    );
  });
  it('a quotient: written, turned over, simplified', () => {
    expect(L.stepsOf('divide')).toBe(3);
    expect(L.unitsTex(S('bike'), 'divide', 0)).toBe('\\text{km} \\div \\dfrac{\\text{km}}{\\text{h}}');
    expect(L.unitsTex(S('bike'), 'divide', 1)).toBe('\\text{km} \\times \\dfrac{\\text{h}}{\\text{km}}');
    expect(L.unitsTex(S('bike'), 'divide', 2)).toBe(
      '\\cancel{\\text{km}} \\times \\dfrac{\\text{h}}{\\cancel{\\text{km}}} = \\text{h}',
    );
  });
  it('the line on top of each view', () => {
    const tap = S('tap');
    expect(L.formulaTex(tap, 'quotient', { a: 60, b: 5, rate: 12 })).toBe(
      'D = \\dfrac{V}{t} = \\dfrac{60\\text{ L}}{5\\text{ min}} = 12\\text{ L/min}',
    );
    expect(L.formulaTex(tap, 'forecast', { rate: 12, mode: 'times', known: 15, found: 180 })).toBe(
      'V = D \\times t = 12 \\times 15 = 180\\text{ L}',
    );
    expect(L.formulaTex(tap, 'forecast', { rate: 12, mode: 'divide', known: 100, found: 100 / 12 })).toBe(
      't = V \\div D = 100 \\div 12 \\approx 8{,}33\\text{ min}',
    );
    expect(L.formulaTex(S('iron'), 'forecast', { rate: 8, mode: 'times', known: 50, found: 400 })).toBe(
      'm = \\rho \\times V = 8 \\times 50 = 400\\text{ g}',
    );
    // the units' view keeps the calculation on top: its board works the units
    expect(L.formulaTex(tap, 'units', { rate: 12, mode: 'times', known: 15, found: 180 })).toBe(
      L.formulaTex(tap, 'forecast', { rate: 12, mode: 'times', known: 15, found: 180 }),
    );
  });
});

describe('the words', () => {
  it('each measure is said with its gender', () => {
    expect(L.knownLabel('la durée')).toBe('la durée est connue');
    expect(L.knownLabel('le volume')).toBe('le volume est connu');
    expect(L.bareName('la masse')).toBe('Masse');
    expect(L.viewWords.quotient(S('tap'), 12, 1)).toBe(
      '12 L à chaque minute : le débit est le volume divisé par la durée.',
    );
    expect(L.viewWords.quotient(S('bike'), 15, 1)).toContain('la vitesse est la distance divisée par la durée');
    expect(L.viewWords.quotient(S('iron'), 8, 1)).toContain('pour chaque centimètre cube');
    expect(L.viewWords.quotient(S('bike'), 15, 2)).toContain('leur quotient ne change pas');
    expect(L.viewWords.forecast(S('iron'), 'times')).toContain('Le volume est connu');
    expect(L.viewWords.forecast(S('iron'), 'divide')).toContain('La masse est connue');
    expect(L.viewWords.units(S('tap'), 'divide', 1)).toContain('multiplier par son inverse');
    expect(L.viewWords.units(S('tap'), 'divide', 2)).toContain('il reste des min');
    expect(L.viewWords.units(S('tap'), 'times', 1)).toContain('il reste des L');
    expect(L.lifeLines(S('honey'), 2800, 2)).toEqual([
      'La masse : 2 800 g',
      'Le volume : 2 L',
      'La masse volumique : 1 400 g/L',
    ]);
  });
  it('every sentence is French: its spaces, no money, never « faux »', () => {
    const said = [
      ...L.SITUATIONS.flatMap((s) => [
        s.name,
        s.line,
        ...L.lifeLines(s, s.a, s.b),
        L.viewWords.quotient(s, s.a / s.b, 1),
        L.viewWords.quotient(s, s.a / s.b, 3),
        L.viewWords.forecast(s, 'times'),
        L.viewWords.forecast(s, 'divide'),
        L.viewWords.units(s, 'times', 0),
        L.viewWords.units(s, 'times', 1),
        L.viewWords.units(s, 'divide', 1),
        L.viewWords.units(s, 'divide', 2),
      ]),
    ];
    for (const t of said) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t).not.toMatch(/€|euro|\bprix\b|\bpari\b|\bfaux\b/i);
    }
  });
});

describe('the atelier, drawn', () => {
  it('opens alive on « Le quotient »: 90 m in 3 min, three cells of 30', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="rate-atelier"');
    expect(html).toContain('data-lab-view="quotient"');
    expect((html.match(/data-lab-situation=/g) ?? []).length).toBe(10);
    expect((html.match(/data-lab-tab=/g) ?? []).length).toBe(3);
    expect(html).toContain('data-lab-rate="30"');
    expect(html).toContain('data-lab-cells="3"');
    expect(html).toContain('data-lab-top="90"');
    expect(html).toContain('data-lab-bottom="3"');
    expect(html).toContain('data-lab-quotient="30"');
    expect(html).toContain('data-lab-step="a+"');
    expect(html).toContain('data-lab-step="b+"');
    expect(html).toContain('data-lab-chip="times:2"');
  });
  it('« Le quotient »: both measures tripled — nine cells, the same quotient', () => {
    const html = draw({ times: 3 });
    expect(html).toContain('data-lab-a="270"');
    expect(html).toContain('data-lab-b="9"');
    expect(html).toContain('data-lab-cells="9"');
    expect(html).toContain('data-lab-quotient="30"');
  });
  it('« Prévoir »: a product when the duration is known, a quotient when the volume is', () => {
    const times = draw({ view: 'forecast', sit: 'tap', a: 60, b: 5, mode: 'times', known: 8 });
    expect(times).toContain('data-lab-mode="times"');
    expect(times).toContain('data-lab-found="96"');
    expect(times).toContain('data-lab-cells="8"');
    expect(times).toContain('Un produit');
    expect(times).toContain('data-lab-chip="mode:divide"');
    const divide = draw({ view: 'forecast', sit: 'tap', a: 60, b: 5, mode: 'divide', known: 30 });
    expect(divide).toContain('data-lab-found="2.5"');
    expect(divide).toContain('data-lab-cells="3"');
    expect(divide).toContain('Un quotient');
    expect(divide).toContain('data-lab-step="known+"');
    // without a measure set, the forecast starts from the situation's own measure
    expect(draw({ view: 'forecast', sit: 'tap', a: 60, b: 5, mode: 'times' })).toContain('data-lab-found="60"');
    // too many cells to draw: one bar
    expect(draw({ view: 'forecast', sit: 'tap', a: 60, b: 5, mode: 'times', known: 20 })).toContain(
      'data-lab-cells="0"',
    );
  });
  it('« Les unités »: the board follows the step he chooses, and stops at the last one', () => {
    const start = draw({ view: 'units', sit: 'bike', a: 45, b: 3, mode: 'divide', step: 0 });
    expect(start).toContain('data-lab-board="0"');
    expect((start.match(/data-lab-chip="step:/g) ?? []).length).toBe(3);
    expect(draw({ view: 'units', sit: 'bike', a: 45, b: 3, mode: 'divide', step: 2 })).toContain('data-lab-board="2"');
    const product = draw({ view: 'units', sit: 'bike', a: 45, b: 3, mode: 'times', step: 2 });
    expect(product).toContain('data-lab-board="1"');
    expect((product.match(/data-lab-chip="step:/g) ?? []).length).toBe(2);
  });
});
