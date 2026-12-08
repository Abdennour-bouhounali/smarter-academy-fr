// The scene kind `bands` (a lawn cut in bands, a pile of cells above each: a histogram): where a throw lands, what a
// launch plays for the count of a class, of a group, its frequency, and for a histogram he raises — computed here
// again by hand —, what Zéro says (a miss never says the answer), and what the validator refuses.
import { describe, it, expect } from 'vitest';
import { verifyClaim } from '../../kit/claims';
import { typographyErrors } from '../../kit/authoring/test/suites';
import {
  askTex,
  axisOf,
  boundsOf,
  checkBands,
  classOf,
  classTex,
  countsOf,
  groupOf,
  groupWords,
  handlesOf,
  heightsClaim,
  holdTex,
  mustChoose,
  outcomeOf,
  playOf,
  rangeOf,
  rowTex,
  runWords,
  setHandle,
  startHis,
  winOf,
} from './bands';

const G = (kind) => ({ kind });
const A = axisOf(); // 0 to 25 m, five bands of 5 m
const S = { noun: { one: 'lancer', many: 'lancers' } };
const COUNTS = [2, 5, 7, 4, 2]; // 20 throws
const R = { start: 10, step: 5, count: 4, unit: 's' }; // a race: 10 to 30 s
const TIMES = [120, 150, 185, 225, 150, 205, 260, 175, 295, 100]; // classes 0 1 1 2 1 2 3 1 3 0 → 2 4 2 2
const french = (t) => expect(typographyErrors(t), t).toEqual([]);

describe('bands: the classes of the axis', () => {
  it('a band holds its left bound and not its right one', () => {
    expect(boundsOf(A)).toEqual([0, 5, 10, 15, 20, 25]);
    expect(classOf(A, 124)).toBe(2);
    expect(classOf(A, 100)).toBe(2); // 10 m exactly: [10 ; 15[
    expect(classOf(A, 99)).toBe(1);
    expect(classOf(A, 0)).toBe(0);
    expect(classOf(R, 150)).toBe(1);
    expect(countsOf(R, TIMES)).toEqual([2, 4, 2, 2]);
    expect(groupOf(COUNTS, 2, 4)).toBe(13);
    expect(classTex(A, 2)).toBe('[10\\,;15[');
  });
  it('a group of classes is said in words', () => {
    expect(groupWords(A, 2, 2)).toBe('de la classe $[10\\,;15[$');
    expect(groupWords(A, 2, 4)).toBe('d’au moins $10$ m');
    expect(groupWords(A, 0, 1)).toBe('de moins de $10$ m');
    expect(groupWords(A, 1, 3)).toBe('d’au moins $5$ m et de moins de $20$ m');
    expect(groupWords(A, 0, 4)).toBe('en tout');
  });
});

describe('bands: a throw he sorts', () => {
  it('his band is needed; the throw lands in its band and adds a cell to the pile', () => {
    expect(startHis(A, G('sort'))).toEqual({ k: -1 });
    expect(mustChoose(G('sort'), { k: -1 })).toBe(true);
    expect(mustChoose(G('sort'), { k: 0 })).toBe(false);
    const o = outcomeOf(A, G('sort'), [100], { k: 2 });
    expect(o).toMatchObject({ ok: true, k: 2, values: [2] });
    const film = playOf(A, G('sort'), [100], { k: 2 }, o, [0, 1, 0, 0, 0]);
    expect(film).toHaveLength(2);
    expect(film[0]).toMatchObject({ piles: [0, 1, 0, 0, 0], ball: { v: 100, landed: false }, lit: [2, 2] });
    expect(film[1]).toMatchObject({ piles: [0, 1, 1, 0, 0], ball: { v: 100, landed: true } });
    expect(holdTex(A, G('sort'), [100], o, { k: 2 })).toBe('10 \\leqslant 10 < 15');
    expect(askTex(A, G('sort'), [124], { k: -1 })).toBe('12{,}4\\text{ m} \\in \\;?');
    expect(rowTex(A, G('sort'), [124], o, { k: 2 })).toBe('12{,}4 \\rightarrow [10\\,;15[');
    french(runWords(S, A, G('sort'), [100], o, { k: 2 }));
    expect(winOf(A, G('sort'), [100])).toEqual({ k: 2 });
  });
  it('a bound put in the band on its left: the throw lands elsewhere, and its band is not said', () => {
    const o = outcomeOf(A, G('sort'), [100], { k: 1 });
    expect(o).toMatchObject({ ok: false, k: 2, values: [1] });
    // the throw lands where it lands: the cell goes on ITS pile
    expect(playOf(A, G('sort'), [100], { k: 1 }, o, []).at(-1).piles).toEqual([0, 0, 1, 0, 0]);
    expect(holdTex(A, G('sort'), [100], o, { k: 1 })).toBe('10 \\notin [5\\,;10[');
    const said = runWords(S, A, G('sort'), [100], o, { k: 1 });
    expect(said).toContain('ne tombe pas dans ta bande');
    expect(said).not.toMatch(/15/);
    french(said);
  });
});

