// Lesson `cosinus-sinus-tangente` in « Le monde réglable » (`tunable-world`): a treetop adventure park — the first
// zip-line (naming the sides), the two cables (same angle, same quotients), the rope ladder (which line), the great
// descent (a length). Every triangle of its road is computed here again by hand, with this file's own trigonometry,
// and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkSlope, outcomeOf, winOf } from '../../../../../../common/gameworld/tunable/slope/slope';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CABLES, DESCENTES, ECHELLES, ROAD, TYROLIENNE } from './places';
import {
  BREVET,
  CODE,
  DESCENTE,
  ECHELLE,
  ESSAI,
  NOUVELLE,
  PETITE,
  QUIZ,
  SKILLS,
  SOL,
  W1,
  W2,
  W3,
  W4,
  WRITTEN,
  YARD,
} from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['premiere-tyrolienne', 'deux-cables', 'echelle-de-corde', 'grande-descente'];
const KEYS = ['cotes', 'rapports', 'choisir', 'longueur'];
const holds = (build, values) => verifyClaim(build(values).claim);
const rad = (a) => (a * Math.PI) / 180;
const tenth = (v) => Math.round(v * 10) / 10;
const tenths = (v) => Math.round(v * 10);
/** What a triangle's figure writes: [item, value] of its known items, rounded as the figure writes them. */
const shown = (X) => X.known.map((k) => [k, tenth(X[k])]);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the road of « cosinus-sinus-tangente »: a treetop adventure park', () => {
  it('eight places: the warm-up, four trees, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 5).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'slope')]);
    expect(ROOMS.map((id) => place(id).scene.skin)).toEqual(['zip', 'zip', 'ladder', 'zip']);
    expect(place('carnet').rounds).toHaveLength(4);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkSlope(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3, 4]);
    expect(lesson.road).toBe(ROAD);
  });

  it('ONE story, on foot: a park in the trees — no money', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('parc dans les arbres');
    expect(ROAD.world).toBe('Le parc dans les arbres');
    expect(ROOMS.map((id) => place(id).scene.host)).toEqual([
      'Jade, monitrice du parc',
      'Malik, moniteur du parc',
      'Inès, à la cabane',
      'Jade, monitrice du parc',
    ]);
    const read = ROAD.places
      .slice(0, 5)
      .map(({ rounds, scene, lesson: l, key, ...q }) => ({ ...q, example: l?.example() }));
    const asks = ROOMS.flatMap((id) => goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))]));
    const said = [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)].join(
      ' ',
    );
    expect(said).not.toMatch(/€|euro|\bprix\b|payer|argent|\bpari\b|\bmise\b|gagn|tombola|loterie/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['hypotenuse', 'quotient', 'croix']);
    expect(Object.values(SKILLS).map((s) => s.lesson.path)).toEqual([
      '/courses/college/4e/espace_geometrie/pythagore-4e',
      '/courses/college/4e/proportionnalite_fonctions/proportionnalite-4e',
      '/courses/college/4e/nombres_calculs/equations-4e',
    ]);
  });

  it('the first zip-line: whole triangles without a number, named for the angle at A or at C', () => {
    const G = goals('premiere-tyrolienne');
    expect(G.map((q) => q.kind)).toEqual(['sides', 'sides']);
    expect([G[0].need, G[1].once]).toEqual([2, true]);
    for (const n of [...TYROLIENNE.name, ...TYROLIENNE.once]) {
      const [X] = n.T;
      expect(X.known).toEqual([]);
      expect(X.d * X.d + X.h * X.h).toBeCloseTo(X.L * X.L, 9);
      expect(Number.isInteger(X.L)).toBe(true);
      // by hand: the hypotenuse is the cable AC; for the angle at A the ground AB touches it, for C the trunk BC
      expect(winOf(G[0], n)).toEqual(n.corner === 'a' ? { d: 1, h: 2, L: 0 } : { d: 2, h: 1, L: 0 });
    }
    // both angles are met, in the goal and in the one-launch pool
    for (const pool of [TYROLIENNE.name, TYROLIENNE.once]) expect(new Set(pool.map((n) => n.corner)).size).toBe(2);
    expect(G[0].ask(TYROLIENNE.name[1])).toContain('\\widehat{ACB}');
  });

  it('the two cables: the long cable’s length keeps the quotient; then cos, sin, tan as quotients of sides', () => {
    const G = goals('deux-cables');
    expect(G.map((q) => q.kind)).toEqual(['same', 'ratio', 'ratio']);
    expect([G[0].need, G[1].need, G[2].once]).toEqual([2, 3, true]);
    expect(CABLES.same[0].T[0]).toMatchObject(PETITE);
    for (const n of CABLES.same) {
      const [X] = n.T;
      const right = winOf(G[0], n).n;
      // by hand: the same quotient with a cable k times as long
      expect(right / (n.k * X.L)).toBeCloseTo(X[n.want] / X.L, 12);
      expect(Number.isInteger(right)).toBe(true);
      expect(outcomeOf(G[0], n, { n: right + 1 }).ok).toBe(false);
    }
    expect(CABLES.same.map((n) => winOf(G[0], n).n)).toEqual([6, 10, 24, 16]);
    // the words come AFTER the experience
    for (const t of [G[0].intro, G[0].again, ...CABLES.same.map((n) => G[0].ask(n))])
      expect(t).not.toMatch(/cosinus|sinus|tangente/i);
    expect(G[1].intro).toMatch(/\*cosinus\*.*\*sinus\*.*\*tangente\*/);
    const value = (n) => {
      const [X] = n.T;
      const adj = n.corner === 'a' ? X.d : X.h;
      const opp = n.corner === 'a' ? X.h : X.d;
      return [adj / X.L, opp / X.L, opp / adj][n.line];
    };
    for (const n of [...CABLES.ratio, ...CABLES.once]) {
      const o = outcomeOf(G[1], n, winOf(G[1], n));
      expect(o.ok).toBe(true);
      expect(o.value).toBeCloseTo(value(n), 12);
      // the same line computed with the trigonometry of the angle
      const angle = rad(n.T[0][n.corner]);
      expect(o.value).toBeCloseTo([Math.cos, Math.sin, Math.tan][n.line](angle), 9);
    }
    expect(new Set(CABLES.ratio.map((n) => n.line))).toEqual(new Set([0, 1, 2]));
  });

  it('the rope ladder: an angle, a length known, a length asked — ONE line links them', () => {
    const G = goals('echelle-de-corde');
    expect(G.map((q) => [q.kind, q.ops])).toEqual([
      ['step', false],
      ['step', false],
    ]);
    expect([G[0].need, G[1].once]).toEqual([3, true]);
    expect(shown(ECHELLES.tool[0].T[0])).toEqual([
      ['L', ECHELLE.L],
      ['a', ECHELLE.a],
    ]);
    // by hand: known side + asked side → the line (0 cos, 1 sin, 2 tan)
    const line = { 'L,h': 1, 'h,L': 1, 'L,d': 0, 'd,L': 0, 'd,h': 2, 'h,d': 2 };
    for (const n of [...ECHELLES.tool, ...ECHELLES.once]) {
      const [X] = n.T;
      const len = X.known.find((k) => 'dhL'.includes(k));
      expect(X.known).toContain('a');
      const right = line[`${len},${n.want}`];
      expect(winOf(G[0], n).tool, JSON.stringify(shown(X))).toBe(right);
      for (const tool of [0, 1, 2]) expect(outcomeOf(G[0], n, { tool, op: -1 }).ok).toBe(tool === right);
    }
    expect(new Set(ECHELLES.tool.map((n) => winOf(G[0], n).tool))).toEqual(new Set([0, 1, 2]));
    expect(G[0].ask(ECHELLES.tool[0])).toContain('\\widehat{BAC} = 70^\\circ');
    expect(G[0].ask(ECHELLES.tool[0])).toContain('AC = 6');
  });

  it('the great descent: the asked length on top (he multiplies), then below (he divides)', () => {
    const G = goals('grande-descente');
    expect(G.map((q) => [q.kind, q.ride])).toEqual([
      ['step', true],
      ['step', true],
      ['step', true],
    ]);
    expect([G[0].need, G[1].need, G[2].once]).toEqual([2, 2, true]);
    for (const n of DESCENTES.times) expect(winOf(G[0], n).op).toBe(0);
    for (const n of DESCENTES.divide) expect(winOf(G[1], n).op).toBe(1);
    expect(new Set(DESCENTES.once.map((n) => winOf(G[2], n).op)).size).toBe(2);
    // by hand, with this file's own trigonometry
    const lengths = (pool) => pool.map((n) => tenth(n.T[0][n.want]));
    expect(lengths(DESCENTES.times)).toEqual([
      tenth(12 * Math.sin(rad(35))),
      tenth(20 * Math.cos(rad(25))),
      tenth(15 * Math.tan(rad(28))),
      tenth(16 * Math.sin(rad(40))),
    ]);
    expect(lengths(DESCENTES.times)).toEqual([6.9, 18.1, 8, 10.3]);
    expect(lengths(DESCENTES.divide)).toEqual([
      tenth(8 / Math.cos(rad(40))),
      tenth(6 / Math.sin(rad(30))),
      tenth(5 / Math.tan(rad(32))),
      tenth(18 / Math.cos(rad(20))),
    ]);
    expect(lengths(DESCENTES.divide)).toEqual([10.4, 12, 8, 19.2]);
    expect(lengths(DESCENTES.once)).toEqual([9.4, 17.3, 19.8]);
    expect(shown(DESCENTES.times[0].T[0])).toEqual([
      ['L', DESCENTE.L],
      ['a', DESCENTE.a],
    ]);
    expect(shown(DESCENTES.divide[0].T[0])).toEqual([
      ['d', SOL.d],
      ['a', SOL.a],
    ]);
    // the other operation never gives the right length
    for (const n of [...DESCENTES.times, ...DESCENTES.divide, ...DESCENTES.once]) {
      const win = winOf(G[0], n);
      const o = outcomeOf(G[0], n, { ...win, op: 1 - win.op });
      expect(o.ok).toBe(false);
      expect(o.values[0]).not.toBe(tenths(n.T[0][n.want]));
    }
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(place('deux-cables').lesson.example()).toContain('\\dfrac{3}{5} = \\dfrac{6}{10} = 0{,}6');
    expect(place('echelle-de-corde').lesson.example()).toContain('\\sin 70^\\circ = \\dfrac{BC}{6}');
    expect(place('grande-descente').lesson.example()).toContain('BC = 12 \\times \\sin 35^\\circ \\approx 6{,}9');
    expect(place('grande-descente').lesson.example()).toContain('AC = 8 \\div \\cos 40^\\circ \\approx 10{,}4');
    expect(YARD.steps.find((s) => s.id === 'k4').lesson.example).toContain('\\approx 10{,}4');
  });

  it('a first-try one launch is evidence the server can check: the right answer holds, others do not', () => {
    const names = goals('premiere-tyrolienne')[1].evidence(TYROLIENNE.once[0]); // the angle at C
    expect(names([2, 1, 0]).key).toBe('cotes');
    expect(holds(names, [2, 1, 0])).toBe(true);
    expect(holds(names, [1, 2, 0])).toBe(false); // the names of the other angle
    const quotient = goals('deux-cables')[2].evidence(CABLES.once[0]); // tan of the angle at C: AB over BC
    expect(quotient([0, 1]).key).toBe('rapports');
    expect(holds(quotient, [0, 1])).toBe(true);
    expect(holds(quotient, [1, 0])).toBe(false); // upside down
    expect(holds(quotient, [0, 2])).toBe(false); // the sine
    const line = goals('echelle-de-corde')[1].evidence(ECHELLES.once[0]);
    const right = tenths(7 / Math.tan(rad(62)));
    expect(line([right]).key).toBe('choisir');
    expect(holds(line, [right])).toBe(true);
    expect(holds(line, [999])).toBe(false); // a line that computes nothing
    const length = goals('grande-descente')[2].evidence(DESCENTES.once[0]);
    expect(length([94]).key).toBe('longueur');
    expect(holds(length, [tenths(25 * Math.sin(rad(22)))])).toBe(true);
    expect(holds(length, [tenths(25 / Math.sin(rad(22)))])).toBe(false); // divided
    // what a launch gives the claim is what the park computed
    const G = goals('grande-descente')[2];
    const n = DESCENTES.once[0];
    expect(holds(length, outcomeOf(G, n, winOf(G, n)).values)).toBe(true);
    expect(holds(length, outcomeOf(G, n, { tool: 0, op: 0 }).values)).toBe(false);
  });

  it('the carnet and the brevet: every number expected is computed from its triangle', () => {
    expect(W1.adj ** 2 + W1.opp ** 2).toBe(W1.hyp ** 2);
    expect(W2.adj ** 2 + W2.opp ** 2).toBe(W2.hyp ** 2);
    expect(ESSAI.d ** 2 + ESSAI.h ** 2).toBe(ESSAI.L ** 2);
    expect(holds(WRITTEN.cotes.evidence, [15, 9, 12])).toBe(true);
    expect(holds(WRITTEN.cotes.evidence, [15, 12, 9])).toBe(false); // adjacent and opposite swapped
    expect(holds(WRITTEN.rapports.evidence, [0.8, 0.6, 0.75])).toBe(true);
    expect(holds(WRITTEN.rapports.evidence, [0.6, 0.8, 0.75])).toBe(false); // cosine and sine swapped
    expect([CODE[W3.a], CODE[W3.b]]).toEqual([2, 3]);
    expect(holds(WRITTEN.choisir.evidence, [2, 3])).toBe(true);
    expect(holds(WRITTEN.choisir.evidence, [1, 3])).toBe(false);
    const w4 = [tenth(W4.L * Math.sin(rad(W4.a))), tenth(W4.d / Math.cos(rad(W4.b)))];
    expect(w4).toEqual([10.3, 15.6]);
    expect(holds(WRITTEN.longueur.evidence, w4)).toBe(true);
    expect(holds(WRITTEN.longueur.evidence, [10.3, 6.4])).toBe(false); // multiplied where the cable is below
    const [p1, p2, p3, p4] = BREVET.parts;
    expect([p1.key, p2.key, p3.key, p4.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [13, 5])).toBe(true);
    expect(holds(p1.evidence, [13, 12])).toBe(false);
    expect(holds(p2.evidence, [5, 13, 12])).toBe(true);
    expect(holds(p2.evidence, [12, 13, 12])).toBe(false);
    expect(holds(p3.evidence, [3, 1])).toBe(true);
    expect(holds(p3.evidence, [2, 1])).toBe(false);
    const fresh = [tenth(NOUVELLE.d * Math.tan(rad(NOUVELLE.a))), tenth(NOUVELLE.d / Math.cos(rad(NOUVELLE.a)))];
    expect(fresh).toEqual([13.5, 24.1]);
    expect(holds(p4.evidence, fresh)).toBe(true);
    expect(holds(p4.evidence, [13.5, 16.6])).toBe(false);
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.cotes.template)).toEqual([15, 9, 12]);
    expect(holes(WRITTEN.rapports.template)).toEqual([0.8, 0.6, 0.75]);
    expect(holes(WRITTEN.choisir.template)).toEqual([2, 3]);
    expect(holes(WRITTEN.longueur.template)).toEqual(w4);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[13, 5], [5, 13, 12], [3, 1], fresh]);
    // no rounding of a written answer is doubtful
    for (const v of [
      W4.L * Math.sin(rad(W4.a)),
      W4.d / Math.cos(rad(W4.b)),
      20 * Math.tan(rad(34)),
      20 / Math.cos(rad(34)),
    ])
      expect(Math.abs(v * 10 - Math.floor(v * 10) - 0.5)).toBeGreaterThan(0.04);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { nom: 0, quotient: 0, valeur: 0, ligne: 0, operation: 0, calcul: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const NAMES = ['l’hypoténuse', 'le côté adjacent', 'le côté opposé'];
    const LINES = ['le cosinus', 'le sinus', 'la tangente'];
    const TEX = ['\\cos', '\\sin', '\\tan'];
    const comma = (v) => String(Number(v.toFixed(2))).replace('.', '{,}');
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'cotes' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const f = `${TEX[w.line]} ${w.angle}^\\circ`;
        const expected = {
          nom: () => NAMES[w.r],
          quotient: () =>
            [
              '$\\dfrac{\\text{côté adjacent}}{\\text{hypoténuse}}$',
              '$\\dfrac{\\text{côté opposé}}{\\text{hypoténuse}}$',
              '$\\dfrac{\\text{côté opposé}}{\\text{côté adjacent}}$',
            ][w.line],
          valeur: () => `$${comma((w.line === 0 ? w.adj : w.opp) / w.hyp)}$`,
          ligne: () => LINES[w.line],
          operation: () => (w.top ? `$${w.len} \\times ${f}$` : `$${w.len} \\div ${f}$`),
          calcul: () => {
            const value = [Math.cos, Math.sin, Math.tan][w.line](rad(w.angle));
            // the value given in the question is the line of its angle, to the hundredth
            const said = Number(w.q.match(/(?:=|\\approx) ([\d{},]+)\$/)[1].replace('{,}', '.'));
            expect(Math.abs(said - value), w.q).toBeLessThan(0.006);
            return `$${comma(w.top ? w.len * said : w.len / said)}$`;
          },
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'valeur') expect(w.adj ** 2 + w.opp ** 2, w.q).toBe(w.hyp ** 2);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        w.o.forEach((o) => expect(typographyErrors(o), o).toEqual([]));
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(250);
  });

  it('every sentence of the road is French: its spaces, never « faux »', () => {
    const asks = ROOMS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))].filter(Boolean)),
    );
    expect(asks.length).toBeGreaterThan(40);
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
