// Lesson `volume-boule-et-assemblages` in « Le monde réglable » (`tunable-world`): the pool gets its equipment ready —
// the ball tank (the volume of a ball, measured then written as a formula), the float store (an exact value in π, a
// display rounded), the buoy workshop (a solid taken apart), the quay of the markers (volumes added or taken away).
// Every volume of its road is computed here again by hand, with this file's own formulas, and every sentence is in
// French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkSolid, outcomeOf, playOf, winOf } from '../../../../../../common/gameworld/tunable/solid/solid';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BALISES, BALLONS, BOUEES, FLOTTEURS, ROAD } from './places';
import { BALISE, BALLON, BOUEE, BREVET, CODE, GRANDE, QUIZ, SKILLS, W1, W2, W3, W4, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['bac-a-ballons', 'reserve-des-flotteurs', 'atelier-des-bouees', 'quai-des-balises'];
const KEYS = ['boule', 'exacte', 'decomposer', 'assemblage'];
const holds = (build, values) => verifyClaim(build(values).claim);
const PI = Math.PI;
/** The volume of a piece, in litres — by hand. */
const vol = (p) => {
  if (p.s === 'ball') return (4 / 3) * PI * p.r ** 3;
  if (p.s === 'half') return (2 / 3) * PI * p.r ** 3;
  if (p.s === 'cyl') return PI * p.r ** 2 * p.h;
  if (p.s === 'cone') return (PI * p.r ** 2 * p.h) / 3;
  if (p.s === 'box') return p.a * p.b * p.h;
  return (p.a * p.b * p.h) / 3;
};
/** The names offered, in the scene's order. */
const NAME = { ball: 0, half: 1, cyl: 2, cone: 3, box: 4, pyr: 5 };
const d = (v) => String(v).replace('.', '{,}');
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the road of « volume-boule-et-assemblages »: the pool gets its equipment ready', () => {
  it('eight places: the warm-up, four rooms of the pool, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 5).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'solid')]);
    expect(place('carnet').rounds).toHaveLength(4);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkSolid(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3, 4]);
    expect(lesson.road).toBe(ROAD);
  });

  it('ONE story, on foot: the same pool — no money', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('centre aquatique');
    expect(ROAD.world).toBe('Le centre aquatique');
    expect(ROOMS.map((id) => place(id).scene.host)).toEqual([
      'Samir, maître-nageur',
      'Lina, maître-nageuse',
      'Noé, technicien du bassin',
      'Jade, cheffe de bassin',
    ]);
    const read = ROAD.places
      .slice(0, 5)
      .map(({ rounds, scene, lesson: l, key, ...q }) => ({ ...q, example: l?.example() }));
    const asks = ROOMS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...(G.pool ?? [{}]).map((n) => G.ask(n))]),
    );
    const said = [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)].join(
      ' ',
    );
    expect(said).not.toMatch(/€|euro|\bprix\b|payer|argent|\bpari\b|\bmise\b|gagn|tombola|loterie/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it when one exists', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['cube', 'droit', 'tiers']);
    expect(Object.values(SKILLS).map((s) => s.lesson?.path ?? null)).toEqual([
      '/courses/college/4e/nombres_calculs/puissances-4e',
      null,
      '/courses/college/4e/espace_geometrie/representations-espace-4e',
    ]);
  });

  it('the ball tank: the water a ball pushes out, then ONE formula that announces it', () => {
    const G = goals('bac-a-ballons');
    expect(G.map((q) => q.kind)).toEqual(['dip', 'law', 'law']);
    expect([G[0].need, G[0].range, G[1].need, G[2].once]).toEqual([3, [1, 6], 2, true]);
    // by hand: the volume of each ball he can lower, and the number the table shows — always four thirds of π
    for (let r = 1; r <= 6; r += 1) {
      const o = outcomeOf(G[0], {}, { r }, []);
      expect(o.ok).toBe(true);
      expect(o.level).toBeCloseTo((4 / 3) * PI * r * r * r, 9);
      expect(o.level / r ** 3).toBeCloseTo(4.18879, 5);
    }
    expect(outcomeOf(G[0], {}, { r: 3 }, [3]).ok).toBe(false);
    // the formula: of the twelve he can compose, one only announces what the jar receives
    for (const n of BALLONS.law) {
      expect(n.diam).toBeUndefined();
      let right = 0;
      for (let coef = 0; coef < 6; coef += 1)
        for (let exp = 0; exp < 2; exp += 1) {
          const o = outcomeOf(G[1], n, { coef, exp });
          expect(o.level).toBeCloseTo(vol({ s: 'ball', r: n.r }), 9);
          expect(o.ok, `${n.r} ${coef} ${exp}`).toBe(Math.abs(o.said - o.level) < 1e-9);
          right += o.ok ? 1 : 0;
        }
      expect(right, `r = ${n.r}`).toBe(1);
      expect(winOf(G[1], n)).toEqual({ coef: 3, exp: 1 });
    }
    expect(BALLONS.law.map((n) => n.r)).toEqual([2, 5, 4, 6]);
    // the one launch: a diameter on the figure — the radius is its half
    expect(BALLONS.once.map((n) => [n.r, n.diam])).toEqual([
      [5, true],
      [7, true],
      [8, true],
    ]);
    for (const n of BALLONS.once) {
      expect(G[2].ask(n)).toContain(`$${2 * n.r}$`);
      expect(G[2].ask(n)).not.toContain(`$${n.r}$`);
      const win = winOf(G[2], n);
      expect(win).toEqual({ coef: 3, exp: 1, base: 0 });
      expect(outcomeOf(G[2], n, win).said).toBeCloseTo((4 / 3) * PI * n.r ** 3, 9);
      const off = outcomeOf(G[2], n, { ...win, base: 1 });
      expect(off).toMatchObject({ ok: false, why: 'diam' });
      expect(off.said).toBeCloseTo(8 * (4 / 3) * PI * n.r ** 3, 6);
    }
  });

  it('the float store: the number in front of π, then a display rounded', () => {
    const G = goals('reserve-des-flotteurs');
    expect(G.map((q) => q.kind)).toEqual(['exact', 'approx', 'exact']);
    expect([G[0].need, G[1].need, G[2].once]).toEqual([3, 3, true]);
    // by hand: 4/3 × 27, 4 × 5, 2/3 × 27, 9 × 4 ÷ 3, 4/3 × 216, 9 × 6
    const exact = [36, 20, 18, 12, 288, 54];
    FLOTTEURS.exact.forEach((n, i) => {
      expect(vol(n.P[0]) / PI).toBeCloseTo(exact[i], 9);
      expect(winOf(G[0], n)).toEqual({ k: exact[i] });
      const o = outcomeOf(G[0], n, { k: exact[i] });
      expect(o.ok).toBe(true);
      expect(o.said).toBeCloseTo(o.level, 9);
      expect(outcomeOf(G[0], n, { k: exact[i] + 1 }).ok).toBe(false);
    });
    // a diameter on the label is said as a diameter
    expect(G[0].ask(FLOTTEURS.exact[4])).toContain('diamètre $12$');
    expect(G[0].ask(FLOTTEURS.exact[0])).toContain('rayon $3$');
    expect(outcomeOf(G[0], FLOTTEURS.exact[4], { k: 2304 }).why).toBe('diam');
    expect(outcomeOf(G[0], FLOTTEURS.exact[2], { k: 36 }).why).toBe('whole');
    expect(outcomeOf(G[0], FLOTTEURS.exact[3], { k: 36 }).why).toBe('third');
    // by hand: 113,097… 62,831… 37,699… 141,371… 169,646…
    const approx = [{ u: 113 }, { u: 62, t: 8 }, { u: 38 }, { u: 141, t: 4 }, { u: 170 }];
    FLOTTEURS.approx.forEach((n, i) => {
      expect(winOf(G[1], n)).toEqual(approx[i]);
      expect(outcomeOf(G[1], n, approx[i]).ok).toBe(true);
      expect(outcomeOf(G[1], n, approx[i]).value).toBeCloseTo(n.k * PI, 9);
    });
    expect(outcomeOf(G[1], FLOTTEURS.approx[2], { u: 37 })).toMatchObject({ ok: false, why: 'cut' });
    expect(outcomeOf(G[1], FLOTTEURS.approx[4], { u: 169 })).toMatchObject({ ok: false, why: 'cut' });
    // the one launch: 2/3 × 216, 4/3 × 27 (a diameter of 6), 36 × 5 ÷ 3
    const once = [144, 36, 60];
    FLOTTEURS.once.forEach((n, i) => {
      expect(vol(n.P[0]) / PI).toBeCloseTo(once[i], 9);
      expect(winOf(G[2], n)).toEqual({ k: once[i] });
    });
  });

  it('the buoy workshop: every part has ONE name among those offered', () => {
    const G = goals('atelier-des-bouees');
    expect(G.map((q) => q.kind)).toEqual(['parts', 'parts']);
    expect([G[0].need, G[1].once]).toEqual([3, true]);
    // by hand: cylinder + half-ball, cylinder + cone, half-ball + cone, box + pyramid, cylinder carved by a
    // half-ball, cone + cylinder + half-ball
    const parts = [
      [2, 1],
      [2, 3],
      [1, 3],
      [4, 5],
      [2, 1],
      [3, 2, 1],
    ];
    const once = [
      [4, 2],
      [2, 3],
      [1, 2, 3],
    ];
    [
      [BOUEES.parts, parts, G[0]],
      [BOUEES.once, once, G[1]],
    ].forEach(([pool, names, goal]) =>
      pool.forEach((n, i) => {
        expect(n.P.map((p) => NAME[p.s])).toEqual(names[i]);
        const win = winOf(goal, n);
        expect(Object.values(win)).toEqual(names[i]);
        const ok = outcomeOf(goal, n, win);
        expect(ok.ok).toBe(true);
        expect(playOf(goal, n, win, ok)).toHaveLength(n.P.length);
        // another name for the last part: the pieces come apart up to it, and it is refused
        const last = n.P.length - 1;
        const his = { ...win, [`p${last}`]: (names[i][last] + 1) % 6 };
        const off = outcomeOf(goal, n, his);
        expect(off).toMatchObject({ ok: false, why: 'name', at: last });
        expect(playOf(goal, n, his, off).at(-1)).toEqual({ apart: n.P.length, pass: false });
        // a carved part is announced as a hollow
        expect(/creux/.test(goal.ask(n)), goal.ask(n)).toBe(n.P.some((p) => p.hole));
        expect(goal.ask(n)).toContain(n.P.length === 2 ? 'deux' : 'trois');
      }),
    );
    expect(BOUEES.parts.filter((n) => n.P.some((p) => p.hole))).toHaveLength(1);
  });

  it('the quay: two full parts are added, a hollow is taken away', () => {
    const G = goals('quai-des-balises');
    expect(G.map((q) => q.kind)).toEqual(['total', 'total']);
    expect([G[0].need, G[1].once]).toEqual([4, true]);
    // by hand: 36 + 18, 36 − 18, 45 + 12, 180 + 48, 96 − 32, 120 − 24 — then 54 + 18, 54 − 9, 18 + 15
    const total = [
      [0, 54],
      [1, 18],
      [0, 57],
      [0, 228],
      [1, 64],
      [1, 96],
    ];
    const once = [
      [0, 72],
      [1, 45],
      [0, 33],
    ];
    [
      [BALISES.total, total, G[0]],
      [BALISES.once, once, G[1]],
    ].forEach(([pool, answers, goal]) =>
      pool.forEach((n, i) => {
        const [op, k] = answers[i];
        expect(n.P).toHaveLength(2);
        expect(Boolean(n.P[1].hole)).toBe(op === 1);
        const round = n.P[0].r !== undefined;
        const litres = vol(n.P[0]) + (op ? -1 : 1) * vol(n.P[1]);
        expect(litres).toBeCloseTo(round ? k * PI : k, 9);
        expect(winOf(goal, n)).toEqual({ op, k });
        const ok = outcomeOf(goal, n, { op, k });
        expect(ok.ok).toBe(true);
        expect(ok.level).toBeCloseTo(litres, 9);
        // the other operation is refused, whatever number follows
        expect(outcomeOf(goal, n, { op: 1 - op, k }).why).toBe('op');
        expect(outcomeOf(goal, n, { op, k: k + 2 }).why).toBe('value');
      }),
    );
    expect(G[0].ask(BALISES.total[0])).toContain('deux parties pleines');
    expect(G[0].ask(BALISES.total[1])).toContain('creusée');
    // the one launch does not say which of the two it is
    expect(new Set(BALISES.once.map((n) => G[1].ask(n))).size).toBe(1);
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect([BALLON.r, BOUEE.r, BALISE.r, BALISE.h]).toEqual([2, 3, 3, 4]);
    // by hand: 4/3 × 8 = 32/3 and 32π/3 = 33,51… ; 4/3 × 27 = 36 and 36π = 113,097… ; 36 + 18 = 54 and 54π = 169,64…
    const tank = place('bac-a-ballons').lesson.example();
    expect(tank).toContain('\\dfrac{4}{3} \\times \\pi \\times 2^3 = \\dfrac{32\\pi}{3}');
    expect(tank).toContain('$33{,}5$');
    const store = place('reserve-des-flotteurs').lesson.example();
    expect(store).toContain('\\dfrac{4}{3} \\times \\pi \\times 3^3 = 36\\pi');
    expect(store).toContain('$113{,}097\\ldots$');
    expect(store).toContain('$113{,}1$');
    const quay = place('quai-des-balises').lesson.example();
    expect(quay).toContain('$36\\pi + 18\\pi = 54\\pi$');
    expect(quay).toContain('$169{,}6$');
    expect(quay).toContain('$36\\pi - 18\\pi = 18\\pi$');
    expect(YARD.steps.find((s) => s.id === 'k1').lesson.blocks[0][1]).toContain(
      '\\dfrac{4}{3} \\times \\pi \\times r^3',
    );
    expect(YARD.steps.find((s) => s.id === 'k2').lesson.blocks[0][1]).toContain('*valeur exacte*');
  });

  it('a first-try one launch is evidence the server can check: the right answer holds, others do not', () => {
    const G1 = goals('bac-a-ballons')[2];
    const n1 = BALLONS.once[0]; // a diameter of 10 dm: four thirds, the cube, a radius of 5
    const ball = G1.evidence(n1);
    expect(ball([4, 3, 3, 5]).key).toBe('boule');
    expect(holds(ball, [4, 3, 3, 5])).toBe(true);
    expect(holds(ball, [4, 3, 3, 10])).toBe(false); // the diameter
    expect(holds(ball, [4, 3, 2, 5])).toBe(false); // the square
    expect(holds(ball, outcomeOf(G1, n1, winOf(G1, n1)).values)).toBe(true);
    expect(holds(ball, outcomeOf(G1, n1, { coef: 5, base: 0, exp: 0 }).values)).toBe(false);
    const G2 = goals('reserve-des-flotteurs')[2];
    const n2 = FLOTTEURS.once[0]; // half a ball of radius 6: 2/3 × 216
    const exact = G2.evidence(n2);
    expect(exact([144]).key).toBe('exacte');
    expect(holds(exact, [144])).toBe(true);
    expect(holds(exact, [288])).toBe(false); // the whole ball
    expect(holds(exact, outcomeOf(G2, n2, winOf(G2, n2)).values)).toBe(true);
    const G3 = goals('atelier-des-bouees')[1];
    const n3 = BOUEES.once[0]; // a box under a cylinder
    const named = G3.evidence(n3);
    expect(named([4, 2]).key).toBe('decomposer');
    expect(holds(named, [4, 2])).toBe(true);
    expect(holds(named, [2, 4])).toBe(false);
    expect(holds(named, outcomeOf(G3, n3, winOf(G3, n3)).values)).toBe(true);
    const G4 = goals('quai-des-balises')[1];
    const n4 = BALISES.once[1]; // a cylinder of 54π carved by a cone of 9π
    const total = G4.evidence(n4);
    expect(total([1, 45]).key).toBe('assemblage');
    expect(holds(total, [1, 45])).toBe(true);
    expect(holds(total, [0, 63])).toBe(false); // the hollow added
    expect(holds(total, outcomeOf(G4, n4, winOf(G4, n4)).values)).toBe(true);
    expect(holds(total, outcomeOf(G4, n4, { op: 0, k: 63 }).values)).toBe(false);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // by hand: a diameter of 12 → 6 and 4/3 × 216 ; 4 × 6 and 24π = 75,39… ; 9 × 6, 9 × 4 ÷ 3, their sum
    expect(W1.diam).toBe(12);
    expect(holds(WRITTEN.boule.evidence, [6, 288])).toBe(true);
    expect(holds(WRITTEN.boule.evidence, [12, 2304])).toBe(false);
    expect([W2.r, W2.h]).toEqual([2, 6]);
    expect(Math.round(24 * PI * 10)).toBe(754);
    expect(holds(WRITTEN.exacte.evidence, [24, 75.4])).toBe(true);
    expect(holds(WRITTEN.exacte.evidence, [24, 75.3])).toBe(false); // the display cut
    expect(holds(WRITTEN.exacte.evidence, [12, 37.7])).toBe(false); // the radius not squared
    expect(W3.map((s) => CODE[s])).toEqual([3, 4, 3, 2]);
    expect(holds(WRITTEN.decomposer.evidence, [3, 4, 3, 2])).toBe(true);
    expect(holds(WRITTEN.decomposer.evidence, [3, 4, 3, 1])).toBe(false); // a whole ball
    expect([W4.r, W4.h, W4.cone]).toEqual([3, 6, 4]);
    expect(holds(WRITTEN.assemblage.evidence, [54, 12, 66])).toBe(true);
    expect(holds(WRITTEN.assemblage.evidence, [54, 36, 90])).toBe(false); // the cone without its third
    const [p1, p2, p3, p4] = BREVET.parts;
    expect([p1.key, p2.key, p3.key, p4.key]).toEqual(['decomposer', 'boule', 'assemblage', 'exacte']);
    // by hand: the buoy — a cylinder of 9 × 5 = 45, half a ball of 36 ÷ 2 = 18, 63π = 197,92… ; the lower part alone, 45π = 141,37…
    expect([GRANDE.r, GRANDE.h]).toEqual([3, 5]);
    expect(holds(p1.evidence, [3, 2])).toBe(true);
    expect(holds(p1.evidence, [3, 1])).toBe(false);
    expect(holds(p2.evidence, [36, 18])).toBe(true);
    expect(holds(p2.evidence, [36, 36])).toBe(false);
    expect(holds(p3.evidence, [45, 63])).toBe(true);
    expect(holds(p3.evidence, [45, 27])).toBe(false); // the dome taken away
    expect([Math.round(63 * PI), Math.round(45 * PI)]).toEqual([198, 141]);
    expect(holds(p4.evidence, [198, 141])).toBe(true);
    expect(holds(p4.evidence, [197, 141])).toBe(false);
    expect(holds(p4.evidence, [198, 142])).toBe(false);
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.boule.template)).toEqual([6, 288]);
    expect(holes(WRITTEN.exacte.template)).toEqual([24, 75.4]);
    expect(holes(WRITTEN.decomposer.template)).toEqual([3, 4, 3, 2]);
    expect(holes(WRITTEN.assemblage.template)).toEqual([54, 12, 66]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [3, 2],
      [36, 18],
      [45, 63],
      [198, 141],
    ]);
    // no rounding of a written answer is doubtful
    for (const [v, k] of [
      [24 * PI, 10],
      [63 * PI, 1],
      [45 * PI, 1],
    ])
      expect(Math.abs(v * k - Math.floor(v * k) - 0.5), `${v}`).toBeGreaterThan(0.04);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { formule: 0, rayon: 0, exact: 0, arrondi: 0, parties: 0, somme: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    // by hand: the name of each part described, and whether each pair is added
    const PART = ['un cylindre', 'un cône', 'une demi-boule', 'un pavé droit', 'une pyramide', 'une boule'];
    const PLUS = [true, true, false, false, true, false];
    // by hand: r² h for a cylinder ; r² × 3h ÷ 3 for a cone ; 4/3 × (3r)³ and its half for a ball, a half-ball
    const EXACT = [(w) => w.r ** 2 * w.h, (w) => w.r ** 2 * w.h, (w) => 36 * w.r ** 3, (w) => 18 * w.r ** 3];
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'boule' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          formule: () => `$\\dfrac{4}{3} \\times \\pi \\times ${w.r}^3$`,
          rayon: () => `$\\dfrac{4}{3} \\times \\pi \\times ${w.r}^3$`,
          exact: () => `$${EXACT[w.s](w)}\\pi$`,
          arrondi: () => `$${d(Math.round(w.k * PI * 10 ** w.digits) / 10 ** w.digits)}$`,
          parties: () => PART[w.s],
          somme: () => `$${PLUS[w.s] ? w.a + w.b : w.a - w.b}\\pi$`,
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'rayon') expect(w.q).toContain(`diamètre $${2 * w.r}$`);
        if (type === 'formule') expect(w.q).toContain(`rayon $${w.r}$`);
        if (type === 'somme') expect(w.a).toBeGreaterThan(w.b);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(250);
  });

  it('every sentence of the road is French: its spaces, never « faux »', () => {
    const asks = ROOMS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...(G.pool ?? [{}]).map((n) => G.ask(n))].filter(Boolean)),
    );
    expect(asks.length).toBeGreaterThan(45);
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
