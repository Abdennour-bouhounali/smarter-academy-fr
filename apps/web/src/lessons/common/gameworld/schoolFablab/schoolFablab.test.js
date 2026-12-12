// « Le fablab du collège »: the scene box, the pale decors (A2), the draws' arithmetic (a series holds EXACTLY its
// successes, a list of draws EXACTLY its counts), the spreadsheet's bounds, the tubes' scale, where each piece stands,
// the fiche's benches.
import { describe, expect, it } from 'vitest';
import { seeded } from '../kit2d/resume';
import { proveBench } from '../../../../test/benchProof';
import {
  BAG,
  DIE_HOME,
  H,
  LEVER,
  OUT,
  PILE,
  RIB,
  STRIPS,
  TRAYS,
  TUBES,
  W,
  WHEEL,
  bagSvg,
  boardSvg,
  boundsOf,
  bundleAt,
  countAt,
  drawsOf,
  fablabSvg,
  gapOf,
  pctAt,
  pctOf,
  pctTxt,
  pctX,
  ribAt,
  ribX,
  roomSvg,
  rowY,
  seriesOf,
  spreadOf,
  sumOf,
  tallyOf,
  topOf,
  tubesSvg,
  valAt,
  valY,
  wheelSvg,
} from './field';
import { benchOf, dieTally, goldAt, orangeOf } from './labs';

const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('the decors are PALE (A2): every fill of a shape at 60 % lightness or more', () => {
    for (const decor of [fablabSvg(), roomSvg()]) {
      const fills = [...decor.matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
      expect(fills.length).toBeGreaterThanOrEqual(2);
      for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(60);
    }
  });
});

describe('the draws’ arithmetic', () => {
  it('a series holds EXACTLY its successes, whatever the seed', () => {
    for (const seed of [1, 2, 3, 99]) {
      const s = seriesOf(240, 97, seeded(seed));
      expect(s.length).toBe(240);
      expect(s.filter(Boolean).length).toBe(97);
      expect(countAt(s, 240)).toBe(97);
      expect(countAt(s, 10)).toBeLessThanOrEqual(10);
    }
  });
  it('a list of draws holds EXACTLY its counts', () => {
    const counts = [48, 53, 51, 46, 55, 47];
    const d = drawsOf(counts, seeded(4));
    expect(d.length).toBe(300);
    for (let i = 0; i < 6; i += 1) expect(d.filter((x) => x === i).length).toBe(counts[i]);
  });
  it('a tally counts 1…parts and leaves a number with no part out', () => {
    expect(tallyOf([0, 1, 1, 6, 7, 3], 6)).toEqual([2, 0, 1, 0, 0, 1]);
  });
  it('the bounds: a 0 has no part, a missing 6 is a dark part; 1…6 fits', () => {
    expect(boundsOf(0, 6, 6)).toEqual({ extra: [0], dark: [], ok: false });
    expect(boundsOf(1, 5, 6)).toEqual({ extra: [], dark: [6], ok: false });
    expect(boundsOf(1, 6, 6).ok).toBe(true);
  });
  it('a percentage and how it is written', () => {
    expect(pctOf(7, 10)).toBe(70);
    expect(pctOf(3594, 10000)).toBeCloseTo(35.94, 10);
    expect(pctTxt(35.94)).toBe('35,94');
    expect(pctOf(0, 0)).toBe(0);
  });
  it('the tubes’ scale stands above twice the expected count and the tallest tube', () => {
    for (const [e, t] of [
      [50, 55],
      [50, 88],
      [230, 238],
      [330, 337],
      [5, 9],
      [150, 155],
    ]) {
      const top = topOf(e, t);
      expect(top).toBeGreaterThanOrEqual(2 * e);
      expect(top).toBeGreaterThanOrEqual(t);
    }
  });
  it('a balanced die’s tallies when the design gives none keep their sum', () => {
    for (const [n, f] of [
      [763, 7],
      [480, 6],
      [600, 6],
      [3000, 6],
    ]) {
      const t = spreadOf(n, f);
      expect(sumOf(t)).toBe(n);
      expect(t.length).toBe(f);
      expect(gapOf(t, n / f)).toBeLessThan(n / f / 2);
    }
  });
});

