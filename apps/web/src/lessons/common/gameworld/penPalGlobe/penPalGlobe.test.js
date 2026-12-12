// « Le globe des correspondants »: the sphere's drawing EXACT (an oracle of the test's own: rotations written as
// matrices), the circles and the hoops, the lands under the towns, the pale decors (A2), the places' numbers and the
// benches of the fiche.
import { describe, expect, it } from 'vitest';
import {
  CIRCLES1,
  FLOOR,
  H,
  HOOPS,
  HOOK_PINS,
  PIN_A,
  PIN_B,
  SPHERE1,
  V1,
  V2,
  V3,
  W,
  arcLen,
  at,
  between,
  capC,
  cdiDecor,
  coordTex,
  globeSvg,
  greatC,
  hallDecor,
  hoopOn,
  isGreat,
  latAtRing,
  lonGap,
  meridianC,
  onLand,
  parallelC,
  parallelLen,
  pinSvg,
  ringY,
  roomDecor2,
  unproj,
  vec,
  view2,
  view3,
  wrap,
} from './field';
import { LAND } from './land110';
import { benchOf } from './labs';
import { FIL_GEOMETRY } from './places/fil';
import { proveBench } from '../../../../test/benchProof';
import {
  STORY,
  TOWNS,
} from '../../../college/3e/espace_geometrie/representer-l-espace/se-reperer-sur-une-sphere/world/story';

const near = (a, b, e = 1e-6) => Math.abs(a - b) < e;
const rad = (d) => (d * Math.PI) / 180;
// the oracle: a point of the unit sphere turned by −λ0 about the pole axis, then by e about the screen's x axis
const mul = (M, p) => M.map((row) => row[0] * p[0] + row[1] * p[1] + row[2] * p[2]);
const screenOf = (lat, lon, { lon0, e, R, cx, cy }) => {
  const p = [Math.cos(rad(lat)) * Math.cos(rad(lon)), Math.cos(rad(lat)) * Math.sin(rad(lon)), Math.sin(rad(lat))];
  const Rz = [
    [Math.cos(rad(-lon0)), -Math.sin(rad(-lon0)), 0],
    [Math.sin(rad(-lon0)), Math.cos(rad(-lon0)), 0],
    [0, 0, 1],
  ];
  // the eye lies along +X; tilting by e brings the north pole towards the eye
  const Ry = [
    [Math.cos(rad(e)), 0, Math.sin(rad(e))],
    [0, 1, 0],
    [-Math.sin(rad(e)), 0, Math.cos(rad(e))],
  ];
  const [X, Y, Z] = mul(Ry, mul(Rz, p));
  return { x: cx + R * Y, y: cy - R * Z, d: X };
};
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};

describe('pen-pal-globe: the sphere drawn exactly', () => {
  it('a point is where the rotations put it, and is read back under the hand', () => {
    for (const v of [V1, view2(-52), view3(166), view3(-150)])
      for (const [lat, lon] of [
        [0, 0],
        [60, 120],
        [-21, 55],
        [47, -71],
        [-22, 166],
        [89, 10],
      ]) {
        const a = at(lat, lon, v);
        const b = screenOf(lat, lon, v);
        expect(near(a.x, b.x) && near(a.y, b.y) && near(a.d, b.d), `${lat},${lon}`).toBe(true);
        if (a.d > 0.05) {
          const back = unproj(a.x, a.y, v);
          expect(near(back[0], lat, 1e-6) && near(wrap(back[1] - lon), 0, 1e-6), `${lat},${lon} back`).toBe(true);
        }
      }
  });
  it('the brass ring: a latitude read on it is the town under it', () => {
    for (const lon0 of [-52, 45, -56, 80]) {
      const v = view2(lon0);
      for (const lat of [5, -13, 47, 12]) {
        const q = at(lat, lon0, v);
        expect(near(q.x, v.cx)).toBe(true);
        expect(near(q.y, ringY(lat, v), 0.01)).toBe(true);
        expect(near(latAtRing(ringY(lat, v), v), lat, 0.01)).toBe(true);
      }
    }
  });
  it('the circles: great when their centre is the sphere’s; the hoops fit, stand off, or slide', () => {
    expect(isGreat(CIRCLES1.equateur)).toBe(true);
    expect(isGreat(CIRCLES1.tableau)).toBe(true);
    expect(isGreat(CIRCLES1.n60)).toBe(false);
    expect(isGreat(greatC(vec(...PIN_A), vec(...PIN_B)))).toBe(true);
    expect(isGreat(capC(vec(10, 75), 50))).toBe(false);
    const big = HOOPS.big.d / 2 / SPHERE1;
    const small = HOOPS.small.d / 2 / SPHERE1;
    expect(big).toBe(1);
    expect(small).toBe(0.5);
    expect(hoopOn(big, CIRCLES1.equateur).fit).toBe('fits');
    expect(hoopOn(big, CIRCLES1.n60).fit).toBe('off');
    expect(hoopOn(small, CIRCLES1.n60).fit).toBe('fits');
    expect(hoopOn(small, CIRCLES1.s60).fit).toBe('fits');
    // the small hoop on the equator does not pass: it rests where the sphere is as wide as it, at 60°
    const rest = hoopOn(small, CIRCLES1.equateur);
    expect(rest.fit).toBe('small');
    expect(near(rest.circle.c[2], Math.sin(rad(60)))).toBe(true);
    // every predicted circle: the hoop does what the story says
    for (const c of STORY.places[0].set.predict) {
      const C =
        c.kind === 'parallel'
          ? parallelC(c.lat)
          : c.kind === 'meridian'
            ? meridianC(c.lon)
            : c.kind === 'great'
              ? greatC(vec(...c.A), vec(...c.B))
              : capC(vec(...c.P), c.rho);
      expect(hoopOn(big, C).fit === 'fits', c.id).toBe(c.great);
    }
  });
  it('the string and the ribbon: 17,9 cm and 20,9 cm on a globe of 20 cm', () => {
    const A = vec(...PIN_A);
    const B = vec(...PIN_B);
    expect(Math.round(arcLen(SPHERE1, A, B) * 10) / 10).toBe(17.9);
    expect(Math.round(parallelLen(SPHERE1, 60, 120) * 10) / 10).toBe(20.9);
    // the reverse: the hoop turned round the red pin passes through the blue one at ONE angle (mod 180°)
    const C = FIL_GEOMETRY.turned(FIL_GEOMETRY.ALPHA_B);
    const n = C.n;
    expect(near(n[0] * B[0] + n[1] * B[1] + n[2] * B[2], 0)).toBe(true);
    expect(near(n[0] * A[0] + n[1] * A[1] + n[2] * A[2], 0)).toBe(true);
  });
  it('the floor ring: the short way across 180°', () => {
    expect(lonGap(166, -150)).toBe(44);
    expect(lonGap(166, -166)).toBe(28);
    expect(between(180, 166, -150)).toBe(true);
    expect(between(0, 166, -150)).toBe(false);
    expect(FLOOR.r).toBeGreaterThan(1);
    expect(coordTex(-21, 55)).toBe('$(21^\\circ\\,\\text{S} ; 55^\\circ\\,\\text{E})$');
  });
});

