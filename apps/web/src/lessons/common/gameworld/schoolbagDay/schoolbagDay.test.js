// « La pesée des cartables »: the scene box, the pale decors (A2), the classes' arithmetic (a bound belongs to the
// class it OPENS), where each piece stands (a cell on its column, the lid, the strip, the frame, the magnets on the
// plateau), the fiche's lab.
import { describe, expect, it } from 'vitest';
import {
  BLOCK,
  BOARD,
  H,
  M,
  PLATEAU,
  RAIL_Y,
  STRIP,
  TOKEN_HOME,
  W,
  barsSvg,
  blockCentre,
  boardOf,
  boundAt,
  boundsOf,
  cdiSvg,
  cellAt,
  classOf,
  colAt,
  colSlots,
  copySpot,
  countIn,
  countsOf,
  divisionOf,
  doubleCount,
  edgeAt,
  frameSvg,
  frameVerdict,
  groupOf,
  hallSvg,
  kg,
  kg1,
  lidAt,
  lidSvg,
  loOf,
  magnetsSvg,
  misfit,
  officeSvg,
  percentOf,
  plateauSvg,
  sheetSvg,
  strangerOf,
  stripAt,
  stripSvg,
  sumOf,
} from './field';
import { proveBench } from '../../../../test/benchProof';
import { LAB_RANGE, benchOf, evenNeighbour, groupCount, labLines, sortedCounts, withBag } from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
const inside = ([x, y], m = 0) => x >= m && x <= W - m && y >= m && y <= H - m;

// an axis of the day: seven classes of 1 kg from 2 kg — [2 ; 3[ … [8 ; 9[ — and twenty masses in tenths
const A = { start: 2, step: 1, count: 7 };
const MASSES = [45, 79, 60, 59, 30, 80, 52, 55, 58, 51, 53, 57, 63, 68, 61, 41, 72, 38, 49, 25];

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('the decors are PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    for (const decor of [hallSvg(), cdiSvg(), officeSvg()]) {
      const fills = [...decor.matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
      expect(fills.length).toBeGreaterThan(4);
      for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
    }
  });
  it('each board is ORTHONORMAL and stands whole in the scene: 1 kg across is 1 bag up', () => {
    for (const spec of Object.values(BOARD)) {
      const G = boardOf(spec);
      expect(G.px(1) - G.px(0)).toBe(G.py(0) - G.py(1));
      expect(inside([G.px(0), G.py(0)], 20)).toBe(true);
      expect(inside([G.px(G.xMax), G.py(G.yMax)], 20)).toBe(true);
    }
  });
});

