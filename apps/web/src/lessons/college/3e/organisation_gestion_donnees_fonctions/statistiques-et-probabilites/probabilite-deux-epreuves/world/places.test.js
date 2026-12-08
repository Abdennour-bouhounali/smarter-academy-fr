// Lesson `probabilite-deux-epreuves` in « Le monde réglable » (`tunable-world`): three more stands of the school fair —
// a photo booth whose two wheels are ranged in a table, the giant dice whose sums fill a table of 36 cells, the wheel
// of stars spun twice where « at least once » goes through its contrary. Every number of its road is computed here
// again by hand, and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkPairs } from '../../../../../../common/gameworld/tunable/pairs/pairs';
import { STAR } from '../../../../../../common/gameworld/tunable/chance/chance';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { DES, LANCERS, PHOTO, ROAD } from './places';
import { BREVET, CHAPEAUX, DE, ECHARPES, QUIZ, ROUE, SACS, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight, sumsOf } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['photomaton', 'des-geants', 'deux-lancers'];
const KEYS = ['tableau', 'cases', 'aumoins'];
// —— two experiments, by hand: every pair of their equal parts ——
const size = ([A, B]) => [A.faces.length, B.faces.length];
const total = (n) => size(n)[0] * size(n)[1];
/** How many pairs (x, y) of the two experiments a test keeps. */
const count = ([A, B], test) => {
  let k = 0;
  for (const x of A.faces) for (const y of B.faces) if (test(x, y)) k += 1;
  return k;
};
/** An event of the road, read by hand. */
const test = (ev) =>
  ({
    sum: (x, y) => x + y === ev.v,
    min: (x, y) => x + y >= ev.v,
    max: (x, y) => x + y <= ev.v,
    same: (x, y) => x === y,
    both: (x, y) => x === ev.c && y === ev.c,
    none: (x, y) => x !== ev.c && y !== ev.c,
    one: (x, y) => x === ev.c || y === ev.c,
  })[ev.t];
