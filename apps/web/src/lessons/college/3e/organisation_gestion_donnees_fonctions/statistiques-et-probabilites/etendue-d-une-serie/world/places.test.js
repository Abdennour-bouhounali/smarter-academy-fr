// Lesson `etendue-d-une-serie` in « Le monde réglable » (`tunable-world`): the basket stand of the school fair — a
// ribbon from the shortest column to the tallest, the columns levelled, the columns lined up, a duel of two teams.
// Every number of its road is computed here again by hand, and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkScores } from '../../../../../../common/gameworld/tunable/scores/scores';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { calmOf, DUELS, PANIER, PARTAGE, ROAD } from './places';
import { BREVET, BUS, DUEL, EQUIPE, QUIZ, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['tir-au-panier', 'partage-des-balles', 'duel-des-equipes'];
const KEYS = ['etendue', 'centre', 'comparer'];
// —— a series, by hand ——
const total = (s) => {
  let t = 0;
  for (const v of s) t += v;
  return t;
};
const ordered = (s) => [...s].sort((a, b) => a - b);
const span = (s) => ordered(s)[s.length - 1] - ordered(s)[0];
const mean = (s) => total(s) / s.length;
const middle = (s) => {
  const o = ordered(s);
  return o.length % 2 ? o[(o.length - 1) / 2] : (o[o.length / 2 - 1] + o[o.length / 2]) / 2;
};
const holds = (build, values) => verifyClaim(build(values).claim);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the road of « etendue-d-une-serie »: the basket stand of the school fair', () => {
  it('seven places: the warm-up, three corners of the stand, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'scores')]);
    expect(place('carnet').rounds).toHaveLength(3);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkScores(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
  });

  it('ONE story, on foot: a school fair — no money, no bet', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('fête du collège');
    expect(ROAD.world).toBe('La fête du collège');
    const read = ROAD.places
      .slice(0, 4)
      .map(({ rounds, scene, lesson: l, key, ...q }) => ({ ...q, example: l?.example() }));
    const asks = ROOMS.flatMap((id) => goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))]));
    const said = [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)].join(
      ' ',
    );
    expect(said).not.toMatch(/€|euro|\bprix\b|payer|argent|\bpari\b|\bmise\b/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
    expect(QUIZ).toHaveLength(6);
    for (const s of Object.values(SKILLS)) expect(s.lesson.path).toMatch(/donnees_probabilites\/statistiques-[45]e$/);
  });

  it('the ribbon: its length is measured before it is called the range', () => {
    const G = goals('tir-au-panier');
    expect(G.map((q) => q.kind)).toEqual(['range', 'range', 'range']);
    expect(G.map((q) => Boolean(q.plain))).toEqual([true, false, false]);
    expect(G[2].once).toBe(true);
    // the word comes with the second goal, never in what is said before
    for (const t of [G[0].intro, G[0].again, ...G[0].pool.map((n) => G[0].ask(n))]) expect(t).not.toMatch(/étendue/);
    expect(G[1].intro).toContain('l’*étendue* de la série');
    // the first team is the lesson window's: 11 − 4 = 7
    expect(PANIER.ribbon[0][0]).toEqual(EQUIPE);
    expect(span(EQUIPE)).toBe(7);
    // ranges that differ from one team to the next
    const spans = Object.values(PANIER)
      .flat()
      .map(([s]) => span(s));
    expect(spans).toEqual([7, 8, 2, 12, 3, 7, 6, 9, 5]);
    // a smallest score of 0 is met (the range is then the greatest score), and a team with equal scores
    expect(PANIER.range[0][0]).toContain(0);
    expect(new Set(PANIER.ribbon[1][0]).size).toBeLessThan(PANIER.ribbon[1][0].length);
    expect(G[0].ask(PANIER.ribbon[1])).toContain('$6$ joueurs');
  });

  it('the sharing: a whole mean, a whole median — and the one launch meets teams where they differ', () => {
    const G = goals('partage-des-balles');
    expect(G.map((q) => q.kind)).toEqual(['mean', 'median', 'both']);
    expect(G[2].once).toBe(true);
    expect(PARTAGE.mean.map(([s]) => mean(s))).toEqual([7, 5, 8, 9]);
    expect(PARTAGE.median.map(([s]) => middle(s))).toEqual([6, 7, 3, 9]);
    // an odd and an even number of players are both met; no team is written in order
    expect(new Set(PARTAGE.median.map(([s]) => s.length % 2))).toEqual(new Set([0, 1]));
    for (const [s] of [...PARTAGE.median, ...PARTAGE.once]) expect(String(s), String(s)).not.toBe(String(ordered(s)));
    // the score written in the middle of the list is never the median
    for (const [s] of [...PARTAGE.median, ...PARTAGE.once].filter(([t]) => t.length % 2))
      expect(s[(s.length - 1) / 2], String(s)).not.toBe(middle(s));
    expect(PARTAGE.once.map(([s]) => [mean(s), middle(s)])).toEqual([
      [6, 4],
      [7, 8],
      [6, 5],
    ]);
  });

  it('the duels: the same mean, two ranges — the more regular team is not always the same side', () => {
    const G = goals('duel-des-equipes');
    expect(G.map((q) => q.kind)).toEqual(['duel', 'duel']);
    expect(G[1].once).toBe(true);
    expect(DUELS.duel[0]).toBe(DUEL);
    for (const n of [...DUELS.duel, ...DUELS.once]) {
      expect(mean(n[0]), JSON.stringify(n)).toBe(mean(n[1]));
      expect(G[0].ask(n)).toContain(`$${mean(n[0])}$ paniers de moyenne`);
      expect(calmOf(n)).toBe(span(n[0]) < span(n[1]) ? 0 : 1);
    }
    expect(DUELS.duel.map(calmOf)).toEqual([0, 1, 0, 1]);
    expect(DUELS.once.map(calmOf)).toEqual([0, 1, 1]);
    expect(DUELS.duel.map((n) => [span(n[0]), span(n[1])])).toEqual([
      [2, 10],
      [10, 2],
      [2, 8],
      [9, 2],
    ]);
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(place('tir-au-panier').lesson.example()).toContain('l’étendue est $11 - 4 = 7$');
    expect(place('partage-des-balles').lesson.example()).toContain('$35 \\div 5 = 7$ par joueur');
    expect(place('partage-des-balles').lesson.example()).toContain('celui du milieu, $6$, est la médiane');
    expect(place('duel-des-equipes').lesson.example()).toContain('$8 - 6 = 2$, celle des Bleus est $12 - 2 = 10$');
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    // 4 ; 9 ; 6 ; 10 ; 7: the range is 10 − 4 = 6
    const range = goals('tir-au-panier')[2].evidence(PANIER.once[0]);
    expect(range([6]).key).toBe('etendue');
    expect(holds(range, [6])).toBe(true);
    expect(holds(range, [10])).toBe(false); // the greatest score
    expect(holds(range, [3])).toBe(false); // the last score minus the first one written
    // 2 ; 9 ; 3 ; 12 ; 4: a mean of 6, a median of 4
    const both = goals('partage-des-balles')[2].evidence(PARTAGE.once[0]);
    expect(both([6, 4]).key).toBe('centre');
    expect(holds(both, [6, 4])).toBe(true);
    expect(holds(both, [6, 3])).toBe(false); // the score written in the middle
    expect(holds(both, [4, 6])).toBe(false); // the two taken for one another
    expect(holds(both, [6, 6])).toBe(false);
    // 7 ; 9 ; 8 ; 8 against 4 ; 12 ; 6 ; 10: ranges of 2 and 8, the first team is the more regular
    const duel = goals('duel-des-equipes')[1].evidence(DUELS.once[0]);
    expect(duel([2, 8, 0]).key).toBe('comparer');
    expect(holds(duel, [2, 8, 0])).toBe(true);
    expect(holds(duel, [2, 8, 1])).toBe(false); // his word
    expect(holds(duel, [9, 12, 0])).toBe(false); // the greatest scores
    expect(holds(duel, [8, 2, 0])).toBe(false);
    // the second team is the more regular in another duel
    expect(holds(goals('duel-des-equipes')[1].evidence(DUELS.once[1]), [10, 2, 1])).toBe(true);
  });

  it('the carnet and the brevet: every number expected is computed from its series', () => {
    expect([span(W1), ordered(W1)[5], ordered(W1)[0]]).toEqual([8, 17, 9]);
    expect(holds(WRITTEN.etendue.evidence, [17, 9, 8])).toBe(true);
    expect(holds(WRITTEN.etendue.evidence, [17, 9, 17])).toBe(false);
    expect([mean(W2), middle(W2)]).toEqual([11, 10]);
    expect(W2[2]).not.toBe(middle(W2));
    expect(holds(WRITTEN.centre.evidence, [11, 10])).toBe(true);
    expect(holds(WRITTEN.centre.evidence, [11, 15])).toBe(false); // the mark written in the middle
    expect([mean(W3[0]), mean(W3[1]), span(W3[0]), span(W3[1])]).toEqual([15, 15, 2, 12]);
    expect(holds(WRITTEN.comparer.evidence, [15, 2, 12])).toBe(true);
    expect(holds(WRITTEN.comparer.evidence, [15, 12, 2])).toBe(false);
    // the two bus lines: the same mean delay, 5 minutes; ranges of 4 and 12; a median of 2 on line B
    expect([mean(BUS.A), mean(BUS.B)]).toEqual([5, 5]);
    expect([span(BUS.A), span(BUS.B), middle(BUS.B)]).toEqual([4, 12, 2]);
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [4, 12])).toBe(true);
    expect(holds(p1.evidence, [7, 12])).toBe(false);
    expect(holds(p2.evidence, [5, 2])).toBe(true);
    expect(holds(p2.evidence, [5, 9])).toBe(false); // the delay written in the middle of line B
    expect(holds(p3.evidence, [4, 7])).toBe(true);
    expect(holds(p3.evidence, [12, 12])).toBe(false); // the other line
    // the holes of every template hold the numbers its evidence expects
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.etendue.template)).toEqual([17, 9, 8]);
    expect(holes(p2.template)).toEqual([5, 2]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { etendue: 0, borne: 0, moyenne: 0, mediane: 0, regulier: 0 };
    for (let n = 0; n < 400; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'etendue' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected =
          type === 'etendue'
            ? span(w.values)
            : type === 'borne'
              ? w.low + w.e
              : type === 'moyenne'
                ? mean(w.values)
                : type === 'mediane'
                  ? middle(w.values)
                  : null;
        if (expected !== null) expect(right, w.q).toBe(`$${expected}$`);
        else expect(right, w.q).toBe(w.spans[0] < w.spans[1] ? 'la série A' : 'la série B');
        expect(typographyErrors(w.q), w.q).toEqual([]);
        if (type === 'mediane') expect(String(w.values)).not.toBe(String(ordered(w.values)));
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
