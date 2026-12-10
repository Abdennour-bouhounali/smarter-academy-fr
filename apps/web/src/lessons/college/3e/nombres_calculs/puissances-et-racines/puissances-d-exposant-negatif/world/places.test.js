// Lesson `puissances-d-exposant-negatif` in « Le monde réglable » (`tunable-world`): the science lab — the optics
// bench (pairs), an image smaller than the slide (the negative exponent), a written order (unfolded), boxes of lenses
// (the rules on exponents). Every answer of its road is computed here again by hand, in French typography.
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkLens, outcomeOf, winOf } from '../../../../../../common/gameworld/tunable/lens/lens';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BANC, BOITES, ECRIT, IMAGE, ROAD } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const BENCHES = ['banc', 'image', 'commande', 'boites'];
const KEYS = ['quotient', 'inverse', 'definition', 'regles'];
const holds = (build, values) => verifyClaim(build(values).claim);
const wins = (G, pool) => pool.map((n) => Object.values(winOf(G, n)));

describe('the road of « puissances-d-exposant-negatif »: the science lab', () => {
  it('eight places: the warm-up, four benches, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...BENCHES, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 5).map((q) => q.scene.kind)).toEqual(['warmup', ...BENCHES.map(() => 'lens')]);
    expect(place('carnet').rounds).toHaveLength(4);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    BENCHES.forEach((id) => expect(() => checkLens(place(id).scene), id).not.toThrow());
    expect(BENCHES.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(BENCHES.map((id) => place(id).module)).toEqual([1, 2, 3, 4]);
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toBeUndefined(); // ONE world: nothing kept behind another address (founder, 2026-12-10)
  });

  it('ONE story, on foot, in the lab: no wheel, no cabin, no jetpack of the former world', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.world).toBe('Le labo de sciences');
    const read = ROAD.places
      .slice(0, 5)
      .map(({ rounds, scene, lesson: l, key, ...q }) => ({ ...q, example: l?.example() }));
    const asks = BENCHES.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))].filter(Boolean)),
    );
    const own = [...stringsIn({ ...ROAD, places: read }), ...asks];
    expect(own.join(' ')).not.toMatch(/roue|cabine|treuil|jetpack|réacteur|faux\b/i);
    for (const t of [...asks, ...read.map((q) => q.example).filter(Boolean), ...read.map((q) => q.bravo)])
      expect(typographyErrors(t), t).toEqual([]);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
  });

  it('the optics bench: the sort that remains (0 enlarges, 1 reduces) and how many', () => {
    const [pairs, once] = goals('banc');
    expect([pairs.need, once.once]).toEqual([3, true]);
    // by hand: 3 − 1 ; 3 − 5 ; 2 − 4 ; 4 − 1 — as { k, side }
    expect(wins(pairs, BANC.pairs)).toEqual([
      [0, 2],
      [1, 2],
      [1, 2],
      [0, 3],
    ]);
    // by hand: 2 − 5 ; 5 − 2 ; 1 − 4 ; 4 − 1
    expect(wins(once, BANC.once)).toEqual([
      [1, 3],
      [0, 3],
      [1, 3],
      [0, 3],
    ]);
    expect(pairs.ask(BANC.pairs[1])).toContain('3 lentilles $\\times 10$ et 5 lentilles $\\div 10$');
  });

  it('smaller than the slide: the exponent after the minus, the denominator', () => {
    const [under, once] = goals('image');
    // by hand: 2⁻³ = 1/8 ; 10⁻² = 1/100 ; 3⁻² = 1/9 ; 5⁻² = 1/25
    expect(wins(under, IMAGE.under)).toEqual([
      [3, 8],
      [2, 100],
      [2, 9],
      [2, 25],
    ]);
    // by hand: 3⁻³ ; 2⁻⁴ ; 4⁻² ; 5⁻³ — a claim holds naturals under 1 000
    expect(wins(once, IMAGE.once)).toEqual([
      [3, 27],
      [4, 16],
      [2, 16],
      [3, 125],
    ]);
    expect(place('image').lesson.example()).toContain('10^{-2} = \\dfrac{1}{10^{2}} = \\dfrac{1}{100}');
  });

  it('the written order: its lenses, then the single power', () => {
    const [unfold, once] = goals('commande');
    // by hand, as { up, down, side, k }
    expect(wins(unfold, ECRIT.unfold)).toEqual([
      [2, 4, 1, 2],
      [4, 1, 0, 3],
      [2, 5, 1, 3],
      [1, 3, 1, 2],
    ]);
    expect(wins(once, ECRIT.once)).toEqual([
      [3, 5, 1, 2],
      [1, 4, 1, 3],
      [5, 2, 0, 3],
      [2, 6, 1, 4],
    ]);
    expect(unfold.ask(ECRIT.unfold[0])).toContain('10^{2} \\times 10^{-4}');
    expect(unfold.ask(ECRIT.unfold[2])).toContain('\\dfrac{3^{2}}{3^{5}}');
  });

  it('the boxes: the exponents are counted', () => {
    const [count, once] = goals('boites');
    // by hand: 12 − 9 = 3 ; 5 − 8 = −3 ; 3 × 4 = 12 ; −4 − 3 = −7
    expect(wins(count, BOITES.count)).toEqual([
      [0, 3],
      [1, 3],
      [0, 12],
      [1, 7],
    ]);
    // by hand: 7 − 10 = −3 ; 6 × 2 = 12 ; 4 − 9 = −5 ; −2 × 5 = −10
    expect(wins(once, BOITES.once)).toEqual([
      [1, 3],
      [0, 12],
      [1, 5],
      [1, 10],
    ]);
    expect(place('boites').lesson.example()).toContain('10^{12} \\times 10^{-9} = 10^{3}');
    expect(place('boites').lesson.example()).toContain('(2^{3})^{4} = 2^{12}');
  });

  it('each key place states its lesson: the yard’s key and blocks, an example with the place’s own bench', () => {
    BENCHES.forEach((id, i) => {
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(place(id).lesson.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
    });
    expect(place('banc').lesson.example()).toContain('\\dfrac{2 \\times 2 \\times 2}{2} = 2 \\times 2 = 2^{2}');
    // no negative exponent is written before the place that teaches it
    expect(place('banc').lesson.example()).not.toMatch(/\^\{-/);
    expect(
      goals('banc')
        .flatMap((G) => [G.intro, G.again].filter(Boolean))
        .join(' '),
    ).not.toMatch(/exposant/);
  });

  it('a first-try one launch is evidence the server can check: the right answer holds, others do not', () => {
    const cases = [
      ['banc', BANC.once[0], [1, 3], [0, 3]],
      ['image', IMAGE.once[1], [4, 16], [4, 8]],
      ['commande', ECRIT.once[2], [0, 3], [0, 7]],
      ['boites', BOITES.once[1], [0, 12], [0, 8]],
    ];
    // every one-launch question of the road gives a claim that holds for its own right answer
    BENCHES.forEach((id) => {
      const G = goals(id).at(-1);
      G.pool.forEach((n) =>
        expect(holds(G.evidence(n), outcomeOf(G, n, winOf(G, n)).values), `${id} ${JSON.stringify(n)}`).toBe(true),
      );
    });
    cases.forEach(([id, n, right, wrong], i) => {
      const G = goals(id).at(-1);
      const build = G.evidence(n);
      expect(build(right).key, id).toBe(KEYS[i]);
      expect(holds(build, right), id).toBe(true);
      expect(holds(build, wrong), id).toBe(false);
      // what the scene sends for the winning handles is that right answer
      expect(outcomeOf(G, n, winOf(G, n)).values, id).toEqual(right);
    });
  });
});
