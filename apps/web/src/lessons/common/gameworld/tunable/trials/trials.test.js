// The scene kind `trials`: an experiment repeated a great many times by a machine. Every series is replayed here by
// hand from its seed; a miss never tells the right number.
import { describe, it, expect } from 'vitest';
import { rng } from '../../kit/random';
import { typographyErrors } from '../../kit/authoring/test/suites';
import {
  LONG,
  STEPS,
  addRow,
  askTex,
  checkTrials,
  coin,
  countsOf,
  curveOf,
  die,
  drawsOf,
  eventName,
  farOf,
  fitsOf,
  handlesOf,
  hitsOf,
  holdTex,
  markOf,
  mustChoose,
  nextIndex,
  outcomeOf,
  percentOf,
  playOf,
  rangeOf,
  rowTex,
  runWords,
  setHandle,
  spinner,
  startHis,
  wheel,
  winOf,
  wordOf,
} from './trials';

const COIN = coin();
const DIE = die();
const RED = wheel(10, 3, 0); // three red parts in ten
const SEED = 18429; // a series of a coin whose frequencies are whole percents at every step
const FITS = [97, 104, 95, 108, 99, 97];
const LOADED = [84, 91, 88, 163, 86, 88];
const S = checkTrials({ goals: [{ kind: 'bounds', pool: [[DIE]] }] });
const G = (kind, more = {}) => ({ kind, ...more });
const play = (g, nums, his) => {
  const o = outcomeOf(g, nums, his);
  return [o, playOf(g, nums, his, o)];
};
const words = (g, nums, his) => runWords(S, g, nums, outcomeOf(g, nums, his), his);
/** A series by hand: the hits of an event of probability k / n in the first `upto` throws. */
const byHand = (k, n, seed, upto) => {
  const rand = rng(seed);
  let hits = 0;
  for (let t = 0; t < upto; t += 1) if (rand() < k / n) hits += 1;
  return hits;
};

describe('the series: a seed replays the same throws', () => {
  it('the hits of an event, throw after throw', () => {
    const c = hitsOf(COIN, SEED, LONG);
    expect(c).toHaveLength(LONG + 1);
    expect(c[0]).toBe(0);
    expect(STEPS.map((n) => c[n])).toEqual([8, 14, 29, 47, 92, 250, 490]);
    for (const n of STEPS) expect(c[n]).toBe(byHand(1, 2, SEED, n));
    expect(hitsOf(RED, 8, 500)[500]).toBe(byHand(3, 10, 8, 500));
    // the same seed, the same throws
    expect(hitsOf(COIN, SEED, 200)).toEqual(c.slice(0, 201));
  });

  it('the counts of the faces of a numbered experiment', () => {
    const c = countsOf(DIE, 2, 600);
    expect(c).toEqual([111, 88, 99, 96, 112, 94]);
    expect(c.reduce((t, v) => t + v, 0)).toBe(600);
    const rand = rng(2);
    const mine = [0, 0, 0, 0, 0, 0];
    for (let t = 0; t < 600; t += 1) mine[Math.floor(rand() * 6)] += 1;
    expect(c).toEqual(mine);
    expect(countsOf(spinner(4), 2, 1000)).toEqual([264, 225, 246, 265]);
  });

  it('the curve of the frequency, every ten throws; ten draws of a formula', () => {
    const curve = curveOf(COIN, SEED);
    expect(curve).toHaveLength(100);
    expect(curve[0]).toEqual([10, 80]);
    expect(curve[99]).toEqual([1000, 49]);
    expect(curveOf(RED, 8, 300)).toHaveLength(30);
    const draws = drawsOf(2, 5, 11);
    expect(draws).toHaveLength(10);
    expect(draws.every((v) => Number.isInteger(v) && v >= 2 && v <= 5)).toBe(true);
    expect(drawsOf(2, 5, 11)).toEqual(draws);
  });

  it('an experiment: its event, its probability; counts that fit or not', () => {
    expect([eventName(COIN), eventName(RED), eventName(wheel(4, 1, 2))]).toEqual(['pile', 'rouge', 'vert']);
    expect([percentOf(COIN), percentOf(RED), percentOf(wheel(4, 3, 1))]).toEqual([50, 30, 75]);
    expect([fitsOf(FITS), fitsOf(LOADED)]).toEqual([true, false]);
    expect(farOf(LOADED)).toBe(3);
    expect(fitsOf([80, 120, 100, 100, 100, 100])).toBe(true); // 20 % off is still close
    expect(fitsOf([79, 121, 100, 100, 100, 100])).toBe(false);
  });
});