describe('the classes’ arithmetic', () => {
  it('a mass belongs to ONE class: the bound that opens it is in, the one that closes it is out', () => {
    expect(boundsOf(A)).toEqual([2, 3, 4, 5, 6, 7, 8, 9]);
    expect([loOf(A, 0), loOf(A, 6)]).toEqual([2, 8]);
    expect([classOf(A, 59), classOf(A, 60), classOf(A, 69), classOf(A, 20), classOf(A, 89)]).toEqual([3, 4, 4, 0, 6]);
    expect([classOf(A, 19), classOf(A, 90)]).toEqual([-1, 7]); // outside the axis: no class
    // every mass falls in exactly one class, so the heights add up to the number of bags
    const counts = countsOf(A, MASSES);
    expect(counts).toEqual([1, 2, 3, 7, 4, 2, 1]);
    expect(sumOf(counts)).toBe(MASSES.length);
    for (const v of MASSES)
      expect(boundsOf(A).filter((lo, i) => i < A.count && 10 * lo <= v && v < 10 * (lo + 1))).toHaveLength(1);
    expect(countsOf(A, [19, 90, 45])).toEqual([0, 0, 1, 0, 0, 0, 0]);
  });
  it('why a mass is not of a class: the bound that closes it, lighter, heavier', () => {
    expect(misfit(A, 60, 4)).toBe(null);
    expect(misfit(A, 60, 3)).toBe('pile'); // 6 kg on the class that stops BEFORE 6
    expect(misfit(A, 45, 4)).toBe('low');
    expect(misfit(A, 79, 3)).toBe('high');
    expect(misfit(A, 80, 5)).toBe('pile');
  });
  it('a piece of the strip that holds two classes names its stranger', () => {
    expect(strangerOf(A, [40, 43, 48])).toBe(null);
    expect(strangerOf(A, [40, 43, 48, 50])).toBe(50);
    expect(strangerOf(A, [48, 50, 52])).toBe(50);
  });
  it('a mass on a bound counted in BOTH classes makes the heights add up to too many', () => {
    const twice = doubleCount(A, MASSES); // 6,0 – 3,0 – 8,0 sit on a bound
    expect(twice).toEqual([2, 2, 3, 8, 4, 3, 1]);
    expect(sumOf(twice)).toBe(MASSES.length + 3);
    expect(doubleCount(A, [20, 45])).toEqual(countsOf(A, [20, 45])); // the axis' first bound closes no class
  });
  it('a group is whole bars: its count, its share in percent', () => {
    const counts = [1, 2, 4, 7, 6, 3, 2];
    expect(groupOf(counts, 3, 6)).toBe(18);
    expect(countIn(A, counts, 5, 9)).toBe(18);
    expect(countIn(A, counts, 2, 4)).toBe(3);
    expect(countIn(A, counts, 2, 9)).toBe(sumOf(counts));
    expect([percentOf(11, 25), percentOf(28, 40), percentOf(19, 25)]).toEqual([44, 70, 76]);
  });
  it('his frame against the group asked: the bag left outside, the bag taken that is not of the group', () => {
    const group = { a: 5, b: 9 };
    expect(frameVerdict({ a: 5, b: 9 }, group)).toBe(null);
    expect(frameVerdict({ a: 3, b: 6 }, group)).toEqual({ kind: 'out', m: 6 });
    expect(frameVerdict({ a: 6, b: 9 }, group)).toEqual({ kind: 'out', m: 5 });
    expect(frameVerdict({ a: 4, b: 9 }, group)).toEqual({ kind: 'inside', m: 4 });
    expect(frameVerdict({ a: 2, b: 5 }, { a: 2, b: 4 })).toEqual({ kind: 'inside', m: 4 });
    // a frame beside the group: the bag told is OF the group
    expect(frameVerdict({ a: 2, b: 4 }, group)).toEqual({ kind: 'out', m: 5 });
  });
  it('a division typed on the calculator: the group by the whole, or the name of its flaw', () => {
    expect(divisionOf(11, 25, 11, 25)).toBe('ok');
    expect(divisionOf(25, 11, 11, 25)).toBe('over');
    expect(divisionOf(11, 100, 11, 25)).toBe('hundred');
    expect(divisionOf(14, 25, 11, 25)).toBe('other');
    expect(divisionOf(null, 25, 11, 25)).toBe('empty');
    expect(divisionOf(11, 0, 11, 25)).toBe('empty');
  });
  it('a mass as it is said and as a label prints it', () => {
    expect([kg(60), kg(63), kg(84)]).toEqual(['6', '6,3', '8,4']);
    expect([kg1(60), kg1(63), kg1(45)]).toEqual(['6,0', '6,3', '4,5']);
  });
});

