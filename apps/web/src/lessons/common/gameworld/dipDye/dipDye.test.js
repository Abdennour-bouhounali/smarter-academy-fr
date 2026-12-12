// « Le totem au trempé »: the scene box and the pale decors (A2), the maths of the places — the clipper that cuts a
// solid by the paint's level, the ball's circle, the point's trace, the poster's section — re-computed by an oracle of
// the test's own (elementary trigonometry, Pythagoras, Thales, cavalier drawing written out), and the benches.
import { describe, expect, it } from 'vitest';
import {
  BAC,
  EMAIL,
  H,
  POSTER,
  ROD,
  W,
  amOf,
  anOf,
  ballCut,
  bacDecor,
  coneDown,
  cylinder,
  drawnLength,
  emailDecor,
  lyingChord,
  meetAngle,
  onCorner,
  pave,
  pointCut,
  pointesDecor,
  poster,
  posterSection,
  pyramidDown,
  rectOf,
  rodDepth,
  sectionOf,
  shapeOf,
  sidesOf,
  solidSvg,
  texN,
  tipped,
  tippedWidth,
  totemDecor,
  txtN,
} from './field';
import { bacTrace, benchOf } from './labs';
import { proveBench } from '../../../../test/benchProof';

const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
const close = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;
const deg = (x) => (x * Math.PI) / 180;

/** The oracle's tipped width: a pavé a × c (side profile) turned θ about its corner, cut at the height d. */
function oracleWidth(a, c, th, d) {
  const [s, co] = [Math.sin(deg(th)), Math.cos(deg(th))];
  // the profile's two lower sides rise from the hinge: along the a side (slope s / co) and along the c side
  if (th === 0) return d <= c ? a : 0;
  if (th === 90) return d <= a ? c : 0;
  const right = d <= a * s ? d / Math.tan(deg(th)) : a * co - (d - a * s) * Math.tan(deg(th));
  const left = d <= c * co ? d * Math.tan(deg(th)) : c * s - (d - c * co) / Math.tan(deg(th));
  return right + left;
}

describe('dip-dye: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [bacDecor(), emailDecor(), pointesDecor(), totemDecor()]) {
      const fill = decor.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(fill), fill).toBeGreaterThan(90);
    }
  });
  it('numbers are written the French way', () => {
    expect(txtN(3.464)).toBe('3,46');
    expect(texN(10.95)).toBe('10{,}95');
    expect(txtN(11)).toBe('11');
  });
});