describe('pen-pal-globe: the lands and the towns', () => {
  it('the lands are Natural Earth’s outlines, light enough to ship', () => {
    expect(LAND.length).toBeGreaterThan(40);
    for (const r of LAND) expect(r.length % 2).toBe(0);
    expect(JSON.stringify(LAND).length).toBeLessThan(30000);
  });
  it('the big towns stand on land; the sea points are at sea', () => {
    for (const n of [
      'Pondichéry',
      'Dakar',
      'Québec',
      'Antananarivo',
      'Lima',
      'Le Caire',
      'Reykjavik',
      'Nairobi',
      'Kinshasa',
    ])
      expect(onLand(...TOWNS[n]), n).toBe(true);
    // the opening's point (0 ; 0), the ship, the buoy: at sea
    expect(onLand(0, 0)).toBe(false);
    expect(onLand(47, -17)).toBe(false);
    expect(onLand(30, -40)).toBe(false);
    // Basile's swapped card for Kinshasa, (15° S ; 4° E): in the sea, far from the town
    expect(onLand(-15, 4)).toBe(false);
  });
  it('the opening question’s pins: A is the letter’s point', () => {
    expect(HOOK_PINS.A).toEqual(TOWNS['Saint-Denis']);
    expect(pinSvg(...HOOK_PINS.A, V1)).toBeTypeOf('string');
  });
});

describe('pen-pal-globe: the decors are pale (A2)', () => {
  it('the walls are pale, and no piece of furniture is dark', () => {
    for (const svg of [cdiDecor(), roomDecor2(), hallDecor()]) {
      const wall = svg.match(/<rect width="960" height="712" fill="(#[0-9a-f]{6})"/)[1];
      expect(lightness(wall), wall).toBeGreaterThan(90);
      for (const [, hex] of svg.matchAll(/fill="(#[0-9a-f]{6})"/g)) expect(lightness(hex), hex).toBeGreaterThan(60);
    }
    expect(globeSvg(V2)).toContain('gb-land');
    expect([W, H]).toEqual([960, 712]);
    expect(V3.R).toBeLessThan(H / 2);
  });
});

describe('pen-pal-globe: the benches of the fiche', () => {
  it('grand: the plane slid or tilted', () => {
    const spec = benchOf({ kind: 'grand', first: [60, 0, 60, 120] });
    proveBench(
      spec,
      [
        { d: 0, tilt: 40 },
        { R: 13, d: 12 },
      ],
      [
        { R: 5, d: 4 },
        { R: 40, d: 39 },
        { d: 17.3, tilt: 90 },
      ],
    );
    expect(spec.draw(spec.first).tone).toBe('ok');
    expect(spec.draw({ R: 20, d: 17.3, tilt: 0 }).tone).toBe('no');
  });
  it('coord: a point dragged on the globe', () => {
    const spec = benchOf({ kind: 'coord', first: [5, -52] });
    proveBench(
      spec,
      [
        { lat: -20, lon: -60 },
        { lat: 30, lon: -100 },
      ],
      [
        { lat: 90, lon: 180 },
        { lat: -90, lon: -180 },
        { lat: 0, lon: 0 },
      ],
    );
    expect(spec.draw({ lat: 0, lon: 0 }).lines.join(' ')).toContain('51');
  });
  it('placer: the parallel, the meridian, the letters flipped', () => {
    const spec = benchOf({ kind: 'placer', first: [-22, 166] });
    proveBench(
      spec,
      [
        { lat: -22, lon: -166, la: undefined, lo: undefined },
        { lat: 22, lon: -14, la: undefined, lo: undefined },
      ],
      [
        { lat: 89, lon: 180, la: undefined, lo: undefined },
        { lat: -89, lon: -179, la: undefined, lo: undefined },
      ],
    );
    const s = { ...spec.first, ...spec.settle(spec.first) };
    expect(spec.press.ns(s).lat).toBe(22);
    expect(spec.press.eo(s).lon).toBe(-166);
  });
});
