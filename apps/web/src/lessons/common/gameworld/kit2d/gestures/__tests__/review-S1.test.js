// KIT2D GESTURES — adversarial review of step S1 (geom base). Each block is a defect the review found, proved by a test
// that failed before its fix (GESTURE_LIBRARY_DESIGN.md §3.2 C3, §5.4 « Floating point », §10.1).
import { describe, expect, it } from 'vitest';
import { add as fadd, frac } from '../geom/exact';
import { typed } from '../geom/parse';
import { ruler } from '../geom/ruler';
import { linear, profile } from '../geom/scale';
import { angles, step } from '../geom/snapset';
import { circle, line, polyline, segment } from '../geom/support';

describe('R1 — straight supports: whole inputs give whole t (0.07 × 100 is not 7)', () => {
  it('segment of length 100: project and point stay whole', () => {
    const s = segment([0, 0], [100, 0]);
    for (const x of [7, 14, 29, 57]) {
      expect(s.project([x, 3]).t).toBe(x);
      expect(s.point(x)).toEqual([x, 0]);
    }
  });
  it('line along y', () => {
    const l = line([0, 0], [0, 100]);
    expect(l.project([5, 7]).t).toBe(7);
    expect(l.project([5, 57]).t).toBe(57);
  });
});

describe('R2 — linear scale: a decimal value lands on its exact place (0.7 × 40 is not 28.000000000000004)', () => {
  it('toT and the ticks a world draws', () => {
    expect(linear({ per: 40 }).toT(0.7)).toBe(28);
    const r = ruler({ support: segment([0, 0], [400, 0]), scale: linear({ per: 40 }), snap: step(0.1) });
    expect(r.ticks(0, 1).map((m) => m.at[0])).toEqual([0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40]);
  });
  it('a value with a long writing is left as it is (no false tidying)', () => {
    expect(linear({ per: 40 }).toT(1 / 3)).toBe((1 / 3) * 40);
  });
});

describe('R3 — step: a written tie goes up, as documented (1,15 → 1,2; 0,35 → 0,4)', () => {
  it('ties on a decimal step', () => {
    const s = step(0.1);
    expect(s.snap(0.35)).toBe(0.4);
    expect(s.snap(1.15)).toBe(1.2);
    expect(s.snap(0.45)).toBe(0.5);
    expect(s.snap(-0.35)).toBe(-0.3);
    expect(s.snap(-1.15)).toBe(-1.1);
  });
  it('a ruler reading a pixel that falls on a written tie (46 / 40 = 1,15)', () => {
    const r = ruler({ support: segment([0, 0], [400, 0]), scale: linear({ per: 40 }), snap: step(0.1) });
    expect(r.value([46, 0])).toBe(1.2);
  });
});

describe('R4 — profile: volume → height gives back a whole height exactly', () => {
  it('sphere and cone with its point up', () => {
    const sp = profile({ kind: 'sphere', r: 3 }, { inPi: true });
    for (const h of [1, 2, 3, 4, 5]) expect(sp.toT(sp.toV(h))).toBe(h);
    const cu = profile({ kind: 'cone', r: 3, h: 6, apex: 'up' }, { inPi: true });
    for (const h of [1, 2, 3, 4, 5]) expect(cu.toT(cu.toV(h))).toBe(h);
  });
});

describe('R5 — parse: what he types never throws and never gives an infinite value', () => {
  it('a fraction past the safe integers is refused, not thrown', () => {
    expect(() => typed('99999999999999999/2', 'fraction')).not.toThrow();
    expect(typed('99999999999999999/2', 'fraction').ok).toBe(false);
    expect(typed('1 99999999999999999/2', 'fraction').ok).toBe(false);
  });
  it('a power of ten past the floats is refused (and 10^999999999 does not build a giant string)', () => {
    expect(typed('3×10^400', 'sci').ok).toBe(false);
    expect(typed('3×10^-400', 'sci').ok).toBe(false);
    const t0 = typed('1×10^999999999', 'sci');
    expect(t0.ok).toBe(false);
    expect(typed('3,2×10^-4', 'sci').v).toBe(0.00032);
  });
  it('a number of 400 digits is refused, not read as Infinity', () => {
    const big = `1${'0'.repeat(400)}`;
    expect(typed(big, 'number').ok).toBe(false);
    expect(typed(big, 'whole').ok).toBe(false);
    expect(typed(`-${big}`, 'signed').ok).toBe(false);
    expect(typed(`${big}°`, 'angle').ok).toBe(false);
  });
  it('a whole number past the safe integers is refused (it would not read back as typed)', () => {
    expect(typed('9007199254740993', 'whole').ok).toBe(false);
    expect(typed('9007199254740991', 'whole').v).toBe(9007199254740991);
  });
});

describe('R6 — exact: a sum whose products overflow is refused, never silently wrong', () => {
  it('(3m+1)/3 − 7m/7 is 1/3 or a throw, never 8/21', () => {
    const m = 2 ** 50;
    let r;
    try {
      r = fadd(frac(3 * m + 1, 3), frac(-7 * m, 7));
    } catch {
      r = 'refused';
    }
    expect(r === 'refused' || (r.n === 1 && r.d === 3)).toBe(true);
  });
});

describe('R7 — degenerate supports fail at construction, never with NaN later', () => {
  it('a polyline whose points all coincide', () => {
    expect(() =>
      polyline(
        [
          [0, 0],
          [0, 0],
        ],
        { closed: true },
      ),
    ).toThrow();
    expect(() =>
      polyline([
        [1, 1],
        [1, 1],
        [1, 1],
      ]),
    ).toThrow();
  });
});

describe('R8 — C3 at geom level: a dial read on the tape-thinned, rounded path ends where the dense path ends', () => {
  // a seeded generator (no Math.random in tests either: the result must be the same every run)
  const lcg = (seed) => {
    let s = seed;
    return () => {
      s = (s * 1103515245 + 12345) % 2147483648;
      return s / 2147483648;
    };
  };
  const BOX = 4; // 3840 box units for a 960-wide scene
  const thin = (pts) => {
    // the tape's rule: keep a move every 24 box units (unrounded test), always keep the last; store rounded
    const out = [pts[0]];
    let last = pts[0];
    for (let i = 1; i < pts.length; i += 1) {
      const p = pts[i];
      if (Math.hypot((p[0] - last[0]) * BOX, (p[1] - last[1]) * BOX) >= 24 || i === pts.length - 1) {
        out.push(p);
        last = p;
      }
    }
    return out.map((p) => [Math.round(p[0] * BOX) / BOX, Math.round(p[1] * BOX) / BOX]);
  };
  it('a crank of radius 60 turned 3¼ turns with jitter: same turn count, same stop', () => {
    for (const seed of [1, 7, 42, 1234]) {
      const rand = lcg(seed);
      const c = [480, 356];
      const pts = [];
      let a = 0;
      while (a < 1170) {
        a += 0.5 + rand() * 2;
        const rr = 60 + (rand() - 0.5) * 10;
        pts.push([c[0] + rr * Math.cos((a * Math.PI) / 180), c[1] - rr * Math.sin((a * Math.PI) / 180)]);
      }
      pts.push(pts[pts.length - 1].map((x) => Math.round(x * BOX) / BOX)); // he releases on a tape point
      const r = ruler({ support: circle(c, 60), snap: angles({ step: 15 }) });
      const run = (ps) => ps.reduce((v, p) => r.value(p, v), 0);
      const live = run(pts);
      const replay = run(thin(pts));
      expect(replay).toBe(live);
      expect(live).toBeGreaterThan(1080);
    }
  });
});
