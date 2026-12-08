// The scene kind `scores` (the basket stand): what a launch plays for the range, the mean, the median and a duel of
// two teams — computed here again by hand —, what Zéro says (a miss never says the answer), and what the validator
// refuses.
import { describe, it, expect } from 'vitest';
import { typographyErrors } from '../../kit/authoring/test/suites';
import {
  askTex,
  checkScores,
  HANDLES,
  holdTex,
  medianOf,
  mustChoose,
  orderOf,
  outcomeOf,
  playOf,
  rowTex,
  runWords,
  setHandle,
  startHis,
  winOf,
} from './scores';

const G = (kind) => ({ kind });
const TEAM = [5, 9, 4, 11, 6]; // sum 35, mean 7, sorted 4 5 6 9 11, median 6, range 7
const EVEN = [8, 3, 10, 6, 5, 4]; // sorted 3 4 5 6 8 10: median 5.5 → not playable
const PAIR = [8, 3, 9, 7, 5, 4]; // sorted 3 4 5 7 8 9: median 6, sum 36, mean 6
const CALM = [6, 7, 8, 7, 7]; // mean 7, range 2
const WILD = [2, 12, 7, 11, 3]; // mean 7, range 10
const french = (t) => expect(typographyErrors(t), t).toEqual([]);

describe('scores: the range — a ribbon of HIS length from the shortest column', () => {
  it('the right range reaches the tallest column', () => {
    const o = outcomeOf(G('range'), [TEAM], { e: 7 });
    expect(o).toMatchObject({ ok: true, lo: 4, top: 11, side: 0, values: [7] });
    const film = playOf(G('range'), [TEAM], { e: 7 }, o);
    expect(film.at(-1).ribbons).toEqual([{ team: 0, from: 4, to: 11 }]);
    expect(film.at(-1).top).toBe(true);
    expect(holdTex(G('range'), [TEAM], o, { e: 7 })).toBe('\\text{étendue} = 11 - 4 = 7');
    const said = runWords(G('range'), [TEAM], o, { e: 7 });
    expect(said).toContain('l’étendue est $11 - 4 = 7$');
    french(said);
  });
  it('a ribbon too short stops under the tallest column, one too long passes it — the range is never said', () => {
    const short = outcomeOf(G('range'), [TEAM], { e: 5 });
    expect(short).toMatchObject({ ok: false, top: 9, side: -1 });
    expect(playOf(G('range'), [TEAM], { e: 5 }, short).at(-1).top).toBe(false);
    const long = outcomeOf(G('range'), [TEAM], { e: 11 }); // the largest score taken for the range
    expect(long).toMatchObject({ ok: false, side: 1 });
    for (const [o, e, word] of [
      [short, 5, 'il s’arrête sous la plus haute colonne'],
      [long, 11, 'il dépasse la plus haute colonne'],
    ]) {
      const said = runWords(G('range'), [TEAM], o, { e });
      expect(said).toContain(word);
      expect(said).not.toMatch(/\$7\$|\$11\$/);
      expect(holdTex(G('range'), [TEAM], o, { e })).not.toContain('11 - 4');
      french(said);
    }
    expect(holdTex(G('range'), [TEAM], short, { e: 5 })).toBe('4 + 5 < \\text{le plus grand score}');
  });
});

