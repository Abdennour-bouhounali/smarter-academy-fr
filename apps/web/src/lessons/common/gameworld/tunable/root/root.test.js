// The kind `root` (root.js): a length known by its square. Every root is recomputed here by hand.
import { describe, it, expect } from 'vitest';
import {
  answerOf,
  askTex,
  calcOf,
  calcText,
  checkRoot,
  decTex,
  flooredOf,
  handlesOf,
  hisOf,
  holdTex,
  isqrt,
  linesOf,
  mustChoose,
  outcomeOf,
  playOf,
  roundedOf,
  rowTex,
  runWords,
  setHandle,
  spotOf,
  startHis,
  startTex,
  windowOf,
  winOf,
} from './root';

const G = (kind) => ({ kind });
const play = (kind, n, his) => {
  const o = outcomeOf(G(kind), n, his);
  return {
    o,
    film: playOf(G(kind), n, his, o),
    words: runWords({}, G(kind), n, o, his),
    lines: linesOf(G(kind), n, his, o),
  };
};
const PANEL = { area: 30, unit: 'm' };
const WIRE = { dx: 4, dy: 2, unit: 'm' };

describe('root: roots in whole numbers', () => {
  it('the whole part, the cut and the rounding — never a float', () => {
    expect([isqrt(0), isqrt(24), isqrt(25), isqrt(26), isqrt(143)]).toEqual([0, 4, 5, 5, 11]);
    // √30 = 5,4772… ; √20 = 4,4721… ; √90 = 9,4868… ; √50 = 7,0710…
    expect([flooredOf(30, 1), roundedOf(30, 1), roundedOf(30, 2), roundedOf(30, 0)]).toEqual([54, 55, 548, 5]);
    expect([roundedOf(20, 1), roundedOf(90, 0), roundedOf(90, 2), roundedOf(50, 2), roundedOf(50, 1)]).toEqual([
      45, 9, 949, 707, 71,
    ]);
    for (let r = 2; r < 144; r += 1)
      for (const p of [0, 1, 2]) expect(roundedOf(r, p), `√${r}, ${p}`).toBe(Math.round(Math.sqrt(r) * 10 ** p));
  });
  it('numbers as the screen writes them', () => {
    expect([decTex(55, 1), decTex(707, 2), decTex(5, 0), decTex(50, 1), decTex(3025, 2, true)]).toEqual([
      '5{,}5',
      '7{,}07',
      '5',
      '5{,}0',
      '30{,}25',
    ]);
    expect(decTex(1960000, 2, true)).toBe('19\\,600');
    expect(calcText(30)).toBe('√30 ≈ 5,4772…');
    expect(calcText(25)).toBe('√25 = 5');
  });
});

