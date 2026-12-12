// « Le chantier du préau » — the world's pure parts: the jigs (what each grips, when it locks, for every frame of the
// story), the build sheet's relations, the layouts (every frame, panel and truss inside its zone), the benches.
import { describe, expect, it } from 'vitest';
import { STORY } from '../../../college/3e/espace_geometrie/trigonometrie/resoudre-un-triangle-rectangle/world/story';
import { proveBench } from '../../../../test/benchProof';
import {
  FACADE,
  beamEnd,
  facadeY,
  frameAt,
  gripOf,
  jigVerdict,
  laserAngle,
  locksOf,
  montantFit,
  panelAt,
  relationsFor,
  solveTri,
  truss,
  trussAt,
} from './field';
import { benchOf, outilLocks, pieceOf, trussOf } from './labs';

const place = (id) => STORY.places.find((p) => p.id === id).set;
const G = place('gabarits');
const D = place('decoupe');
const F = place('ferme');
// the oracle's own sine (a series) and an angle by bisection
const sinO = (d) => {
  const x = (d * Math.PI) / 180;
  let [t, s] = [x, x];
  for (let n = 1; n < 20; n += 1) {
    t *= (-x * x) / (2 * n * (2 * n + 1));
    s += t;
  }
  return s;
};

describe('the jigs', () => {
  it('each jig grips the parts its quotient holds, at each corner', () => {
    expect(gripOf('pyth', '*')).toEqual(['AB', 'BC', 'AC']);
    expect(gripOf('cos', 'A')).toEqual(['A', 'AB', 'AC']);
    expect(gripOf('sin', 'A')).toEqual(['A', 'BC', 'AC']);
    expect(gripOf('tan', 'A')).toEqual(['A', 'BC', 'AB']);
    expect(gripOf('cos', 'C')).toEqual(['C', 'BC', 'AC']);
    expect(gripOf('sin', 'C')).toEqual(['C', 'AB', 'AC']);
    expect(gripOf('tan', 'C')).toEqual(['C', 'AB', 'BC']);
  });
  it('a quotient at the right angle is refused', () => {
    expect(jigVerdict('cos', 'B', ['AC', 'A'], 'BC')).toBe(null);
    expect(jigVerdict('pyth', '*', ['AC', 'AB'], 'BC').locks).toBe(true);
  });
  it('the frames of the story: what locks', () => {
    const k = (d, a) => locksOf(Object.keys(d), a);
    expect(k(G.auvent.data, 'BC')).toEqual([['pyth', '*']]);
    expect(k(G.appentis.data, 'BC')).toEqual([['sin', 'A']]);
    expect(k(G.pignon.data, 'A')).toEqual([['tan', 'A']]);
    for (const c of G.predict)
      expect(
        k(c.data, c.ask).map(([j]) => j),
        JSON.stringify(c),
      ).toContain(c.jig);
    expect(k({ A: 30, C: 60 }, 'AB')).toEqual([]);
    expect(k(G.malo.data, 'BC')).toEqual([['pyth', '*']]);
    // with the angle in C known, the cosine at C locks too (the bench's challenge)
    expect(outilLocks({ AB: 0, BC: 2, AC: 1, A: 0, C: 1 })).toEqual([['cos', 'C']]);
  });
  it('the montant fits within half a tenth; a gap, an overshoot', () => {
    const real = Math.sqrt(2.8 ** 2 - 2.5 ** 2);
    expect(montantFit(1.3, real)).toBe('fits');
    expect(montantFit(0.3, real)).toBe('gap');
    expect(montantFit(1.6, real)).toBe('over');
    expect(montantFit(1.2, real)).toBe('gap');
  });
});

describe('the build sheet', () => {
  it('a solved triangle from any two data', () => {
    const t = solveTri({ AC: 300, A: 18 });
    expect(t.BC).toBeCloseTo(300 * sinO(18), 9);
    expect(t.C).toBeCloseTo(72, 9);
    expect(solveTri({ AB: 180, BC: 80 }).AC).toBeCloseTo(Math.sqrt(180 ** 2 + 80 ** 2), 9);
  });
  it('the relations: valid, not yet (what is missing), and one with the roles exchanged', () => {
    const r = relationsFor('BC', { AC: 300, A: 18 });
    expect(r.valid.map((x) => x.id)).toEqual(['sinA']);
    expect(Math.round(r.valid[0].value)).toBe(93);
    expect(r.off.find((x) => x.id === 'pyth').missing).toBe('AB');
    expect(Math.round(r.wrong.value)).toBe(285); // Malo's cosine
    expect(r.wrong.family).toBe('role');
    const g2 = relationsFor('AC', { AB: 180, BC: 80 });
    expect(g2.valid.map((x) => x.id)).toEqual(['pyth']);
    expect(Math.round(g2.valid[0].value)).toBe(197);
    expect(g2.wrong.value).toBe(260);
    const ang = relationsFor('A', { AB: 180, BC: 80, AC: 197 });
    expect(ang.valid.map((x) => x.id).sort()).toEqual(['cosA', 'sinA', 'tanA']);
    for (const v of ang.valid) expect(Math.round(v.value)).toBe(24);
    // the trap: from the rounded montant, Pythagoras cuts 111 cm, the data 112 cm
    expect(Math.round(relationsFor('AB', { AC: 190, BC: D.trap.BC }).valid[0].value)).toBe(D.trap.malo);
    expect(Math.round(relationsFor('AB', { AC: 190, A: 54 }).valid[0].value)).toBe(D.trap.AB);
  });
});

