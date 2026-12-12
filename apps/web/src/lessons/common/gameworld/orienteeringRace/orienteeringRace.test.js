// « La course d'orientation » — the world's own checks: each map is drawn from its lengths (what it writes is what it
// draws), the half-turn lands the tracing paper on the alleys, [EF] is parallel to [AB], everything stays on the scene
// and under the formula band, the decor is pale, a ratio is read exactly, and each window's bench holds.
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import { STORY } from '../../../college/3e/espace_geometrie/thales-et-triangles-semblables/thales-configuration-papillon/world/story';
import {
  H,
  LAYOUT,
  PX,
  TAPE_RANGE,
  W,
  alongOf,
  angleAt,
  dist,
  halfTurn,
  mapOf,
  parkSvg,
  sideMap,
  sub,
} from './field';
import { benchOf } from './labs';
import { ratioOf, sameRatio, tOn } from './places/common';

const cross = (u, v) => u[0] * v[1] - u[1] * v[0];
/** The formula band at the top of the scene (its formula line, 92 units high): nothing of a map stands above it. */
const BAND = 92;
const inside = (p, pad = 10) => p[0] > pad && p[0] < W - pad && p[1] > BAND && p[1] < H - pad;
const set = (id) => STORY.places.find((p) => p.id === id).set;

describe('the maps are drawn from their lengths', () => {
  for (const id of ['kiosque', 'chene', 'prairie']) {
    it(`${id}: OA, OB, AB, OE, OF, EF at the scale; A, O, E aligned; (AB) ∥ (EF); all on the scene`, () => {
      const L = set(id).map;
      const m = mapOf(id, L);
      const px = m.px;
      expect(px).toBe(LAYOUT[id].px ?? PX);
      for (const [p, q, len] of [
        [m.O, m.A, L.OA],
        [m.O, m.B, L.OB],
        [m.A, m.B, L.AB],
        [m.O, m.E, L.OE],
        [m.O, m.F, L.OF],
        [m.E, m.F, L.EF],
      ])
        expect(dist(p, q) / px).toBeCloseTo(len, 6);
      expect(cross(sub(m.A, m.O), sub(m.E, m.O))).toBeCloseTo(0, 6);
      expect(cross(sub(m.B, m.O), sub(m.F, m.O))).toBeCloseTo(0, 6);
      expect(cross(sub(m.B, m.A), sub(m.F, m.E))).toBeCloseTo(0, 6);
      for (const p of [m.O, m.A, m.B, m.E, m.F]) expect(inside(p), `${id} ${p}`).toBe(true);
    });
  }
  it('the half-turn about O lands A′ on the alley of E and B′ on the alley of F, [A′B′] along [EF]', () => {
    const m = mapOf('kiosque', set('kiosque').map);
    const A2 = halfTurn(m.A, m.O);
    const B2 = halfTurn(m.B, m.O);
    expect(cross(sub(A2, m.O), sub(m.E, m.O))).toBeCloseTo(0, 6);
    expect(tOn(A2, m.O, m.E)).toBeGreaterThan(0);
    expect(cross(sub(B2, m.O), sub(m.F, m.O))).toBeCloseTo(0, 6);
    expect(cross(sub(B2, A2), sub(m.F, m.E))).toBeCloseTo(0, 6);
    // the paper covers 0,4 of each length
    expect(dist(m.O, A2) / dist(m.O, m.E)).toBeCloseTo(0.4, 9);
    expect(dist(A2, B2) / dist(m.E, m.F)).toBeCloseTo(0.4, 9);
  });
  it('the 6e’s balises, the oak’s start tape and the secondary maps stay on the scene', () => {
    const k = mapOf('kiosque', set('kiosque').map);
    const B = set('kiosque').balises;
    for (const p of [
      alongOf(k, 'a', -B.a.far),
      alongOf(k, 'b', -B.b.far),
      alongOf(k, 'a', -set('kiosque').hazel.OC),
      alongOf(k, 'b', -set('kiosque').hazel.OD),
    ])
      expect(inside(p), String(p)).toBe(true);
    const c = mapOf('chene', set('chene').map);
    const ratio = c.px;
    for (const s of TAPE_RANGE) {
      const M = alongOf(c, 'a', -s);
      const N = alongOf(c, 'b', (-s * set('chene').map.OF) / set('chene').map.OE);
      expect(inside(M), `M ${s}`).toBe(true);
      expect(inside(N), `N ${s}`).toBe(true);
    }
    expect(ratio).toBeGreaterThan(3);
    for (const c2 of set('kiosque').predict) {
      const bm = sideMap({ O: [500, 380], rayA: 200, turn: -1, OA: c2.IK, OB: c2.IL, OE: c2.IP, OF: c2.IQ });
      for (const p of [bm.A, bm.B, bm.E, bm.F]) expect(inside(p), JSON.stringify(c2)).toBe(true);
      expect(cross(sub(bm.B, bm.A), sub(bm.F, bm.E))).toBeCloseTo(0, 6);
    }
  });
  it('the meadow’s other maps (the thicket, the predictions, the wood) fill the scene, at their scale, inside it', () => {
    const P = set('prairie').post;
    const OP = P.KP - P.OK;
    const maps = [sideMap({ O: [480, 390], rayA: 205, turn: 1, OA: P.OK, OB: P.OL, AB: P.KL, OE: OP, OF: P.OQ })];
    for (const c of set('prairie').predict)
      maps.push(
        sideMap({
          O: [480, 390],
          rayA: 200,
          turn: 1,
          OA: c.OR,
          OB: c.OR,
          angle: angleAt(c.OR, c.OR, c.RS),
          OE: c.OU,
          OF: c.OU,
        }),
      );
    const Wd = set('prairie').wood;
    const OK = (Wd.OG * Wd.KL) / Wd.GH;
    maps.push(
      sideMap({
        O: [480, 390],
        rayA: 205,
        turn: 1,
        OA: Wd.OG,
        OB: Wd.OH,
        AB: Wd.GH,
        OE: OK,
        OF: (Wd.OH * Wd.KL) / Wd.GH,
      }),
    );
    for (const m of maps) {
      expect(dist(m.A, m.E)).toBeGreaterThan(260);
      for (const p of [m.O, m.A, m.B, m.E, m.F]) expect(inside(p), String(p)).toBe(true);
      expect(cross(sub(m.B, m.A), sub(m.F, m.E))).toBeCloseTo(0, 6);
    }
  });
  it('the decor is pale: no dark fill in the park', () => {
    const fills = [...parkSvg(0).matchAll(/fill="#([0-9a-f]{6})"/g)].map((m) => m[1]);
    for (const f of fills) {
      const [r, g, b] = [0, 2, 4].map((i) => parseInt(f.slice(i, i + 2), 16));
      expect((r + g + b) / 3, f).toBeGreaterThan(200);
    }
  });
});