describe('bands: the count of a class, of a group, and its frequency', () => {
  it('the count of one class is the height of its bar', () => {
    const o = outcomeOf(A, G('read'), [COUNTS, 2], { n: 7 });
    expect(o).toMatchObject({ ok: true, have: 7, lo: 2, hi: 2, values: [7] });
    expect(playOf(A, G('read'), [COUNTS, 2], { n: 7 }, o).at(-1)).toMatchObject({ lit: [2, 2], ticked: 7 });
    expect(holdTex(A, G('read'), [COUNTS, 2], o, { n: 7 })).toBe('\\text{effectif} = 7');
    french(runWords(S, A, G('read'), [COUNTS, 2], o, { n: 7 }));
  });
  it('a number too small leaves cells, one too large runs out of cells — the count is never said', () => {
    const few = outcomeOf(A, G('read'), [COUNTS, 2], { n: 5 });
    expect(few).toMatchObject({ ok: false, side: -1 });
    expect(playOf(A, G('read'), [COUNTS, 2], { n: 5 }, few).at(-1).ticked).toBe(5);
    const many = outcomeOf(A, G('read'), [COUNTS, 2], { n: 9 });
    expect(many).toMatchObject({ ok: false, side: 1 });
    expect(playOf(A, G('read'), [COUNTS, 2], { n: 9 }, many).at(-1).ticked).toBe(7);
    for (const [o, n, word] of [
      [few, 5, 'il en reste dans cette barre'],
      [many, 9, 'sont cochées avant d’arriver à $9$'],
    ]) {
      const said = runWords(S, A, G('read'), [COUNTS, 2], o, { n });
      expect(said).toContain(word);
      expect(said).not.toMatch(/\$7\$/);
      expect(holdTex(A, G('read'), [COUNTS, 2], o, { n })).not.toMatch(/= 7/);
      french(said);
    }
    expect(holdTex(A, G('read'), [COUNTS, 2], few, { n: 5 })).toBe('5 < \\text{les cases de la barre}');
  });
  it('the count of a group adds its bars', () => {
    const o = outcomeOf(A, G('group'), [COUNTS, 2, 4], { n: 13 });
    expect(o).toMatchObject({ ok: true, have: 13, lo: 2, hi: 4 });
    expect(holdTex(A, G('group'), [COUNTS, 2, 4], o, { n: 13 })).toBe('7 + 4 + 2 = 13');
    const said = runWords(S, A, G('group'), [COUNTS, 2, 4], o, { n: 13 });
    expect(said).toContain('$7 + 4 + 2 = 13$');
    expect(said).toContain('$13$ lancers d’au moins $10$');
    french(said);
    // the bound's class forgotten: 4 + 2
    const off = outcomeOf(A, G('group'), [COUNTS, 2, 4], { n: 6 });
    expect(off).toMatchObject({ ok: false, side: -1 });
    const miss = runWords(S, A, G('group'), [COUNTS, 2, 4], off, { n: 6 });
    expect(miss).toContain('il en reste dans ce groupe');
    expect(miss).not.toMatch(/13/);
    french(miss);
    expect(winOf(A, G('group'), [COUNTS, 0, 1])).toEqual({ n: 7 });
  });
  it('a frequency compares the group with the total', () => {
    const Q = [COUNTS, 2, 4]; // 13 of 20: 65 %
    expect(winOf(A, G('share'), Q)).toEqual({ n: 13, p: 65 });
    const ok = outcomeOf(A, G('share'), Q, { n: 13, p: 65 });
    expect(ok).toMatchObject({ ok: true, why: null, total: 20, values: [13, 65] });
    expect(holdTex(A, G('share'), Q, ok, { n: 13, p: 65 })).toBe('\\dfrac{13}{20} = 0{,}65 = 65\\,\\%');
    french(runWords(S, A, G('share'), Q, ok, { n: 13, p: 65 }));
    // the count taken for the percentage
    const same = outcomeOf(A, G('share'), Q, { n: 13, p: 13 });
    expect(same).toMatchObject({ ok: false, why: 'share' });
    const said = runWords(S, A, G('share'), Q, same, { n: 13, p: 13 });
    expect(said).toMatch(/^Ton effectif tient\./);
    expect(said).toContain('ce ne serait pas un nombre entier');
    expect(said).not.toMatch(/65/);
    expect(holdTex(A, G('share'), Q, same, { n: 13, p: 13 })).toBe('13\\,\\% \\times 20 \\neq 13');
    french(said);
    const half = outcomeOf(A, G('share'), Q, { n: 13, p: 50 });
    expect(runWords(S, A, G('share'), Q, half, { n: 13, p: 50 })).toContain('cela ferait $10$');
    // a wrong count is played first, whatever the percentage
    const count = outcomeOf(A, G('share'), Q, { n: 12, p: 60 });
    expect(count).toMatchObject({ ok: false, why: 'count', side: -1 });
    french(runWords(S, A, G('share'), Q, count, { n: 12, p: 60 }));
  });
});