describe('where the pieces stand', () => {
  const G = boardOf(BOARD.pesee);
  it('a cell is as wide as 1 kg and as high as 1 bag: a column of cells IS a bar', () => {
    expect(cellAt(G, 4, 0)).toEqual([G.px(4.5), G.py(0.5)]);
    expect(cellAt(G, 4, 2)).toEqual([G.px(4.5), G.py(2.5)]);
    const bars = barsSvg(G, A, [1, 2, 3, 7, 4, 2, 1]);
    expect(bars.match(/class="sb-cell/g)).toHaveLength(20);
    // the tallest bar's top cell stays on the board
    expect(cellAt(G, 5, 6)[1] - G.unit / 2).toBeGreaterThanOrEqual(G.py(G.yMax));
  });
  it('the token waits beside the board; each column takes it from above the board down to the axis', () => {
    expect(TOKEN_HOME[0]).toBeLessThan(G.px(0) - G.unit);
    expect(inside(TOKEN_HOME, 40)).toBe(true);
    expect(colAt(G, A, [G.px(4.5), G.py(3)])).toBe(2);
    expect(colAt(G, A, [G.px(8.9), G.py(9)])).toBe(6);
    expect(colAt(G, A, [G.px(1.5), G.py(3)])).toBe(null); // no class under 2 kg
    expect(colAt(G, A, [G.px(4.5), G.gy + 30])).toBe(null);
    for (const s of colSlots(G, A)) expect(colAt(G, A, s.c)).toBe(s.col);
    expect(new Set(colSlots(G, A).map((s) => s.col)).size).toBe(A.count);
  });
  it('the lid is a WHOLE number of bags, held on the board; its handle stands right of its column', () => {
    expect([lidAt(G, G.py(4) + 12), lidAt(G, G.py(4) - 12), lidAt(G, G.gy + 80), lidAt(G, 0)]).toEqual([4, 4, 0, 8]);
    const lid = lidSvg(G, 6, 5);
    expect(lid).toContain('data-sb-lid="5"');
    expect(lid).toContain(`cx="${G.px(7) + 10}" cy="${G.py(5)}"`);
  });
  it('the strip: squares side by side, the loose piece lifted, a cut offered between the squares left', () => {
    const masses = [38, 41, 45, 48, 50, 52];
    expect(stripAt(0)).toEqual([STRIP.x + STRIP.u / 2, STRIP.y + STRIP.u / 2]);
    expect(stripAt(3)[0] - stripAt(2)[0]).toBe(STRIP.u);
    expect(inside(stripAt(18), 30)).toBe(true); // a strip of nineteen bags lies whole in the scene
    const whole = stripSvg(masses, 0, null, { live: true });
    expect(whole).not.toContain('data-sb-piece');
    expect(whole.match(/data-sb-gap="/g)).toHaveLength(5);
    const cut = stripSvg(masses, 1, 4, { live: true });
    expect(cut.match(/is-loose/g)).toHaveLength(3); // squares 1, 2, 3 are in the hand
    expect(cut).not.toContain('>3,8<'); // square 0 already stands on the poster
    expect(cut.match(/data-sb-gap="/g)).toHaveLength(1); // one cut left, between the last two squares
  });
  it('a raw sheet: a label per mass, the peeled ones no longer answer the hand', () => {
    const sheet = sheetSvg([45, 60, 30], { live: true, gone: [1], ticked: [2] });
    expect(sheet.match(/data-sb-label="/g)).toHaveLength(2);
    expect(sheet).toContain('>6,0<');
    expect(sheet.match(/sb-tick"/g)).toHaveLength(1);
  });
  it('the poster’s edge is gripped just right of its last class', () => {
    const N = boardOf(BOARD.tilleuls);
    expect(edgeAt(N)[0]).toBeGreaterThan(N.px(N.xMax));
    expect(inside([edgeAt(N)[0] + N.unit, edgeAt(N)[1]], 20)).toBe(true); // pulled by one class, still in the scene
  });
  it('the frame takes whole classes: a handle snaps to a bound of the axis', () => {
    const D = boardOf(BOARD.departement);
    expect([boundAt(D, A, D.px(5) + 14), boundAt(D, A, D.px(5.6)), boundAt(D, A, 0), boundAt(D, A, W)]).toEqual([
      5, 6, 2, 9,
    ]);
    expect(RAIL_Y).toBeLessThan(D.py(D.yMax)); // the rail runs above the board
    const frame = frameSvg(D, A, 5, 9, { live: true });
    expect(frame).toContain('data-sb-frame="5-9"');
    expect(frame.match(/data-sb-handle="[ab]"/g)).toHaveLength(2);
  });
  it('four copies of 25 magnets fill the plateau of 100 cells; a third block of 40 sticks out', () => {
    expect([0, 1, 2, 3].map((k) => copySpot(k, 25, 5))).toEqual([
      [0, 0],
      [5, 0],
      [0, 5],
      [5, 5],
    ]);
    expect([0, 1, 2].map((k) => copySpot(k, 40, 10))).toEqual([
      [0, 0],
      [0, 4],
      [0, 8],
    ]);
    expect(blockCentre(BLOCK.x, BLOCK.y, 25, 5)).toEqual([BLOCK.x + 2.5 * M, BLOCK.y + 2.5 * M]);
    expect(blockCentre(BLOCK.x, BLOCK.y, 40, 10)).toEqual([BLOCK.x + 5 * M, BLOCK.y + 2 * M]);
    expect(BLOCK.x + 10 * M).toBeLessThan(PLATEAU.x); // the widest block does not lie on the plateau
    expect(inside([PLATEAU.x + 10 * M, PLATEAU.y + 12 * M], 10)).toBe(true); // a copy that sticks out is still seen
    const full = plateauSvg(4, 25, 5, 11);
    expect(full.match(/sb-plateau__cell/g)).toHaveLength(100);
    expect(full.match(/sb-magnet is-blue/g)).toHaveLength(44); // 11 of 25 is 44 of 100
    expect(full).not.toContain('is-over');
    expect(plateauSvg(3, 40, 10, 28).match(/is-over/g)).toHaveLength(1);
    expect(plateauSvg(0, 25, 5, 0, 76).match(/sb-plateau__cell is-blue/g)).toHaveLength(76);
    expect(magnetsSvg(0, 0, 25, 5, 11, { piece: 'block' })).toContain('data-sb-piece="block"');
  });
});

describe('the fiche’s lab', () => {
  const classe = { kind: 'classe', axis: A, masses: MASSES };
  const tracer = {
    kind: 'tracer',
    axis: { start: 3, step: 1, count: 5 },
    masses: [52, 38, 61, 70, 50, 64, 45, 69, 55, 66, 58],
  };
  const groupe = { kind: 'groupe', axis: A, counts: [1, 2, 4, 7, 6, 3, 2] };
  it('a mass typed: its class, and the bar that grows by one', () => {
    expect(labLines(classe, 6.3)).toEqual([
      '$6 \\leqslant 6{,}3 < 7$\u00a0: la classe $[6\\,;7[$.',
      'Sa barre monte de $4$ à $5$.',
    ]);
    expect(labLines(classe, 7)[0]).toBe('$7 \\leqslant 7 < 8$\u00a0: la classe $[7\\,;8[$.');
  });
  it('one more bag on a raw sheet: the heights add up to one more; past the last bound a class opens', () => {
    expect(labLines(tracer, 6)).toEqual([
      '$6 \\leqslant 6 < 7$\u00a0: la classe $[6\\,;7[$.',
      'Les hauteurs\u00a0: $1 + 1 + 4 + 5 + 1 = 12$.',
    ]);
    expect(labLines(tracer, 8.4)).toEqual([
      '$8 \\leqslant 8{,}4 < 9$\u00a0: la classe $[8\\,;9[$. Une classe de plus s’ouvre.',
      'Les hauteurs\u00a0: $1 + 1 + 4 + 4 + 1 + 1 = 12$.',
    ]);
  });
  it('« au moins … kg »: the count of the bars from that bound, and its frequency', () => {
    expect(labLines(groupe, 5)).toEqual([
      'Au moins $5$ kg\u00a0: $18$ cartables sur $25$.',
      '$\\dfrac{18}{25} = 0{,}72 = 72\\,\\%$',
    ]);
    expect(labLines(groupe, 2)[0]).toBe('Au moins $2$ kg\u00a0: $25$ cartables sur $25$.');
    expect(labLines(groupe, 9)[0]).toBe('Au moins $9$ kg\u00a0: $0$ cartables sur $25$.');
  });
  it('each lab starts on a number of its own range', () => {
    for (const [min, max, first] of Object.values(LAB_RANGE)) expect(first >= min && first <= max).toBe(true);
    expect(Number.isInteger(LAB_RANGE.groupe[2])).toBe(true);
  });
});

describe('the fiche’s benches (owner, 2026-12-11)', () => {
  // the story's data (histogramme/world/story.js), copied: the survey of 3e B, Nolan's sheet, the collège du Lac
  const SURVEY = { start: 2, step: 1, count: 7 };
  const BAGS = [45, 79, 60, 59, 30, 80, 28, 36, 41, 49, 50, 52, 53, 54, 56, 57, 63, 66, 68, 74];
  const POSTER = { start: 3, step: 1, count: 5 };
  const SHEET = [53, 60, 46, 74, 50, 67, 37, 58, 40, 62, 55];
  const LAC = [1, 5, 8, 7, 2, 1, 1];
  // another way: a class counted by its two bounds, the left one in
  const byHand = (masses, lo) => masses.filter((t) => t >= 10 * lo && t < 10 * (lo + 1)).length;
  const outside = (s) =>
    String(s)
      .split(/\$[^$]*\$/)
      .join('');
  const typeset = (spec) => {
    const d = spec.draw({ ...spec.first, ...(spec.settle?.(spec.first) ?? {}) });
    for (const s of [spec.tag, ...spec.quests.map((q) => q.ask), ...spec.cases.map((c) => c.label), ...d.lines])
      expect(outside(s), s).not.toMatch(/ [:;!?»]|« /);
  };

  it('classe: his bag lands on its class, the left bound in', () => {
    const { counts, k, after } = withBag(SURVEY, BAGS, 63);
    expect(counts).toEqual([2, 3, 4, 7, 4, 2, 1].map((_, i) => byHand(BAGS, 2 + i)));
    expect([k, after[k]]).toEqual([4, counts[4] + 1]);
    expect(withBag(SURVEY, BAGS, 70).k).toBe(5); // 7 kg pile opens [7 ; 8[
    expect(evenNeighbour(withBag(SURVEY, BAGS, 35).after, 1)).toBe(true);
    const S = benchOf({ kind: 'classe', axis: SURVEY, masses: BAGS });
    proveBench(S, [{ m: 7 }, { m: 3.5 }], [{ m: 2 }, { m: 8.9 }, { m: 7, trap: true }]);
    typeset(S);
  });
  it('tracer: each mass in one class only; the trap counts a mass on a bound twice', () => {
    const all = [...SHEET, 50];
    const ALL = all.map((_, i) => i);
    expect(sortedCounts(POSTER, all, ALL.slice(0, 11))).toEqual([3, 4, 5, 6, 7].map((lo) => byHand(SHEET, lo)));
    expect(sortedCounts(POSTER, all, ALL.slice(0, 11)).reduce((s, c) => s + c)).toBe(11);
    expect(sortedCounts(POSTER, all, ALL, true).reduce((s, c) => s + c)).toBe(16); // 4, 5, 5 and 6 kg pile, twice each
    expect(sortedCounts(POSTER, [...SHEET, 84], ALL)).toHaveLength(6); // a class of more
    const S = benchOf({ kind: 'tracer', axis: POSTER, masses: SHEET });
    proveBench(
      S,
      [{ sorted: ALL }, { x: 8.4, sorted: [11] }],
      [
        { x: 9.9, sorted: ALL },
        { sorted: ALL, twice: true, twiceX: 5 },
        { x: 3, sorted: [0, 11] },
      ],
    );
    expect(S.press.card({ sorted: [1, 2] }, '2').sorted).toEqual([1]);
    typeset(S);
  });
  it('groupe: the bars from a bound, its frequency; a bound inside a class reads nothing', () => {
    expect(groupCount(SURVEY, LAC, 5, true)).toBe(7 + 2 + 1 + 1);
    expect(groupCount(SURVEY, LAC, 4, false)).toBe(1 + 5);
    expect(groupCount(SURVEY, LAC, 5.5, true)).toBe(null);
    expect([groupCount(SURVEY, LAC, 9, true), groupCount(SURVEY, LAC, 2, false)]).toEqual([0, 0]);
    for (let b = 2; b <= 9; b += 1)
      expect(groupCount(SURVEY, LAC, b, true) + groupCount(SURVEY, LAC, b, false)).toBe(25);
    const S = benchOf({ kind: 'groupe', axis: SURVEY, counts: LAC });
    proveBench(
      S,
      [
        { b: 5, up: true },
        { b: 4, up: false },
      ],
      [{ b: 2 }, { b: 9 }, { b: 5.5 }, { b: 2, up: false }, { b: 5, slip: '5:1' }],
    );
    expect(S.draw({ b: 5, up: true, slip: '' }).formula).toContain('0{,}44 = 44');
    typeset(S);
  });
});
