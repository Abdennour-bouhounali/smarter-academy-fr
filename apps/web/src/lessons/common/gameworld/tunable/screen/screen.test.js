// The scene kind `screen` — its pure part: the screen's numbers computed again by hand, the words of a launch (HIS
// numbers, never the answer he missed), the data the scene refuses.
import { describe, expect, it } from 'vitest';
import {
  addRow,
  askTex,
  CARD,
  cardAt,
  cardCodes,
  cardTex,
  checkScreen,
  coverTex,
  developed,
  facTex,
  factorsOf,
  HANDLES,
  hisPlates,
  hisProdTex,
  holdTex,
  lin,
  linTex,
  outcomeOf,
  par,
  plateOf,
  platesCodes,
  platesOf,
  platesReady,
  polyTex,
  prodTex,
  eqTex,
  isSquare,
  RANGE,
  runWords,
  solutionsOf,
  targetOf,
  setHandle,
  SHAPES,
  shapeTex,
  startHis,
  TESTS,
  winOf,
  zerosOf,
} from './screen';

const G = (kind, more = {}) => ({ kind, ...more });
/** A product counted by additions only. */
const times = (p, q) => {
  let v = 0;
  for (let k = 0; k < Math.abs(q); k += 1) v += p;
  return q < 0 ? 0 - v : v;
};