describe('dip-dye: le bac — the clipper against the oracle', () => {
  it('the pavé flat, standing, on its 11 × 5 face: the face under the paint', () => {
    for (const d of [1, 2, 4]) expect(rectOf(sectionOf(pave(11, 7, 5), d))).toEqual([7, 11]);
    expect(rectOf(sectionOf(pave(7, 5, 11), 2))).toEqual([5, 7]);
    expect(rectOf(sectionOf(pave(11, 5, 7), 3))).toEqual([5, 11]);
  });
  it('tipped about its 7 cm edge: always a side of 7, the other the oracle’s', () => {
    for (const th of [5, 10, 20, 30, 45, 60, 75, 85])
      for (const d of [0.5, 1, 2, 3]) {
        const r = rectOf(sectionOf(tipped(pave(11, 7, 5), th), d));
        const w = oracleWidth(11, 5, th, d);
        expect(r, `${th}° ${d}`).not.toBeNull();
        expect(
          r.some((x) => close(x, 7)),
          `${th}° ${d}`,
        ).toBe(true);
        expect(
          r.some((x) => close(x, w, 1e-6)),
          `${th}° ${d}`,
        ).toBe(true);
        expect(close(tippedWidth(11, 5, th, d), w, 1e-6), `${th}° ${d}`).toBe(true);
      }
  });
  it('the square trace: tan = 3/4, dipped 3,36, marks at 5,6 and 4,2', () => {
    const th = (Math.atan2(3, 4) * 180) / Math.PI;
    const P = sectionOf(tipped(pave(11, 7, 5), th), 3.36);
    expect(shapeOf(P)).toBe('carré');
    expect(rectOf(P).every((x) => close(x, 7))).toBe(true);
    // the marks: along the 11 side d / sin, along the 5 side d / cos
    expect(close(3.36 / 0.6, 5.6)).toBe(true);
    expect(close(3.36 / 0.8, 4.2)).toBe(true);
    // the clamp's step there: 0,8 mm of depth moves the mark on the 5 cm side by 1 mm
    expect(close(42 * 0.08, 3.36)).toBe(true);
  });
  it('the cube: on an edge, by its middle, a rectangle 4 × 4√2 ; by a corner, a triangle', () => {
    const r = rectOf(sectionOf(tipped(pave(4, 4, 4), 45), 2 * Math.SQRT2));
    expect(close(r[0], 4)).toBe(true);
    expect(close(r[1], Math.sqrt(32))).toBe(true);
    const T = sectionOf(onCorner(pave(4, 4, 4)), 1);
    expect(T.length).toBe(3);
    // the corner's three edges meet the plane at 1 / cos(54,7°) = √3 from the corner: sides √3 × √2 = √6
    for (const s of sidesOf(T)) expect(close(s, Math.sqrt(6), 1e-6)).toBe(true);
  });
  it('the cylinder: upright a disc of 4, lying a chord of the oracle', () => {
    for (const d of [0.5, 1, 2, 3]) {
      const own = 2 * Math.sqrt(4 - (2 - d) ** 2);
      expect(close(lyingChord(2, d), own)).toBe(true);
    }
    expect(close(lyingChord(2, 1), Math.sqrt(12))).toBe(true);
    // the 48-gon of the drawing is close to the true chord
    const P = sectionOf(cylinder(2, 10, true), 2);
    expect(Math.abs(rectOf(P)[0] - 4)).toBeLessThan(0.01);
    const up = sectionOf(tipped(cylinder(2, 10, true), 90), 7);
    expect(up.length).toBeGreaterThan(20);
  });
  it('the bench’s traces are the place’s', () => {
    expect(bacTrace({ solid: 'pave', t: 0, d: 2 }).sides).toEqual([7, 11]);
    expect(bacTrace({ solid: 'pave', t: 45, d: 3.5 }).shape).toBe('carré');
    expect(bacTrace({ solid: 'cyl', t: 90, d: 2 }).shape).toBe('disque');
    expect(close(bacTrace({ solid: 'cyl', t: 0, d: 1 }).sides[1], Math.sqrt(12))).toBe(true);
  });
  it('a solid drawn dipped: what is under the paint and what is over it', () => {
    const d = solidSvg(pave(11, 7, 5), BAC.o, BAC.s, { cut: 2, ring: 2 });
    expect(d.below).toMatch(/dy-edge/);
    expect(d.above).toMatch(/dy-ring/);
    expect(solidSvg(pave(11, 7, 5), BAC.o, BAC.s).whole).toMatch(/is-hidden/);
  });
});

describe('dip-dye: l’émaillage — the circle of the ball', () => {
  it('r² = R² − OH², by the oracle’s Pythagoras', () => {
    const own = (R, d) => Math.sqrt(R * R - (R - d) ** 2);
    for (const [R, d, r] of [
      [10, 4, 8],
      [10, 16, 8],
      [10, 10, 10],
      [12.5, 9, 12],
      [8.5, 4.5, 7.5],
      [34, 18, 30],
    ]) {
      expect(close(ballCut(R, d).r, r), `${R} ${d}`).toBe(true);
      expect(close(own(R, d), r), `${R} ${d}`).toBe(true);
    }
    expect(close(ballCut(10, 8).r, Math.sqrt(96))).toBe(true);
    expect(txtN(ballCut(10, 8).r)).toBe('9,8');
    expect(close(ballCut(10, 15).r, Math.sqrt(75))).toBe(true);
    expect(txtN(Math.sqrt(10 * 10 - 4 * 4))).toBe('9,17');
  });
  it('M meets the glaze where the circle does; the rod reaches every depth asked', () => {
    const a = meetAngle(10, 4);
    expect(close(10 * Math.cos(deg(a)), 8)).toBe(true);
    expect(meetAngle(10, 10)).toBe(0);
    for (const d of [4, 8, 10, 15, 16]) expect(rodDepth(ROD.y0 + d * ROD.s)).toBe(d);
    // the ball dipped the most still fits in the bucket
    expect(EMAIL.gy + ROD.max * EMAIL.s).toBeLessThan(EMAIL.bucket.y1);
    // the biggest ball (12,5 cm), raised 3 cm above the glaze, stays on the screen and in the bucket's width
    expect(EMAIL.gy - (12.5 + 3 + 12.5) * EMAIL.s).toBeGreaterThan(0);
    expect(2 * 12.5 * EMAIL.s).toBeLessThan(EMAIL.bucket.x1 - EMAIL.bucket.x0 - 16);
  });
});

