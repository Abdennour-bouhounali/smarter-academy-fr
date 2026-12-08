// « L’atelier du triangle rectangle »: the numbers in French, the roles of the sides for each angle, the three
// quotients (kept when the triangle shrinks), a length (× or ÷), an angle from two lengths, the whole triangle from two
// data, every situation's data — and the atelier drawn in each view, with its hooks and French typography.
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';

vi.mock('katex/dist/katex.min.css', () => ({}));
const L = await import('./trigAtelier');
const { TrigAtelier } = await import('./tools/TrigAtelier');
const { typographyErrors } = await import('../../gameworld/kit/authoring/test/suites');

const draw = (state) =>
  renderToString(
    createElement(TrigAtelier, { state, setState: () => {}, lessonCode: 'cosinus-sinus-tangente' }),
  ).replaceAll('<!-- -->', '');
const rad = (x) => (x * Math.PI) / 180;
const close = (a, b, eps = 1e-9) => expect(Math.abs(a - b)).toBeLessThan(eps);

describe('the numbers in French', () => {
  it('a comma, the tenth by default', () => {
    expect(L.numText(6.88)).toBe('6,9');
    expect(L.numTex(6.88)).toBe('6{,}9');
    expect(L.numTex(8)).toBe('8');
    expect(L.numTex(34.6, 0)).toBe('35');
    expect(L.numTex(0.5736, 2)).toBe('0{,}57');
  });
});

describe('one right triangle', () => {
  it('its legs come from the angle at A and the hypotenuse; Pythagoras holds', () => {
    for (const [a, hyp] of [
      [35, 12],
      [70, 6],
      [10, 60],
      [80, 2],
    ]) {
      const T = L.triOf(a, hyp);
      close(T.d ** 2 + T.h ** 2, hyp ** 2);
      close(T.a + T.c, 90);
      close(T.h / T.d, Math.tan(rad(a)));
    }
    close(L.triOf(30, 10).h, 5);
  });

  it('the hypotenuse never changes; adjacent and opposite swap with the angle looked at', () => {
    expect(L.rolesOf('a')).toEqual({ d: 'adj', h: 'opp', L: 'hyp' });
    expect(L.rolesOf('c')).toEqual({ d: 'opp', h: 'adj', L: 'hyp' });
    expect(L.sideOf('a', 'opp')).toBe('h');
    expect(L.sideOf('c', 'opp')).toBe('d');
  });

  it('the three quotients are the lines of the angle, whatever the size', () => {
    for (const corner of ['a', 'c']) {
      for (const hyp of [3, 12, 40]) {
        const T = L.triOf(35, hyp);
        const [c, s, t] = L.ratiosOf(T, corner).map((r) => r.value);
        const angle = rad(T[corner]);
        close(c, Math.cos(angle));
        close(s, Math.sin(angle));
        close(t, Math.tan(angle));
      }
    }
    expect(L.ratiosOf(L.triOf(35, 10), 'a').map((r) => [r.top, r.bottom])).toEqual([
      ['d', 'L'],
      ['h', 'L'],
      ['h', 'd'],
    ]);
    expect(L.ratiosOf(L.triOf(35, 10), 'c').map((r) => [r.top, r.bottom])).toEqual([
      ['h', 'L'],
      ['d', 'L'],
      ['d', 'h'],
    ]);
  });

  it('it is drawn inside its box, the right angle at B, smaller with the zoom', () => {
    const box = { w: 560, h: 290 };
    for (const a of [10, 35, 80]) {
      const T = L.triOf(a, 10);
      const { A, B, C, g } = L.placeTri(T, box);
      expect(A.y).toBe(B.y);
      close(B.x, C.x);
      close((B.x - A.x) / g, T.d, 1e-6);
      close((B.y - C.y) / g, T.h, 1e-6);
      for (const p of [A, B, C]) {
        expect(p.x).toBeGreaterThanOrEqual(60);
        expect(p.x).toBeLessThanOrEqual(box.w - 60);
        expect(p.y).toBeGreaterThanOrEqual(40);
        expect(p.y).toBeLessThanOrEqual(box.h - 40);
      }
      close(L.placeTri(T, { ...box, zoom: 0.5 }).g, g / 2);
    }
  });
});

