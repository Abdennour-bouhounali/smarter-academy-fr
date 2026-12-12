// « La chocolaterie »: the geometry its drawings stand on (exact levels, fills and cuts, re-computed here by integration
// and by hand), its pale decor, and the proof of its four benches.
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import {
  FRACTION,
  GUITAR,
  H,
  MH,
  MOULD,
  TUBE,
  W,
  clipAt,
  cutStack,
  fillOf,
  jointsOf,
  kOf,
  mouldOf,
  roomDecor,
  stackH,
  stackK,
  tubeY,
  volBelow,
  wireAt,
  wireY,
} from './field';
import { benchOf } from './labs';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('chocolate-workshop: the box and the decor', () => {
  it('one box for every place, a pale wall (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    const fill = roomDecor().match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
    expect(lightness(fill)).toBeGreaterThan(90);
  });
});

describe('chocolate-workshop: the moulds', () => {
  it('cone 1/3, half-ball 2/3, ball 4/3 of the cylinder of radius r and height r — for every r', () => {
    for (const r of [1, 1.5, 4, 7.5]) {
      expect(FRACTION.cone(r)).toBeCloseTo(1 / 3, 9);
      expect(FRACTION.dome(r)).toBeCloseTo(2 / 3, 9);
      expect(FRACTION.ball(r)).toBeCloseTo(4 / 3, 9);
    }
  });
  it('the levels drawn: a third, two thirds of the cylinder’s height, on the table', () => {
    expect(MH).toBe(MOULD.k * MOULD.r);
    expect(MOULD.base - MH).toBeGreaterThan(300);
  });
  it('the integrated volume agrees with the exact one (cone, dome, ball, holes, frustum)', () => {
    const cases = [
      [{ kind: 'cyl', r: 2, h: 10 }, 40 * Math.PI],
      [{ kind: 'cone', r: 4, h: 4.5 }, 24 * Math.PI],
      [{ kind: 'coneDown', r: 4, h: 6 }, 32 * Math.PI],
      [{ kind: 'dome', r: 1.5 }, 2.25 * Math.PI],
      [{ kind: 'domeDown', r: 1.5 }, 2.25 * Math.PI],
      [{ kind: 'ball', r: 1.5 }, 4.5 * Math.PI],
      [{ kind: 'pave', w: 5, d: 4, h: 3 }, 60],
      [{ kind: 'pyr', w: 3, d: 3, h: 4 }, 12],
      [{ kind: 'frustum', r: 1.5, r2: 2.5, h: 4 }, ((1.5 ** 2 + 1.5 * 2.5 + 2.5 ** 2) * 4 * Math.PI) / 3],
      [{ kind: 'cyl', r: 4, h: 6, hole: { kind: 'coneDown', r: 4, h: 6, from: 0 } }, 64 * Math.PI],
      [{ kind: 'pave', w: 8, d: 8, h: 3, hole: { kind: 'domeDown', r: 1.5, from: 1.5, n: 4 } }, 192 - 9 * Math.PI],
    ];
    for (const [s, v] of cases) {
      const { k, c } = kOf(s);
      expect(k * Math.PI + c, s.kind).toBeCloseTo(v, 7);
      expect(volBelow([s], stackH([s])), s.kind).toBeCloseTo(v, 6);
    }
  });
  it('a pour stands where its volume says: 40π in the tower stops at the joint, 44π fills it', () => {
    const tour = [
      { kind: 'cyl', r: 2, h: 10 },
      { kind: 'cone', r: 2, h: 3 },
    ];
    expect(stackK(tour)).toEqual({ k: 44, c: 0 });
    expect(fillOf(tour, 40 * Math.PI).z).toBeCloseTo(10, 6);
    const full = fillOf(tour, 44 * Math.PI);
    expect(full.z).toBe(13);
    expect(full.over).toBeCloseTo(0, 6);
    expect(fillOf(tour, 50 * Math.PI).over).toBeCloseTo(6 * Math.PI, 6);
    // the pot: 128π spills 64π
    const pot = [{ kind: 'cyl', r: 4, h: 6, hole: { kind: 'coneDown', r: 4, h: 6, from: 0 } }];
    expect(fillOf(pot, 128 * Math.PI).over).toBeCloseTo(64 * Math.PI, 5);
  });
});