/** [favourable cells, cells] of a question [A, B, event]. */
const chance = (n) => [count(n, test(n[2])), total(n)];
const holds = (build, values) => verifyClaim(build(values).claim);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the road of « probabilite-deux-epreuves »: three more stands of the school fair', () => {
  it('seven places: the warm-up, three stands, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'pairs')]);
    expect(place('carnet').rounds).toHaveLength(3);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkPairs(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
  });

  it('ONE story, on foot: a school fair — no money, no bet, no tree', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('fête du collège');
    expect(ROAD.world).toBe('La fête du collège');
    expect(ROOMS.map((id) => place(id).scene.host)).toEqual([
      'Lina, au photomaton',
      'Hugo, aux dés géants',
      'Jade, à la roue aux étoiles',
    ]);
    const read = ROAD.places
      .slice(0, 4)
      .map(({ rounds, scene, lesson: l, key, ...q }) => ({ ...q, example: l?.example() }));
    const asks = ROOMS.flatMap((id) => goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))]));
    const said = [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)].join(
      ' ',
    );
    expect(said).not.toMatch(/€|euro|\bprix\b|payer|argent|\bpari\b|\bmise\b|gagn|\blot\b|tombola|loterie/i);
    expect(said).not.toMatch(/\barbres?\b|branche/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['compter', 'tableau', 'reste']);
    expect(Object.values(SKILLS).map((s) => s.lesson.path)).toEqual([
      '/courses/college/4e/donnees_probabilites/probabilites-4e',
      '/courses/college/6e/donnees_proportionnalite/tableaux',
      '/courses/college/4e/nombres_calculs/nombres-rationnels-4e',
    ]);
  });

  it('the photo booth: the lines and columns of the table, then its cells — its name comes last', () => {
    const G = goals('photomaton');
    expect(G.map((q) => q.kind)).toEqual(['lines', 'cells', 'table']);
    expect([G[2].once, place('photomaton').scene.skin]).toEqual([true, 'costume']);
    expect(PHOTO.lines[0]).toEqual([CHAPEAUX, ECHARPES]);
    expect(PHOTO.lines.map(size)).toEqual([
      [3, 4],
      [2, 5],
      [4, 3],
    ]);
    expect(PHOTO.cells.map(total)).toEqual([8, 15, 16]);
    expect(PHOTO.once.map((n) => [...size(n), total(n)])).toEqual([
      [4, 6, 24],
      [2, 6, 12],
      [5, 3, 15],
    ]);
    // a wheel never shows the same colour twice: a part is an outcome he can name
    for (const n of [...PHOTO.lines, ...PHOTO.cells, ...PHOTO.once])
      for (const A of n) expect(new Set(A.faces).size).toBe(A.faces.length);
    // rows and columns are told apart: no square table where swapping them would pass
    for (const n of [...PHOTO.lines, ...PHOTO.once]) expect(size(n)[0]).not.toBe(size(n)[1]);
    // the name comes with the last goal, never in what is said before
    for (const t of [G[0].intro, G[0].again, G[0].ask(), G[1].intro, G[1].again, G[1].ask()])
      expect(t).not.toMatch(/double entrée/);
    expect(G[1].intro).toContain('une *issue* des deux épreuves');
    expect(G[2].intro).toContain('un *tableau à double entrée*');
  });

  it('the giant dice: favourable cells over the 36 cells, for one sum then for several', () => {
    const G = goals('des-geants');
    expect(G.map((q) => q.kind)).toEqual(['chance', 'chance', 'chance']);
    expect(G.map((q) => q.show)).toEqual(['sum', 'sum', 'sum']);
    expect(G[2].once).toBe(true);
    expect(DE.faces).toEqual([1, 2, 3, 4, 5, 6]);
    for (const n of [...DES.sum, ...DES.more, ...DES.once]) expect([n[0], n[1]]).toEqual([DE, DE]);
    expect(DES.sum.map(chance)).toEqual([
      [6, 36],
      [3, 36],
      [4, 36],
    ]);
    expect(DES.more.map(chance)).toEqual([
      [6, 36],
      [10, 36],
      [6, 36],
    ]);
    expect(DES.once.map(chance)).toEqual([
      [5, 36],
      [3, 36],
      [5, 36],
    ]);
    // an event of the road is never one lone cell: it must be looked for across the table
    for (const n of [...DES.sum, ...DES.more, ...DES.once]) expect(chance(n)[0]).toBeGreaterThan(1);
    expect(G[0].intro).toContain('Chaque case a autant de chances que les autres');
  });

  it('the wheel of stars spun twice: two stars, none, then at least one through its contrary', () => {
    const G = goals('deux-lancers');
    expect(G.map((q) => q.kind)).toEqual(['chance', 'least', 'least']);
    expect(G[2].once).toBe(true);
    expect(LANCERS.count[0].slice(0, 2)).toEqual([ROUE, ROUE]);
    expect(ROUE.faces.filter((c) => c === STAR)).toHaveLength(1);
    expect(ROUE.faces).toHaveLength(4);
    // the same wheel twice, each time
    for (const n of [...LANCERS.count, ...LANCERS.least, ...LANCERS.once]) expect(n[0]).toEqual(n[1]);
    expect(LANCERS.count.map(chance)).toEqual([
      [1, 16],
      [9, 16],
      [9, 25],
    ]);
    expect(LANCERS.least.map(chance)).toEqual([
      [7, 16],
      [16, 25],
      [5, 9],
    ]);
    expect(LANCERS.once.map(chance)).toEqual([
      [11, 36],
      [20, 36],
      [9, 25],
    ]);
    // « at least once » and « never » share the table: what the host gives and what is asked add up to all the cells
    for (const n of [...LANCERS.least, ...LANCERS.once]) {
      const never = count(n, (x, y) => x !== STAR && y !== STAR);
      expect(never + chance(n)[0]).toBe(total(n));
      // the cell of two stars exists: counting « one star only » is not enough
      expect(count(n, (x, y) => x === STAR && y === STAR)).toBeGreaterThan(0);
    }
    expect(G[1].ask(LANCERS.least[0])).toContain('\\dfrac{9}{16}');
    expect(G[2].ask(LANCERS.once[0])).toContain('\\dfrac{25}{36}');
    expect(G[1].intro).toContain('Son contraire');
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(place('photomaton').lesson.example()).toContain('$3 \\times 4 = 12$');
    expect(place('des-geants').lesson.example()).toContain('\\dfrac{6}{36}');
    expect(place('deux-lancers').lesson.example()).toContain('1 - \\dfrac{9}{16} = \\dfrac{7}{16}');
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    // four hats, six scarves: 24 costumes
    const table = goals('photomaton')[2].evidence(PHOTO.once[0]);
    expect(table([4, 6, 24]).key).toBe('tableau');
    expect(holds(table, [4, 6, 24])).toBe(true);
    expect(holds(table, [4, 6, 10])).toBe(false); // lines and columns added
    expect(holds(table, [6, 4, 24])).toBe(false); // lines and columns swapped
    // the sum 8: five cells of 36
    const cells = goals('des-geants')[2].evidence(DES.once[0]);
    expect(cells([5, 36]).key).toBe('cases');
    expect(holds(cells, [5, 36])).toBe(true);
    expect(holds(cells, [1, 11])).toBe(false); // one sum of eleven
    expect(holds(cells, [5, 12])).toBe(false); // the cells counted by adding
    // a wheel of six parts, one star, spun twice: 36 − 25
    const least = goals('deux-lancers')[2].evidence(LANCERS.once[0]);
    expect(least([11, 36]).key).toBe('aumoins');
    expect(holds(least, [11, 36])).toBe(true);
    expect(holds(least, [25, 36])).toBe(false); // the contrary itself
    expect(holds(least, [10, 36])).toBe(false); // the cell of two stars forgotten
    expect(holds(least, [12, 36])).toBe(false); // that cell counted twice
  });

  it('the carnet and the brevet: every number expected is computed from its experiment', () => {
    // a coin then a wheel of five parts: 2 lines, 5 columns, 10 cells
    expect([W1.coin, W1.wheel]).toEqual([2, 5]);
    expect(holds(WRITTEN.tableau.evidence, [2, 5, 10])).toBe(true);
    expect(holds(WRITTEN.tableau.evidence, [2, 5, 7])).toBe(false);
    // two draws among 1 … 4, the sum 5: 1 + 4, 2 + 3, 3 + 2, 4 + 1
    expect([W2.tokens, W2.sum, sumsOf(W2.tokens, W2.sum)]).toEqual([4, 5, 4]);
    expect(holds(WRITTEN.cases.evidence, [4, 16])).toBe(true);
    expect(holds(WRITTEN.cases.evidence, [1, 7])).toBe(false); // one sum of seven
    // a coin thrown twice: one cell of four has no « pile »
    expect(W3.faces).toBe(2);
    expect(holds(WRITTEN.aumoins.evidence, [3, 4])).toBe(true);
    expect(holds(WRITTEN.aumoins.evidence, [2, 4])).toBe(false);
    // the two bags: 3 × 4 cells; the sum 5 in 1 + 4, 2 + 3, 3 + 2; the token 1 in 3 + 4 − 1 cells
    const bags = [{ faces: [1, 2, 3] }, { faces: [1, 2, 3, 4] }];
    expect([SACS.first, SACS.second]).toEqual(size(bags));
    expect(count(bags, (x, y) => x + y === SACS.sum)).toBe(3);
    expect(count(bags, (x, y) => x === SACS.face || y === SACS.face)).toBe(6);
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [3, 4, 12])).toBe(true);
    expect(holds(p1.evidence, [3, 4, 7])).toBe(false);
    expect(holds(p2.evidence, [3, 12])).toBe(true);
    expect(holds(p2.evidence, [1, 6])).toBe(false); // one sum of six
    expect(holds(p3.evidence, [6, 12])).toBe(true);
    expect(holds(p3.evidence, [7, 12])).toBe(false); // the cell 1 and 1 counted twice
    // the holes of every template hold the numbers its evidence expects
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.tableau.template)).toEqual([2, 5, 10]);
    expect(holes(WRITTEN.cases.template)).toEqual([4, 16]);
    expect(holes(WRITTEN.aumoins.template)).toEqual([3, 4]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [3, 4, 12],
      [3, 12],
      [6, 12],
    ]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { cases: 0, somme: 0, double: 0, aucun: 0, aumoins: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const frac = (a, n) => `$\\dfrac{${a}}{${n}}$`;
    const spin = (n) => ({ faces: Array.from({ length: n }, (_, i) => i + 1) });
    for (let n = 0; n < 400; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'tableau' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          cases: () => `$${w.a * w.b}$`,
          somme: () =>
            frac(
              count([spin(w.n), spin(w.n)], (x, y) => x + y === w.s),
              w.n * w.n,
            ),
          double: () => frac(w.n, w.n * w.n),
          aucun: () =>
            frac(
              count([spin(w.n), spin(w.n)], (x, y) => x > w.k && y > w.k),
              w.n * w.n,
            ),
          aumoins: () => frac(w.n - w.a, w.n),
        }[type]();
        expect(right, w.q).toBe(expected);
        expect(typographyErrors(w.q), w.q).toEqual([]);
      }
    }
    for (const [type, n] of Object.entries(seen)) expect(n, type).toBeGreaterThan(250);
  });

  it('every sentence of the road is French: its spaces, never « faux »', () => {
    const asks = ROOMS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))].filter(Boolean)),
    );
    expect(asks.length).toBeGreaterThan(30);
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