describe('a length', () => {
  it('the line links the known side and the asked one; on top he multiplies, below he divides', () => {
    const T = L.triOf(35, 12);
    expect(L.lineOf('a', 'L', 'h')).toBe(1);
    expect(L.lineOf('a', 'L', 'd')).toBe(0);
    expect(L.lineOf('a', 'd', 'h')).toBe(2);
    expect(L.lineOf('c', 'L', 'h')).toBe(0);
    const up = L.lengthStep(T, 'a', 'L', 'h');
    expect([up.line, up.onTop, up.given]).toEqual([1, true, 12]);
    close(up.value, 12 * Math.sin(rad(35)));
    const down = L.lengthStep(T, 'a', 'h', 'L');
    expect([down.line, down.onTop, down.given]).toEqual([1, false, 6.9]);
    close(down.value, 6.9 / Math.sin(rad(35)));
    expect(L.lengthTex(T, 'a', 'L', 'h')).toEqual([
      '\\sin 35^\\circ = \\dfrac{BC}{12}',
      'BC = 12 \\times \\sin 35^\\circ \\approx 6{,}9',
    ]);
    expect(L.lengthTex(L.triOf(40, 8 / Math.cos(rad(40))), 'a', 'd', 'L')).toEqual([
      '\\cos 40^\\circ = \\dfrac{8}{AC}',
      'AC = 8 \\div \\cos 40^\\circ \\approx 10{,}4',
    ]);
  });

  it('every pair of sides, for both angles, gives back the triangle’s length (to the rounding of the data)', () => {
    for (const corner of ['a', 'c']) {
      for (const known of L.SIDES) {
        for (const want of L.SIDES.filter((k) => k !== known)) {
          const T = L.triOf(28, 15);
          const S = L.lengthStep(T, corner, known, want);
          expect(Math.abs(S.value - T[want]) / T[want]).toBeLessThan(0.01);
        }
      }
    }
  });
});

describe('an angle', () => {
  it('two lengths give a quotient; the angle is found again, to the degree', () => {
    for (const a of [20, 35, 52, 70]) {
      for (const corner of ['a', 'c']) {
        const T = L.triOf(a, 30);
        for (const p of L.PAIRS) {
          const S = L.angleStep(T, corner, p.id);
          expect([S.top, S.bottom].sort()).toEqual([...p.sides].sort());
          close(S.quotient, S.vt / S.vb);
          expect(Math.abs(S.deg - T[corner])).toBeLessThan(0.6);
        }
      }
    }
    expect(L.angleStep(L.triOf(35, 12), 'a', 'hL').line).toBe(1);
    expect(L.angleStep(L.triOf(35, 12), 'c', 'hL').line).toBe(0);
    expect(L.angleTex(L.triOf(35, 12), 'a', 'hL')).toEqual([
      '\\sin \\widehat{BAC} = \\dfrac{BC}{AC} = \\dfrac{6{,}9}{12}',
      '\\widehat{BAC} \\approx 35^\\circ',
    ]);
  });
});

describe('the whole triangle', () => {
  it('two data, then the three other measures, each with its tool', () => {
    const T = L.triOf(35, 12);
    const tools = (id) => L.solveOf(T, id).map((r) => `${r.item}:${r.tool}`);
    expect(tools('aL')).toEqual(['a:given', 'L:given', 'c:sum', 'd:cos', 'h:sin']);
    expect(tools('ad')).toEqual(['a:given', 'd:given', 'c:sum', 'h:tan', 'L:cos']);
    expect(tools('dh')).toEqual(['d:given', 'h:given', 'L:pythagore', 'a:tan', 'c:sum']);
    for (const g of L.GIVES) {
      const rows = L.solveOf(T, g.id);
      expect(rows.map((r) => r.item).sort()).toEqual(['L', 'a', 'c', 'd', 'h']);
      for (const r of rows) expect(Math.abs(r.value - T[r.item]) / T[r.item], `${g.id} ${r.item}`).toBeLessThan(0.02);
      const by = Object.fromEntries(rows.map((r) => [r.item, r.value]));
      expect(Math.abs(by.a + by.c - 90)).toBeLessThan(0.6);
    }
    expect(L.itemTex('h', 6.88, 'm')).toBe('BC \\approx 6{,}9\\text{ m}');
    expect(L.itemTex('L', 12, 'm')).toBe('AC = 12\\text{ m}');
    expect(L.itemTex('c', 55, 'm')).toBe('\\widehat{ACB} = 55^\\circ');
  });
});