describe('bands: a histogram he raises', () => {
  it('one bar per class; the values fall in their bands under his bars', () => {
    expect(handlesOf(R, G('build'))).toEqual(['b0', 'b1', 'b2', 'b3']);
    const won = winOf(R, G('build'), [TIMES]);
    expect(won).toEqual({ b0: 2, b1: 4, b2: 2, b3: 2 });
    const o = outcomeOf(R, G('build'), [TIMES], won);
    expect(o).toMatchObject({ ok: true, off: null, values: [2, 4, 2, 2] });
    const film = playOf(R, G('build'), [TIMES], won, o);
    expect(film).toHaveLength(4);
    expect(film[0]).toMatchObject({ piles: [1, 2, 1, 0], bars: [2, 4, 2, 2], flag: null });
    expect(film.at(-1)).toMatchObject({ piles: [2, 4, 2, 2], flag: null });
    expect(holdTex(R, G('build'), [TIMES], o, won)).toBe('2 + 4 + 2 + 2 = 10');
    expect(askTex(R, G('build'), [TIMES], won)).toContain('2 \\quad 4 \\quad 2 \\quad 2');
    french(runWords(S, R, G('build'), [TIMES], o, won));
  });
  it('the bounds put in the class on their left: the first bar that is not its pile is shown, not its height', () => {
    const his = { b0: 4, b1: 2, b2: 2, b3: 2 }; // 15 s counted twice in [10 ; 15[
    const o = outcomeOf(R, G('build'), [TIMES], his);
    expect(o).toMatchObject({ ok: false, off: 0, side: 1, values: [4, 2, 2, 2] });
    // the check stops at his first bar that is off: a place stays empty at its top, the other classes are not played
    const film = playOf(R, G('build'), [TIMES], his, o);
    expect(film.at(-1)).toMatchObject({ piles: [3, 0, 0, 0], flag: 0, upto: 0, hole: 1, spare: 0 });
    const said = runWords(S, R, G('build'), [TIMES], o, his);
    expect(said).toContain('ta barre est plus haute que la pile');
    expect(said).toContain('$10$ en fait partie, $15$ n’en fait pas partie');
    french(said);
    // a bar too low: the classes before it are full, a value is left over above it — the right heights are not shown
    const short = { b0: 2, b1: 3, b2: 2, b3: 2 };
    const low = outcomeOf(R, G('build'), [TIMES], short);
    expect(low).toMatchObject({ off: 1, side: -1 });
    const lowFilm = playOf(R, G('build'), [TIMES], short, low);
    expect(lowFilm[0]).toMatchObject({ piles: [2, 0, 0, 0], upto: 1, flag: null });
    expect(lowFilm.at(-1)).toMatchObject({ piles: [2, 3, 0, 0], flag: 1, upto: 1, spare: 1, hole: 0 });
    for (const f of [...film, ...lowFilm]) expect(String(f.piles)).not.toBe('2,4,2,2');
  });
  it('the claim of a histogram reads its heights, in order', () => {
    const claim = heightsClaim('tracer', [2, 4, 2, 2]);
    expect(claim([2, 4, 2, 2]).key).toBe('tracer');
    expect(verifyClaim(claim([2, 4, 2, 2]).claim)).toBe(true);
    expect(verifyClaim(claim([4, 2, 2, 2]).claim)).toBe(false);
    expect(verifyClaim(claim([2, 4, 2]).claim)).toBe(false);
    expect(verifyClaim(claim([2, 4, 2, 12]).claim)).toBe(false);
    expect(verifyClaim(heightsClaim('tracer', [1, 2, 3, 4, 5])([1, 2, 3, 4, 5]).claim)).toBe(false);
  });
});