describe('scores: the mean — every column levelled at HIS height', () => {
  it('the right mean leaves no ball over and no place empty', () => {
    const o = outcomeOf(G('mean'), [TEAM], { m: 7 });
    expect(o).toMatchObject({ ok: true, left: 0 });
    const film = playOf(G('mean'), [TEAM], { m: 7 }, o);
    // cut at the line: 5 7 4 7 6 and 2 + 4 = 6 balls in hand; then every column at 7
    expect(film[1].cols).toEqual([[5, 7, 4, 7, 6]]);
    expect(film[1].spare).toBe(6);
    expect(film.at(-1)).toMatchObject({ cols: [[7, 7, 7, 7, 7]], spare: 0, holes: 0 });
    expect(holdTex(G('mean'), [TEAM], o, { m: 7 })).toBe('\\dfrac{5 + 9 + 4 + 11 + 6}{5} = 7');
    const said = runWords(G('mean'), [TEAM], o, { m: 7 });
    expect(said).toContain('$35 \\div 5 = 7$');
    french(said);
  });
  it('a height too low leaves balls over; too high, balls are missing — the mean is never said', () => {
    const low = outcomeOf(G('mean'), [TEAM], { m: 6 }); // the median taken for the mean
    expect(low).toMatchObject({ ok: false, left: 5 });
    const filmLow = playOf(G('mean'), [TEAM], { m: 6 }, low);
    expect(filmLow.at(-1)).toMatchObject({ cols: [[6, 6, 6, 6, 6]], spare: 5, holes: 0 });
    const high = outcomeOf(G('mean'), [TEAM], { m: 9 });
    expect(high).toMatchObject({ ok: false, left: -10 });
    const filmHigh = playOf(G('mean'), [TEAM], { m: 9 }, high);
    // 2 balls come down from the column of 11: they go to the first column under the line
    expect(filmHigh.at(-1)).toMatchObject({ cols: [[7, 9, 4, 9, 6]], spare: 0, holes: 10 });
    expect(runWords(G('mean'), [TEAM], low, { m: 6 })).toContain('il reste $5$ balles sans place');
    expect(runWords(G('mean'), [TEAM], high, { m: 9 })).toContain('Il manque $10$ balles');
    for (const [o, m] of [
      [low, 6],
      [high, 9],
    ]) {
      const said = runWords(G('mean'), [TEAM], o, { m });
      expect(said).not.toMatch(/\$7\$|\$35\$/);
      expect(holdTex(G('mean'), [TEAM], o, { m })).not.toMatch(/35|= 7/);
      french(said);
    }
    expect(holdTex(G('mean'), [TEAM], low, { m: 6 })).toBe('5 \\times 6 = 30 \\neq \\text{le total des balles}');
  });
});

describe('scores: the median — the columns in order, HIS line', () => {
  it('an odd team: the middle score; the columns leave two by two', () => {
    expect(medianOf(TEAM)).toBe(6);
    expect(orderOf(TEAM)).toEqual([2, 0, 4, 1, 3]);
    const o = outcomeOf(G('median'), [TEAM], { d: 6 });
    expect(o).toMatchObject({ ok: true, below: 2, above: 2 });
    const film = playOf(G('median'), [TEAM], { d: 6 }, o);
    expect(film[0].order).toEqual([2, 0, 4, 1, 3]);
    expect(film.map((f) => f.gone)).toEqual([0, 0, 1, 2]);
    const said = runWords(G('median'), [TEAM], o, { d: 6 });
    expect(said).toContain('il reste celui du milieu');
    expect(said).toContain('La médiane est $6$');
    french(said);
  });
  it('an even team: halfway between the two middle scores — a value no player has', () => {
    expect(medianOf(PAIR)).toBe(6);
    expect(PAIR).not.toContain(6);
    const o = outcomeOf(G('median'), [PAIR], { d: 6 });
    expect(o).toMatchObject({ ok: true, below: 3, above: 3 });
    expect(playOf(G('median'), [PAIR], { d: 6 }, o).map((f) => f.gone)).toEqual([0, 0, 1, 2]);
    expect(runWords(G('median'), [PAIR], o, { d: 6 })).toContain('il reste les deux du milieu');
    // one of the two middle scores is not the median
    expect(outcomeOf(G('median'), [PAIR], { d: 5 })).toMatchObject({ ok: false, below: 2, above: 3 });
  });
  it('a miss counts the columns on each side of HIS line and stops there: nothing leaves', () => {
    const o = outcomeOf(G('median'), [TEAM], { d: 7 }); // the mean taken for the median
    expect(o).toMatchObject({ ok: false, below: 3, above: 2 });
    const film = playOf(G('median'), [TEAM], { d: 7 }, o);
    expect(film).toHaveLength(2);
    expect(film.at(-1).counts).toEqual({ below: 3, above: 2 });
    const said = runWords(G('median'), [TEAM], o, { d: 7 });
    expect(said).toContain('$3$ colonnes sous ta ligne, $2$ colonnes au-dessus');
    expect(said).not.toMatch(/\$6\$/);
    french(said);
    expect(runWords(G('median'), [TEAM], outcomeOf(G('median'), [TEAM], { d: 12 }), { d: 12 })).toContain(
      'aucune colonne au-dessus',
    );
  });
});

