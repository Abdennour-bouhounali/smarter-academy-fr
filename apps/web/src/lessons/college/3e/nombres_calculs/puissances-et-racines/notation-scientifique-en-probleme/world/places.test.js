// Lesson `notation-scientifique-en-probleme` in « Le monde réglable » (`tunable-world`): the science lab — the wall
// of measures (a scientific writing), the calculation board (a product, a quotient), « combien de fois ? » (an order
// of magnitude). Every answer of its road is computed here again by hand, in French typography.
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkSci, outcomeOf, winOf } from '../../../../../../common/gameworld/tunable/sci/sci';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CALCULS, FOIS, MESURES, ROAD, WARMUP, WARM_SKILLS } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const BOARDS = ['mesures', 'calcul', 'fois'];
const KEYS = ['ecrire', 'calculer', 'ordre'];
const holds = (build, values) => verifyClaim(build(values).claim);
/** What the scene sends for the winning handles: [front in hundredths, sign, exponent]. */
const sent = (G, pool) => pool.map((n) => outcomeOf(G, n, winOf(G, n)).values);

describe('the road of « notation-scientifique-en-probleme »: the science lab', () => {
  it('seven places: the warm-up, three boards, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...BOARDS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...BOARDS.map(() => 'sci')]);
    expect(place('carnet').rounds).toHaveLength(3);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    BOARDS.forEach((id) => expect(() => checkSci(place(id).scene), id).not.toThrow());
    expect(BOARDS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(BOARDS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toBeUndefined(); // ONE world: nothing kept behind another address (founder, 2026-12-10)
  });

  it('ONE story, on foot, in the lab: no beam, no lighthouse, no jetpack of the former world', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.world).toBe('Le labo de sciences');
    const read = ROAD.places
      .slice(0, 4)
      .map(({ rounds, scene, lesson: l, key, ...q }) => ({ ...q, example: l?.example() }));
    const asks = BOARDS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))].filter(Boolean)),
    );
    expect([...stringsIn({ ...ROAD, places: read }), ...asks].join(' ')).not.toMatch(
      /phare|faisceau|jetpack|réacteur|faux\b|€|euro/i,
    );
    for (const t of [...read.map((q) => q.example).filter(Boolean), ...read.map((q) => q.bravo)])
      expect(typographyErrors(t), t).toEqual([]);
    for (const t of goals('mesures').flatMap((G) => [G.intro, ...G.pool.map((n) => G.ask(n))]))
      expect(typographyErrors(t), t).toEqual([]);
    for (const t of [...FOIS.times, ...FOIS.once].map((n) => n.text)) {
      expect(typographyErrors(t), t).toEqual([]);
      expect(t, t).not.toContain('*');
    }
  });

  it('the warm-up: the yard’s questions and skills, and the rules of lesson 1', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items.slice(0, QUIZ.length)).toEqual(QUIZ);
    expect(w.scene.items.slice(QUIZ.length).map((q) => q.skill)).toEqual(['regles', 'regles']);
    expect(w.scene.skills).toEqual({ ...SKILLS, regles: WARM_SKILLS.regles });
    for (const q of WARMUP)
      for (const t of [q.q, q.why, ...q.no.filter(Boolean)]) expect(typographyErrors(t), t).toEqual([]);
  });

  it('the wall of measures: one digit in front, the exponent counts the ranks', () => {
    const [write, once] = goals('mesures');
    expect([write.need, once.once]).toEqual([3, true]);
    // by hand: 384 000 ; 0,000 002 ; 150 000 000 ; 0,000 07
    expect(sent(write, MESURES.write)).toEqual([
      [384, 0, 5],
      [200, 1, 6],
      [150, 0, 8],
      [700, 1, 5],
    ]);
    // by hand: 12 800 ; 0,000 008 ; 4 500 000 000 ; 0,000 5
    expect(sent(once, MESURES.once)).toEqual([
      [128, 0, 4],
      [800, 1, 6],
      [450, 0, 9],
      [500, 1, 4],
    ]);
    expect(write.ask(MESURES.write[0])).toContain('La Lune est à $384\\,000$ km.');
    expect(write.ask(MESURES.write[1])).toContain('$0{,}000\\,002$ m');
    expect(checkSci(place('mesures').scene).rail).toEqual([-9, 13]);
  });

  it('the calculation board: the fronts, the powers of ten, then ONE digit in front', () => {
    const [calc, once] = goals('calcul');
    // by hand: 6 × 10⁷ ; 20 × 10⁵ ; 2 × 10⁵ ; 10 × 10⁴ ; 0,3 × 10⁵
    expect(sent(calc, CALCULS.calc)).toEqual([
      [600, 0, 7],
      [200, 0, 6],
      [200, 0, 5],
      [100, 0, 5],
      [300, 0, 4],
    ]);
    // by hand: 30 × 10⁷ ; 3 × 10⁸ ; 20 × 10⁻⁷ ; 0,25 × 10⁻³
    expect(sent(once, CALCULS.once)).toEqual([
      [300, 0, 8],
      [300, 0, 8],
      [200, 1, 6],
      [250, 1, 4],
    ]);
    expect(place('calcul').lesson.example()).toContain('= 20 \\times 10^{5} = 2 \\times 10^{6}');
  });

  it('« combien de fois ? »: a quotient, the big measure first', () => {
    const [times, once] = goals('fois');
    expect([times.need, once.once]).toEqual([2, true]);
    // by hand: 8 ÷ 2 × 10⁴ ; 0,2 × 10³ ; 2 × 10³
    expect(sent(times, FOIS.times)).toEqual([
      [400, 0, 4],
      [200, 0, 2],
      [200, 0, 3],
    ]);
    // by hand: 3 × 10³ ; 0,6 × 10³ ; 3 × 10⁵
    expect(sent(once, FOIS.once)).toEqual([
      [300, 0, 3],
      [600, 0, 2],
      [300, 0, 5],
    ]);
    FOIS.times.forEach((n) => expect(winOf(times, n).op).toBe(0));
  });

  it('each key place states its lesson: the yard’s key and blocks, an example with the place’s own numbers', () => {
    BOARDS.forEach((id, i) => {
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(place(id).lesson.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
    });
    expect(place('mesures').lesson.example()).toContain('384\\,000 = 3{,}84 \\times 10^{5}');
    expect(place('mesures').lesson.example()).toContain('0{,}000\\,002 = 2 \\times 10^{-6}');
    expect(place('fois').lesson.example()).toContain('= 4 \\times 10^{4}');
  });

  it('a first-try one launch is evidence the server can check: every right answer holds, another does not', () => {
    BOARDS.forEach((id, i) => {
      const G = goals(id).at(-1);
      G.pool.forEach((n) => {
        const right = outcomeOf(G, n, winOf(G, n)).values;
        const build = G.evidence(n);
        expect(build(right).key, id).toBe(KEYS[i]);
        expect(holds(build, right), `${id} ${JSON.stringify(n)}`).toBe(true);
        expect(holds(build, [right[0], right[1], right[2] + 1]), id).toBe(false);
        expect(holds(build, [right[0], 1 - right[1], right[2]]), id).toBe(false);
      });
    });
  });
});