describe('the layouts', () => {
  it('every frame of the workshop fits its zone (x 40–700, y 120–560)', () => {
    const frames = [
      G.demo,
      G.auvent.data,
      G.appentis.data,
      G.reverse.data,
      G.trap.data,
      G.malo.data,
      ...G.predict.map((c) => c.data),
    ];
    for (const d of frames) {
      const f = frameAt(solveTri(d), d === G.predict[0].data ? 120 : 150);
      expect(f.A[0], JSON.stringify(d)).toBeGreaterThanOrEqual(40);
      expect(f.B[0], JSON.stringify(d)).toBeLessThanOrEqual(700);
      expect(f.C[1], JSON.stringify(d)).toBeGreaterThanOrEqual(120);
    }
    const p = frameAt(solveTri(G.pignon.data), 140);
    expect(p.A[0]).toBeGreaterThanOrEqual(40);
    expect(p.B[0]).toBeLessThanOrEqual(700);
  });
  it('every panel of the bench fits its board (x 30–650, y 90–440)', () => {
    const panels = [D.g1, D.g2, D.reverse, D.malo, ...D.predict.map((c) => c.data)].map((d) =>
      solveTri(Object.fromEntries(Object.entries(d).filter(([k]) => ['AB', 'BC', 'AC', 'A', 'C'].includes(k)))),
    );
    panels.push(solveTri({ AC: D.trap.AC, A: D.trap.A }));
    for (const t of panels) {
      const f = panelAt(t);
      expect(f.A[0], JSON.stringify(t)).toBeGreaterThanOrEqual(30);
      expect(f.B[0], JSON.stringify(t)).toBeLessThanOrEqual(650);
      expect(f.C[1], JSON.stringify(t)).toBeGreaterThanOrEqual(90);
    }
  });
  it('every truss fits the yard (x 40–920), the montant under the formula line', () => {
    const all = [
      { AS: F.g1.AS, A: F.g1.A, B: F.g1.B },
      ...F.predict.map((c) => c.data),
      { SH: F.reverse.SH, A: F.reverse.A, B: 45 },
      { AS: F.trap.AS, A: F.trap.A, SB: F.trap.SB, HB: F.trap.HB },
    ];
    for (const d of all) {
      const f = trussAt(truss(d));
      expect(f.A[0], JSON.stringify(d)).toBeGreaterThanOrEqual(40);
      expect(f.B[0], JSON.stringify(d)).toBeLessThanOrEqual(920);
      expect(f.S[1], JSON.stringify(d)).toBeGreaterThanOrEqual(90);
    }
    expect(truss({ AS: 260, A: 30, B: 40 }).SH).toBeCloseTo(130, 9);
  });
  it('the façade: the clock at FM and FN, the laser on its marks', () => {
    expect(FACADE.Fx - FACADE.P[0]).toBe(F.clock.PF * FACADE.k);
    expect(facadeY(F.clock.FN)).toBeGreaterThan(80);
    expect(beamEnd(28)[1]).toBeCloseTo(FACADE.P[1] - 600 * Math.tan((28 * Math.PI) / 180), 1);
    expect(laserAngle([700, beamEnd(27.2)[1]], [28])).toBe(28);
    expect(laserAngle([700, beamEnd(20)[1]], [28])).toBe(20);
  });
});

describe('the benches', () => {
  it('outil: labels pressed, the jigs that lock', () => {
    const S = benchOf({ kind: 'outil' });
    expect(S.draw(S.first).lines[0]).toContain('Pythagore');
    const asked = { ...S.first, ...S.press.part(S.first, 'AB') };
    expect(asked.AB).toBe(2);
    proveBench(
      S,
      [
        { AB: 0, BC: 2, AC: 1, A: 0, C: 1 },
        { AB: 1, BC: 2, AC: 0, A: 0, C: 0 },
      ],
      [{ AB: 0, BC: 0, AC: 0, A: 0, C: 0 }],
    );
  });
  it('resoudre: the chevron dragged, the five measures', () => {
    const S = benchOf({ kind: 'resoudre' });
    expect(pieceOf({ c: 300, a: 18 })).toEqual({ BC: 93, AB: 285, C: 72 });
    expect(S.drag.end([60 + 200, 340], S.first)).toEqual({ c: 200, a: 5 });
    proveBench(
      S,
      [{ a: 30, c: 200 }, { a: 45 }],
      [
        { c: 100, a: 5 },
        { c: 320, a: 80 },
      ],
    );
  });
  it('accoles: the ridge and the feet dragged', () => {
    const S = benchOf({ kind: 'accoles' });
    expect(trussOf({ sh: 130, ah: 225, hb: 155 })).toEqual({ AS: 260, SB: 202, A: 30, B: 40 });
    proveBench(
      S,
      [{ hb: 260 }, { sh: 110, ah: 216 }],
      [
        { sh: 50, ah: 50, hb: 50 },
        { sh: 320, ah: 330, hb: 330 },
      ],
    );
  });
  it('every window of the story names its bench', () => {
    for (const w of Object.values(STORY.windows)) expect(benchOf(w.lab).kind).toBe(w.lab.kind);
  });
});