describe('scores: the mean AND the median of one team', () => {
  it('both hold; the mean alone is played when it does not; the median after a right mean', () => {
    const ok = outcomeOf(G('both'), [TEAM], { m: 7, d: 6 });
    expect(ok).toMatchObject({ ok: true, why: null, values: [7, 6] });
    expect(playOf(G('both'), [TEAM], { m: 7, d: 6 }, ok)).toHaveLength(3 + 4);
    const swapped = outcomeOf(G('both'), [TEAM], { m: 6, d: 7 });
    expect(swapped).toMatchObject({ ok: false, why: 'mean' });
    expect(playOf(G('both'), [TEAM], { m: 6, d: 7 }, swapped)).toHaveLength(3);
    const half = outcomeOf(G('both'), [TEAM], { m: 7, d: 7 });
    expect(half).toMatchObject({ ok: false, why: 'median' });
    const said = runWords(G('both'), [TEAM], half, { m: 7, d: 7 });
    expect(said).toMatch(/^La moyenne tient\./);
    expect(said).not.toMatch(/\$6\$/);
    const his = [
      { m: 7, d: 6 },
      { m: 6, d: 7 },
      { m: 7, d: 7 },
    ];
    [ok, swapped, half].forEach((o, i) => french(runWords(G('both'), [TEAM], o, his[i])));
  });
});

describe('scores: a duel of two teams with the same mean', () => {
  it('his word is needed; the two ranges and the more regular team', () => {
    expect(startHis(G('duel'))).toEqual({ ea: 0, eb: 0, v: -1 });
    expect(mustChoose(G('duel'), { ea: 2, eb: 10, v: -1 })).toBe(true);
    const ok = outcomeOf(G('duel'), [CALM, WILD], { ea: 2, eb: 10, v: 0 });
    expect(ok).toMatchObject({ ok: true, why: null, calm: 0, values: [2, 10, 0] });
    expect(playOf(G('duel'), [CALM, WILD], { ea: 2, eb: 10, v: 0 }, ok).at(-1).ribbons).toEqual([
      { team: 0, from: 6, to: 8 },
      { team: 1, from: 2, to: 12 },
    ]);
    const said = runWords(G('duel'), [CALM, WILD], ok, { ea: 2, eb: 10, v: 0 });
    expect(said).toContain('la même moyenne, $7$ paniers');
    expect(said).toContain('Les scores des Rouges sont les plus resserrés');
    french(said);
    expect(winOf(G('duel'), [WILD, CALM])).toEqual({ ea: 10, eb: 2, v: 1 });
  });
  it('a wrong range is played on its team; a wrong word after two right ranges', () => {
    const off = outcomeOf(G('duel'), [CALM, WILD], { ea: 2, eb: 12, v: 0 }); // the largest score for the range
    expect(off).toMatchObject({ ok: false, why: 'range', team: 1 });
    const said = runWords(G('duel'), [CALM, WILD], off, { ea: 2, eb: 12, v: 0 });
    expect(said).toContain('du plus petit score des Bleus, $2$');
    expect(said).not.toMatch(/\$10\$/);
    french(said);
    const word = outcomeOf(G('duel'), [CALM, WILD], { ea: 2, eb: 10, v: 1 });
    expect(word).toMatchObject({ ok: false, why: 'word' });
    french(runWords(G('duel'), [CALM, WILD], word, { ea: 2, eb: 10, v: 1 }));
  });
});