describe('where the pieces stand', () => {
  it('the ribbon: a number’s place and back', () => {
    for (let n = 0; n <= RIB.max; n += 1) expect(ribAt(ribX(n))).toBe(n);
  });
  it('the whiteboard: a percentage’s place and back; its rows inside the board', () => {
    for (const p of [0, 16, 36, 52, 100]) expect(pctAt(pctX(p))).toBe(p);
    expect(rowY(7)).toBeLessThan(540);
    expect(STRIPS.x1).toBeLessThanOrEqual(944);
  });
  it('the tubes: a count’s height and back', () => {
    for (const v of [0, 50, 75, 100]) expect(valAt(valY(v, 100), 100)).toBe(v);
  });
  it('every piece stands inside the scene', () => {
    const pts = [
      ...[0, 1, 2, 3, 4, 5].map(bundleAt),
      BAG,
      OUT,
      ...[0, 1, 2].map(DIE_HOME),
      [PILE.x + PILE.w, PILE.y + PILE.h],
      [LEVER.x + LEVER.w, LEVER.y + LEVER.h],
      [WHEEL.cx + WHEEL.r, WHEEL.cy + WHEEL.r],
      [TRAYS.redo.x + TRAYS.redo.w, TRAYS.redo.y + TRAYS.redo.h],
      [TUBES.x0 + 12 * TUBES.pitch, TUBES.bottom + 22],
    ];
    for (const [x, y] of pts) {
      expect(x).toBeGreaterThanOrEqual(0);
      expect(x).toBeLessThanOrEqual(W);
      expect(y).toBeGreaterThanOrEqual(0);
      expect(y).toBeLessThanOrEqual(H);
    }
  });
  it('twelve tubes stay left of the trays', () => {
    expect(TUBES.x0 + 11 * TUBES.pitch + TUBES.w).toBeLessThan(TRAYS.kit.x);
  });
  it('the drawings answer the hand where they must', () => {
    expect(bagSvg()).toMatch(/data-fb-bag/);
    expect(wheelSvg({ parts: 6, tap: true })).toMatch(/data-fb-part="5"/);
    expect(boardSvg({ rows: [{ label: '10', dot: 50 }], flag: 30, flagRow: 0 })).toMatch(/data-fb-handle="flag"/);
    expect(tubesSvg({ tally: [1, 2], top: 10, names: ['1', '2'], band: 5, bandLive: true })).toMatch(
      /data-fb-handle="band"/,
    );
  });
});

describe('the fiche’s benches', () => {
  const outside = (s) =>
    String(s)
      .split(/\$[^$]*\$/)
      .join('');
  const typeset = (spec) => {
    const d = spec.draw({ ...spec.first, ...(spec.settle?.(spec.first) ?? {}) });
    for (const s of [spec.tag, ...spec.quests.map((q) => q.ask), ...spec.cases.map((c) => c.label), ...d.lines])
      expect(outside(s), s).not.toMatch(/ [:;!?»]|« /);
  };

  it('simuler: the orange draws are those ≤ k; a 0 falls on no part', () => {
    // another way: the same seeded draws, counted by hand
    const v = { lo: 0, parts: 6, k: 2, n: 600 };
    const { hits, none } = orangeOf(v);
    expect(hits + none).toBeLessThanOrEqual(600);
    expect(none).toBeGreaterThan(0);
    expect(orangeOf({ ...v, lo: 1 }).none).toBe(0);
    expect(orangeOf({ lo: 1, parts: 12, k: 12, n: 300 }).hits).toBe(300);
    const S = benchOf({ kind: 'simuler', parts: 12, k: 5 });
    typeset(S);
    proveBench(
      S,
      [
        { parts: 3, k: 2 },
        { parts: 2, k: 1 },
      ],
      [{ n: 10000 }, { lo: 0, parts: 6, k: 1, n: 100 }, { parts: 12, k: 0, n: 100 }],
    );
    expect(S.press.part({ k: 5 }, '2').k).toBe(3);
  });
  it('stabiliser: 10 000 draws settle near k ÷ N; the rows grow ×10', () => {
    const g = goldAt({ tokens: 25, k: 9 }, 10000);
    expect(Math.abs(g / 10000 - 0.36)).toBeLessThan(0.02);
    expect(goldAt({ tokens: 25, k: 0 }, 1000)).toBe(0);
    expect(goldAt({ tokens: 25, k: 25 }, 1000)).toBe(1000);
    const S = benchOf({ kind: 'stabiliser', tokens: 25, k: 9 });
    typeset(S);
    proveBench(
      S,
      [
        { tokens: 20, k: 5 },
        { tokens: 10, k: 3 },
      ],
      [{ rows: 4 }, { tokens: 50, k: 50, rows: 4 }, { tokens: 2, k: 0 }],
    );
    expect(S.press.more({ rows: 4 }).rows).toBe(4);
  });
  it('juger: a balanced die stays near n ÷ f; a hollow betrays itself on many throws', () => {
    const t = dieTally({ faces: 6, throws: 3000, hollow: false });
    expect(sumOf(t)).toBe(3000);
    expect(gapOf(t, 500)).toBeLessThan(100);
    const h = dieTally({ faces: 6, throws: 3000, hollow: true });
    expect(sumOf(h)).toBe(3000);
    expect(h[5]).toBeGreaterThan(700); // 1,8 ÷ 6,8 of 3 000 ≈ 794
    const S = benchOf({ kind: 'juger', faces: 6, throws: 300 });
    typeset(S);
    proveBench(
      S,
      [{ throws: 450 }, { hollow: true, throws: 3000 }],
      [
        { faces: 12, throws: 12 },
        { faces: 4, throws: 3000, hollow: true },
      ],
    );
  });
});
