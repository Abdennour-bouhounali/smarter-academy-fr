// « L’atelier des séries »: the indicators by hand (range, exact mean, median odd and even, a table of counts), the
// French numbers, two series compared, the riddles (each has a series that answers it — kept HERE, never in the
// atelier), every situation's data and words — and the atelier drawn in each mode and focus, with its hooks.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./seriesAtelier');
const { SeriesAtelier } = await import('./tools/SeriesAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(createElement(SeriesAtelier, { state, setState: () => {}, play: () => {} })).replaceAll(
    '<!-- -->',
    '',
  );
const NNB = ' ';

describe('French numbers', () => {
  it('a decimal comma, thousands set apart by a thin no-break space', () => {
    expect(L.numText(12.5)).toBe('12,5');
    expect(L.numText(10700)).toBe(`10${NNB}700`);
    expect(L.numText(14)).toBe('14');
    expect(L.numText(42.428571, 2)).toBe('42,43');
    expect(L.numTex(16.5)).toBe('16{,}5');
    expect(L.numTex(60000)).toBe('60\\,000');
  });
});

describe('the indicators of one series', () => {
  it('the range is the largest value minus the smallest', () => {
    expect(L.rangeOf([14, 17, 12, 9, 15, 18, 13])).toEqual({ min: 9, max: 18, range: 9 });
    expect(L.rangeOf([14.2, 13.8, 15.1, 14.6, 13.9]).range).toBe(1.3);
  });
  it('the mean is exact: whole, a decimal that stops, or a fraction and its value', () => {
    const w = L.meanOf([14, 17, 12, 9, 15, 18, 13]);
    expect([w.sum, w.n, w.value, w.whole, w.tex]).toEqual([98, 7, 14, true, '14']);
    const d = L.meanOf([12, 25, 8, 15, 20, 10, 35, 18]);
    expect([d.sum, d.finite, d.whole, d.tex]).toEqual([143, true, false, '17{,}875']);
    const f = L.meanOf([42, 35, 51, 38, 47, 40, 44]);
    expect([f.num, f.den, f.finite]).toEqual([297, 7, false]);
    expect(f.tex).toBe('\\frac{297}{7} \\approx 42{,}43');
    const t = L.meanOf([7.5, 8, 9]);
    expect([t.num, t.den, t.tex]).toEqual([49, 6, '\\frac{49}{6} \\approx 8{,}17']);
    expect(L.meanOf([14.2, 13.8, 15.1, 14.6, 13.9]).tex).toBe('14{,}32');
  });
  it('the median: the middle value of the series ranged — halfway between the two middle ones when the count is even', () => {
    expect(L.medianOf([14, 17, 12, 9, 15, 18, 13])).toEqual({ odd: true, ranks: [4], lo: 14, hi: 14, value: 14 });
    expect(L.medianOf([12, 25, 8, 15, 20, 10, 35, 18])).toEqual({
      odd: false,
      ranks: [4, 5],
      lo: 15,
      hi: 18,
      value: 16.5,
    });
    expect(L.medianOf([5, 12, 7, 9, 15, 6]).value).toBe(8);
    expect(L.sortedOf([3, 1, 2])).toEqual([1, 2, 3]);
  });
  it('a table of counts is the raw series it stands for', () => {
    const v = L.expand([0, 1, 2, 3, 4], [5, 9, 7, 3, 1]);
    expect(v.length).toBe(25);
    const ind = L.indicatorsOf(v);
    expect([ind.range, ind.mean.value, ind.mean.tex, ind.median.value]).toEqual([4, 1.44, '1{,}44', 1]);
    expect(L.expand([0, 1, 2], [2, 0, 3])).toEqual([0, 0, 2, 2, 2]);
  });
  it('a dragged or typed value lands on its situation’s grid, within its frame', () => {
    expect(L.snapValue(12.3, { step: 0.5, lo: 0, hi: 20 })).toBe(12.5);
    expect(L.snapValue(25, { step: 1, lo: 0, hi: 20 })).toBe(20);
    expect(L.snapValue(14.26, { step: 0.1, lo: 12, hi: 17 })).toBe(14.3);
    expect(L.snapValue(6249, { step: 100, lo: 0, hi: 15000 })).toBe(6200);
  });
  it('the axis keeps its situation’s frame, and widens only for a value beyond it', () => {
    const temps = L.situationOf('temps');
    expect([L.frameOf(temps, temps.values).lo, L.frameOf(temps, temps.values).hi]).toEqual([0, 25]);
    expect(L.frameOf(temps, [...temps.values, 31]).hi).toBeGreaterThanOrEqual(31);
  });
});

