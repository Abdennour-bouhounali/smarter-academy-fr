// « Le club d’agility »: the scene box, the pale decors (A2), the triangles drawn EXACT — every angle on screen
// re-measured from the drawn points against the statement's angle (within 0,5°), one scale for both directions —, the
// passerelle's pieces assembled at HIS length, and the benches of the fiche, re-computed by an oracle of the test's own.
import { describe, expect, it } from 'vitest';
import { proveBench } from '../../../../test/benchProof';
import { hookPts } from './art';
import {
  H,
  LEANING,
  LONG,
  PAL,
  PASS,
  SAWBENCH,
  STAIR,
  TABLE,
  W,
  WEDGE,
  atelierDecor,
  chaletDecor,
  cutPx,
  palDecor,
  palPts,
  passDecor,
  passerelleGeo,
  propAt,
  propSnap,
  quotientOf,
  rolesOf,
  solveLength,
  stairPts,
  stopAt,
  tipAt,
  wedgePts,
} from './field';
import { benchOf, cutOf, heightAt, quotientsOf, rampOf, rolesAt, tapSide, wedgeOf } from './labs';
import { hisTriangle, rightOf } from './places/passerelle';

/** The lightness (0–100) of a #rrggbb colour. PURE. */
const lightness = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  return ((Math.max(r, g, b) + Math.min(r, g, b)) / 2) * 100;
};
// the oracle's own geometry: the angle at V between P and Q by the dot product, in degrees
const angle = (V, P, Q) => {
  const u = [P[0] - V[0], P[1] - V[1]];
  const v = [Q[0] - V[0], Q[1] - V[1]];
  const c = (u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v));
  return (Math.acos(Math.max(-1, Math.min(1, c))) * 180) / Math.PI;
};
const len = (P, Q) => Math.hypot(P[0] - Q[0], P[1] - Q[1]);
// the oracle's own trigonometry: the slope of a right triangle by its two sides, its sine by Pythagoras
const atanDeg = (opp, adj) => (Math.atan2(opp, adj) * 180) / Math.PI;
const tenth = (x) => Math.round(x * 10) / 10;
const inBox = (P) => P[0] >= 0 && P[0] <= W && P[1] >= 0 && P[1] <= H;

