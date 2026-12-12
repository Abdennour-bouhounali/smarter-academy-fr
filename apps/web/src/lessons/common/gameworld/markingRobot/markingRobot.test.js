// « Le robot traceur »: the scene box, the pale decors (A2), the programmes and what the robot paints from them (each
// number of the places re-computed from the kit's interpreter and turtle), the cut judged by what each piece does, the
// fiche's benches (proveBench).
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  CITY,
  CROSSINGS,
  DEF_CARRE,
  DEF_CASE,
  DEF_DENT,
  DEF_DENT60,
  DEF_PLOT,
  DEF_PLOT_FIXED,
  DEF_VICTOR,
  GOOD_SEAMS,
  H,
  LEON_SEAMS,
  PLOTS,
  PREDICT1,
  ROMANE,
  ROMANE_START,
  START,
  VICTOR,
  VICTOR_CALL,
  W,
  carres,
  cityLong,
  courSvg,
  frise,
  fuite,
  hookSvg,
  islandSvg,
  judgeCut,
  marelle,
  pieceRun,
  piecesOf,
  pisteSvg,
  pitchSvg,
  rosace,
  runOf,
  twinsOf,
} from './field';
import { sameDrawing } from '../kit2d/gestures/code/turtle';
import { benchOf, maskOf, seamsOf } from './labs';

const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
const O = { x: 0, y: 0, h: 0 };
const N = { x: 0, y: 0, h: 90 };

describe('the scenes', () => {
  it('kit2d’s scene box: 960 × 712', () => {
    expect([W, H]).toEqual([960, 712]);
  });
  it('the decors are PALE (A2): every fill of a shape at 80 % lightness or more', () => {
    for (const decor of [pitchSvg(), courSvg(), pisteSvg(5.95), islandSvg(), hookSvg()]) {
      const fills = [...decor.matchAll(/<(?:rect|path|ellipse|circle)[^>]*fill="(#[0-9a-f]{6})"/g)].map((m) => m[1]);
      expect(fills.length).toBeGreaterThanOrEqual(1);
      for (const f of fills) expect(lightness(f), f).toBeGreaterThanOrEqual(80);
    }
  });
  it('the opening sketch shows three crenels, never how many fit', () => {
    expect((hookSvg().match(/class="rb-line"/g) ?? []).length).toBe(12);
  });
});

describe('the city-stade', () => {
  it('the ribbon paints 38,5 m and ends on the far goal line; the 34 m pitch the same paint', () => {
    expect(CITY).toHaveLength(27);
    const r = runOf(CITY, START);
    expect([r.painted, r.end.x, r.end.y, r.end.h]).toEqual([38.5, 29, 4, 0]);
    const l = runOf(cityLong(), START);
    expect([l.painted, l.end.x]).toEqual([38.5, 34]);
  });
  it('a cut is judged by what each piece does: whole jobs, or the piece of two jobs, or a job split', () => {
    for (const g of GOOD_SEAMS) expect(judgeCut(g)).toEqual({ ok: true });
    expect(judgeCut(LEON_SEAMS).two.from).toBe(7);
    expect(judgeCut([3, 7, 12, 15, 20]).split).toBe('A');
    expect(judgeCut([]).two.from).toBe(1);
  });
  it('the pieces: the two zones are twins, four cards, five calls; Léon’s 19–24 paints 9 m', () => {
    const tw = twinsOf(piecesOf(CITY, GOOD_SEAMS[0]));
    expect([tw.cards.length, tw.calls.length]).toEqual([4, 5]);
    const leon = piecesOf(CITY, LEON_SEAMS).find((p) => p.from === 19);
    expect(pieceRun(CITY, leon, START).painted).toBe(9);
  });
  it('Romane’s zone: the same lines as the zone, other blocks; Victor’s: another rectangle of 14,5 m', () => {
    const zone = runOf(CITY.slice(20), runOf(CITY.slice(0, 20), START).end);
    const romane = runOf(ROMANE, ROMANE_START);
    expect(sameDrawing(zone.segs, romane.segs)).toBe(true);
    expect(JSON.stringify(ROMANE)).not.toBe(JSON.stringify(CITY.slice(20)));
    expect(runOf(VICTOR, START).painted).toBe(14.5);
  });
  it('the predictions: 27, 25 and 20 blocks, 2, 3 and 3 different pieces', () => {
    expect(PREDICT1.map((c) => [c.n, c.distinct])).toEqual([
      [27, 2],
      [25, 3],
      [20, 3],
    ]);
  });
});