describe('bands: the handles and the validator', () => {
  it('a handle stays in its range', () => {
    expect(rangeOf(A, 'k')).toEqual([0, 4]);
    expect(setHandle(A, { k: -1 }, 'k', 9)).toEqual({ k: 4 });
    expect(setHandle(A, { n: 0 }, 'n', -3)).toEqual({ n: 0 });
    expect(setHandle(A, { p: 0 }, 'p', 140)).toEqual({ p: 100 });
    expect(setHandle(R, { b0: 2 }, 'b0', 12)).toEqual({ b0: 9 });
    const his = { n: 4 };
    expect(setHandle(A, his, 'n', 4)).toBe(his);
    expect(handlesOf(A, G('share'))).toEqual(['n', 'p']);
    expect(startHis(A, G('share'))).toEqual({ n: 0, p: 0 });
  });
  it('refuses what the scene cannot play', () => {
    const one =
      (kind, pool, more = {}, axis = undefined) =>
      () =>
        checkBands({ axis, goals: [{ kind, pool, ...more }] });
    expect(one('sort', [[124]])).not.toThrow();
    expect(one('read', [[COUNTS, 2]])).not.toThrow();
    expect(one('group', [[COUNTS, 2, 4]])).not.toThrow();
    expect(one('share', [[COUNTS, 2, 4]])).not.toThrow();
    expect(one('build', [[TIMES]], {}, R)).not.toThrow();
    const S0 = checkBands({ goals: [{ kind: 'sort', pool: [[124]] }] });
    expect(S0.host).toBe('Sami, au lancer de balle');
    expect(S0.axis).toEqual({ start: 0, step: 5, count: 5, unit: 'm' });
    expect(one('mean', [[124]])).toThrow(/kind/);
    expect(one('sort', [[250]])).toThrow(/lands on the lawn/);
    expect(one('sort', [[124]], {}, { count: 7 })).toThrow(/3 to 6 classes/);
    expect(one('read', [[[2, 5, 7, 4], 2]])).toThrow(/one count per class/);
    expect(one('read', [[[2, 5, 10, 4, 2], 2]])).toThrow(/0 to 9 cells/);
    expect(one('read', [[[1, 1, 0, 1, 0], 2]])).toThrow(/four values or more/);
    expect(one('read', [[COUNTS, 5]])).toThrow(/classes that exist/);
    expect(one('group', [[COUNTS, 2, 2]])).toThrow(/two classes or more/);
    expect(one('share', [[[2, 5, 7, 4, 3], 2, 4]])).toThrow(/whole number of percent/);
    expect(one('share', [[COUNTS, 0, 4]])).toThrow(/neither 0 nor 100/);
    expect(one('build', [[TIMES]])).toThrow(/four bars at most/);
    expect(one('build', [[[120, 150, 185]]], {}, R)).toThrow(/6 to 16 values/);
    expect(one('build', [[[120, 150, 185, 225, 150, 305]]], {}, R)).toThrow(/falls in a class/);
    expect(one('build', [[[100, 120, 150, 175, 205, 260]]], {}, R)).toThrow(/not in order/);
    expect(one('sort', [[124], [124]])).toThrow(/dealt once/);
    expect(one('sort', [[124]], { once: true })).toThrow(/deals other numbers/);
    expect(one('sort', [[124]], { battery: 9 })).toThrow(/battery/);
  });
});