describe('chocolate-workshop: the tube and the guitar', () => {
  it('the tube: 0 at the bottom, 200 cm³ at its top; the clip snaps to units, or tenths', () => {
    expect(tubeY(0)).toBe(TUBE.y0);
    expect(tubeY(TUBE.max)).toBeCloseTo(TUBE.y1, 6);
    expect(clipAt(tubeY(75.4))).toBe(75);
    expect(clipAt(tubeY(75.4), 0.1)).toBe(75.4);
    expect(clipAt(TUBE.y1 - 50)).toBe(200);
  });
  it('the wire snaps every 0,5 cm inside the piece; a cut at a joint gives two whole solids', () => {
    expect(wireAt(wireY(10.2), 13)).toBe(10);
    expect(wireAt(GUITAR.base, 13)).toBe(0.5);
    const donjon = [
      { kind: 'pave', w: 6, d: 6, h: 2 },
      { kind: 'cyl', r: 2, h: 10 },
      { kind: 'cone', r: 2, h: 3 },
    ];
    expect(jointsOf(donjon)).toEqual([2, 12]);
    const at = cutStack(donjon, 2);
    expect(at.atJoint).toBe(true);
    expect(at.lower.map((s) => s.kind)).toEqual(['pave']);
    expect(at.upper.map((s) => s.kind)).toEqual(['cyl', 'cone']);
    const off = cutStack(donjon, 7);
    expect(off.atJoint).toBe(false);
    expect(off.upper[0].part).toBe('high');
    expect(mouldOf({ kind: 'coneDown' })).toBe('cone');
    expect(mouldOf({ kind: 'frustum' })).toBe(null);
  });
});

describe('chocolate-workshop: the benches', () => {
  it('boule: the rim pulled, the cylinders beside', () => {
    const S = benchOf({ kind: 'boule', first: 1.5 });
    expect(S.draw(S.first).formula).toContain('4{,}5\\pi');
    expect(S.draw({ r: 4.5 }).formula).toContain('121{,}5\\pi');
    proveBench(S, [{ r: 4.5 }, { r: 3 }], [{ r: 0.5 }, { r: 15 }]);
  });
  it('exacte: the label to the unit or the tenth', () => {
    const S = benchOf({ kind: 'exacte', first: 24 });
    expect(S.draw(S.first).formula).toContain('75');
    expect(S.draw({ k: 24, c: 75, d: 1 }).formula).toContain('75{,}4');
    expect(S.draw({ k: 36, c: 0, d: 0 }).formula).toContain('113');
    proveBench(S, [{ k: 32 }, { k: 10, c: 31.4 }], [{ k: 0 }, { k: 63, c: 200, d: 1 }]);
  });
  it('decomposer: the wire on a piece, the cut', () => {
    const S = benchOf({ kind: 'decomposer', first: 'tour' });
    expect(S.draw({ p: 'tour', c: 10, cut: 1 }).tone).toBe('ok');
    expect(S.draw({ p: 'tour', c: 6, cut: 1 }).tone).toBe('no');
    proveBench(
      S,
      [
        { c: 10, cut: 1 },
        { p: 'donjon', c: 12, cut: 1 },
      ],
      [
        { p: 'gobelet', cut: 1 },
        { p: 'pot', c: 3, cut: 1 },
      ],
    );
  });
  it('assemblage: + or −, the tower stretched', () => {
    const S = benchOf({ kind: 'assemblage', first: 'tour' });
    expect(S.draw(S.first).formula).toContain('44\\pi');
    expect(S.draw({ p: 'tour', h: 13 }).formula).toContain('56\\pi');
    proveBench(S, [{ h: 13 }, { p: 'pot' }], [{ h: 1 }, { h: 15 }, { p: 'coffret' }, { p: 'bloc' }]);
  });
});