describe('his handles', () => {
  it('the handles of each kind, their ranges, where they start', () => {
    expect(['bounds', 'code', 'point', 'settle', 'expect', 'judge'].map((k) => handlesOf(G(k)))).toEqual([
      ['lo', 'hi'],
      ['n', 'k'],
      ['f'],
      ['f'],
      ['e'],
      ['e', 'w'],
    ]);
    expect(['lo', 'hi', 'n', 'k', 'f', 'e', 'w'].map(rangeOf)).toEqual([
      [0, 12],
      [0, 12],
      [0, 12],
      [0, 12],
      [0, 100],
      [0, 999],
      [0, 1],
    ]);
    expect(startHis(G('bounds'))).toEqual({ lo: 0, hi: 0 });
    expect(startHis(G('judge'))).toEqual({ e: 0, w: -1 });
    expect([mustChoose(G('judge'), { e: 100, w: -1 }), mustChoose(G('judge'), { e: 100, w: 0 })]).toEqual([
      true,
      false,
    ]);
    expect(mustChoose(G('expect'), { e: 0 })).toBe(false);
  });

  it('a handle stays in its range; the same value is the same object', () => {
    const his = { f: 40 };
    expect(setHandle(his, 'f', 40)).toBe(his);
    expect(setHandle(his, 'f', 140)).toEqual({ f: 100 });
    expect(setHandle(his, 'f', -3)).toEqual({ f: 0 });
    expect(setHandle({ e: 5 }, 'e', 1234)).toEqual({ e: 999 });
    expect(setHandle({ lo: 1, hi: 6 }, 'hi', 13)).toEqual({ lo: 1, hi: 12 });
  });
});

describe('`bounds`: the random function that simulates a numbered experiment', () => {
  it('from 1 to the number of faces holds: the strip, then ten cells of the sheet', () => {
    const [o, frames] = play(G('bounds'), [DIE], { lo: 1, hi: 6 });
    expect([o.ok, o.why, o.values]).toEqual([true, null, [1, 6]]);
    expect(frames.map((f) => [f.strip, f.draws])).toEqual([
      [3, 0],
      [6, 0],
      [6, 5],
      [6, 10],
    ]);
    expect(winOf(G('bounds'), [spinner(8)])).toEqual({ lo: 1, hi: 8 });
  });

  it('a bound that is off is played: his numbers are laid, the sheet stays empty', () => {
    const cases = [
      [{ lo: 0, hi: 6 }, 'low', -1],
      [{ lo: 2, hi: 6 }, 'low', 1],
      [{ lo: 1, hi: 7 }, 'high', 1],
      [{ lo: 1, hi: 5 }, 'high', -1],
      [{ lo: 6, hi: 1 }, 'order', 0],
    ];
    for (const [his, why, side] of cases) {
      const [o, frames] = play(G('bounds'), [DIE], his);
      expect([o.ok, o.why, o.side], JSON.stringify(his)).toEqual([false, why, side]);
      expect(frames.length).toBeGreaterThan(0);
      expect(frames.every((f) => f.draws === 0)).toBe(true);
    }
    expect(playOf(G('bounds'), [DIE], { lo: 0, hi: 6 }, { ok: false }).at(-1).strip).toBe(7);
    expect(playOf(G('bounds'), [DIE], { lo: 6, hi: 1 }, { ok: false }).at(-1).strip).toBe(0);
  });

  it('a miss says what HIS formula does, never the right bounds', () => {
    expect(words(G('bounds'), [DIE], { lo: 0, hi: 6 })).toContain('peut donner $0$');
    expect(words(G('bounds'), [DIE], { lo: 2, hi: 6 })).toContain('la plus petite face ne sortirait jamais');
    expect(words(G('bounds'), [spinner(8)], { lo: 1, hi: 9 })).toContain('aucune part ne porte ce nombre');
    const short = words(G('bounds'), [spinner(8)], { lo: 1, hi: 5 });
    expect(short).toContain('la plus grande part ne sortirait jamais');
    expect(short).not.toContain('8');
    expect(words(G('bounds'), [DIE], { lo: 1, hi: 6 })).toContain('le tableur peut jouer à la place du dé');
    expect(words(G('bounds', { tool: 'block' }), [DIE], { lo: 1, hi: 6 })).toContain(
      'le programme peut jouer à la place du dé',
    );
  });
});

