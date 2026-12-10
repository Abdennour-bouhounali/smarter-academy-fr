// Lesson `prouver-avec-le-calcul-litteral` in « Le monde réglable » (`tunable-world`): the shared garden's greenhouse —
// a planting slip, two slips, a counter-example, rows that follow one another. Every number of its road is computed
// here again by hand (a slip is PLAYED on numbers), and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkRecipe } from '../../../../../../common/gameworld/tunable/recipe/recipe';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { agreeOf, CONTRE, FICHE, FICHES, RANGEES, ROAD } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['fiche-de-plantation', 'deux-fiches', 'contre-exemple', 'rangees'];
const KEYS = ['machine', 'preuve', 'contre-exemple', 'entiers'];
/** A slip played by hand on a tray of x plants. */
const play = (steps, x) => steps.reduce((v, [op, n]) => (op === 'plus' ? v + n : op === 'minus' ? v - n : v * n), x);
/** Its reduced form [a, b], read on two trays. */
const reduced = (steps) => [play(steps, 1) - play(steps, 0), play(steps, 0)];
const holds = (build, values) => verifyClaim(build(values).claim);

describe('the road of « prouver-avec-le-calcul-litteral »: the slips of the greenhouse', () => {
  it('eight places: the warm-up, four places of the greenhouse, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 5).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'recipe')]);
    expect(place('carnet').rounds).toHaveLength(4);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkRecipe(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3, 4]);
    expect(lesson.road).toBe(ROAD);
    // the world it played before stays playable
    expect(lesson.keep).toEqual({ reglable: 'tunable-world', dalles: 'slab-yard' });
    // the tablet of each rule: the yard's worked examples and its sentences
    expect(lesson.rules.machine.math).toEqual(['(x + 7) \\times 3 = 3(x + 7)']);
    expect(lesson.rules.preuve.notes).toHaveLength(2);
  });

  it('ONE story, on foot: a greenhouse — no customer, no slab, no machine, no money', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('jardin partagé');
    const read = ROAD.places
      .slice(0, 5)
      .map(({ rounds, scene, lesson: l, key, ...q }) => ({ ...q, example: l?.example() }));
    const asks = ROOMS.flatMap((id) => goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))]));
    const said = [...stringsIn({ ...ROAD, places: read }), ...asks, place('carnet').text, place('carnet').bravo].join(
      ' ',
    );
    expect(said).not.toMatch(/€|euro|prix|payer|client|dalle|chantier|terrasse|palette|machine|recette/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
  });

  it('the slip: the same steps in another order do not leave the same bench', () => {
    const G = goals('fiche-de-plantation');
    expect(G.map((q) => q.kind)).toEqual(['hold', 'hold']);
    expect(G[0].need).toBe(3);
    expect(G[1].once).toBe(true);
    // « ajoute 3, double tout » then « double tout, ajoute 3 »: 2x + 6 and 2x + 3
    expect(reduced(FICHE.hold[0][0])).toEqual([2, 6]);
    expect(reduced(FICHE.hold[1][0])).toEqual([2, 3]);
    expect([...FICHE.hold[0][0]].reverse()).toEqual(FICHE.hold[1][0]);
    // every slip multiplies something that was added: a distribution is met
    for (const [steps] of [...FICHE.hold, ...FICHE.once].filter((_, i) => i !== 1)) {
      const spread = steps.some((s, i) => s[0] === 'times' && i > 0);
      expect(spread, JSON.stringify(steps)).toBe(true);
    }
    // no slip of the road is the carnet's (add 5, × 4, − 7) or the brevet's (add 5, × 2, − 10)
    const forms = [...FICHE.hold, ...FICHE.once].map(([steps]) => String(reduced(steps)));
    expect(forms).not.toContain('4,13');
    expect(new Set(forms).size).toBe(forms.length - 0);
  });

  it('two slips: some pairs always agree, others do not — and the one launch meets both', () => {
    const G = goals('deux-fiches');
    expect(G.map((q) => q.kind)).toEqual(['twin', 'twin']);
    expect(G[1].once).toBe(true);
    const same = (pool) => pool.map(([A, B]) => String(reduced(A)) === String(reduced(B)));
    expect(same(FICHES.twin)).toEqual([true, false, true, false, true]);
    expect(same(FICHES.once)).toEqual([true, false, true]);
    // two slips that always agree are never the same slip, and agree on every tray
    for (const [A, B] of [...FICHES.twin, ...FICHES.once]) {
      expect(JSON.stringify(A)).not.toBe(JSON.stringify(B));
      if (String(reduced(A)) === String(reduced(B)))
        for (let x = 0; x < 10; x += 1) expect(play(A, x), JSON.stringify(A)).toBe(play(B, x));
    }
  });

  it('the counter-example: the two slips agree for the ONE tray Malik tried, and for no other', () => {
    const G = goals('contre-exemple');
    expect(G.map((q) => q.kind)).toEqual(['counter', 'counter']);
    expect(G[0].need).toBe(3);
    for (const n of [...CONTRE.counter, ...CONTRE.once]) {
      const agree = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((x) => play(n[0], x) === play(n[1], x));
      expect(agree, JSON.stringify(n)).toEqual([agreeOf(n)]);
      expect(G[0].ask(n)).toContain(`J’ai essayé avec $x = ${agree[0]}$`);
    }
    // the tray he tried is not always the same
    expect(new Set([...CONTRE.counter, ...CONTRE.once].map(agreeOf)).size).toBeGreaterThanOrEqual(4);
  });

  it('the rows: n, n + 1, n + 2… — their sum, then equal rows for an odd number of rows', () => {
    const G = goals('rangees');
    expect(G.map((q) => q.kind)).toEqual(['rows', 'equal', 'equal']);
    expect(G[2].once).toBe(true);
    for (const [k, X] of Object.values(RANGEES).flat()) {
      let sum = 0;
      for (let i = 0; i < k; i += 1) sum += X + i;
      expect(sum, `${k},${X}`).toBe(k * X + (k * (k - 1)) / 2);
    }
    for (const [k, X] of [...RANGEES.equal, ...RANGEES.once]) {
      expect(k % 2, String(k)).toBe(1);
      let sum = 0;
      for (let i = 0; i < k; i += 1) sum += X + i;
      expect(sum).toBe(k * (X + (k - 1) / 2));
    }
    // the sum of rows is never the carnet's written answer (three rows: 3n + 3); the equal rows meet it once, with
    // five rows beside it — the carnet asks it again on paper
    expect(RANGEES.rows.map((n) => n[0])).not.toContain(3);
    expect(new Set(RANGEES.equal.map((n) => n[0]))).toEqual(new Set([3, 5]));
    expect(G[0].ask([4, 3])).toContain('$4$ rangées');
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(place('fiche-de-plantation').lesson.example()).toContain('s’écrit $2(x + 3)$, soit $2x + 6$');
    expect(place('deux-fiches').lesson.example()).toContain('$2(x + 3) = 2x + 6$. Celle de Malik');
    expect(place('contre-exemple').lesson.example()).toContain('pour $x = 1$, l’une donne $5$ et l’autre $4$');
    expect(place('rangees').lesson.example()).toContain(
      '$n + (n + 1) + (n + 2) + (n + 3) + (n + 4) = 5n + 10 = 5(n + 2)$',
    );
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    // 4(x + 2) − 3 = 4x + 5
    const slip = goals('fiche-de-plantation')[1].evidence(FICHE.once[0]);
    expect(slip([4, 5]).key).toBe('machine');
    expect(holds(slip, [4, 5])).toBe(true);
    expect(holds(slip, [4, 0])).toBe(false); // the pots not multiplied: 2 − 3 … nothing left
    expect(holds(slip, [1, 5])).toBe(false);
    expect(holds(slip, [4, 8])).toBe(false); // the last step forgotten
    // Inès 3(x + 3) = 3x + 9, Malik 3x + 9: always the same
    const twin = goals('deux-fiches')[1].evidence(FICHES.once[0]);
    expect(twin([3, 9, 3, 9, 0]).key).toBe('preuve');
    expect(holds(twin, [3, 9, 3, 9, 0])).toBe(true);
    expect(holds(twin, [3, 9, 3, 9, 1])).toBe(false); // the word
    expect(holds(twin, [3, 3, 3, 9, 0])).toBe(false); // the pots not tripled
    expect(holds(twin, [3, 9, 3, 6, 0])).toBe(false); // Malik's slip
    // Inès 2(x + 4) = 2x + 8, Malik 2x + 4: not always
    const other = goals('deux-fiches')[1].evidence(FICHES.once[1]);
    expect(holds(other, [2, 8, 2, 4, 1])).toBe(true);
    expect(holds(other, [2, 8, 2, 4, 0])).toBe(false);
    // Inès 3x + 2, Malik 2x + 7: they agree for x = 5 only
    const counter = goals('contre-exemple')[1].evidence(CONTRE.once[0]);
    expect(counter([1, 5, 9]).key).toBe('contre-exemple');
    expect(holds(counter, [1, 5, 9])).toBe(true);
    expect(holds(counter, [0, 2, 7])).toBe(true);
    expect(holds(counter, [5, 17, 17])).toBe(false); // the tray Malik tried: no counter-example
    expect(holds(counter, [1, 5, 8])).toBe(false); // Malik's slip miscounted
    expect(holds(counter, [1, 6, 9])).toBe(false);
    // n + … + (n + 4) = 5(n + 2)
    const rows = goals('rangees')[2].evidence(RANGEES.once[0]);
    expect(rows([2]).key).toBe('entiers');
    expect(holds(rows, [2])).toBe(true);
    expect(holds(rows, [4])).toBe(false);
    expect(holds(rows, [10])).toBe(false);
    expect(holds(goals('rangees')[2].evidence(RANGEES.once[1]), [1])).toBe(true);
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