describe('root: a launch plays HIS number', () => {
  it('framing: the two squares around the area', () => {
    expect(winOf(G('frame'), PANEL)).toEqual({ lo: 5 });
    const { o, film, lines, words } = play('frame', PANEL, { lo: 5 });
    expect(o).toEqual({ ok: true, why: null, values: [5] });
    expect(film).toEqual([{ line: 1 }, { line: 2 }, { line: 3, run: true }]);
    expect(lines).toEqual(['5^{2} = 25', '6^{2} = 36', '25 < 30 < 36 \\text{ donc } 5 < \\sqrt{30} < 6']);
    expect(words).toContain('entre les deux');
  });
  it('framing with half of the area: his square is played, the whole number is not told', () => {
    const { o, lines, words } = play('frame', PANEL, { lo: 15 });
    expect([o.ok, o.why]).toEqual([false, 'frame']);
    expect(lines[0]).toBe('15^{2} = 225');
    expect(lines[2]).toContain('n’est pas entre');
    expect(words).toContain('CARRÉ');
    expect(play('frame', PANEL, { lo: 3 }).words).toContain('encore moins');
    for (const lo of [15, 3]) {
      const t = play('frame', PANEL, { lo });
      expect(`${t.lines.join(' ')} ${t.words}`).not.toMatch(/\b5 < |\b25\b|\b36\b|faux/i);
      expect(holdTex(G('frame'), PANEL, t.o, { lo })).toBe(
        `${lo}^{2} = ${lo * lo} \\qquad ${lo + 1}^{2} = ${(lo + 1) ** 2}`,
      );
    }
  });
  it('the side to the tenth: the exact value, then the nearest', () => {
    expect(winOf(G('side'), PANEL)).toEqual({ u: 5, d: 5 });
    const right = play('side', PANEL, { u: 5, d: 5 });
    expect(right.o.ok).toBe(true);
    expect(right.lines).toEqual(['\\text{côté} = \\sqrt{30}\\,\\text{m}', '\\sqrt{30} \\approx 5{,}5\\,\\text{m}']);
    expect(right.words).toContain('centièmes est $7$');
    // the display cut: 5,4 — said for what it is, the nearest is not told
    const cut = play('side', PANEL, { u: 5, d: 4 });
    expect([cut.o.ok, cut.o.why, cut.o.cut]).toEqual([false, 'value', true]);
    expect(cut.lines[1]).toBe('5{,}4^{2} = 29{,}16');
    expect(cut.words).toContain('coupé');
    expect(`${cut.lines.join(' ')} ${cut.words}`).not.toContain('5{,}5');
    // half of the area
    const half = play('side', PANEL, { u: 15, d: 0 });
    expect(half.lines[1]).toBe('15{,}0^{2} = 225');
    expect(holdTex(G('side'), PANEL, half.o, { u: 15, d: 0 })).toBe('15{,}0^{2} = 225');
    expect(half.words).not.toMatch(/faux/i);
  });
  it('a wire: the sum of the squares first, then the root of HIS square on the calculator', () => {
    expect(winOf(G('hyp'), WIRE)).toEqual({ q: 20, u: 4, d: 5 });
    expect(calcOf(G('hyp'), WIRE, { q: 0, u: 0, d: 0 })).toBe(null);
    expect(calcOf(G('hyp'), WIRE, { q: 36, u: 0, d: 0 })).toBe('√36 = 6');
    expect(calcOf(G('hyp'), WIRE, { q: 20, u: 0, d: 0 })).toBe('√20 ≈ 4,4721…');
    const sum = play('hyp', WIRE, { q: 6, u: 2, d: 4 });
    expect([sum.o.why, sum.film]).toEqual(['square', [{ line: 1 }]]);
    expect(sum.lines).toEqual(['4^{2} + 2^{2} \\neq 6']);
    expect(sum.words).toContain('CARRÉS');
    expect(play('hyp', WIRE, { q: 36, u: 6, d: 0 }).words).toContain('puis pris le carré');
    expect(rowTex(G('hyp'), WIRE, sum.o, { q: 6, u: 2, d: 4 })).toBe('x^{2} = 6');
    expect(`${sum.lines.join(' ')} ${sum.words}`).not.toMatch(/20|16/);
    const right = play('hyp', WIRE, { q: 20, u: 4, d: 5 });
    expect(right.o).toMatchObject({ ok: true, values: [20, 4, 5] });
    expect(right.lines).toEqual([
      'x^{2} = 4^{2} + 2^{2} = 16 + 4 = 20',
      'x = \\sqrt{20}',
      'x \\approx 4{,}5\\,\\text{m}',
    ]);
    expect(holdTex(G('hyp'), WIRE, right.o, { q: 20, u: 4, d: 5 })).toBe('x = \\sqrt{20} \\approx 4{,}5\\,\\text{m}');
    expect(play('hyp', WIRE, { q: 20, u: 4, d: 4 }).o).toMatchObject({ ok: false, why: 'value', cut: true });
  });
  it('an order: the form the question asks for, then the number', () => {
    const fence = { area: 50, unit: 'm', ask: 'unit', want: 'en mètres entiers' };
    const ramp = { dx: 6, dy: 2, unit: 'm', ask: 'hundredth', want: 'au centimètre près' };
    const plan = { dx: 3, dy: 2, unit: 'm', ask: 'exact', want: 'la valeur exacte' };
    expect(winOf(G('order'), fence)).toEqual({ mode: 1, u: 7, d: 0 });
    expect(winOf(G('order'), ramp)).toEqual({ mode: 3, u: 6, d: 32 }); // √40 = 6,3245…
    expect(winOf(G('order'), plan)).toEqual({ mode: 0, u: 13, d: 0 });
    expect(answerOf(G('order'), ramp)).toEqual([3, 6, 32]);
    const form = play('order', fence, { mode: 2, u: 7, d: 1 });
    expect([form.o.why, form.film]).toEqual(['mode', [{ line: 1 }]]);
    expect(form.words).toContain('en mètres entiers');
    expect(form.words).toContain('au dixième près');
    const exact = play('order', plan, { mode: 0, u: 13, d: 0 });
    expect(exact.o.ok).toBe(true);
    expect(exact.film).toEqual([{ line: 1 }, { line: 2 }]);
    expect(exact.lines).toEqual(['x = \\sqrt{13}', '(\\sqrt{13})^{2} = 13']);
    expect(play('order', plan, { mode: 0, u: 5, d: 0 }).words).toContain('carré de la longueur');
    const cm = play('order', ramp, { mode: 3, u: 6, d: 32 });
    expect(cm.o.ok).toBe(true);
    expect(cm.lines).toEqual(['\\sqrt{40} = 6{,}3245\\ldots', 'x \\approx 6{,}32\\,\\text{m}']);
    expect(cm.words).toContain('millièmes est $4$');
    expect(rowTex(G('order'), fence, form.o, { mode: 2, u: 7, d: 1 })).toBe('\\text{une valeur au dixième près}');
    expect(form.lines).toEqual(['\\text{ta forme\u00a0: au dixième}']);
  });
  it('his handles: the decimals follow the form he chooses', () => {
    const O = G('order');
    expect(handlesOf(O)).toEqual(['mode', 'u', 'd']);
    let his = startHis(O);
    expect(his).toEqual({ mode: -1, u: 0, d: 0 });
    expect(mustChoose(O, his)).toMatch(/d’abord/);
    expect(setHandle(O, his, 'd', 4)).toBe(his); // no decimal before a form
    his = setHandle(O, setHandle(O, his, 'mode', 3), 'd', 32);
    expect(his).toEqual({ mode: 3, u: 0, d: 32 });
    expect(hisOf(O, { ...his, u: 6 })).toEqual({ p: 2, v: 632 });
    expect(setHandle(O, his, 'mode', 2).d).toBe(0); // two digits do not fit a tenth
    expect(setHandle(O, { mode: 2, u: 6, d: 3 }, 'd', 47).d).toBe(7);
    expect(setHandle(O, his, 'mode', 0).d).toBe(0);
    expect(hisOf(O, { mode: 0, u: 13, d: 0 })).toBe(null);
    expect(askTex(O, { area: 50 }, { mode: -1, u: 0, d: 0 })).toBe('x = \\ldots');
    expect(setHandle(G('side'), { u: 5, d: 5 }, 'd', 12)).toEqual({ u: 5, d: 9 });
    expect(mustChoose(G('side'), { u: 0, d: 0 })).toBe(null);
    expect(startTex(G('side'), PANEL)).toBe('\\text{aire} = 30\\,\\text{m}^{2}');
    expect(startTex(G('order'), { dx: 6, dy: 2, unit: 'm' })).toBe('x^{2} = 40');
  });
  it('the ruler zooms around the root', () => {
    expect(windowOf(30, 0)).toEqual({ from: 0, n: 12, p: 0 });
    expect(windowOf(30, 1)).toEqual({ from: 50, n: 10, p: 1 }); // 5,0 … 6,0
    expect(windowOf(40, 2)).toEqual({ from: 630, n: 10, p: 2 }); // 6,30 … 6,40
    expect(spotOf(30, windowOf(30, 1))).toBeCloseTo(0.4772, 3);
    expect(spotOf(40, windowOf(40, 2))).toBeCloseTo(0.2455, 3);
  });
});