describe('the kind `screen`: a product is zero when one factor is zero', () => {
  it('writes a factor and a product as on a copy', () => {
    expect(linTex([1, -4])).toBe('x - 4');
    expect(linTex([2, 6])).toBe('2x + 6');
    expect(linTex([1, 0])).toBe('x');
    expect(linTex([-1, 8])).toBe('8 - x');
    expect(linTex([-2, 6])).toBe('6 - 2x');
    expect(facTex([1, 0])).toBe('x');
    expect(prodTex([1, 0], [1, -5])).toBe('x(x - 5)');
    expect(prodTex([2, -8], [1, 3])).toBe('(2x - 8)(x + 3)');
    expect(par(-3)).toBe('(-3)');
    expect(par(4)).toBe('4');
  });
  it('a card and its two plates are the same number for every x', () => {
    for (const type of [CARD.common, CARD.squares])
      for (let k = 2; k <= 9; k += 1) {
        const [p, q] = platesOf(type, k);
        for (let x = -9; x <= 9; x += 1)
          expect(times(lin(p, x), lin(q, x)), `${type} ${k} ${x}`).toBe(cardAt([type, k], x));
      }
    expect(cardTex([CARD.common, 5])).toBe('x^2 - 5x');
    expect(cardTex([CARD.squares, 6])).toBe('x^2 - 36');
    expect(factorsOf(G('solve', { card: true }), [CARD.common, 5])).toEqual([
      [1, 0],
      [1, -5],
    ]);
    expect(factorsOf(G('zero'), [2, -8, 1, 3])).toEqual([
      [2, -8],
      [1, 3],
    ]);
  });
  it('the zeros are found by trying every value of the remote', () => {
    expect(zerosOf([1, -4], [1, 1])).toEqual([-1, 4]);
    expect(zerosOf([2, -8], [1, 3])).toEqual([-3, 4]);
    expect(zerosOf([1, 0], [1, -5])).toEqual([0, 5]);
    expect(zerosOf([2, -1], [1, 2])).toEqual([-2]); // 0,5 is not on the remote
  });
  it('a handle stays in its range; a search starts away from a zero', () => {
    expect(setHandle({ w: 8 }, 'w', 9)).toEqual({ w: 8 });
    expect(setHandle({ x: 0 }, 'x', -12)).toEqual({ x: -9 });
    expect(setHandle({ h: 2 }, 'h', 3)).toEqual({ h: 3 });
    expect(startHis(G('zero'), [1, -1, 1, 2]).x).toBe(2);
    expect(startHis(G('zero'), [1, -4, 1, 1]).x).toBe(1);
    expect(Object.keys(HANDLES)).toEqual([
      'try',
      'dark',
      'area',
      'zero',
      'solve',
      'plates',
      'count',
      'frame',
      'isolate',
    ]);
    for (const names of Object.values(HANDLES)) for (const n of names) expect(RANGE[n]).toHaveLength(2);
  });
  it('`try`: the area is the product; no image with a zero size', () => {
    const o = outcomeOf(G('try'), [], { w: 6, h: 3 });
    expect(o).toMatchObject({ ok: true, area: times(6, 3) });
    expect(runWords(G('try'), [], o, {})).toContain('6 \\times 3 = 18');
    const none = outcomeOf(G('try'), [], { w: 0, h: 4 });
    expect(none.area).toBe(0);
    expect(runWords(G('try'), [], none, {})).toContain('pas d’image');
  });
  it('`dark`: two different ways, and shutting both is not one', () => {
    const g = G('dark');
    expect(outcomeOf(g, [], { w: 5, h: 3 })).toMatchObject({ ok: false, way: null });
    expect(outcomeOf(g, [], { w: 0, h: 3 })).toMatchObject({ ok: true, way: 'w' });
    expect(outcomeOf(g, [], { w: 0, h: 4 }, ['w'])).toMatchObject({ ok: false, again: true });
    expect(outcomeOf(g, [], { w: 6, h: 0 }, ['w'])).toMatchObject({ ok: true, way: 'h' });
    expect(outcomeOf(g, [], { w: 0, h: 0 })).toMatchObject({ ok: false, way: 'both' });
    expect(runWords(g, [], outcomeOf(g, [], { w: 0, h: 0 }), {})).toContain('Une seule fermeture suffisait');
    expect(runWords(g, [], outcomeOf(g, [], { w: 0, h: 4 }, ['w']), {})).toContain('autre');
    expect(winOf(g, [], [])).toEqual({ w: 0, h: 3 });
    expect(winOf(g, [], ['w'])).toEqual({ w: 5, h: 0 });
  });
  it('`area`: his announcement against the product; a miss never says more than the screen shows', () => {
    const g = G('area');
    expect(outcomeOf(g, [7, 0], { y: 0 }).ok).toBe(true);
    const off = outcomeOf(g, [7, 0], { y: 7 });
    expect(off.ok).toBe(false);
    expect(runWords(g, [7, 0], off, { y: 7 })).toMatch(/affiche \$0\$.*annonçais \$7\$/);
    expect(winOf(g, [6, 3])).toEqual({ y: 18 });
    expect(askTex(g, [6, 3], { y: 12 })).toBe('6 \\times 3 = 12\\;?');
  });
  it('`zero`: a search — each zero counts once, a launch that keeps the image is told with HIS numbers', () => {
    const g = G('zero');
    const nums = [1, -4, 1, 1];
    const miss = outcomeOf(g, nums, { x: 2 });
    expect(miss).toMatchObject({ ok: false, A: -2, B: 3, p: times(-2, 3) });
    const words = runWords(g, nums, miss, { x: 2 }, 2);
    expect(words).toContain('(-2) \\times 3 = -6');
    expect(words).toContain('retournée');
    expect(words).not.toMatch(/x = 4|x = -1/);
    const hit = outcomeOf(g, nums, { x: 4 });
    expect(hit).toMatchObject({ ok: true, which: 1, p: 0 });
    expect(runWords(g, nums, hit, { x: 4 }, 1)).toContain('Il reste un autre réglage');
    expect(outcomeOf(g, nums, { x: 4 }, [4])).toMatchObject({ ok: false, again: true });
    expect(outcomeOf(g, nums, { x: -1 }, [4])).toMatchObject({ ok: true, which: 2 });
    expect(winOf(g, nums, [-1])).toEqual({ x: 4 });
    expect(holdTex(g, nums, miss)).toBe('(-2) \\times 3 = -6 \\quad (x = 2)');
  });
  it('`solve`: both values announced; the same value twice is not two solutions', () => {
    const g = G('solve');
    const nums = [2, -8, 1, 3];
    expect(outcomeOf(g, nums, { s1: 4, s2: -3 }).ok).toBe(true);
    expect(outcomeOf(g, nums, { s1: -3, s2: 4 }).ok).toBe(true);
    const sign = outcomeOf(g, nums, { s1: 4, s2: 3 }); // the sign copied from the factor
    expect(sign.ok).toBe(false);
    expect(sign.bad).toMatchObject({ x: 3, A: -2, B: 6, p: -12 });
    const words = runWords(g, nums, sign, { s1: 4, s2: 3 });
    expect(words).toContain('x = 3');
    expect(words).not.toContain('-3');
    const twice = outcomeOf(g, nums, { s1: 4, s2: 4 });
    expect(twice).toMatchObject({ ok: false, same: true, bad: null });
    expect(runWords(g, nums, twice, { s1: 4, s2: 4 })).toContain('deux réglages différents');
    expect(winOf(g, nums)).toEqual({ s1: -3, s2: 4 });
    expect(holdTex(g, nums, { ok: true })).toBe('(2x - 8)(x + 3) = 0 \\iff x = -3 \\text{ ou } x = 4');
    expect(holdTex(g, nums, sign)).toBeNull();
    // behind a card: the line asks with the card, the plates stay hidden
    const card = G('solve', { card: true });
    expect(askTex(card, [CARD.common, 7], { s1: 1, s2: 1 })).toContain('x^2 - 7x = 0');
    expect(outcomeOf(card, [CARD.common, 7], { s1: 7, s2: 7 }).ok).toBe(false); // the solution 0 is missing
    expect(outcomeOf(card, [CARD.common, 7], { s1: 0, s2: 7 }).ok).toBe(true);
    expect(outcomeOf(card, [CARD.squares, 6], { s1: -6, s2: 6 }).ok).toBe(true);
  });
  /** His plates: two shapes of the rack and the numbers of their ☐. */
  const P = (m1, k1, m2, k2) => ({ m1, k1, m2, k2 });
  it('`plates`: the rack holds three shapes; a plate is whole once its ☐ has a number', () => {
    expect(SHAPES).toEqual(['x', 'minus', 'plus']);
    expect(plateOf('x', null)).toEqual([1, 0]);
    expect(plateOf('minus', 7)).toEqual([1, -7]);
    expect(plateOf('plus', 49)).toEqual([1, 49]);
    expect(plateOf('minus', null)).toBeNull();
    expect(plateOf(null, 3)).toBeNull();
    expect(startHis(G('plates'), [CARD.common, 5])).toEqual(P(null, null, null, null));
    expect(platesReady(P(null, null, null, null))).toBe(false);
    expect(platesReady(P('x', null, 'minus', null))).toBe(false);
    expect(platesReady(P('x', null, 'minus', 5))).toBe(true);
    expect(hisPlates(P('plus', 6, 'minus', 6))).toEqual([
      [1, 6],
      [1, -6],
    ]);
    expect(shapeTex('minus', null)).toBe('x - \\square');
    expect(shapeTex(null, null)).toBe('\\ldots');
    expect(hisProdTex(P('x', null, 'minus', 49))).toBe('x(x - 49)');
    expect(hisProdTex(P(null, null, 'plus', null))).toBe('(\\ldots)(x + \\square)');
    expect(askTex(G('plates'), [CARD.squares, 7], P('x', null, null, null))).toBe('x^2 - 49 = x(\\ldots)\\;?');
    for (const names of [['k1'], ['k2']]) expect(RANGE[names[0]]).toEqual([0, 99]);
  });
  it('`plates`: HIS product developed — counted again by hand', () => {
    for (let b1 = -9; b1 <= 9; b1 += 1)
      for (let b2 = -9; b2 <= 9; b2 += 1) {
        const [a2, a1, a0] = developed([1, b1], [1, b2]);
        for (const x of [-2, 0, 3]) expect(a2 * x * x + a1 * x + a0).toBe(times(x + b1, x + b2));
      }
    expect(polyTex(developed([1, 0], [1, -49]))).toBe('x^2 - 49x');
    expect(polyTex(developed([1, 7], [1, -7]))).toBe('x^2 - 49');
    expect(polyTex(developed([1, 5], [1, -3]))).toBe('x^2 + 2x - 15');
    expect(polyTex(developed([1, 0], [1, 0]))).toBe('x^2');
    expect(polyTex(developed([1, 1], [1, 0]))).toBe('x^2 + x');
    expect(polyTex(developed([1, -3], [1, -3]))).toBe('x^2 - 6x + 9');
  });
  it('`plates`: the right plates in either order, and only them, give the card', () => {
    const g = G('plates');
    const all = [];
    for (const m of SHAPES) for (let k = 0; k <= 12; k += 1) all.push([m, m === 'x' ? null : k]);
    for (const type of [CARD.common, CARD.squares])
      for (let k = 2; k <= 9; k += 1) {
        const right = new Set();
        for (const [m1, k1] of all)
          for (const [m2, k2] of all)
            if (outcomeOf(g, [type, k], P(m1, k1, m2, k2)).ok)
              right.add(
                platesCodes(hisPlates(P(m1, k1, m2, k2)))
                  .map(String)
                  .join(','),
              );
        // one factorisation (x − 0 is x): x(x − k), or (x + k)(x − k)
        expect([...right], `${type} ${k}`).toEqual([cardCodes([type, k]).join(',')]);
      }
    expect(outcomeOf(g, [CARD.common, 5], P('minus', 5, 'x', null)).ok).toBe(true);
    expect(outcomeOf(g, [CARD.squares, 6], P('minus', 6, 'plus', 6)).ok).toBe(true);
    expect(outcomeOf(g, [CARD.squares, 6], P('plus', 6, 'minus', 6)).zeros).toEqual([-6, 6]);
    expect(outcomeOf(g, [CARD.common, 5], P('x', null, null, null))).toMatchObject({ ok: false, empty: true });
    expect(cardCodes([CARD.common, 9])).toEqual([0, 109]);
    expect(cardCodes([CARD.squares, 7])).toEqual([107, 207]);
    expect(winOf(g, [CARD.common, 5])).toEqual(P('x', null, 'minus', 5));
    expect(winOf(g, [CARD.squares, 6])).toEqual(P('plus', 6, 'minus', 6));
    expect(outcomeOf(g, [CARD.squares, 6], winOf(g, [CARD.squares, 6])).ok).toBe(true);
  });
  it('`plates`: a miss says what HIS plates give — never the plates, nor the number, he missed', () => {
    const g = G('plates');
    const cases = [
      // the square read as a common factor: x and x − 49 on x² − 49
      [
        [CARD.squares, 7],
        P('x', null, 'minus', 49),
        'Tes plaques $x$ et $x - 49$ donnent $x^2 - 49x$, pas $x^2 - 49$.',
      ],
      // the sign of one plate: (x − 6)(x − 6)
      [
        [CARD.squares, 6],
        P('minus', 6, 'minus', 6),
        'Tes plaques $x - 6$ et $x - 6$ donnent $x^2 - 12x + 36$, pas $x^2 - 36$.',
      ],
      // the wrong shape on a common factor: x + 5
      [[CARD.common, 5], P('x', null, 'plus', 5), 'Tes plaques $x$ et $x + 5$ donnent $x^2 + 5x$, pas $x^2 - 5x$.'],
      [
        [CARD.squares, 4],
        P('plus', 8, 'minus', 2),
        'Tes plaques $x + 8$ et $x - 2$ donnent $x^2 + 6x - 16$, pas $x^2 - 16$.',
      ],
    ];
    for (const [card, his, said] of cases) {
      const o = outcomeOf(g, card, his);
      expect(o.ok).toBe(false);
      const words = runWords(g, card, o, his);
      expect(words).toBe(said);
      const line = holdTex(g, card, o);
      expect(line).toContain('\\neq');
      const k = card[1];
      for (const t of [words, line]) {
        // the plates he missed are never written, and on a squares card neither is the number k
        const laid = hisPlates(his).map(String);
        for (const right of platesOf(...card))
          if (right[1] !== 0 && !laid.includes(String(right))) expect(t, t).not.toContain(linTex(right));
        if (card[0] === CARD.squares && his.k1 !== k && his.k2 !== k)
          expect(t, t).not.toMatch(new RegExp(`(?<![\\d^])${k}(?!\\d)`));
      }
    }
    // the first row where card and plates part is marked, with HIS value
    const off = outcomeOf(g, [CARD.squares, 6], P('plus', 9, 'minus', 9));
    expect(off.bad).toMatchObject({ x: TESTS[0], card: 1 - 36, mine: times(1 + 9, 1 - 9) });
    expect(holdTex(g, [CARD.squares, 6], off)).toBe('(x + 9)(x - 9) = x^2 - 81 \\neq x^2 - 36');
    const ok = outcomeOf(g, [CARD.common, 5], P('x', null, 'minus', 5));
    expect(holdTex(g, [CARD.common, 5], ok)).toBe('x(x - 5) = x^2 - 5x');
    expect(runWords(g, [CARD.common, 5], ok, {})).toContain('$x = 0$ et pour $x = 5$');
    expect(runWords(g, [CARD.common, 5], { empty: true }, {})).toContain('chaque moteur');
  });
  it('his table keeps the last seven rows, one per id', () => {
    let rows = [];
    for (let x = 0; x < 9; x += 1) rows = addRow(rows, { id: `x${x}`, cells: [x] });
    rows = addRow(rows, { id: 'x8', cells: [80] });
    expect(rows).toHaveLength(7);
    expect(rows.at(-1).cells).toEqual([80]);
  });
  it('no sentence says « faux »; the typography is French', () => {
    const said = [
      runWords(G('try'), [], outcomeOf(G('try'), [], { w: 6, h: 3 }), {}),
      runWords(G('dark'), [], outcomeOf(G('dark'), [], { w: 0, h: 3 }), {}),
      runWords(G('dark'), [], outcomeOf(G('dark'), [], { w: 4, h: 0 }), {}),
      runWords(G('area'), [6, 3], outcomeOf(G('area'), [6, 3], { y: 18 }), { y: 18 }),
      runWords(G('zero'), [1, -4, 1, 1], outcomeOf(G('zero'), [1, -4, 1, 1], { x: 4 }), { x: 4 }, 0),
      runWords(G('solve'), [1, -4, 1, 1], outcomeOf(G('solve'), [1, -4, 1, 1], { s1: -1, s2: 4 }), { s1: -1, s2: 4 }),
      runWords(G('plates'), [1, 5], outcomeOf(G('plates'), [1, 5], P('x', null, 'minus', 5)), {}),
      runWords(G('plates'), [2, 7], outcomeOf(G('plates'), [2, 7], P('x', null, 'minus', 49)), {}),
      runWords(G('plates'), [2, 7], { empty: true }, {}),
    ];
    for (const s of said) {
      expect(s).not.toMatch(/faux/i);
      expect(s).not.toMatch(/ [:;?!]/);
      expect(s).not.toContain("'");
    }
  });
  it('refuses data the scene cannot play', () => {
    const ok = { kind: 'screen', goals: [G('try', { need: 3 }), G('dark'), G('zero', { pool: [[1, -4, 1, 1]] })] };
    expect(checkScreen(ok).host).toBe('Le projectionniste');
    const bad = (goal) => () => checkScreen({ kind: 'screen', goals: [goal] });
    expect(bad(G('zoom'))).toThrow(/kind/);
    expect(bad(G('try', { battery: 9 }))).toThrow(/1 to 8 cells/);
    expect(bad(G('try', { once: true }))).toThrow(/seals nothing/);
    expect(bad(G('area'))).toThrow(/a pool/);
    expect(bad(G('area', { pool: [[9, 2]] }))).toThrow(/\[w, h\]/);
    expect(
      bad(
        G('area', {
          once: true,
          pool: [
            [0, 2],
            [3, 0],
          ],
        }),
      ),
    ).toThrow(/with and without/);
    expect(bad(G('zero', { pool: [[2, -1, 1, 2]] }))).toThrow(/two whole values/); // a zero at 0,5
    expect(bad(G('zero', { pool: [[1, -3, 1, -3]] }))).toThrow(/two whole values/); // a double zero
    expect(
      bad(
        G('zero', {
          once: true,
          pool: [
            [1, -4, 1, 1],
            [1, 0, 1, -2],
          ],
        }),
      ),
    ).toThrow(/not one launch/);
    expect(bad(G('solve', { once: true, pool: [[1, -4, 1, 1]] }))).toThrow(/other numbers/);
    expect(bad(G('plates', { pool: [[3, 5]] }))).toThrow(/type, k/);
    expect(bad(G('plates', { card: true, pool: [[1, 5]] }))).toThrow(/only a « solve »/);
    expect(bad(G('plates', { pool: [[2, 1]] }))).toThrow(/type, k/); // k ≥ 2: x² − 1 is a card of its own
    expect(bad(G('plates', { pool: [[1, 2.5]] }))).toThrow(/type, k/);
    expect(
      bad(
        G('plates', {
          once: true,
          pool: [
            [1, 5],
            [1, 7],
          ],
        }),
      ),
    ).toThrow(/holds both cards/);
    expect(() =>
      checkScreen({
        kind: 'screen',
        goals: [
          G('plates', {
            once: true,
            pool: [
              [1, 5],
              [2, 7],
            ],
          }),
        ],
      }),
    ).not.toThrow();
    expect(() => checkScreen({ kind: 'screen', goals: [] })).toThrow(/goals/);
  });
});