describe('the courtyard', () => {
  const defs = { case: DEF_CASE, carré: DEF_CARRE };
  it('the marelle: eight calls of « case », 19,2 m; the target 15,6 m; the predictions 8,8, 8,4, 7', () => {
    expect(runOf(marelle(), N, defs).painted).toBe(19.2);
    expect(runOf(carres([0.7, 1.3, 1.9]), N, defs).painted).toBe(15.6);
    expect(
      [
        [0.9, 1.3],
        [0.7, 0.7, 0.7],
        [1.25, 0.5],
      ].map((s) => runOf(carres(s), N, defs).painted),
    ).toEqual([8.8, 8.4, 7]);
  });
  it('Romane’s plots: the stylo left down paints the move; fixed in the definition, both calls are fixed', () => {
    const bad = runOf(PLOTS, N, { plot: DEF_PLOT });
    const good = runOf(PLOTS, N, { plot: DEF_PLOT_FIXED });
    expect([bad.painted, good.painted]).toEqual([4.3, 3.2]);
  });
  it('Victor’s input on the angle: 2,4 m of an almost straight line, 6,4° turned in all', () => {
    const v = runOf(VICTOR_CALL, N, { carré: DEF_VICTOR });
    expect(v.painted).toBe(2.4);
    expect(v.end.h).toBe(83.6);
  });
});

describe('the bike path', () => {
  it('7 and 9 turns fill 5,95 m and 7,65 m; the rosace of 60° closes; 6 × 50° does not', () => {
    const d = { dent: DEF_DENT };
    expect(runOf(frise(7), O, d).end.x).toBe(CROSSINGS[0]);
    expect(runOf(frise(9), O, d).end.x).toBe(CROSSINGS[1]);
    expect(runOf(frise(7), O, d).painted).toBe(10.5);
    const r = runOf(rosace(60), O, d);
    expect([r.painted, r.end.x, r.end.y, r.end.h]).toEqual([21.6, 0, 0, 0]);
    expect(runOf(rosace(50), O, d).end.h).toBe(300);
  });
  it('Inès: a tooth of 60° ends 1 m from its start; her move after the loop: seven teeth on one spot', () => {
    const t = runOf([{ op: 'call', name: 'dent', args: [0.5] }], O, { dent: DEF_DENT60 });
    expect(Math.hypot(t.end.x, t.end.y)).toBeCloseTo(1, 9);
    const f = runOf(fuite(), O, { dent: DEF_DENT });
    expect([f.end.x, f.seen]).toEqual([0.85, 1.5]);
  });
});

describe('the fiche’s benches', () => {
  const outside = (s) =>
    String(s)
      .split(/\$[^$]*\$/)
      .join(' ');
  const typeset = (spec) => {
    const d = spec.draw({ ...spec.first, ...(spec.settle?.(spec.first) ?? {}) });
    for (const s of [spec.tag, ...spec.quests.map((q) => q.ask), ...spec.cases.map((c) => c.label), ...d.lines])
      expect(outside(s), s).not.toMatch(/ [:;!?»]|« /);
  };
  it('decoupe: a seam pressed opens and closes; the good cut wins, Léon’s is a case', () => {
    expect(seamsOf(maskOf([7, 12, 15, 20]))).toEqual([7, 12, 15, 20]);
    const S = benchOf({ kind: 'decoupe', first: 'city' });
    typeset(S);
    proveBench(S, [{ mask: maskOf(GOOD_SEAMS[0]) }, { mask: maskOf(LEON_SEAMS) }], [{ mask: 2 ** 26 - 1, lit: 27 }]);
    const v = S.press.seam({ mask: 0 }, '7');
    expect(seamsOf(v.mask)).toEqual([7]);
    expect(S.press.seam(v, '7').mask).toBe(0);
  });
  it('atelier: the corner sets the side; the stylo left down draws the line between the calls', () => {
    const S = benchOf({ kind: 'atelier', first: 1.3 });
    typeset(S);
    proveBench(
      S,
      [
        { calls: 1, side: 1.5 },
        { calls: 2, side: 1, up: 1 },
      ],
      [
        { side: 2.4, calls: 3, up: 0 },
        { side: 0.2, calls: 1 },
      ],
    );
    expect(S.press.up({ up: 1 }).up).toBe(0);
  });
  it('frise: the teeth fill the crossing or not; the rosace closes when m × a is a whole turn', () => {
    const S = benchOf({ kind: 'frise', first: 'dents' });
    typeset(S);
    proveBench(
      S,
      [
        { L: 7.65, g: 0.35, n: 9 },
        { m: 8, a: 45 },
      ],
      [
        { n: 20, g: 1 },
        { n: 1, g: 0, m: 12, a: 180 },
      ],
    );
    expect(S.press.more({ n: 20 }).n).toBe(20);
  });
});