describe('`code`: a coloured wheel simulated by numbers', () => {
  const W = wheel(8, 3, 0);
  it('as many numbers as parts, as many for the colour as coloured parts', () => {
    const [o, frames] = play(G('code'), [W], { n: 8, k: 3 });
    expect([o.ok, o.values]).toEqual([true, [8, 3]]);
    expect(frames.map((f) => [f.strip, f.tint, f.draws])).toEqual([
      [4, 0, 0],
      [8, 0, 0],
      [8, 3, 0],
      [8, 3, 5],
      [8, 3, 10],
    ]);
    expect(winOf(G('code'), [W])).toEqual({ n: 8, k: 3 });
  });

  it('numbers that do not match the parts stop the film before the colour', () => {
    const [o, frames] = play(G('code'), [W], { n: 10, k: 3 });
    expect([o.why, o.side]).toEqual(['parts', 1]);
    expect(frames.every((f) => f.tint === 0 && f.draws === 0)).toBe(true);
    const [o2, frames2] = play(G('code'), [W], { n: 8, k: 5 });
    expect([o2.why, o2.side]).toEqual(['event', 1]);
    expect(frames2.at(-1)).toMatchObject({ strip: 8, tint: 5, draws: 0 });
    expect(outcomeOf(G('code'), [W], { n: 8, k: 2 }).side).toBe(-1);
  });

  it('a miss never gives the count of the parts', () => {
    const many = words(G('code'), [W], { n: 10, k: 3 });
    expect(many).toContain('ne correspondent à aucune part');
    expect(many).not.toContain('8');
    const few = words(G('code'), [W], { n: 8, k: 2 });
    expect(few).toContain('la roue a plus de parts rouges');
    expect(few).not.toContain('3');
    expect(words(G('code'), [W], { n: 8, k: 3 })).toContain('\\dfrac{3}{8}');
  });
});

describe('`point`: the frequency after n throws of a running series', () => {
  it('hits over throws, in percent', () => {
    for (const n of STEPS) {
      const f = (100 * byHand(1, 2, SEED, n)) / n;
      expect(winOf(G('point'), [COIN, SEED, n])).toEqual({ f });
      const [o, frames] = play(G('point'), [COIN, SEED, n], { f });
      expect([o.ok, o.n, o.values]).toEqual([true, n, [f]]);
      expect(frames).toHaveLength(1);
      expect(frames[0].dot).toBe(true);
    }
    expect(STEPS.map((n) => winOf(G('point'), [COIN, SEED, n]).f)).toEqual([80, 70, 58, 47, 46, 50, 49]);
  });

  it('a miss turns HIS percent back into throws, and does not tell the frequency', () => {
    const o = outcomeOf(G('point'), [COIN, SEED, 50], { f: 60 });
    expect([o.ok, o.why, o.side, o.hits]).toEqual([false, 'freq', 1, 29]);
    const said = words(G('point'), [COIN, SEED, 50], { f: 60 });
    expect(said).toContain('soit $30$ fois');
    expect(said).not.toContain('58');
    expect(words(G('point'), [COIN, SEED, 10], { f: 55 })).toContain('soit $5{,}5$ fois');
    expect(holdTex(G('point'), [COIN, SEED, 50], o, { f: 60 })).not.toContain('58');
    expect(words(G('point'), [COIN, SEED, 50], { f: 58 })).toContain('\\dfrac{29}{50} = 58\\,\\%');
    expect(markOf(G('point'), [COIN, SEED, 50], o, { f: 60 })).toEqual({ n: 50, f: 60 });
    expect(markOf(G('settle'), [RED, 8], {}, { f: 30 })).toBe(null);
  });
});

