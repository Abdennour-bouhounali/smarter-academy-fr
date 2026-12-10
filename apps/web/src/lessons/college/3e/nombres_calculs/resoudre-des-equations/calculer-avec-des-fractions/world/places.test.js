// Lesson `calculer-avec-des-fractions` in « Le monde réglable » (`tunable-world`): the juice bar of the school fête —
// the pitcher, the tank, the recipe. Every fraction of its road is computed here again by hand, and every sentence
// is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkJug, HANDLES } from '../../../../../../common/gameworld/tunable/jug/jug';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CUVE, PICHET, RECETTE, ROAD } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['pichet', 'cuve', 'recette'];
const KEYS = ['operation', 'reste', 'priorites'];
// —— fractions by hand: a pair [n, d], reduced ——
const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
const red = (n, d) => [n / g(n, d), d / g(n, d)];
const DO = [
  ([a, b], [c, d]) => red(a * d + c * b, b * d),
  ([a, b], [c, d]) => red(a * d - c * b, b * d),
  ([a, b], [c, d]) => red(a * c, b * d),
  ([a, b], [c, d]) => red(a * d, b * c),
];
const OP = { sum: 0, left: 1, of: 2, times: 3 };
/** What is left of a tank after a/b, then c/d of the rest. */
const left = ([a, b, c, d]) => {
  const first = DO[1]([1, 1], [a, b]);
  return { first, left: DO[1](first, DO[2]([c, d], first)) };
};
/** A recipe by the priorities: brackets first, then × and ÷ before + and −. */
const recipe = ([a, b, o1, c, d, o2, e, f, brackets]) => {
  const firstIsLeft = brackets || o1 >= 2 || o2 < 2;
  const value = firstIsLeft ? DO[o2](DO[o1]([a, b], [c, d]), [e, f]) : DO[o1]([a, b], DO[o2]([c, d], [e, f]));
  const other = firstIsLeft ? DO[o1]([a, b], DO[o2]([c, d], [e, f])) : DO[o2](DO[o1]([a, b], [c, d]), [e, f]);
  return { first: firstIsLeft ? 1 : 2, value, other };
};