describe('scores: the handles, the lines, the validator', () => {
  it('every kind starts at 0, wins with the computed numbers, and writes its lines', () => {
    for (const kind of ['range', 'mean', 'median', 'both']) {
      const his = startHis(G(kind));
      expect(Object.keys(his)).toEqual(HANDLES[kind]);
      const won = winOf(G(kind), [TEAM]);
      expect(outcomeOf(G(kind), [TEAM], won).ok, kind).toBe(true);
      expect(askTex(G(kind), [TEAM], won)).toMatch(/étendue|moyenne|médiane/);
      expect(rowTex(G(kind), [TEAM], outcomeOf(G(kind), [TEAM], won), won)).toMatch(/étendue|moyenne|médiane/);
    }
    expect(winOf(G('both'), [TEAM])).toEqual({ m: 7, d: 6 });
    expect(setHandle({ e: 3 }, 'e', 40)).toEqual({ e: 12 });
    expect(setHandle({ e: 0 }, 'e', -4)).toEqual({ e: 0 });
  });
  it('a plain range goal does not write the new word before he has found a range', () => {
    const plain = { ...G('range'), plain: true };
    const his = { e: 3 };
    const off = outcomeOf(plain, [TEAM], his);
    expect(askTex(plain, [TEAM], his)).toMatch(/ruban/);
    expect(askTex(plain, [TEAM], his)).not.toMatch(/étendue/);
    expect(rowTex(plain, [TEAM], off, his)).not.toMatch(/étendue/);
    expect(holdTex(plain, [TEAM], off, his)).not.toMatch(/étendue/);
    expect(runWords(plain, [TEAM], off, his)).not.toMatch(/étendue/);
    const won = winOf(plain, [TEAM]);
    expect(runWords(plain, [TEAM], outcomeOf(plain, [TEAM], won), won)).toMatch(/étendue/);
  });
  it('refuses what the scene cannot play', () => {
    const one =
      (kind, pool, more = {}) =>
      () =>
        checkScores({ goals: [{ kind, pool, ...more }] });
    expect(one('range', [[TEAM]])).not.toThrow();
    expect(one('both', [[TEAM]])).not.toThrow();
    expect(one('median', [[PAIR]])).not.toThrow();
    expect(one('duel', [[CALM, WILD]])).not.toThrow();
    expect(checkScores({ goals: [{ kind: 'range', pool: [[TEAM]] }] }).host).toBe('Nour, au stand de tir');
    expect(one('sum', [[TEAM]])).toThrow(/kind/);
    expect(one('range', [[[5, 5, 5, 5]]])).toThrow(/differ/);
    expect(one('range', [[[5, 13, 4, 6]]])).toThrow(/whole number from 0 to 12/);
    expect(one('range', [[[5, 9, 4]]])).toThrow(/players/);
    expect(one('mean', [[[5, 9, 4, 11, 7]]])).toThrow(/whole mean/);
    expect(one('mean', [[[5, 9, 4, 11, 6, 7, 7, 7]]])).toThrow(/players/);
    expect(one('median', [[EVEN]])).toThrow(/whole median/);
    expect(one('median', [[[3, 4, 10, 2, 11, 8]]])).toThrow(/0 or 2 apart/);
    expect(one('median', [[[4, 5, 6, 9, 11]]])).toThrow(/not given in order/);
    expect(one('both', [[[9, 8, 7, 6, 5]]])).toThrow(/differ/);
    expect(one('duel', [[CALM, [6, 7, 8, 9, 10]]])).toThrow(/same whole mean/);
    expect(one('duel', [[CALM, [5, 7, 8, 7, 8]]])).toThrow(/more regular/);
    expect(one('range', [[TEAM], [[5, 9, 4, 11, 7]]], { once: true })).not.toThrow();
    expect(one('range', [[TEAM]], { once: true })).toThrow(/deals other numbers/);
    expect(one('range', [[TEAM], [TEAM]])).toThrow(/dealt once/);
    expect(one('range', [[TEAM]], { battery: 9 })).toThrow(/battery/);
  });
});
