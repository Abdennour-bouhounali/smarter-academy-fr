// « Vers le brevet — Statistiques et probabilités »: the shape of the unit's content, its numbers re-computed here by
// hand, and the numbers of its manipulations (each wrong setting is told apart from the right one, never equal to it).
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { rng } from '../../../../../common/gameworld/kit/random';
import { UNIT } from './brevet';
import {
  AXIS,
  BAR_MAX,
  BOOKS,
  BooksPicture,
  CLASS,
  DUO,
  DuoPicture,
  HISTOS,
  LAUNCHES,
  LINE,
  RIBBON,
  SERIES,
  TABLES,
  WHEELS,
  barVerdict,
  countIn,
  curveFor,
  fracTex,
  num,
  rangeVerdict,
  settleVerdict,
  tableVerdict,
  wheelVerdict,
} from './manips';
import { LESSON_CONFIG } from './lesson.config';

globalThis.window = globalThis.window ?? {};
const IDS = ['etendue', 'histogramme', 'une', 'deux', 'frequence'];
const right = (options) => options.find((o) => o.ok).t;

describe('the revision of « Statistiques et probabilités »', () => {
  it('has the unit’s five lessons, each with its manipulation, and a map that places them', () => {
    expect(UNIT.id).toBe(LESSON_CONFIG.unit);
    expect(UNIT.lessons.map((l) => l.id)).toEqual(IDS);
    expect(LESSON_CONFIG.priorKnowledge).toHaveLength(IDS.length);
    for (const l of UNIT.lessons) {
      expect(typeof l.Manip, l.id).toBe('function');
      expect(UNIT.map.tiles[l.id], l.id).toBeTruthy();
      expect(l.words.length, l.id).toBe(3);
      for (const w of l.words) expect(w.d, w.w).not.toMatch(/\$/); // a word's sense is shown as plain text
    }
    expect(new Set(UNIT.lessons.map((l) => l.Manip)).size).toBe(IDS.length);
    for (const link of UNIT.map.links) {
      expect(UNIT.links[link.id], link.id).toBeTruthy();
      link.id.split('-').forEach((id) => expect(IDS, link.id).toContain(id));
    }
    expect(Object.keys(UNIT.links).sort()).toEqual(UNIT.map.links.map((l) => l.id).sort());
    // five tiles and the box of what comes next: six different places of a 3 × 2 grid
    expect(new Set([...Object.values(UNIT.map.tiles), UNIT.map.then].map((p) => `${p.left} ${p.top}`)).size).toBe(6);
  });
  it('a solved line and a quiz question have ONE right option, never always at the same place', () => {
    const places = [];
    for (const ex of UNIT.solved) {
      expect(typeof ex.picture.draw).toBe('function');
      expect(ex.lines).toHaveLength(4);
      for (const l of ex.lines) {
        expect(l.options.filter((o) => o.ok).length, l.tag).toBe(1);
        expect(new Set(l.options.map((o) => o.t)).size, l.tag).toBe(3);
        for (const o of l.options) expect(o.t.length, o.t).toBeLessThanOrEqual(32);
        for (const o of l.options.filter((x) => !x.ok)) expect(o.why, o.t).toBeTruthy();
        places.push(l.options.findIndex((o) => o.ok));
      }
    }
    expect(new Set(places).size).toBe(3);
    for (const q of UNIT.quiz) {
      expect(q.choices.filter((c) => c.ok).length, q.q).toBe(1);
      expect(new Set(q.choices.map((c) => c.t)).size, q.q).toBe(3);
      expect(IDS, q.q).toContain(q.lesson);
    }
    expect(new Set(UNIT.quiz.map((q) => q.choices.findIndex((c) => c.ok))).size).toBe(3);
    for (const l of UNIT.lessons) expect(UNIT.quiz.filter((q) => q.lesson === l.id).length, l.id).toBe(3);
  });
  it('never the word « faux », no money, no bet, no tree, French spaces before « : »', () => {
    const all = JSON.stringify(UNIT, (key, v) => (typeof v === 'function' ? undefined : v));
    expect(all).not.toMatch(/faux/i);
    expect(all).not.toMatch(/€|euro|prix|pari|mise|gagn|loterie|arbre/i);
    expect(all).not.toMatch(/ [:;?!]/); // fr() set the no-break spaces
    expect(all).not.toMatch(/'/);
    expect(all).not.toMatch(/\\leq(?!slant)|\\geq(?!slant)/);
    // KaTeX refuses a no-break space inside a formula: fr() must find no « : » or « ? » with a space inside one
    for (const m of all.matchAll(/\$([^$]*)\$/g)) expect(m[1], m[1]).not.toMatch(/[  ]/);
  });
  it('the reading club: range 9, mean 5, median 4, four pupils from 4 to less than 8 books', () => {
    const [range, mean, median, klass] = UNIT.solved[0].lines;
    expect(UNIT.solved[0].text).toContain(BOOKS.join(', '));
    const sorted = [...BOOKS].sort((u, v) => u - v);
    let sum = 0;
    for (const v of BOOKS) sum += v;
    expect([sorted[0], sorted[8], sum]).toEqual([1, 10, 45]);
    expect(right(range.options)).toContain('10 − 1 = 9');
    // the slip of the unsorted list: its last value and its first
    expect(range.options.some((o) => !o.ok && o.t.includes(`${BOOKS[8]} − ${BOOKS[0]} = ${BOOKS[8] - BOOKS[0]}`))).toBe(
      true,
    );
    expect(sum / BOOKS.length).toBe(5);
    expect(right(mean.options)).toBe('45 ÷ 9 = 5');
    expect(sorted[4]).toBe(4);
    expect(sorted[4], 'the median is not the mean').not.toBe(sum / BOOKS.length);
    expect(right(median.options)).toMatch(/4$/);
    expect(BOOKS[4], 'the 5th value of the list as given is another number').toBe(10);
    expect(median.options.some((o) => !o.ok && o.t.endsWith(String(BOOKS[4])))).toBe(true);
    expect(median.t).toContain(sorted.join(', '));
    const inside = BOOKS.filter((v) => v >= CLASS[0] && v < CLASS[1]).length;
    expect(inside).toBe(4);
    expect(right(klass.options)).toBe('4 élèves');
    // the two slips of the edges: 8 counted in, 4 left out
    expect(
      klass.options
        .filter((o) => !o.ok)
        .map((o) => o.t)
        .sort(),
    ).toEqual(
      [
        `${BOOKS.filter((v) => v >= CLASS[0] && v <= CLASS[1]).length} élèves`,
        `${BOOKS.filter((v) => v > CLASS[0] && v < CLASS[1]).length} élèves`,
      ].sort(),
    );
  });
  it('the coin and the wheel: 6 outcomes, 1/6, 2/3, a frequency of 0,18 close to 1/6', () => {
    const [outcomes, cell, contrary, freq] = UNIT.solved[1].lines;
    const cells = DUO.sides.flatMap((s) => DUO.colours.map((c) => [s, c]));
    expect(cells).toHaveLength(6);
    expect(right(outcomes.options)).toContain('= 6');
    expect(cells.filter(([s, c]) => s === 'pile' && c === 'rouge')).toHaveLength(1);
    expect(right(cell.options)).toBe('1/6');
    expect(cells.filter(([, c]) => c !== 'rouge')).toHaveLength(4);
    expect(right(contrary.options)).toBe('4/6 = 2/3');
    expect(UNIT.solved[1].text).toContain(`${DUO.runs} essais`);
    expect(UNIT.solved[1].text).toContain(`${DUO.hits} fois`);
    expect(DUO.hits / DUO.runs).toBe(0.18);
    expect(right(freq.options)).toBe('108 ÷ 600 = 0,18');
    expect(Math.abs(DUO.hits / DUO.runs - 1 / 6)).toBeLessThan(0.02);
  });
  it('the quiz’s numbers hold', () => {
    const ok = UNIT.quiz.map((q) => q.choices.find((c) => c.ok).t);
    expect(ok[0]).toBe(String(Math.max(4, 9, 2, 7) - Math.min(4, 9, 2, 7)));
    expect(ok[1]).toBe(String([3, 5, 8, 10, 14][2]));
    expect(ok[2]).toBe(String(60 / 5));
    expect(ok[3]).toContain('de 20');
    expect(ok[5]).toBe(String(25 - 15));
    expect(ok[6]).toBe('3/8');
    expect(ok[8]).toBe('0,7');
    expect(ok[9]).toBe(`${6 * 6} cases`);
    expect(ok[10]).toBe('1/4');
    let six = 0;
    for (let a = 1; a <= 3; a += 1) for (let b = 1; b <= 3; b += 1) if (a + b === 6) six += 1;
    expect(ok[11]).toBe(`${six}/9`);
    expect(ok[12]).toBe(String(90 / 200).replace('.', ','));
    expect(ok[14]).toBe(`${600 / 6} fois`);
  });

  // ── the manipulations
  it('writes a number and a fraction the French way', () => {
    expect(num(4.5)).toBe('4{,}5');
    expect(num(0.18)).toBe('0{,}18');
    expect(fracTex(4, 16)).toBe('\\dfrac{4}{16} = \\dfrac{1}{4}');
    expect(fracTex(3, 16)).toBe('\\dfrac{3}{16}');
  });
  it('the ribbon: ONE pair of ends is right; a value left out is told before an end with no value', () => {
    SERIES.forEach((s) => {
      const [lo, hi] = [Math.min(...s.values), Math.max(...s.values)];
      expect(hi).toBeLessThanOrEqual(AXIS);
      let rights = 0;
      for (let a = 0; a < AXIS; a += 1)
        for (let b = a + 1; b <= AXIS; b += 1) {
          const v = rangeVerdict(s.values, a, b);
          const out = s.values.filter((x) => x < a || x > b).length;
          if (out) expect(v).toEqual({ kind: 'out', n: out });
          else if (a === lo && b === hi) rights += 1;
          else expect(v.kind).toBe('over');
        }
      expect(rights).toBe(1);
      expect(rangeVerdict(s.values, lo, hi).kind).toBe('right');
      expect(rangeVerdict(s.values, ...RIBBON).kind, 'never where the ribbon starts').toBe('out');
      for (const v of s.values) expect(s.values.filter((x) => x === v).length).toBeLessThanOrEqual(2);
    });
    expect(SERIES.map((s) => Math.max(...s.values) - Math.min(...s.values))).toEqual([9, 12]);
  });
  it('the bar: a class counts its left edge and not its right one; each slip has its own verdict', () => {
    HISTOS.forEach((h) => {
      expect(h.values).toHaveLength(10);
      const [lo, hi] = [h.edges[h.ask], h.edges[h.ask + 1]];
      // every value falls in exactly one class
      for (const v of h.values)
        expect(h.edges.slice(0, -1).filter((e, i) => v >= e && v < h.edges[i + 1]).length, `${v}`).toBe(1);
      let n = 0;
      for (const v of h.values) if (!(v < lo) && v < hi) n += 1;
      expect(countIn(h.values, lo, hi)).toBe(n);
      const onHi = h.values.filter((v) => v === hi).length;
      const onLo = h.values.filter((v) => v === lo).length;
      expect(onHi, 'a value sits on the right edge').toBeGreaterThan(0);
      expect(onLo, 'a value sits on the left edge').toBeGreaterThan(0);
      for (let his = 0; his <= BAR_MAX; his += 1) {
        const kind = his === n ? 'right' : his === n + onHi ? 'edge' : his === n - onLo ? 'low' : 'off';
        expect(barVerdict(h, his).kind, `${his}`).toBe(kind);
      }
      expect(n + onHi).toBeLessThanOrEqual(BAR_MAX);
      expect(barVerdict(h, 0).kind, 'never where the bar starts').not.toBe('right');
      for (const band of h.edges.slice(0, -1).map((e, i) => countIn(h.values, e, h.edges[i + 1])))
        expect(band).toBeLessThanOrEqual(BAR_MAX);
    });
    expect(HISTOS.map((h) => countIn(h.values, h.edges[h.ask], h.edges[h.ask + 1]))).toEqual([4, 4]);
  });
  it('the wheel: ONE number of green parts gives the probability, and it is not read on the fraction', () => {
    WHEELS.forEach((w) => {
      const rights = [];
      for (let k = 0; k <= w.n; k += 1) if (wheelVerdict(w, k).kind === 'right') rights.push(k);
      expect(rights).toHaveLength(1);
      expect(rights[0] / w.n).toBeCloseTo(w.p[0] / w.p[1], 10);
      expect(rights[0], 'the numerator of the fraction asked is another number').not.toBe(w.p[0]);
      expect(wheelVerdict(w, 0).kind).toBe('off');
    });
    expect(WHEELS.map((w) => (w.p[0] * w.n) / w.p[1])).toEqual([2, 6]);
  });
  it('the table: no cell, a cell that does not fit, cells missing, then all the cells of the sum', () => {
    TABLES.forEach((t) => {
      const fav = [];
      for (let r = 1; r <= t.n; r += 1) for (let c = 1; c <= t.n; c += 1) if (r + c === t.sum) fav.push(`${r},${c}`);
      expect(fav.length).toBeGreaterThan(1);
      expect(tableVerdict(t, []).kind).toBe('none');
      expect(tableVerdict(t, ['1,1']).kind).toBe('wrong');
      expect(tableVerdict(t, [...fav, '1,1']).kind).toBe('wrong');
      expect(tableVerdict(t, fav.slice(1)).kind).toBe('missing');
      expect(tableVerdict(t, fav)).toEqual({ kind: 'right', n: fav.length });
    });
    expect(tableVerdict(TABLES[0], ['1,4', '2,3', '3,2', '4,1']).n).toBe(4);
    expect(tableVerdict(TABLES[1], ['2,4', '3,3', '4,2']).n).toBe(3);
  });
  it('the launcher: the series, replayed here, ends near the probability and far from where his line starts', () => {
    LAUNCHES.forEach((w) => {
      const p = (100 * w.k) / w.n;
      expect(p % LINE.step, 'his line can reach the probability').toBe(0);
      expect(p).not.toBe(LINE.start);
      expect(p).toBeGreaterThanOrEqual(LINE.min);
      expect(p).toBeLessThanOrEqual(LINE.max);
      // the same thousand throws, with the kit's generator
      const rand = rng(w.seed);
      let hits = 0;
      const mine = [];
      for (let t = 1; t <= 1000; t += 1) {
        if (rand() < w.k / w.n) hits += 1;
        if (t % 10 === 0) mine.push([t, (100 * hits) / t]);
      }
      const curve = curveFor(w);
      expect(curve).toEqual(mine);
      expect(Math.abs(curve[curve.length - 1][1] - p), 'the end of the series').toBeLessThan(1.5);
      expect(Math.abs(curve[1][1] - p), 'twenty throws say little').toBeGreaterThanOrEqual(10);
      expect(Math.abs(curve[curve.length - 1][1] - LINE.start)).toBeGreaterThan(5);
      for (let his = LINE.min; his <= LINE.max; his += LINE.step)
        expect(settleVerdict(w, his).kind).toBe(his === p ? 'right' : 'off');
    });
  });
  it('each board draws its first state: the formula line on top, his keys, no answer shown', () => {
    const html = (Manip) => renderToString(createElement(Manip, { tell: () => {}, win: () => {}, theme: 'light' }));
    const [range, bar, wheel, table, launch] = UNIT.lessons.map((l) => html(l.Manip));
    expect(range).toContain(`data-sp-ends="${RIBBON.join(',')}"`);
    expect((range.match(/data-sp-key=/g) || []).length).toBe(5);
    expect(bar).toContain('data-sp-his="0"');
    expect(wheel).toContain('data-sp-green="0"');
    expect(wheel).not.toContain('is-green');
    expect((table.match(/data-sp-cell=/g) || []).length).toBe(16);
    expect(table).toContain('data-sp-ticked="0"');
    expect(table).not.toContain('is-on');
    expect(launch).toContain(`data-sp-his="${LINE.start}"`);
    expect(launch, 'no curve before he launches').not.toContain('data-sp-curve');
    for (const h of [range, bar, wheel, table, launch]) {
      expect(h).toContain('sp-sign');
      expect(h.indexOf('sp-sign')).toBeLessThan(h.indexOf('vb-keys'));
      expect(h).toContain('data-sp-verdict=""');
      expect(h).not.toContain('is-ok');
    }
  });
  it('the pictures of the solved exercises follow the lines written', () => {
    const books = (shown) => renderToString(createElement(BooksPicture, { shown }));
    expect(books(0)).not.toContain('is-end');
    const read = (h) => [...h.matchAll(/sp-card[^>]*>(\d+)</g)].map((m) => Number(m[1]));
    expect(read(books(2)), 'given as the text gives it until the median is asked').toEqual(BOOKS);
    expect(read(books(3))).toEqual([...BOOKS].sort((u, v) => u - v));
    expect((books(1).match(/is-end/g) || []).length).toBe(2);
    expect((books(3).match(/is-mid/g) || []).length).toBe(1);
    expect((books(4).match(/is-class/g) || []).length).toBe(4);
    const duo = (shown) => renderToString(createElement(DuoPicture, { shown }));
    expect(duo(0)).not.toContain('is-on');
    expect((duo(2).match(/is-on/g) || []).length).toBe(1);
    expect((duo(3).match(/is-tint/g) || []).length).toBe(4);
    expect(duo(3)).not.toContain('sp-duo__freq');
    expect(duo(4)).toContain('sp-duo__freq');
  });
});