describe('`settle`: where the frequency settles over a long series', () => {
  it('the probability of the event: the curve is drawn over his line', () => {
    const [o, frames] = play(G('settle'), [RED, 8], { f: 30 });
    expect([o.ok, o.values]).toEqual([true, [30]]);
    expect(frames.map((f) => f.upto)).toEqual([100, 300, 600, LONG]);
    expect(frames.every((f) => f.line)).toBe(true);
    expect(words(G('settle'), [RED, 8], { f: 30 })).toContain('p(\\text{rouge}) = \\dfrac{3}{10}');
    expect(winOf(G('settle'), [wheel(4, 3, 1), 3])).toEqual({ f: 75 });
  });

  it('a line that is off: the curve settles above or under it — its level is not told', () => {
    const low = outcomeOf(G('settle'), [RED, 8], { f: 10 });
    expect([low.ok, low.why, low.side, low.near]).toEqual([false, 'level', -1, false]);
    expect(words(G('settle'), [RED, 8], { f: 10 })).toContain('au-dessus de ta ligne');
    expect(words(G('settle'), [RED, 8], { f: 50 })).toContain('au-dessous de ta ligne');
    const near = words(G('settle'), [RED, 8], { f: 28 });
    expect(outcomeOf(G('settle'), [RED, 8], { f: 28 }).near).toBe(true);
    expect(near).toContain('tout près de ta ligne');
    for (const f of [10, 50, 28, 33]) {
      expect(words(G('settle'), [RED, 8], { f })).not.toContain('30');
      expect(holdTex(G('settle'), [RED, 8], outcomeOf(G('settle'), [RED, 8], { f }), { f })).not.toContain('30');
    }
    // a miss plays the whole series too
    expect(playOf(G('settle'), [RED, 8], { f: 50 }, low).at(-1).upto).toBe(LONG);
  });

  it('the series of the lesson settle: late, the curve stays within three points of the probability', () => {
    for (const [X, seed] of [
      [RED, 8],
      [wheel(4, 1, 1), 6],
      [wheel(5, 2, 2), 15],
      [wheel(4, 3, 3), 3],
      [wheel(5, 1, 4), 8],
      [wheel(10, 7, 1), 13],
    ]) {
      const p = percentOf(X);
      const curve = curveOf(X, seed);
      expect(Math.max(...curve.filter(([t]) => t >= 400).map(([, f]) => Math.abs(f - p)))).toBeLessThanOrEqual(3);
      expect(Math.max(...curve.filter(([t]) => t <= 60).map(([, f]) => Math.abs(f - p)))).toBeGreaterThanOrEqual(8);
    }
  });
});

describe('`expect` and `judge`: counts against a balanced model', () => {
  it('the throws shared evenly between the faces', () => {
    const [o, frames] = play(G('expect'), [DIE, 2, 600], { e: 100 });
    expect([o.ok, o.total, o.values]).toEqual([true, 600, [100]]);
    expect(frames.map((f) => [f.bars, f.line])).toEqual([
      [true, false],
      [true, true],
    ]);
    expect(winOf(G('expect'), [spinner(4), 2, 1000])).toEqual({ e: 250 });
  });

  it('a count that is off is multiplied back: it does not make the throws', () => {
    const o = outcomeOf(G('expect'), [DIE, 2, 600], { e: 120 });
    expect([o.ok, o.why, o.side]).toEqual([false, 'expect', 1]);
    const said = words(G('expect'), [DIE, 2, 600], { e: 120 });
    expect(said).toContain('$720$ lancers');
    expect(said).toContain('$600$');
    expect(said).not.toContain('100');
    expect(holdTex(G('expect'), [DIE, 2, 600], o, { e: 120 })).toBe('6 \\times 120 = 720 \\neq 600');
  });

  it('counts that fit, counts that do not: the expected count, then his word', () => {
    expect(winOf(G('judge'), [DIE, FITS])).toEqual({ e: 100, w: 1 });
    expect(winOf(G('judge'), [DIE, LOADED])).toEqual({ e: 100, w: 0 });
    const [o, frames] = play(G('judge'), [DIE, LOADED], { e: 100, w: 0 });
    expect([o.ok, o.fits, o.far, o.values]).toEqual([true, false, 3, [100, 0]]);
    expect(frames.at(-1)).toMatchObject({ bars: true, line: true, band: true });
    expect(words(G('judge'), [DIE, LOADED], { e: 100, w: 0 })).toContain('\\dfrac{163}{600}');
    expect(words(G('judge'), [DIE, FITS], { e: 100, w: 1 })).toContain('compatibles avec un dé équilibré');
    expect(words(G('judge'), [spinner(4), [103, 96, 94, 107]], { e: 100, w: 1 })).toContain('une roue équilibrée');
  });

  it('the other word is played on the band; a wrong count stops before the band', () => {
    const [o, frames] = play(G('judge'), [DIE, LOADED], { e: 100, w: 1 });
    expect([o.ok, o.why]).toEqual([false, 'word']);
    expect(frames.at(-1).band).toBe(true);
    expect(words(G('judge'), [DIE, LOADED], { e: 100, w: 1 })).toContain('La face $4$ sort $163$ fois');
    expect(words(G('judge'), [DIE, FITS], { e: 100, w: 0 })).toContain('Rien ne contredit le modèle');
    const [o2, frames2] = play(G('judge'), [DIE, FITS], { e: 90, w: 1 });
    expect([o2.ok, o2.why, o2.side]).toEqual([false, 'expect', -1]);
    expect(frames2.some((f) => f.band)).toBe(false);
    expect(words(G('judge'), [DIE, FITS], { e: 90, w: 1 })).toContain('$540$ lancers');
    // his word unsaid counts as « it does not hold » in the claim
    expect(outcomeOf(G('judge'), [DIE, FITS], { e: 100, w: -1 }).values).toEqual([100, 0]);
    expect([wordOf(1), wordOf(0)]).toEqual(['le modèle tient', 'le modèle ne tient pas']);
  });
});