describe('agility-club: the scene box and the decors', () => {
  it('one box for every place, pale decors (A2)', () => {
    expect([W, H]).toEqual([960, 712]);
    for (const decor of [atelierDecor(), palDecor(), chaletDecor(), passDecor()]) {
      for (const c of decor.match(/(?:fill|stop-color)="(#[0-9a-f]{6})"/g).map((m) => m.match(/#[0-9a-f]{6}/)[0]))
        expect(lightness(c), c).toBeGreaterThan(75);
    }
  });
});

describe('agility-club: the workshop’s wedges', () => {
  it('the wedge at 5 px a cm: its sides measure 80, 60, 100 on screen; its angles 36,9° and 53,1°', () => {
    const P = wedgePts(WEDGE, 0);
    expect(len(P.A, P.B) / WEDGE.k).toBeCloseTo(80, 6);
    expect(len(P.B, P.C) / WEDGE.k).toBeCloseTo(60, 6);
    expect(len(P.A, P.C) / WEDGE.k).toBeCloseTo(100, 6);
    expect(angle(P.B, P.A, P.C)).toBeCloseTo(90, 6);
    expect(Math.abs(angle(P.A, P.B, P.C) - atanDeg(60, 80))).toBeLessThan(0.5);
    for (const p of Object.values(P)) expect(inBox(p)).toBe(true);
  });
  it('tipped about its right angle: B stays, the 60 cm side lies on the ground, the slope moves to C', () => {
    const P = wedgePts(WEDGE, 90);
    expect(P.B).toEqual(WEDGE.B);
    expect(Math.abs(P.C[1] - WEDGE.B[1])).toBeLessThan(1e-9);
    expect(len(P.B, P.C) / WEDGE.k).toBeCloseTo(60, 6);
    expect(Math.abs(angle(P.C, P.B, P.A) - atanDeg(80, 60))).toBeLessThan(0.5);
    for (const p of Object.values(P)) expect(inBox(p)).toBe(true);
    // the long wedge both ways stays in the scene
    for (const t of [0, 90]) for (const p of Object.values(wedgePts(LONG, t))) expect(inBox(p)).toBe(true);
    // the hand: the top held past the vertical tips it over; the angle never leaves 0–90
    expect(tipAt(WEDGE.B, [WEDGE.B[0] + 100, WEDGE.B[1] - 1])).toBeGreaterThan(45);
    expect(tipAt(WEDGE.B, [WEDGE.B[0] - 100, WEDGE.B[1] - 100])).toBeLessThan(45);
  });
  it('the « table basse »: the hypotenuse on the ground, the right angle up, 48 cm high', () => {
    const { A, B, C } = TABLE.pts;
    expect(angle(B, A, C)).toBeCloseTo(90, 6);
    expect(len(A, B) / TABLE.k).toBeCloseTo(80, 6);
    expect(len(B, C) / TABLE.k).toBeCloseTo(60, 6);
    expect(A[1]).toBe(C[1]);
    expect((A[1] - B[1]) / TABLE.k).toBe(48);
  });
  it('the roles of the sides for an angle', () => {
    expect(rolesOf('ABC', 'B', 'A')).toEqual({ hyp: 'AC', adj: 'AB', opp: 'BC' });
    expect(rolesOf('ABC', 'B', 'C')).toEqual({ hyp: 'AC', adj: 'BC', opp: 'AB' });
  });
});

describe('agility-club: the palissade', () => {
  it('3 px a cm both ways: the board 250 cm, its angle 36,9°; the props under it', () => {
    const P = palPts();
    expect(len(P.A, P.B) / PAL.k).toBe(200);
    expect(len(P.B, P.C) / PAL.k).toBe(150);
    expect(len(P.A, P.C) / PAL.k).toBeCloseTo(250, 6);
    expect(Math.abs(angle(P.A, P.B, P.C) - atanDeg(3, 4))).toBeLessThan(0.5);
    for (const g of [40, 120, 160]) {
      const r = propAt(g);
      // the prop's head is ON the board
      const head = [P.A[0] + g * PAL.k, P.A[1] - r.h * PAL.k];
      expect(Math.abs(angle(P.A, P.B, head) - angle(P.A, P.B, P.C))).toBeLessThan(1e-6);
      expect(r.h / r.b).toBeCloseTo(0.6, 9);
    }
    expect(propSnap(P.A[0] + 118 * PAL.k)).toBe(120);
    expect(propSnap(0)).toBe(10);
    // the trap's zoom at 2 px a cm, top at 300 cm, stays in the scene
    const Z = palPts({ ...PAL, k: 2, A: [90, 650], height: 300 });
    for (const p of Object.values(Z)) expect(inBox(p)).toBe(true);
  });
});

describe('agility-club: the stairs', () => {
  it('each stair set drawn at its angle, one scale both ways', () => {
    for (const [foot, run] of [
      [30, 259.8],
      [32, 240],
      [28, 169.3],
      [35, 213],
      [25, 253.8],
    ]) {
      const P = stairPts(foot, run);
      expect(Math.abs(angle(P.A, P.B, P.C) - foot)).toBeLessThan(0.5);
      expect(len(P.A, P.B) / STAIR.k).toBeCloseTo(run, 6);
      for (const p of Object.values(P)) expect(inBox(p)).toBe(true);
    }
  });
  it('the leaning post: 100° at its foot — no right angle', () => {
    const { A, B, C } = LEANING;
    expect(angle(B, A, C)).toBeCloseTo(100, 6);
  });
});

describe('agility-club: the passerelle, the saw, the pieces', () => {
  it('the passerelle at 2,2 px a cm: its ramps at their angles, the whole inside the scene (16° too)', () => {
    for (const [l, r] of [
      [19, 23],
      [16, 23],
      [15, 23],
    ]) {
      const g = passerelleGeo(l, r);
      expect(Math.abs(angle(g.L, [g.L[0] + 10, g.L[1]], g.P1) - l)).toBeLessThan(0.5);
      expect(Math.abs(angle(g.R, [g.R[0] - 10, g.R[1]], g.P2) - r)).toBeLessThan(0.5);
      expect((g.L[1] - g.P1[1]) / PASS.k).toBeCloseTo(60, 6);
      expect(g.L[0]).toBeGreaterThanOrEqual(0);
      expect(g.R[0]).toBeLessThanOrEqual(W);
    }
    expect(tenth(passerelleGeo(19, 23).width)).toBe(
      tenth((60 / Math.tan((19 * Math.PI) / 180) + 70 + 60 / Math.tan((23 * Math.PI) / 180)) * 2.2),
    );
    expect(passerelleGeo(19, 23).width).toBeLessThan(860);
  });
  it('the saw: the stop and the ruler share one scale', () => {
    expect(cutPx(0)).toBe(SAWBENCH.x);
    expect(stopAt(cutPx(194.2))).toBe(194.2);
    expect(stopAt(-50)).toBe(1);
    expect(stopAt(5000)).toBe(SAWBENCH.max);
  });
  it('his piece assembled: the right length closes the triangle at the angle; others make another angle or none', () => {
    const left = { angle: 19, known: ['opp', 60], wanted: 'hyp' };
    const r = rightOf(left);
    expect(r).toBe(184.3);
    const t = hisTriangle(left, r);
    expect(Math.abs(atanDeg(t.opp, t.adj) - 19)).toBeLessThan(0.05);
    // 19,5 cm: shorter than the 60 cm side — no triangle
    expect(hisTriangle(left, 19.5)).toBe(null);
    // 63,5 cm: about 71°
    const c = hisTriangle(left, 63.5);
    expect(Math.round(atanDeg(c.opp, c.adj))).toBe(71);
    // the right ramp, 25,5 cm of ground: about 67°
    const right = { angle: 23, known: ['opp', 60], wanted: 'adj' };
    const d = hisTriangle(right, 25.5);
    expect(Math.round(atanDeg(d.opp, d.adj))).toBe(67);
    // the table's ramp: 209,1 cm of ground under a 200 cm board — none
    expect(hisTriangle({ angle: 17, known: ['hyp', 200], wanted: 'adj' }, 209.1)).toBe(null);
  });
  it('the opening question’s picture: 45 cm high at 20°', () => {
    const { F, R, T } = hookPts();
    expect(Math.abs(angle(F, R, T) - 20)).toBeLessThan(0.5);
    expect(angle(R, F, T)).toBeCloseTo(90, 6);
    expect(T[1]).toBeGreaterThan(0);
    expect(R[0] + 40).toBeLessThan(480);
  });
});

describe('agility-club: the benches of the fiche', () => {
  it('cotes: the wedge, its angle at A or at C, the table', () => {
    const S = benchOf({ kind: 'cotes', first: [80, 60] });
    expect(rolesAt('A')).toEqual({ AC: 'hyp', AB: 'adj', BC: 'opp' });
    expect(rolesAt('C').AB).toBe('opp');
    const g = wedgeOf(S.first);
    expect(Math.abs(angle(g.A, g.B, g.C) - atanDeg(60, 80))).toBeLessThan(0.5);
    const t = wedgeOf({ ...S.first, table: true });
    expect(angle(t.B, t.A, t.C)).toBeCloseTo(90, 6);
    expect(S.draw({ ...S.first, at: 'C' }).formula).toContain('[BC]$ adjacent');
    expect(S.draw({ ...S.first, at: 'C', table: true }).lines[0]).toContain('même posée au sol');
    expect(S.drag.arc([g.C[0], g.C[1]], S.first)).toEqual({ at: 'C' });
    proveBench(
      S,
      [{ at: 'C' }, { AB: 50 }],
      [
        { AB: 20, BC: 20 },
        { AB: 150, BC: 150 },
        { AB: 150, BC: 20, table: true },
      ],
    );
  });
  it('rapports: the board raised, the prop slid; the quotients of both triangles equal', () => {
    const S = benchOf({ kind: 'rapports', first: [150, 120] });
    const q = quotientsOf(200, 150);
    expect([q.b, q.cos, q.sin, q.tan]).toEqual([250, 0.8, 0.6, 0.75]);
    expect(quotientsOf(120, 90).sin).toBeCloseTo(0.6, 12);
    expect(heightAt(30)).toBe(tenth(200 / Math.sqrt(3)));
    expect(heightAt(45)).toBe(200);
    expect(heightAt(60)).toBe(346.4);
    // the handle snaps by whole degrees
    expect(S.drag.top([0, 370 - 200 * 0.95], S.first)).toEqual({ h: 200 });
    expect(S.drag.prop([60 + 73 * 0.95], S.first)).toEqual({ g: 70 });
    proveBench(S, [{ h: heightAt(30) }, { h: 200 }], [{ h: 20, g: 10 }, { h: 346, g: 190 }, { h: 300 }]);
  });
  it('choisir: the sides tapped, the angle moved, the quotient lit', () => {
    const S = benchOf({ kind: 'choisir' });
    expect(tapSide(S.first, 'AB')).toEqual({ wanted: 'AB' });
    expect(tapSide(S.first, 'BC')).toEqual({ known: 'BC', wanted: 'AC' });
    expect(S.draw(S.first).formula).toContain('\\sin');
    expect(S.draw({ at: 'C', known: 'AB', wanted: 'BC' }).formula).toContain('\\tan');
    expect(quotientOf('hyp', 'adj')).toBe('cos');
    proveBench(
      S,
      [
        { at: 'C', known: 'AB', wanted: 'BC' },
        { at: 'A', known: 'AC', wanted: 'AB' },
      ],
      [{ at: 'C', known: 'AC', wanted: 'AB' }],
    );
  });
  it('longueur: the calculation as the phone does it, the piece at its length', () => {
    const S = benchOf({ kind: 'longueur', first: [20, 160] });
    expect(tenth(cutOf(S.first).value)).toBe(54.7);
    expect(S.draw(S.first).formula).toContain('54{,}7');
    const trap = { angle: 19, len: 60, known: 'opp', wanted: 'hyp', force: true };
    expect(tenth(cutOf(trap).value)).toBe(19.5);
    expect(S.draw(trap).lines.join(' ')).toContain('Plus court');
    expect(tenth(solveLength(22, 'adj', 120, 'hyp').value)).toBe(129.4);
    for (const v of [
      S.first,
      { angle: 60, len: 250, known: 'adj', wanted: 'hyp', force: false },
      { angle: 5, len: 10, known: 'hyp', wanted: 'opp', force: false },
    ]) {
      const g = rampOf(v);
      expect(Math.abs(angle(g.A, g.B, g.C) - v.angle)).toBeLessThan(0.5);
      expect(g.C[1]).toBeGreaterThanOrEqual(0);
      expect(g.B[0]).toBeLessThanOrEqual(720);
    }
    proveBench(
      S,
      [{ known: 'opp', wanted: 'hyp', angle: 30 }],
      [
        { angle: 5, len: 10 },
        { angle: 60, len: 250, known: 'adj', wanted: 'opp' },
        { angle: 60, len: 250, known: 'adj', wanted: 'hyp', force: true },
      ],
    );
  });
});