describe('the wall of situations', () => {
  it('ten cards, the free mode first, each a real triangle inside the steppers’ ranges', () => {
    expect(L.SITUATIONS).toHaveLength(10);
    expect(L.SITUATIONS[0].id).toBe('free');
    expect(new Set(L.SITUATIONS.map((s) => s.id)).size).toBe(10);
    for (const s of L.SITUATIONS) {
      expect(s.a).toBeGreaterThanOrEqual(L.ANGLES[0]);
      expect(s.a).toBeLessThanOrEqual(L.ANGLES[1]);
      expect(s.L).toBeGreaterThanOrEqual(L.HYPS[0]);
      expect(s.L).toBeLessThanOrEqual(L.HYPS[1]);
      for (const t of [s.name, s.line, ...L.lifeLines(s.id, L.triOf(s.a, s.L), s.unit)])
        expect(typographyErrors(t), t).toEqual([]);
      expect(L.SIDES.map((k) => L.wordOf(s.id, k)).every(Boolean)).toBe(true);
    }
    expect(L.lifeLines('zip', L.triOf(20, 40), 'm')).toEqual([
      'La distance au sol : 37,6 m',
      'La hauteur de la plateforme : 13,7 m',
      'Le câble : 40 m',
    ]);
    expect(L.situationOf('nowhere').id).toBe('free');
  });

  it('no money, no betting; the sentences of the views are French', () => {
    const said = [
      ...L.SITUATIONS.flatMap((s) => [s.name, s.line]),
      L.viewWords.sides('a'),
      L.viewWords.sides('c'),
      L.viewWords.ratio(),
      L.viewWords.length(true),
      L.viewWords.length(false),
      ...[0, 1, 2].map((k) => L.viewWords.angle(k)),
      L.viewWords.solve(),
    ];
    for (const t of said) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t).not.toMatch(/€|euro|\bprix\b|\bpari\b|\bfaux\b/i);
    }
  });
});

describe('the atelier, drawn', () => {
  it('opens alive on « Les côtés »: the free triangle, its three sides named for the angle at A', () => {
    const html = draw(null);
    expect(html).toContain('data-lab-tool="trig-atelier"');
    expect(html).toContain('data-lab-view="sides"');
    expect((html.match(/data-lab-situation=/g) ?? []).length).toBe(10);
    expect((html.match(/data-lab-tab=/g) ?? []).length).toBe(5);
    expect(html).toContain('data-lab-name="AC:hyp"');
    expect(html).toContain('data-lab-name="AB:adj"');
    expect(html).toContain('data-lab-name="BC:opp"');
    expect(html).toContain('data-lab-side="AC" data-lab-role="hyp" data-lab-len="10"');
    expect(html).toContain('data-lab-step="angle+"');
    expect(html).toContain('data-lab-step="hyp-"');
    expect(html).toContain('data-lab-chip="corner:c"');
  });

  it('the angle at C swaps the adjacent and the opposite side', () => {
    const html = draw({ corner: 'c' });
    expect(html).toContain('data-lab-name="AB:opp"');
    expect(html).toContain('data-lab-name="BC:adj"');
  });

  it('« Les quotients »: shrinking the triangle changes the lengths, not the quotients', () => {
    const big = draw({ view: 'ratio', sit: 'zip', a: 20, L: 40 });
    const small = draw({ view: 'ratio', sit: 'zip', a: 20, L: 40, zoom: 50 });
    const quotients = (html) => [...html.matchAll(/data-lab-quotient="([\d.]+)"/g)].map((m) => m[1]);
    expect(quotients(big)).toEqual(['0.94', '0.342', '0.364']);
    expect(quotients(small)).toEqual(quotients(big));
    expect(big).toContain('data-lab-side="AC" data-lab-role="hyp" data-lab-len="40"');
    expect(small).toContain('data-lab-side="AC" data-lab-role="hyp" data-lab-len="20"');
    expect(big).toContain('data-lab-slider="zoom"');
  });

  it('« Une longueur »: only the angle and the known length are written; the result is computed', () => {
    const html = draw({ view: 'length', a: 35, L: 12, known: 'L', want: 'h' });
    expect(html).toContain('data-lab-result="6.9" data-lab-line="sin"');
    expect(html).toContain('data-lab-side="BC" data-lab-role="opp" data-lab-len=""');
    expect(html).toContain('data-lab-side="AC" data-lab-role="hyp" data-lab-len="12"');
    expect(html).toContain('data-lab-chip="known:L"');
    expect(html).not.toContain('data-lab-chip="want:L"');
    // a known side that is also the asked one: another side is asked
    expect(draw({ view: 'length', known: 'h', want: 'h' })).toContain('data-lab-line="tan"');
  });

  it('« Un angle » and « Tout le triangle »: the angle found again, each measure with its tool', () => {
    const angle = draw({ view: 'angle', a: 35, L: 12, pair: 'hd' });
    expect(angle).toContain('data-lab-result="35" data-lab-line="tan"');
    expect(angle).toContain('data-lab-side="AC" data-lab-role="hyp" data-lab-len=""');
    const solve = draw({ view: 'solve', a: 35, L: 12, give: 'dh' });
    expect(solve).toContain('data-lab-row="L" data-lab-tool-used="pythagore"');
    expect(solve).toContain('data-lab-row="a" data-lab-tool-used="tan"');
    expect((solve.match(/data-lab-row=/g) ?? []).length).toBe(5);
  });
});
