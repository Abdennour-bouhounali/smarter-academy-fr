// Lesson `double-distributivite` in « Le monde réglable » (`tunable-world`): the shared garden's plan — the plan, the
// string, the path, the signboard. Every area of its road is computed here again by hand, and every sentence is in
// French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { boardTex, checkPlot } from '../../../../../../common/gameworld/tunable/plot/plot';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { ALLEE, CORDEAU, PANNEAU, PLAN, ROAD } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['plan', 'cordeau', 'allee', 'panneau'];
const KEYS = ['quatre-produits', 'preuve', 'signes', 'controle'];
/** (x + a)(cx + d) by hand: [c2, c1, c0]. */
const expand = ([a, c, d]) => [c, d + a * c, a * d];
const at = ([c2, c1, c0], x) => c2 * x * x + c1 * x + c0;

describe('the road of « double-distributivite »: the plan of the shared garden', () => {
  it('eight places: the warm-up, the plan, the string, the path, the signboard, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 5).map((q) => q.scene.kind)).toEqual(['warmup', 'plot', 'plot', 'plot', 'plot']);
    expect(place('carnet').rounds).toHaveLength(5);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkPlot(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(lesson.road).toBe(ROAD);
    // the worlds it played before stay playable: this road at ?monde=reglable, the slab yard at ?monde=dalles
    expect(lesson.keep).toEqual({ reglable: 'tunable-world', dalles: 'slab-yard' });
  });

  it('ONE story, on foot: a garden — no customer, no slab, no money', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('jardin partagé');
    const read = ROAD.places.slice(0, 5).map(({ rounds, scene, ...q }) => ({ ...q, example: q.lesson?.example() }));
    const asks = ROOMS.flatMap((id) => goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))]));
    const said = [...stringsIn({ ...ROAD, places: read }), ...asks, place('carnet').text, place('carnet').bravo].join(
      ' ',
    );
    expect(said).not.toMatch(/€|euro|prix|payer|client|dalle|chantier|terrasse|poser et retirer/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
  });

  it('the plan: the beds first, then the whole area; the usual slip gives another area', () => {
    const G = goals('plan');
    expect(G.map((q) => q.kind)).toEqual(['parts', 'sum', 'sum']);
    expect(G[2].once).toBe(true);
    for (const n of [...PLAN.parts, ...PLAN.sum, ...PLAN.once]) {
      const [a, c, d] = n;
      expect(c).toBe(1);
      // a ≠ d: the two bands in x are told apart; and the corner is not the sum of the two lengths
      expect(a === d, String(n)).toBe(false);
      expect(a * d === a + d, String(n)).toBe(false);
    }
    expect(expand([3, 1, 4])).toEqual([1, 7, 12]);
    expect(G[0].ask([4, 1, 2, 3])).toContain('$4$ m en largeur, $2$ m en profondeur');
    expect(G[1].ask([3, 1, 4, 4])).toContain('$x + 3$ sur $x + 4$ mètres');
  });

  it('the string: two bands, with a depth 2x + d among them', () => {
    const G = goals('cordeau');
    expect(G.map((q) => q.kind)).toEqual(['bands', 'bands']);
    expect(G[1].once).toBe(true);
    for (const pool of [CORDEAU.bands, CORDEAU.once]) expect(new Set(pool.map((n) => n[1]))).toEqual(new Set([1, 2]));
    expect(G[0].ask([2, 2, 1, 3])).toContain('$(x + 2)(2x + 1)$');
  });

  it('the path: a minus on one side, on the other, on both — before the one launch', () => {
    const G = goals('allee');
    expect(G.map((q) => q.kind)).toEqual(['signs', 'signs']);
    expect(G[0].need).toBe(3);
    const shape = ([a, , d]) => `${Math.sign(a)}${Math.sign(d)}`;
    expect(new Set(ALLEE.signs.slice(0, 3).map(shape))).toEqual(new Set(['-11', '1-1', '-1-1']));
    expect(new Set(ALLEE.once.map(shape)).size).toBe(3);
    for (const n of [...ALLEE.signs, ...ALLEE.once]) {
      const [, c1, c0] = expand(n);
      expect(c1 !== 0 && c0 !== 0, String(n)).toBe(true);
      // the tape leaves a real plot
      expect(n[3] + n[0] > 0 && n[3] + n[2] > 0, String(n)).toBe(true);
    }
    expect(expand([-2, 1, 3])).toEqual([1, 1, -6]);
    expect(expand([-1, 1, -4])).toEqual([1, -5, 4]);
    expect(G[0].ask([-2, 1, 3, 5])).toContain('une allée prend $2$ m');
    expect(G[0].ask([-2, 1, 3, 5])).toContain('on gagne $3$ m');
    expect(G[0].ask([-2, 1, 3, 5])).toContain('$(x - 2)(x + 3)$');
  });

  it('the signboard: every board is wrong, a value from 0 to 9 refutes it — and some boards hold for x = 0', () => {
    const G = goals('panneau');
    expect(G.map((q) => q.kind)).toEqual(['check', 'check']);
    expect(G[1].once).toBe(true);
    for (const pool of [PANNEAU.check, PANNEAU.once]) {
      let holdsAtZero = 0;
      for (const n of pool) {
        const [a, d, w1, w0] = n;
        const right = expand([a, 1, d]);
        expect([w1, w0], String(n)).not.toEqual([right[1], right[2]]);
        const refuting = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => at(right, x) !== at([1, w1, w0], x));
        expect(refuting.length, String(n)).toBeGreaterThanOrEqual(9);
        if (at(right, 0) === w0) holdsAtZero += 1;
      }
      // a value that works and proves nothing can be met
      expect(holdsAtZero).toBeGreaterThanOrEqual(1);
    }
    // the claim itself is written on the signboard, in the garden
    expect(G[0].ask([3, 1, 0, 3])).toContain('Le panneau annonce une égalité');
    expect(boardTex({ kind: 'check' }, [3, 1, 0, 3])).toBe('(x + 3)(x + 1) = x^2 + 3');
  });

  it('no product of the road is a written answer of the carnet, of the brevet or of the yard’s lesson windows', () => {
    // (x + 6)(x + 7), (x + 8)(x + 9), (x − 4)(x + 6), (x + 3)(x − 2), (x + 5)(x − 2), (x + 3)(x + 2), (x − 3)(x + 2)
    const taken = ['6,1,7', '8,1,9', '-4,1,6', '3,1,-2', '5,1,-2', '3,1,2', '-3,1,2', '3,2,1'];
    for (const n of [PLAN, CORDEAU, ALLEE].flatMap((P) => Object.values(P).flat())) {
      expect(taken, String(n)).not.toContain(String(n.slice(0, 3)));
      expect(taken, String(n)).not.toContain(String([n[2], n[1], n[0]]));
    }
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key.id, id).toBe(step.key.id);
      [l.example(l.x), place(id).bravo, place(id).key.rule].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    // the key of the signs says the signs, not the slabs
    expect(place('allee').key.rule).toBe('plus par moins donne moins\nmoins par moins donne plus');
    expect(place('plan').lesson.example()).toContain('$(x + 3)(x + 4) = x^2 + 4x + 3x + 12 = x^2 + 7x + 12$');
    expect(place('cordeau').lesson.example()).toContain('$x(2x + 1) + 2(2x + 1) = 2x^2 + x + 4x + 2 = 2x^2 + 5x + 2$');
    expect(place('allee').lesson.example()).toContain('$(x - 2)(x + 4) = x^2 + 4x - 2x - 8 = x^2 + 2x - 8$');
    const ex = place('panneau').lesson.example();
    expect(ex).toContain('les deux côtés valent $3$');
    expect(ex).toContain('la parcelle vaut $8$ et le panneau $4$');
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const sum = goals('plan')[2].evidence([4, 1, 5, 3]);
    expect(sum([9, 20]).key).toBe('quatre-produits');
    expect(holds(sum, [9, 20])).toBe(true);
    expect(holds(sum, [0, 20])).toBe(false); // the bands in x forgotten
    expect(holds(sum, [9, 9])).toBe(false); // 4 + 5 for the corner
    const bands = goals('cordeau')[1].evidence([2, 2, 3, 3]);
    expect(bands([3, 4, 6]).key).toBe('preuve');
    expect(holds(bands, [3, 4, 6])).toBe(true);
    expect(holds(bands, [3, 4, 3])).toBe(false); // 2(2x + 3) = 4x + 3
    const signs = goals('allee')[1].evidence([-3, 1, 5, 5]);
    expect(signs([2, -15]).key).toBe('signes');
    expect(holds(signs, [2, -15])).toBe(true);
    expect(holds(signs, [2, 15])).toBe(false);
    expect(holds(signs, [8, -15])).toBe(false);
    // the board (x + 3)(x + 2) = x² + 5x + 5: 12 against 11 when x = 1
    const board = goals('panneau')[1].evidence([3, 2, 5, 5]);
    expect(board([1, 12, 11]).key).toBe('controle');
    expect(holds(board, [1, 12, 11])).toBe(true);
    expect(holds(board, [1, 12, 12])).toBe(false);
    expect(holds(board, [2, 12, 11])).toBe(false);
    // the board (x + 1)(x + 4) = x² + 4x + 4 holds when x = 0: that value refutes nothing
    const zero = goals('panneau')[1].evidence([1, 4, 4, 4]);
    expect(holds(zero, [0, 4, 4])).toBe(false);
    expect(holds(zero, [1, 10, 9])).toBe(true);
  });

  it('every sentence of the road is French: its spaces, never « faux »', () => {
    const asks = ROOMS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))].filter(Boolean)),
    );
    expect(asks.length).toBeGreaterThan(40);
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