describe('the formula line', () => {
  it('writes the definition, then his numbers, then the unit', () => {
    const temps = L.situationOf('temps');
    const ind = L.indicatorsOf(temps.values);
    expect(L.formulaTex('range', ind, temps)).toBe(
      '\\text{étendue} = \\text{max} - \\text{min} = 18 - 9 = 9\\,^\\circ\\text{C}',
    );
    expect(L.formulaTex('mean', ind, temps)).toContain('\\text{somme} \\div \\text{effectif} = 98 \\div 7 = 14');
    expect(L.formulaTex('median', ind, temps)).toContain('4^{\\text{e}} \\text{ valeur rangée} = 14');
    const school = L.indicatorsOf(L.situationOf('school').values);
    expect(L.calcTex('median', school)).toBe('\\frac{15 + 18}{2} = 16{,}5');
  });
});

describe('two series', () => {
  it('the smaller range is the more regular one; the larger mean is above', () => {
    const b = L.situationOf('basket');
    const c = L.compareOf(b.values, b.rival.values);
    expect([c.a.range, c.b.range, c.regular, c.above]).toEqual([23, 7, 'b', 'b']);
    const marks = L.situationOf('marks');
    const m = L.compareOf(marks.values, marks.rival.values);
    expect([m.a.mean.value, m.b.mean.value, m.above, m.regular]).toEqual([12, 12, 'same', 'a']);
    const words = L.compareWords(c, b, b.who, b.rival.who);
    expect(words[0]).toContain('Les Lynx');
    expect(words[0]).toContain('plus régulière');
  });
});

describe('« Mystère »', () => {
  // one answer each: never in the atelier, which only checks HIS series
  const ANSWERS = {
    notes: [8, 10, 13, 13, 16],
    midi: [10, 12, 14, 19, 20],
    trajets: [10, 15, 18, 22, 35],
    tomates: [34, 36, 42, 42, 46],
    nuits: [6.5, 7, 8.5, 8.5, 9.5],
    matchs: [55, 60, 65, 85, 85],
  };
  it('every riddle has an answer on its situation’s grid and frame', () => {
    expect(L.MYSTERY.map((r) => r.id).sort()).toEqual(Object.keys(ANSWERS).sort());
    for (const r of L.MYSTERY) {
      const sit = L.situationOf(r.ctx);
      const v = ANSWERS[r.id];
      expect(v.length, r.id).toBe(L.MYSTERY_N);
      for (const x of v) expect(L.snapValue(x, sit), `${r.id} ${x}`).toBe(x);
      expect(L.solved(v, r), r.id).toBe(true);
    }
  });
  it('the start answers nothing; each check says whether his number is too small or too large', () => {
    for (const r of L.MYSTERY) expect(L.solved(Array(5).fill(r.start), r), r.id).toBe(false);
    const notes = L.MYSTERY.find((r) => r.id === 'notes');
    const c = L.mysteryChecks([10, 10, 10, 10, 10], notes);
    expect(c.map((x) => [x.key, x.ok, x.dir])).toEqual([
      ['mean', false, 'up'],
      ['median', false, 'up'],
      ['range', false, 'up'],
    ]);
    expect(L.mysteryChecks([8, 10, 13, 13, 20], notes).find((x) => x.key === 'range').dir).toBe('down');
  });
});

describe('the wall and the words', () => {
  it('« À moi » first, nine real series, each with its rival of the same shape', () => {
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(L.SITUATIONS.length).toBeGreaterThanOrEqual(9);
    for (const s of L.SITUATIONS) {
      if (s.table) {
        expect(s.counts.length, s.id).toBe(s.xs.length);
        expect(s.rival.counts.length, s.id).toBe(s.xs.length);
        continue;
      }
      expect(s.values.length, s.id).toBeGreaterThanOrEqual(L.MIN_VALUES);
      expect(s.values.length, s.id).toBeLessThanOrEqual(L.MAX_VALUES);
      for (const v of [...s.values, ...s.rival.values]) {
        expect(v, `${s.id} ${v}`).toBeGreaterThanOrEqual(s.lo);
        expect(v, `${s.id} ${v}`).toBeLessThanOrEqual(s.hi);
        expect(L.snapValue(v, s), `${s.id} ${v}`).toBe(v);
      }
      if (s.labels) expect(s.labels.length, s.id).toBeGreaterThanOrEqual(s.values.length);
      // he may type beyond the frame (the axis widens), never beyond a value of real life
      expect(s.max, s.id).toBeGreaterThanOrEqual(s.hi);
    }
  });
  it('every sentence is French typography, with no money and no betting', () => {
    const said = [];
    for (const s of L.SITUATIONS) {
      const v = s.table ? L.expand(s.xs, s.counts) : s.values;
      const ind = L.indicatorsOf(v);
      said.push(s.name, s.line, ...['range', 'mean', 'median', 'all'].map((f) => L.meaningOf(f, ind, s)));
      const vb = s.table ? L.expand(s.xs, s.rival.counts) : s.rival.values;
      said.push(...L.compareWords(L.compareOf(v, vb), s, s.who, s.rival.who));
    }
    for (const r of L.MYSTERY) {
      said.push(r.line);
      for (const c of L.mysteryChecks(Array(5).fill(r.start), r)) said.push(L.checkWords(c, L.situationOf(r.ctx)));
    }
    said.push(L.meaningOf('median', L.indicatorsOf([1, 2, 3, 4]), L.situationOf('free')));
    for (const t of said) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t).not.toMatch(/€|euro|\bprix\b|\bpari\b|\bfaux\b/i);
    }
  });
});