describe('the kind `screen`, square screen: x and its opposite give the same area', () => {
  const sq = (kind, more = {}) => ({ kind, square: kind === 'zero' || kind === 'solve', ...more });

  it('the remote sets the side: both plates read x, the target is the area asked', () => {
    expect(isSquare(sq('zero'))).toBe(true);
    expect(isSquare(sq('count'))).toBe(true);
    expect(isSquare(G('zero'))).toBe(false);
    expect(targetOf(sq('zero'), [36])).toBe(36);
    expect(targetOf(G('zero'), [1, -4, 1, 1])).toBe(0);
    expect(solutionsOf(sq('zero'), [36])).toEqual([-6, 6]);
    expect(solutionsOf(sq('count'), [0])).toEqual([0]);
    expect(solutionsOf(sq('count'), [-9])).toEqual([]);
    expect(startHis(sq('zero'), [1]).x).toBe(2);
  });

  it('a search finds both settings; the same one twice is not the other', () => {
    const o = outcomeOf(sq('zero'), [16], { x: -4 });
    expect(o).toMatchObject({ ok: true, p: 16, A: -4, B: -4 });
    expect(outcomeOf(sq('zero'), [16], { x: -4 }, [-4])).toMatchObject({ ok: false, again: true });
    expect(outcomeOf(sq('zero'), [16], { x: 3 })).toMatchObject({ ok: false, p: 9 });
    expect(winOf(sq('zero'), [16], [-4])).toEqual({ x: 4 });
    const off = runWords(sq('zero'), [16], outcomeOf(sq('zero'), [16], { x: 3 }), { x: 3 });
    expect(off).toContain('9');
    expect(off).not.toMatch(/x = -?4/);
  });

  it('two solutions announced: the opposite forgotten or said twice is a miss', () => {
    expect(outcomeOf(sq('solve'), [49], { s1: -7, s2: 7 }).ok).toBe(true);
    expect(outcomeOf(sq('solve'), [49], { s1: 7, s2: 7 })).toMatchObject({ ok: false, same: true });
    const o = outcomeOf(sq('solve'), [49], { s1: 7, s2: 0 });
    expect(o.ok).toBe(false);
    expect(o.bad.x).toBe(0);
    expect(runWords(sq('solve'), [49], o, { s1: 7, s2: 0 })).not.toContain('-7');
    expect(holdTex(sq('solve'), [49], { ok: true })).toBe('x^2 = 49 \\iff x = -7 \\text{ ou } x = 7');
    expect(winOf(sq('solve'), [49])).toEqual({ s1: -7, s2: 7 });
  });

  it('how many settings: two, one for zero, none for a negative area — a miss never says the count', () => {
    for (const [a, n] of [
      [25, 2],
      [0, 1],
      [-9, 0],
    ]) {
      expect(outcomeOf(G('count'), [a], { n }).ok).toBe(true);
      expect(winOf(G('count'), [a])).toEqual({ n });
      const miss = outcomeOf(G('count'), [a], { n: (n + 1) % 3 });
      expect(miss.ok).toBe(false);
      expect(runWords(G('count'), [a], miss, { n: (n + 1) % 3 })).toContain(`n’est pas ${(n + 1) % 3}`);
    }
    expect(runWords(G('count'), [-9], outcomeOf(G('count'), [-9], { n: 0 }), { n: 0 })).toContain('jamais négatif');
  });

  it('a number that is no perfect square is framed by two squares in a row', () => {
    expect(outcomeOf(G('frame'), [11], { n: 3 })).toMatchObject({ ok: true });
    expect(outcomeOf(G('frame'), [11], { n: 2 }).ok).toBe(false);
    expect(outcomeOf(G('frame'), [11], { n: 4 }).ok).toBe(false);
    expect(winOf(G('frame'), [50])).toEqual({ n: 7 });
    expect(holdTex(G('frame'), [11], { ok: true, n: 3 })).toBe(
      '3^2 < 11 < 4^2 \\quad \\text{donc} \\quad 3 < \\sqrt{11} < 4',
    );
    expect(runWords(G('frame'), [11], outcomeOf(G('frame'), [11], { n: 3 }), { n: 3 })).toContain('\\sqrt{11}');
    const off = runWords(G('frame'), [11], outcomeOf(G('frame'), [11], { n: 5 }), { n: 5 });
    expect(off).toContain('25');
    expect(off).toContain('36');
  });

  it('the wall of photos: ONE unknown, the area of one photo — HIS photos cover the wall', () => {
    const wall = [2, 6, 56]; // 2x² + 6 = 56
    expect(eqTex(wall)).toBe('2x^2 + 6 = 56');
    expect(eqTex([1, -4, 12])).toBe('x^2 - 4 = 12');
    expect(eqTex([3, 0, 48])).toBe('3x^2 = 48');
    expect(HANDLES.isolate).toEqual(['a']);
    expect(startHis(G('isolate'), wall)).toEqual({ a: null });
    expect(targetOf(G('isolate'), wall)).toBe(25);
    expect(winOf(G('isolate'), wall)).toEqual({ a: 25 });
    expect(askTex(G('isolate'), wall, { a: null })).toBe('2x^2 + 6 = 56 \\iff x^2 = \\square\\;?');
    expect(askTex(G('isolate'), wall, { a: 25 })).toBe('2x^2 + 6 = 56 \\iff x^2 = 25\\;?');
    // nothing typed: no launch, and the words ask for a number
    expect(outcomeOf(G('isolate'), wall, { a: null })).toMatchObject({ ok: false, empty: true });
    expect(runWords(G('isolate'), wall, { empty: true }, {})).toContain('Tape');
    // k photos of HIS area and the strip, counted again by hand
    expect(coverTex(wall, 20)).toBe('2 \\times 20 + 6 = 46');
    expect(coverTex([1, 9, 25], 7)).toBe('7 + 9 = 16');
    expect(coverTex([3, 0, 48], 4)).toBe('3 \\times 4 = 12');
    for (const n of [wall, [1, 9, 25], [3, 0, 48], [5, 0, 20], [2, 10, 82]]) {
      const [k, b, c] = n;
      for (let a = 0; a <= RANGE.a[1]; a += 1) {
        const o = outcomeOf(G('isolate'), n, { a });
        expect(o.total, `${n} ${a}`).toBe(times(a, k) + b);
        expect(o.ok).toBe(o.total === c);
      }
      const T = (c - b) / k;
      const right = outcomeOf(G('isolate'), n, { a: T });
      // right: the room sets the remote on the two opposite settings, and says them
      expect(right.tests.map((t) => [t.x, t.p])).toEqual([
        [-Math.sqrt(T), T],
        [Math.sqrt(T), T],
      ]);
      expect(holdTex(G('isolate'), n, right)).toBe(
        `${eqTex(n)} \\iff x^2 = ${T} \\iff x = ${-Math.sqrt(T)} \\text{ ou } x = ${Math.sqrt(T)}`,
      );
      expect(runWords(G('isolate'), n, right, { a: T })).toContain(`$x = ${-Math.sqrt(T)}$`);
    }
  });

  it('the wall: a miss says what HIS photos cover — never the right area, nor the solutions', () => {
    for (const n of [
      [2, 6, 56],
      [1, 9, 25],
      [3, 0, 48],
      [5, 0, 20],
      [2, 10, 82],
      [1, 15, 64],
    ]) {
      const [k, b, c] = n;
      const T = (c - b) / k;
      const r = Math.sqrt(T);
      for (let a = 0; a <= RANGE.a[1]; a += 1) {
        if (a === T) continue;
        const o = outcomeOf(G('isolate'), n, { a });
        expect(o.ok).toBe(false);
        // no setting is played after a miss: the table and the screen hold nothing of the answer
        expect(o.tests).toEqual([]);
        expect(holdTex(G('isolate'), n, o)).toBe(null);
        const words = runWords(G('isolate'), n, o, { a });
        const said = (words.match(/\d+/g) ?? []).map(Number);
        // exactly HIS area, the wall's numbers and what his photos cover: nothing else is said
        const total = k * a + b;
        expect(said, `${n} ${a}: ${words}`).toEqual([a, ...(k > 1 ? [k] : []), a, ...(b ? [b] : []), total, c]);
        if (![a, k, b, total, c].includes(T)) expect(said).not.toContain(T);
        if (![a, k, b, total, c].includes(r)) expect(said).not.toContain(r);
        expect(words).not.toMatch(/x = /);
        expect(words).not.toMatch(/faux/i);
        expect(words).not.toMatch(/ [:;?!]/);
      }
    }
    const one = runWords(G('isolate'), [3, 5, 53], outcomeOf(G('isolate'), [3, 5, 53], { a: 20 }), { a: 20 });
    expect(one.replace(/\u00a0/g, ' ')).toBe(
      'Avec des photos de $20$ m², ton mur couvre $3 \\times 20 + 5 = 65$ m², pas $53$ m².',
    );
    const single = runWords(G('isolate'), [1, 9, 25], outcomeOf(G('isolate'), [1, 9, 25], { a: 25 }), { a: 25 });
    expect(single.replace(/\u00a0/g, ' ')).toBe(
      'Avec une photo de $25$ m², ton mur couvre $25 + 9 = 34$ m², pas $25$ m².',
    );
  });

  it('refuses square data the scene cannot play', () => {
    const ok = { kind: 'screen', goals: [sq('zero', { pool: [[16]] }), G('count', { pool: [[-4], [9]] })] };
    expect(checkScreen(ok).square).toBe(true);
    expect(checkScreen({ kind: 'screen', goals: [G('try', { need: 2 })] }).square).toBe(false);
    const bad =
      (...goals) =>
      () =>
        checkScreen({ kind: 'screen', goals });
    expect(bad(G('try', { need: 2 }), G('count', { pool: [[9]] }))).toThrow(/square screen or is not/);
    expect(bad(sq('zero', { pool: [[15]] }))).toThrow(/perfect square/);
    expect(bad(G('count', { pool: [[15]] }))).toThrow(/negative number, 0 or a perfect square/);
    expect(bad(G('count', { once: true, pool: [[9], [16]] }))).toThrow(/with and without a setting/);
    expect(bad(G('frame', { pool: [[16]] }))).toThrow(/no perfect square/);
    expect(bad(G('isolate', { pool: [[2, 0, 30]] }))).toThrow(/perfect square for x²/);
    expect(bad(G('isolate', { pool: [[6, 0, 54]] }))).toThrow(/1 … 5 photos/); // six photos: the wall holds five
    expect(bad(G('isolate', { pool: [[2, -4, 46]] }))).toThrow(/strip of 0 m² or more/);
    expect(bad(G('isolate', { pool: [[1, 0, 25]] }))).toThrow(/nothing to isolate/);
    expect(bad(G('isolate', { pool: [[1, 20, 101]] }))).toThrow(/99 m² at most/);
    expect(bad(G('isolate', { once: true, pool: [[2, 0, 50]] }))).toThrow(/other numbers/);
    expect(() =>
      checkScreen({
        kind: 'screen',
        goals: [
          G('isolate', {
            pool: [
              [5, 0, 20],
              [1, 15, 64],
            ],
          }),
        ],
      }),
    ).not.toThrow();
  });
});