describe('dip-dye: les pointes — the trace, a reduction', () => {
  it('side = a × t / h (Thales) and the clipper agrees', () => {
    for (const [a, h, t, side] of [
      [8, 12, 6, 4],
      [8, 12, 3, 2],
      [8, 12, 9, 6],
      [7.5, 10, 4, 3],
      [15, 25, 10, 6],
      [12, 18, 6, 4],
    ]) {
      expect(close(pointCut(a, h, t).side, side), `${a} ${h} ${t}`).toBe(true);
      const r = rectOf(sectionOf(pyramidDown(a, h), t));
      expect(
        r.every((x) => close(x, side)),
        `${a} ${h} ${t}`,
      ).toBe(true);
    }
    // the cone: the radius by the same ratio; the clipper's polygon is round about it
    expect(close(pointCut(4.8, 7.2, 2.4).side, 1.6)).toBe(true);
    expect(close(pointCut(4.5, 10.5, 7).side, 3)).toBe(true);
    const P = sectionOf(coneDown(4.8, 7.2), 2.4);
    for (const p of P) expect(Math.abs(Math.hypot(p[0] - 4.8, p[1] - 4.8) - 1.6)).toBeLessThan(0.01);
  });
  it('a half height is a quarter of the base: four traces cover it', () => {
    const s = pointCut(8, 12, 6).side;
    expect((8 / s) ** 2).toBe(4);
    expect((8 / pointCut(8, 12, 3).side) ** 2).toBe(16);
  });
});

describe('dip-dye: l’affiche — the section drawn in cavalier', () => {
  it('MN by Pythagoras; the drawn [MN] is shorter', () => {
    expect(posterSection(8, 6).mn).toBe(10);
    expect(close(posterSection(8, 8).mn, Math.sqrt(128))).toBe(true);
    expect(close(posterSection(10, 8).mn, Math.sqrt(164))).toBe(true);
    // the oracle's drawing: the receding edge halved at 45°
    const dx = 0.5 * 8 * Math.SQRT1_2;
    const dy = 6 - 0.5 * 8 * Math.SQRT1_2;
    expect(close(drawnLength([0, 8, 0], [0, 0, 6]), Math.hypot(dx, dy), 1e-6)).toBe(true);
    expect(txtN(drawnLength([0, 8, 0], [0, 0, 6]), 1)).toBe('4,2');
  });
  it('the pointer along [AD] and [AE] gives true lengths; past D is told', () => {
    const at = (am) => poster([0, am, 0]);
    for (const am of [0, 2, 8, 10]) expect(amOf(...at(am)).am).toBe(am);
    const far = poster([0, 16, 0]);
    expect(amOf(...far).past).toBeGreaterThan(0);
    expect(anOf(poster([0, 0, 6])[1])).toBe(6);
    expect(POSTER.AD).toBe(10);
  });
});

describe('dip-dye: the benches of the windows', () => {
  it('bac', () =>
    proveBench(
      benchOf({ kind: 'bac', first: 'flat' }),
      [
        { t: 45, d: 3.5 },
        { solid: 'cyl', t: 0, d: 2 },
      ],
      [
        { t: 90, d: 4 },
        { t: 0, d: 0.1 },
        { solid: 'cyl', t: 90, d: 4 },
      ],
    ));
  it('boule', () =>
    proveBench(
      benchOf({ kind: 'boule', first: 10 }),
      [{ d: 4 }, { d: 10 }],
      [
        { R: 4, d: 0 },
        { R: 40, d: 80 },
        { R: 10, d: 20 },
      ],
    ));
  it('pointe', () =>
    proveBench(
      benchOf({ kind: 'pointe', first: [8, 12, 6] }),
      [{ t: 3 }, { t: 9 }],
      [
        { a: 12, h: 14, t: 14 },
        { a: 1, h: 2, t: 0 },
      ],
    ));
  it('affiche', () =>
    proveBench(
      benchOf({ kind: 'affiche', first: [8, 6] }),
      [
        { am: 10, an: 8 },
        { am: 3, an: 4 },
      ],
      [
        { am: 0, an: 0 },
        { am: 10, an: 0 },
      ],
    ));
});