describe('the lines and the words', () => {
  const CASES = [
    [
      G('bounds'),
      [DIE],
      [
        { lo: 1, hi: 6 },
        { lo: 0, hi: 6 },
        { lo: 3, hi: 6 },
        { lo: 1, hi: 9 },
        { lo: 1, hi: 4 },
        { lo: 5, hi: 2 },
      ],
    ],
    [
      G('bounds', { tool: 'block' }),
      [spinner(8)],
      [
        { lo: 1, hi: 8 },
        { lo: 1, hi: 6 },
      ],
    ],
    [
      G('code'),
      [wheel(8, 3, 0)],
      [
        { n: 8, k: 3 },
        { n: 6, k: 3 },
        { n: 11, k: 3 },
        { n: 8, k: 1 },
        { n: 8, k: 6 },
      ],
    ],
    [G('point'), [COIN, SEED, 20], [{ f: 70 }, { f: 14 }, { f: 73 }]],
    [G('settle'), [RED, 8], [{ f: 30 }, { f: 3 }, { f: 60 }, { f: 32 }]],
    [G('settle'), [COIN, 1], [{ f: 50 }, { f: 20 }]],
    [G('expect'), [DIE, 2, 600], [{ e: 100 }, { e: 60 }, { e: 600 }]],
    [
      G('judge'),
      [DIE, FITS],
      [
        { e: 100, w: 1 },
        { e: 100, w: 0 },
        { e: 6, w: 1 },
      ],
    ],
    [
      G('judge'),
      [spinner(5), [90, 92, 150, 84, 84]],
      [
        { e: 100, w: 0 },
        { e: 100, w: 1 },
      ],
    ],
  ];
  it('every sentence is French: its spaces, never « faux »', () => {
    let n = 0;
    for (const [g, nums, all] of CASES)
      for (const his of all) {
        const said = words(g, nums, his);
        expect(typographyErrors(said), said).toEqual([]);
        expect(/\bfaux\b|\bfausse\b/i.test(said), said).toBe(false);
        expect(said.length).toBeGreaterThan(30);
        n += 1;
      }
    expect(n).toBe(30);
  });

  it('the formula line carries HIS numbers; a row keeps what he announced', () => {
    for (const [g, nums, all] of CASES)
      for (const his of all) {
        const o = outcomeOf(g, nums, his);
        for (const t of [askTex(g, nums, his), holdTex(g, nums, o, his), rowTex(g, nums, o, his)]) {
          expect(t.length).toBeGreaterThan(3);
          expect(t).not.toMatch(/undefined|NaN|;/);
        }
      }
    expect(askTex(G('bounds'), [DIE], { lo: 1, hi: 6 })).toBe('1 \\leqslant \\text{nombre tiré} \\leqslant 6');
    expect(askTex(G('point'), [COIN, SEED, 50], { f: 12 })).toBe('\\text{fréquence} = \\dfrac{29}{50} = 12\\,\\%');
    expect(askTex(G('expect'), [DIE, 2, 600], { e: 7 })).toBe('\\text{chaque face} \\approx 7\\text{ fois sur }600');
    expect(askTex(G('judge'), [spinner(4), [103, 96, 94, 107]], { e: 7, w: -1 })).toContain('chaque part');
    expect(rowTex(G('judge'), [DIE, FITS], {}, { e: 100, w: 0 })).toContain('ne tient pas');
  });

  it('his table keeps six rows; a pool turns', () => {
    let rows = [];
    for (let i = 0; i < 8; i += 1) rows = addRow(rows, { id: i });
    expect(rows.map((r) => r.id)).toEqual([2, 3, 4, 5, 6, 7]);
    expect([nextIndex([1, 2, 3], 0), nextIndex([1, 2, 3], 2)]).toEqual([1, 0]);
  });
});

