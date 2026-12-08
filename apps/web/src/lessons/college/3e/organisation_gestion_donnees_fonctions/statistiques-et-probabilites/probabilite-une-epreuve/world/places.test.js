// Lesson `probabilite-une-epreuve` in « Le monde réglable » (`tunable-world`): three more stands of the school fair — a
// wheel of colours whose outcomes are counted and compared, a duck pond where a probability is counted, a wheel of
// stars where the contrary event is asked. Every number of its road is computed here again by hand, and every
// sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkChance } from '../../../../../../common/gameworld/tunable/chance/chance';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CANARDS, COULEURS, GRANDE, ROAD } from './places';
import { BADGES, BASSIN, BREVET, ETOILES, QUIZ, ROUE, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['roue-des-couleurs', 'peche-aux-canards', 'roue-aux-etoiles'];
const KEYS = ['issues', 'compter', 'contraire'];
// —— an experiment, by hand: the colours of its equal parts (or of its ducks) ——
const tally = (parts) => {
  const t = {};
  for (const c of parts) t[c] = (t[c] ?? 0) + 1;
  return t;
};
const colours = (parts) => Object.keys(tally(parts)).length;
const even = (parts) => Object.values(tally(parts)).every((k) => k === Object.values(tally(parts))[0]);
/** [favourable, possible] of an event. */
const chance = ([parts, event]) => {
  let have = 0;
  for (const c of parts) if (event.includes(c)) have += 1;
  return [have, parts.length];
};
/** [numerator, denominator] of its contrary. */
const contrary = (n) => [chance(n)[1] - chance(n)[0], chance(n)[1]];
const holds = (build, values) => verifyClaim(build(values).claim);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the road of « probabilite-une-epreuve »: three more stands of the school fair', () => {
  it('seven places: the warm-up, three stands, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'chance')]);
    expect(ROOMS.map((id) => place(id).scene.skin)).toEqual(['wheel', 'pond', 'wheel']);
    expect(place('carnet').rounds).toHaveLength(3);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkChance(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
  });

  it('ONE story, on foot: a school fair — no money, no bet', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('fête du collège');
    expect(ROAD.world).toBe('La fête du collège');
    expect(ROOMS.map((id) => place(id).scene.host)).toEqual([
      'Nora, à la roue des couleurs',
      'Malo, à la pêche aux canards',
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
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['issue', 'part', 'reste']);
    for (const s of Object.values(SKILLS))
      expect(s.lesson.path).toMatch(
        /^\/courses\/college\/[45]e\/(donnees_probabilites|nombres_calculs)\/[a-z-]+-[45]e$/,
      );
  });

  it('the wheel of colours: outcomes are counted, then compared — the word « équiprobables » comes last', () => {
    const G = goals('roue-des-couleurs');
    expect(G.map((q) => q.kind)).toEqual(['list', 'fair', 'fair']);
    expect([G[2].once, G[2].named, Boolean(G[1].named)]).toEqual([true, true, false]);
    expect(COULEURS.list[0][0]).toBe(ROUE);
    // the colours of each wheel
    expect(COULEURS.list.map(([p]) => colours(p))).toEqual([3, 4, 5]);
    expect(COULEURS.fair.map(([p]) => [colours(p), even(p)])).toEqual([
      [3, true],
      [3, false],
      [5, true],
      [3, false],
    ]);
    expect(COULEURS.once.map(([p]) => [colours(p), even(p)])).toEqual([
      [2, true],
      [3, false],
      [4, true],
    ]);
    // the wheels he must get through hold both answers
    expect(new Set(COULEURS.fair.slice(0, G[1].need).map(([p]) => even(p))).size).toBe(2);
    // the name comes with the last goal, never in what is said before
    for (const t of [G[0].intro, G[0].again, G[0].ask(), G[1].intro, G[1].again, G[1].ask()])
      expect(t).not.toMatch(/équiprobable/);
    expect(G[0].intro).toContain('est une *issue*');
    expect(G[1].intro).toContain('*autant de chances*');
    expect(G[2].intro).toContain('des issues *équiprobables*');
  });

  it('the pond: favourable outcomes over possible ones, for one colour then for two', () => {
    const G = goals('peche-aux-canards');
    expect(G.map((q) => q.kind)).toEqual(['chance', 'chance', 'chance']);
    expect(G[2].once).toBe(true);
    expect(G.some((q) => q.merged)).toBe(false);
    expect(CANARDS.one[0][0]).toBe(BASSIN);
    expect(CANARDS.one.map(chance)).toEqual([
      [3, 8],
      [4, 10],
      [6, 12],
    ]);
    expect(CANARDS.two.map(chance)).toEqual([
      [5, 10],
      [5, 12],
      [8, 15],
    ]);
    expect(CANARDS.once.map(chance)).toEqual([
      [4, 16],
      [8, 14],
      [4, 18],
    ]);
    for (const [, event] of CANARDS.one) expect(event).toHaveLength(1);
    for (const [, event] of CANARDS.two) expect(event).toHaveLength(2);
    expect(G[0].ask(CANARDS.one[0])).toContain('pêcher un canard jaune');
    expect(G[1].ask(CANARDS.two[0])).toContain('pêcher un canard rouge ou bleu');
    expect(G[0].intro).toContain('La *probabilité*');
  });

  it('the wheel of stars: equal parts counted on a wheel of sectors, then the contrary event', () => {
    const G = goals('roue-aux-etoiles');
    expect(G.map((q) => q.kind)).toEqual(['chance', 'contrary', 'contrary']);
    expect([G[0].merged, G[2].once]).toEqual([true, true]);
    expect(GRANDE.parts[0][0]).toBe(ROUE);
    expect(GRANDE.contrary[0][0]).toBe(ETOILES);
    // one colour of three is not one chance in three: the parts are what is counted
    expect(GRANDE.parts.map(chance)).toEqual([
      [3, 6],
      [2, 8],
      [7, 12],
    ]);
    expect(GRANDE.parts.map(([p]) => even(p))).toEqual([false, false, false]);
    // the event that is given, and its contrary
    expect(GRANDE.contrary.map(chance)).toEqual([
      [3, 12],
      [5, 16],
      [7, 10],
    ]);
    expect(GRANDE.contrary.map(contrary)).toEqual([
      [9, 12],
      [11, 16],
      [3, 10],
    ]);
    expect(GRANDE.once.map(chance)).toEqual([
      [5, 24],
      [7, 18],
      [3, 20],
    ]);
    expect(GRANDE.once.map(contrary)).toEqual([
      [19, 24],
      [11, 18],
      [17, 20],
    ]);
    // the contrary is the long one to count: the event holds fewer outcomes
    for (const n of GRANDE.once) expect(chance(n)[0]).toBeLessThan(contrary(n)[0]);
    expect(G[1].ask(GRANDE.contrary[0])).toContain('$p(\\text{étoile}) = \\dfrac{3}{12}$');
    expect(G[1].ask(GRANDE.contrary[0])).toContain('$p(\\text{pas d’étoile})$');
    expect(G[1].intro).toContain('l’événement *contraire*');
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect([colours(ROUE), ROUE.length, tally(ROUE)]).toEqual([3, 6, { 0: 3, 1: 2, 2: 1 }]);
    expect(chance([BASSIN, [3]])).toEqual([3, 8]);
    expect(chance([ETOILES, [7]])).toEqual([3, 12]);
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    // two colours of equal shares: 2 outcomes, the same chances
    const fair = goals('roue-des-couleurs')[2].evidence(COULEURS.once[0]);
    expect(fair([2, 1]).key).toBe('issues');
    expect(holds(fair, [2, 1])).toBe(true);
    expect(holds(fair, [2, 0])).toBe(false);
    expect(holds(fair, [COULEURS.once[0][0].length, 1])).toBe(false); // the parts counted as outcomes
    expect(holds(goals('roue-des-couleurs')[2].evidence(COULEURS.once[1]), [3, 0])).toBe(true);
    expect(holds(goals('roue-des-couleurs')[2].evidence(COULEURS.once[1]), [3, 1])).toBe(false);
    // sixteen ducks, four of the asked colour
    const count = goals('peche-aux-canards')[2].evidence(CANARDS.once[0]);
    expect(count([4, 16]).key).toBe('compter');
    expect(holds(count, [4, 16])).toBe(true);
    expect(holds(count, [4, 12])).toBe(false); // the other ducks as the denominator
    expect(holds(count, [1, 4])).toBe(false);
    // twenty-four parts, five of the event: the contrary
    const not = goals('roue-aux-etoiles')[2].evidence(GRANDE.once[0]);
    expect(not([19, 24]).key).toBe('contraire');
    expect(holds(not, [19, 24])).toBe(true);
    expect(holds(not, [5, 24])).toBe(false); // the event itself
    expect(holds(not, [19, 19])).toBe(false);
  });

  it('the carnet and the brevet: every number expected is computed from its experiment', () => {
    // a die: six faces, the multiples of 3 are 3 and 6
    expect([W1.faces, W1.multiple]).toEqual([6, 3]);
    expect(holds(WRITTEN.issues.evidence, [6, 2])).toBe(true);
    expect(holds(WRITTEN.issues.evidence, [6, 3])).toBe(false);
    // an urn: 5 + 4 + 3 = 12 balls, 4 of the asked colour
    expect(W2.balls[0] + W2.balls[1] + W2.balls[2]).toBe(12);
    expect(W2.balls[W2.pick]).toBe(4);
    expect(holds(WRITTEN.compter.evidence, [4, 12])).toBe(true);
    expect(holds(WRITTEN.compter.evidence, [4, 8])).toBe(false); // the other balls as the denominator
    // a class of 25, 7 by bike: 18 do not
    expect(W3.total - W3.bike).toBe(18);
    expect(holds(WRITTEN.contraire.evidence, [18, 25])).toBe(true);
    expect(holds(WRITTEN.contraire.evidence, [7, 25])).toBe(false);
    // the badges: 9 + 7 + 5 + 3 = 24
    expect(BADGES.counts[0] + BADGES.counts[1] + BADGES.counts[2] + BADGES.counts[3]).toBe(24);
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [4, 24])).toBe(true);
    expect(holds(p1.evidence, [4, 4])).toBe(false);
    expect(holds(p2.evidence, [12, 24])).toBe(true);
    expect(holds(p2.evidence, [2, 4])).toBe(false); // two colours of four
    expect(holds(p3.evidence, [21, 24])).toBe(true);
    expect(holds(p3.evidence, [3, 24])).toBe(false);
    // the holes of every template hold the numbers its evidence expects
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.issues.template)).toEqual([6, 2]);
    expect(holes(WRITTEN.compter.template)).toEqual([4, 12]);
    expect(holes(WRITTEN.contraire.template)).toEqual([18, 25]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [4, 24],
      [12, 24],
      [21, 24],
    ]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { issues: 0, equi: 0, proba: 0, union: 0, contraire: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const frac = (a, n) => `$\\dfrac{${a}}{${n}}$`;
    for (let n = 0; n < 400; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'issues' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          issues: () => `$${w.counts.length}$`,
          equi: () =>
            w.parts[0] === w.parts[1] && w.parts[1] === w.parts[2] ? 'sont équiprobables' : 'ne sont pas équiprobables',
          proba: () => frac(w.a, w.n),
          union: () => frac(w.balls[0] + w.balls[1], w.balls[0] + w.balls[1] + w.balls[2]),
          contraire: () => frac(w.n - w.a, w.n),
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