describe('root: a place that cannot be played is refused', () => {
  const place = (kind, pool, more = {}) => ({ goals: [{ kind, pool, ...more }] });
  it('accepts a panel, a wire, an order', () => {
    expect(() => checkRoot(place('frame', [PANEL]))).not.toThrow();
    expect(() => checkRoot(place('hyp', [WIRE, { dx: 3, dy: 4 }]))).not.toThrow();
    expect(checkRoot(place('order', [{ area: 50, ask: 'unit', want: 'en mètres entiers' }])).host).toBe(
      'Le club sciences',
    );
  });
  it.each([
    ['no goal', { goals: [] }],
    ['a perfect square to frame', place('frame', [{ area: 36 }])],
    ['a root over the ruler', place('side', [{ area: 150 }])],
    ['a triangle where a square is asked', place('side', [WIRE])],
    ['a square where a wire is asked', place('hyp', [PANEL])],
    ['an order without its words', place('order', [{ area: 50, ask: 'unit' }])],
    ['an unknown precision', place('order', [{ area: 50, ask: 'thousandth', want: 'x' }])],
    ['a question dealt twice', place('frame', [PANEL, PANEL])],
    ['a lone one-launch question', place('side', [PANEL], { once: true })],
    ['an unknown goal', place('cable', [PANEL])],
  ])('%s', (_, spec) => expect(() => checkRoot(spec)).toThrow(/^root: /));
});