describe('the road of « calculer-avec-des-fractions »: the juice bar', () => {
  it('seven places: the warm-up, the pitcher, the tank, the recipe, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', 'jug', 'jug', 'jug']);
    expect(place('carnet').rounds).toHaveLength(4);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkJug(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toBeUndefined(); // ONE world: nothing kept behind another address (founder, 2026-12-10)
  });

  it('ONE story, on foot: a bar where nothing is sold — no money, no word of the island', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('bar à jus');
    const read = ROAD.places.slice(0, 4).map(({ rounds, scene, ...q }) => ({ ...q, example: q.lesson?.example() }));
    const asks = ROOMS.flatMap((id) => goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))]));
    const said = [...stringsIn({ ...ROAD, places: read }), ...asks].join(' ');
    expect(said).not.toMatch(/€|euro|prix|payer|vend[^.]*cher|caisse|lingot|île/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
  });

  it('the pitcher: the four kinds of order, each told by its words; every result fits the pitcher', () => {
    const G = goals('pichet');
    expect(G.map((q) => q.kind)).toEqual(['op', 'op']);
    expect(G[0].need).toBe(4);
    expect(G[1].once).toBe(true);
    // the first four orders are the four kinds
    expect(new Set(PICHET.orders.slice(0, 4).map((n) => n[0]))).toEqual(new Set(['sum', 'left', 'of', 'times']));
    const WORDS = { sum: 'en tout', left: 'reste-t-il', of: 'sont bus', times: 'Combien de verres' };
    for (const pool of [PICHET.orders, PICHET.once]) {
      expect(new Set(pool.map(String)).size).toBe(pool.length);
      pool.forEach((n, i) => {
        const [type, a, b, c, d] = n;
        const r = DO[OP[type]]([a, b], [c, d]);
        if (type === 'times') expect(r[1] === 1 && r[0] <= 8, String(n)).toBe(true);
        else expect(r[0] > 0 && r[0] / r[1] <= 2, String(n)).toBe(true);
        // « the a/b of »: a part, so less than the quantity
        if (type === 'of') expect(r[0] / r[1]).toBeLessThan(c / d);
        expect(G[0].ask(n), String(n)).toContain(WORDS[type]);
        // only its own words: an order never borrows another kind's
        Object.entries(WORDS).forEach(
          ([t, w]) => t !== type && expect(G[0].ask(n).includes(w), `${n} ${w}`).toBe(false),
        );
        expect(type === pool[(i + 1) % pool.length][0], String(n)).toBe(false);
      });
    }
    expect(G[0].ask(['of', 1, 2, 3, 2])).toContain('On en boit $\\frac{1}{2}$');
    expect(G[0].ask(['of', 2, 3, 3, 4])).toContain('les $\\frac{2}{3}$');
  });

  it('the tank: the second serving is a fraction of what is left; whole litres at every step', () => {
    const G = goals('cuve');
    expect(G.map((q) => q.kind)).toEqual(['serve', 'rest', 'litres', 'rest']);
    expect(G[3].once).toBe(true);
    const all = [...CUVE.rest, ...CUVE.once];
    expect(new Set(all.map(String)).size).toBe(all.length);
    for (const n of [...CUVE.serve, ...all]) {
      const t = left(n);
      // adding the two fractions gives ANOTHER answer: the trap is real
      const added = DO[1]([1, 1], DO[0]([n[0], n[1]], [n[2], n[3]]));
      expect(added[0] * t.left[1] === t.left[0] * added[1], String(n)).toBe(false);
      expect(t.left[0]).toBeGreaterThan(0);
    }
    expect(left([1, 3, 1, 4])).toEqual({ first: [2, 3], left: [1, 2] });
    CUVE.litres.forEach((n) => {
      const t = left(n);
      expect((t.first[0] * n[4]) % t.first[1], String(n)).toBe(0);
      expect((t.left[0] * n[4]) % t.left[1], String(n)).toBe(0);
    });
    expect(G[2].ask([1, 5, 1, 2, 60])).toContain('$60$');
  });

  it('the recipe: the order of the operations changes the result; first and second are both met', () => {
    const G = goals('recette');
    expect(G.map((q) => q.kind)).toEqual(['calc', 'calc']);
    expect(G[1].once).toBe(true);
    for (const pool of [RECETTE.calc, RECETTE.once]) {
      expect(new Set(pool.map(String)).size).toBe(pool.length);
      const firsts = pool.map((n) => recipe(n).first);
      expect(new Set(firsts)).toEqual(new Set([1, 2]));
      expect(pool.some((n) => n[8])).toBe(true); // brackets are met
      pool.forEach((n) => {
        const r = recipe(n);
        expect(r.value[0] > 0 && r.value[0] / r.value[1] <= 2, String(n)).toBe(true);
        expect(String(r.value) === String(r.other), String(n)).toBe(false);
        // the answer is never the fraction his handles start on
        expect(String(r.value), String(n)).not.toBe('1,1');
      });
    }
    expect(recipe(RECETTE.calc[0])).toMatchObject({ first: 2, value: [1, 2], other: [1, 3] });
    expect(recipe(RECETTE.calc[2])).toMatchObject({ first: 1, value: [1, 2] });
  });

  it('one unknown per place: no two places share an unknown, a gesture or a goal kind', () => {
    const UNKNOWN = {
      pichet: 'which operation tells an order',
      cuve: 'what is left after a/b, then c/d of the rest',
      recette: 'which operation comes first, then the result',
    };
    expect(new Set(Object.values(UNKNOWN)).size).toBe(ROOMS.length);
    // where his hand chooses, for each goal kind (`JugScene.jsx`): the pitcher's operation is a sign button of the
    // bar (`[data-jg-pick]`), the recipe's order a sign tapped IN the recipe (`[data-jg-sign]`); the walk checks the
    // bar of a recipe holds no sign button
    const GESTURE = {
      op: 'a sign button of the bar',
      serve: 'the tank cut in parts, parts taken',
      rest: 'a fraction typed, a flag on the tank',
      litres: 'litres typed, a flag on the tank',
      calc: 'a sign tapped in the recipe, then a fraction typed',
    };
    // no free exploration here: every goal asks
    const families = ROOMS.map((id) => [...new Set(goals(id).map((gl) => gl.kind))]);
    expect(families).toEqual([['op'], ['serve', 'rest', 'litres'], ['calc']]);
    expect(new Set(families.flat()).size).toBe(families.flat().length);
    // the gestures: the pitcher's operation is a sign button of the bar, the recipe's order a sign tapped IN the recipe
    const gestures = families.map((f) => new Set(f.map((kind) => GESTURE[kind])));
    gestures.forEach((g, i) =>
      gestures.forEach(
        (h, j) => i < j && [...g].forEach((x) => expect(h.has(x), `${ROOMS[i]} ${ROOMS[j]}`).toBe(false)),
      ),
    );
    expect(GESTURE.op).toMatch(/bar/);
    expect(GESTURE.calc).toMatch(/in the recipe/);
    // the handles: the pitcher's `op` is no other place's; the recipe's `first` neither
    const handles = families.map((f) => new Set(f.flatMap((kind) => HANDLES[kind])));
    expect([...handles[0]]).toEqual(['op']);
    expect(handles[2].has('first')).toBe(true);
    [handles[0], handles[1]].forEach((h) => expect(h.has('first')).toBe(false));
    [handles[1], handles[2]].forEach((h) => expect(h.has('op')).toBe(false));
    // each place ends on its own one launch, on its own key
    ROOMS.forEach((id, i) => {
      const last = goals(id).at(-1);
      expect(last.once, id).toBe(true);
      expect(typeof last.evidence, id).toBe('function');
      expect(last.evidence(last.pool[0])([1]).key, id).toBe(KEYS[i]);
    });
    // the recipe's words send the hand to the recipe's signs, never to a button row
    goals('recette').forEach((gl) => expect(`${gl.intro} ${gl.ask(gl.pool[0])}`).toMatch(/[Tt]ouche/));
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      // the yard's rule, its quotation marks given their no-break spaces
      const rule = step.key.rule.replace(/« /g, '« ').replace(/ »/g, ' »');
      expect(place(id).key.rule.startsWith(rule), id).toBe(true);
      [l.example(l.x), place(id).key.rule, place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(place('pichet').lesson.example()).toContain('$\\frac{2}{3}$ $\\times$ $\\frac{3}{4}$ $=$ $\\frac{1}{2}$');
    expect(place('cuve').lesson.example()).toContain('$\\frac{1}{4}$ $\\times$ $\\frac{2}{3}$ $=$ $\\frac{1}{6}$');
    expect(place('cuve').lesson.example()).toContain('$=$ $\\frac{1}{2}$ de la cuve');
    expect(place('recette').lesson.example()).toContain('$\\frac{1}{4}$ $+$ $\\frac{1}{4}$ $=$ $\\frac{1}{2}$');
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const of = goals('pichet')[1].evidence(['of', 3, 4, 4, 3]);
    expect(of([3]).key).toBe('operation');
    expect(holds(of, [3])).toBe(true); // × is the third operation
    expect(holds(of, [1])).toBe(false);
    expect(holds(goals('pichet')[1].evidence(['times', 2, 1, 1, 3]), [4])).toBe(true);
    const rest = goals('cuve')[3].evidence([1, 3, 1, 2]);
    expect(rest([1, 3]).key).toBe('reste');
    expect(holds(rest, [1, 3])).toBe(true);
    expect(holds(rest, [2, 6])).toBe(false); // not irreducible
    expect(holds(rest, [1, 6])).toBe(false); // the two fractions added
    const calc = goals('recette')[1].evidence([5, 6, 1, 1, 2, 2, 1, 3]);
    expect(calc([2, 3]).key).toBe('priorites');
    expect(holds(calc, [2, 3])).toBe(true);
    expect(holds(calc, [1, 9])).toBe(false); // left to right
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