describe('the atelier, drawn', () => {
  it('opens alive on a week of temperatures: its bars, its ranged line, the range drawn', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="series-atelier"');
    expect(html).toContain('data-lab-mode="one"');
    expect(html).toContain('data-lab-focus="range"');
    expect(html).toContain('data-lab-range="9"');
    expect(html).toContain('data-lab-mean="14"');
    expect(html).toContain('data-lab-median="14"');
    expect((html.match(/data-lab-situation=/g) ?? []).length).toBe(L.SITUATIONS.length);
    expect((html.match(/data-lab-tab=/g) ?? []).length).toBe(4);
    expect((html.match(/data-lab-drag=/g) ?? []).length).toBe(7);
    expect((html.match(/data-lab-typable/g) ?? []).length).toBe(7);
    expect((html.match(/data-lab-chip-value=/g) ?? []).length).toBe(7);
    expect(html).toContain('data-lab-bracket="9"');
    expect(html).toContain('data-lab-go="add-a"');
    // the root never carries the situation cards' hook (a click anywhere would sound like a card)
    expect(html).not.toMatch(/data-lab-tool="series-atelier"[^>]*data-lab-situation=/);
  });
  it('« Moyenne »: the mean line, and the button that levels the bars; levelled, every bar stands at the mean', () => {
    const html = draw({ focus: 'mean' });
    expect(html).toContain('sr-line--mean');
    expect(html).toContain('data-lab-go="level"');
    const flat = draw({ focus: 'mean', level: true });
    expect(flat).toContain('data-lab-level="1"');
    expect(flat).toContain('data-lab-go="back-level"');
  });
  it('« Médiane » on an even series: the two middle values and halfway', () => {
    const html = draw({
      sit: 'school',
      a: L.situationOf('school').values.map((v, i) => ({ id: `a${i}`, v })),
      focus: 'median',
    });
    expect(html).toContain('data-lab-median="16.5"');
    expect(html).toContain('sr-order__med--two');
    expect((html.match(/sr-chip[^"]*is-mid/g) ?? []).length).toBe(2);
  });
  it('a table of counts: its cells typed, its bars of counts dragged', () => {
    const s = L.situationOf('siblings');
    const html = draw({ sit: 'siblings', counts: s.counts, countsB: s.rival.counts });
    expect(html).toContain('data-lab-table');
    expect(html).toContain('data-lab-n="25"');
    expect((html.match(/data-lab-drag=/g) ?? []).length).toBe(5);
    expect(html).toContain('data-lab-range="4"');
  });
  it('« Comparer »: two series on the same axes, the more regular one named', () => {
    const b = L.situationOf('basket');
    const html = draw({
      sit: 'basket',
      mode: 'compare',
      a: b.values.map((v, i) => ({ id: `a${i}`, v })),
      b: b.rival.values.map((v, i) => ({ id: `b${i}`, v })),
    });
    expect(html).toContain('data-lab-regular="b"');
    expect(html).toContain('data-lab-compare');
    expect((html.match(/data-lab-drag=/g) ?? []).length).toBe(12);
    expect((html.match(/data-lab-order=/g) ?? []).length).toBe(2);
  });
  it('« Mystère »: five values, three targets checked on HIS series — and found', () => {
    const r = L.MYSTERY[0];
    const html = draw({
      mode: 'mystery',
      myst: 0,
      m: Array(5)
        .fill(r.start)
        .map((v, i) => ({ id: `m${i}`, v })),
    });
    expect(html).toContain('data-lab-solved="false"');
    expect((html.match(/data-lab-target=/g) ?? []).length).toBe(3);
    expect(html).not.toContain('data-lab-go="add-m"');
    const won = draw({ mode: 'mystery', myst: 0, m: [8, 10, 13, 13, 16].map((v, i) => ({ id: `m${i}`, v })) });
    expect(won).toContain('data-lab-solved="true"');
    expect(won).toContain('data-lab-stage="solved"');
    expect(won).toContain('data-lab-found');
  });
});