describe('`checkTrials` refuses what the scene cannot play', () => {
  const stand = (goal) => () => checkTrials({ goals: [goal] });
  it('a stand that plays: its host by default', () => {
    expect(S.host).toBe('Le club de maths');
    expect(
      stand({
        kind: 'point',
        pool: STEPS.map((n) => [COIN, SEED, n]),
      }),
    ).not.toThrow();
    expect(stand({ kind: 'settle', pool: [[RED, 8]] })).not.toThrow();
    expect(stand({ kind: 'expect', pool: [[DIE, 2, 600]] })).not.toThrow();
    expect(
      stand({
        kind: 'judge',
        pool: [
          [DIE, FITS],
          [DIE, LOADED],
        ],
      }),
    ).not.toThrow();
    expect(stand({ kind: 'code', tool: 'block', pool: [[wheel(8, 3, 0)]] })).not.toThrow();
  });

  it('goals, kinds, pools', () => {
    expect(() => checkTrials({ goals: [] })).toThrow(/goals/);
    expect(stand({ kind: 'guess', pool: [[DIE]] })).toThrow(/kind/);
    expect(stand({ kind: 'bounds', tool: 'abacus', pool: [[DIE]] })).toThrow(/tool/);
    expect(stand({ kind: 'bounds', pool: [] })).toThrow(/pool/);
    expect(stand({ kind: 'bounds', battery: 9, pool: [[DIE]] })).toThrow(/battery/);
    expect(stand({ kind: 'bounds', once: true, pool: [[DIE]] })).toThrow(/one-launch/);
    expect(stand({ kind: 'bounds', pool: [[DIE], [DIE]] })).toThrow(/dealt once/);
  });

  it('experiments that fit their question', () => {
    expect(stand({ kind: 'bounds', pool: [[RED]] })).toThrow(/experiment/);
    expect(stand({ kind: 'code', pool: [[DIE]] })).toThrow(/experiment/);
    expect(stand({ kind: 'code', pool: [[wheel(8, 8, 0)]] })).toThrow(/wheel/);
    expect(stand({ kind: 'bounds', pool: [[spinner(12)]] })).toThrow(/3 to 10/);
    expect(stand({ kind: 'expect', pool: [[COIN, 2, 600]] })).toThrow(/experiment/);
  });

  it('series whose numbers are clean', () => {
    expect(stand({ kind: 'point', pool: [[COIN, SEED, 30]] })).toThrow(/read after/);
    // a series whose frequency after 200 throws is not a whole number of percents
    let odd = 1;
    while (byHand(1, 2, odd, 200) % 2 === 0) odd += 1;
    expect(stand({ kind: 'point', pool: [[COIN, odd, 200]] })).toThrow(/whole number of percents/);
    expect(
      stand({
        kind: 'point',
        pool: [
          [COIN, SEED, 50],
          [COIN, SEED, 20],
        ],
      }),
    ).toThrow(/one series/);
    expect(
      stand({
        kind: 'point',
        pool: [
          [COIN, SEED, 10],
          [COIN, 3920, 20],
        ],
      }),
    ).toThrow(/one series/);
    expect(stand({ kind: 'settle', pool: [[wheel(3, 1, 0), 8]] })).toThrow(/whole number of percents/);
    expect(stand({ kind: 'expect', pool: [[DIE, 2, 500]] })).toThrow(/shared evenly/);
    expect(stand({ kind: 'judge', pool: [[DIE, [100, 100, 100]]] })).toThrow(/one count per face/);
    expect(stand({ kind: 'judge', pool: [[DIE, [100, 100, 100, 100, 100, 101]]] })).toThrow(/shared evenly/);
    // neither close nor far: a face 30 % off cannot be judged at this level
    expect(stand({ kind: 'judge', pool: [[DIE, [100, 100, 100, 100, 70, 130]]] })).toThrow(/fit, or one face/);
  });
});