describe('a ratio is read exactly', () => {
  it('a decimal or a fraction, in lowest terms', () => {
    expect(ratioOf('0,4')).toEqual([2, 5]);
    expect(ratioOf('0.4')).toEqual([2, 5]);
    expect(ratioOf('2/5')).toEqual([2, 5]);
    expect(ratioOf(' 36 / 90 ')).toEqual([2, 5]);
    expect(ratioOf('2,5')).toEqual([5, 2]);
    expect(ratioOf('')).toBeNull();
    expect(ratioOf('3/0')).toBeNull();
    expect(ratioOf('a')).toBeNull();
    expect(sameRatio(ratioOf('0,40'), 36, 90)).toBe(true);
    expect(sameRatio(ratioOf('0,41'), 36, 90)).toBe(false);
  });
});

describe('the benches of the windows', () => {
  it('le calque: E at 72 after the half-turn; EF = 50', () => {
    proveBench(
      benchOf(STORY.windows.papillon.lab),
      [{ oe: 72, turned: true }, { oe: 60 }],
      [{ oe: 12 }, { oe: 120, turned: true }],
    );
  });
  it('le ruban: 20 m beyond the oak; 40 m on each side; nothing at the oak', () => {
    proveBench(benchOf(STORY.windows.partenaire.lab), [{ s: -20 }, { s: -40 }], [{ s: 0 }, { s: -60 }, { s: 76 }]);
  });
  it('la roue: OE = 119 for 70 m; two triangles of one size', () => {
    proveBench(
      benchOf(STORY.windows['calcul-depuis-le-sommet'].lab),
      [{ oe: 119 }, { oa: 50, oe: 50 }],
      [
        { oa: 20, oe: 160 },
        { oa: 80, oe: 20 },
        { oa: 68, oe: 153 },
      ],
    );
  });
});
