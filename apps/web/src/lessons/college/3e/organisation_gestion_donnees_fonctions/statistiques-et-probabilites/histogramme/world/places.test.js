// Lesson `histogramme` in « Le monde réglable » (`tunable-world`): three more stands of the school fair — a lawn cut
// in bands where throws are sorted, a sheet of race times whose bars he raises, a board where groups are counted.
// Every number of its road is computed here again by hand, and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkBands } from '../../../../../../common/gameworld/tunable/bands/bands';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { COURSE, LANCER, RESULTATS, ROAD } from './places';
import { BREVET, CROSS, LAWN, MATIN, QUIZ, RACE, SACS, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['lancer-de-balle', 'course-en-sac', 'tableau-des-resultats'];
const KEYS = ['classes', 'tracer', 'groupe'];
// —— an histogram, by hand (values in tenths of the unit) ——
const total = (s) => {
  let t = 0;
  for (const v of s) t += v;
  return t;
};
const bandOf = (A, v) => {
  let k = 0;
  while (v >= 10 * (A.start + (k + 1) * A.step)) k += 1;
  return k;
};
const heights = (A, values) => {
  const c = Array.from({ length: A.count }, () => 0);
  for (const v of values) c[bandOf(A, v)] += 1;
  return c;
};
const part = (counts, lo, hi) => total(counts.filter((_, k) => k >= lo && k <= hi));
const holds = (build, values) => verifyClaim(build(values).claim);
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the road of « histogramme »: three more stands of the school fair', () => {
  it('seven places: the warm-up, three stands, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'bands')]);
    expect(place('carnet').rounds).toHaveLength(3);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkBands(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
  });

  it('ONE story, on foot: a school fair — no money, no bet', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('fête du collège');
    expect(ROAD.world).toBe('La fête du collège');
    expect(ROOMS.map((id) => place(id).scene.host)).toEqual([
      'Sami, au lancer de balle',
      'Inès, à la course en sac',
      'Louise, au tableau des résultats',
    ]);
    expect(place('course-en-sac').scene.noun).toEqual({ one: 'coureur', many: 'coureurs' });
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
    expect(Object.keys(SKILLS)).toEqual(['encadrer', 'effectif', 'frequence']);
    for (const s of Object.values(SKILLS)) expect(s.lesson.path).toMatch(/donnees_probabilites\/statistiques-[45]e$/);
  });

  it('the lawn: throws are sorted before the piles are called an histogram', () => {
    const G = goals('lancer-de-balle');
    expect(G.map((q) => q.kind)).toEqual(['sort', 'read', 'group', 'read']);
    expect(G[3].once).toBe(true);
    expect(place('lancer-de-balle').scene.axis).toBe(LAWN);
    // the words come with the second goal, never in what is said before
    for (const t of [G[0].intro, G[0].again, ...G[0].pool.map((n) => G[0].ask(n))])
      expect(t).not.toMatch(/histogramme|classe|effectif/);
    expect(G[1].intro).toContain('un *histogramme*');
    expect(G[1].intro).toContain('une *classe*');
    expect(G[1].intro).toContain('son *effectif*');
    // where each throw lands: 10 m and 15 m exactly open their band
    expect(LANCER.sort.map(([v]) => bandOf(LAWN, v))).toEqual([2, 2, 1, 3, 3, 0, 4, 1, 1]);
    expect(LANCER.sort.slice(0, G[0].need).map(([v]) => v)).toContain(100);
    expect(G[0].ask(LANCER.sort[0])).toContain('$12{,}4$');
    // the counts he reads, the totals
    expect(LANCER.read[0][0]).toBe(MATIN);
    expect(LANCER.read.map(([c, k]) => c[k])).toEqual([7, 6, 5]);
    expect(LANCER.total.map(([c, lo, hi]) => [lo, hi, total(c)])).toEqual([
      [0, 4, 20],
      [0, 4, 25],
    ]);
    expect(LANCER.once.map(([c, k]) => c[k])).toEqual([7, 9, 4]);
    expect(G[1].ask(LANCER.read[0])).toContain('$[10\\,;15[$');
  });

  it('the race: every sheet holds times that fall on a bound, and is not written in order', () => {
    const G = goals('course-en-sac');
    expect(G.map((q) => q.kind)).toEqual(['build', 'build']);
    expect(G[1].once).toBe(true);
    expect(place('course-en-sac').scene.axis).toBe(RACE);
    expect(COURSE.build[0][0]).toBe(SACS);
    expect(COURSE.build.map(([v]) => heights(RACE, v))).toEqual([
      [2, 4, 2, 2],
      [3, 4, 3, 2],
      [3, 3, 3, 1],
    ]);
    expect(COURSE.once.map(([v]) => heights(RACE, v))).toEqual([
      [3, 4, 2, 2],
      [4, 3, 3, 2],
      [2, 4, 3, 1],
    ]);
    for (const [v] of [...COURSE.build, ...COURSE.once]) {
      expect(v.filter((t) => t % 50 === 0).length, String(v)).toBeGreaterThanOrEqual(2);
      expect(total(heights(RACE, v))).toBe(v.length);
    }
    expect(G[0].ask(COURSE.build[1])).toContain('$12$ temps');
  });

  it('the board: at least, less than, between — then a frequency that is a whole percentage', () => {
    const G = goals('tableau-des-resultats');
    expect(G.map((q) => q.kind)).toEqual(['group', 'share', 'share']);
    expect(G[2].once).toBe(true);
    expect(RESULTATS.group.map(([c, lo, hi]) => part(c, lo, hi))).toEqual([13, 9, 17, 5]);
    expect(RESULTATS.group.map((n) => G[0].ask(n))).toEqual([
      'Combien de lancers d’au moins $10$ m ?',
      'Combien de lancers de moins de $10$ m ?',
      'Combien de lancers d’au moins $5$ m et de moins de $20$ m ?',
      'Combien de lancers d’au moins $15$ m ?',
    ]);
    const shares = (pool) => pool.map(([c, lo, hi]) => [part(c, lo, hi), (100 * part(c, lo, hi)) / total(c)]);
    expect(shares(RESULTATS.share)).toEqual([
      [13, 65],
      [9, 36],
      [12, 60],
      [5, 20],
    ]);
    expect(shares(RESULTATS.once)).toEqual([
      [12, 60],
      [13, 52],
      [7, 35],
    ]);
    // the word « fréquence » comes with the second goal
    for (const t of [G[0].intro, G[0].again]) expect(t).not.toMatch(/fréquence/);
    expect(G[1].intro).toContain('La *fréquence* compare le groupe au total');
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(place('lancer-de-balle').lesson.example()).toContain('$2 + 5 + 7 + 4 + 2 = 20$ lancers');
    expect(place('course-en-sac').lesson.example()).toContain('les hauteurs $2$, $4$, $2$, $2$');
    expect(place('tableau-des-resultats').lesson.example()).toContain('$7 + 4 + 2 = 13$');
    expect(place('tableau-des-resultats').lesson.example()).toContain('$65\\,\\%$');
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    // 3 ; 7 ; 6 ; 3 ; 1, the class [5 ; 10[: 7
    const read = goals('lancer-de-balle')[3].evidence(LANCER.once[0]);
    expect(read([7]).key).toBe('classes');
    expect(holds(read, [7])).toBe(true);
    expect(holds(read, [6])).toBe(false); // the bar on its right
    expect(holds(read, [5])).toBe(false); // the left bound of the class
    // the first one-launch sheet: heights 3, 4, 2, 2
    const build = goals('course-en-sac')[1].evidence(COURSE.once[0]);
    expect(build([3, 4, 2, 2]).key).toBe('tracer');
    expect(holds(build, [3, 4, 2, 2])).toBe(true);
    expect(holds(build, [4, 3, 2, 2])).toBe(false); // 15 s put in the class on its left
    expect(holds(build, [2, 2, 4, 3])).toBe(false);
    // 2 ; 6 ; 7 ; 4 ; 1, at least 10 m: 12 throws of 20, 60 %
    const share = goals('tableau-des-resultats')[2].evidence(RESULTATS.once[0]);
    expect(share([12, 60]).key).toBe('groupe');
    expect(holds(share, [12, 60])).toBe(true);
    expect(holds(share, [12, 12])).toBe(false); // the count taken for the percentage
    expect(holds(share, [5, 25])).toBe(false); // the bound's class forgotten
    expect(holds(goals('tableau-des-resultats')[2].evidence(RESULTATS.once[1]), [13, 52])).toBe(true);
  });

  it('the carnet and the brevet: every number expected is computed from its histogram', () => {
    expect([total(W1.counts), Math.max(...W1.counts)]).toEqual([25, 9]);
    expect(holds(WRITTEN.classes.evidence, [25, 9, 10])).toBe(true);
    expect(holds(WRITTEN.classes.evidence, [25, 9, 20])).toBe(false); // the right bound of the class
    expect(heights(W2.axis, W2.values)).toEqual([2, 3, 5]);
    expect(holds(WRITTEN.tracer.evidence, [2, 3, 5])).toBe(true);
    expect(holds(WRITTEN.tracer.evidence, [3, 4, 3])).toBe(false); // 10 and 20 put in the class on their left
    expect([part(W3.counts, W3.lo, W3.hi), total(W3.counts)]).toEqual([12, 25]);
    expect(holds(WRITTEN.groupe.evidence, [12, 48])).toBe(true);
    expect(holds(WRITTEN.groupe.evidence, [3, 12])).toBe(false); // the class that opens at 8 forgotten
    // the cross: forty runners; three late ones, one on a bound; less than 14 min
    expect(total(CROSS.counts)).toBe(40);
    expect(heights(CROSS.axis, CROSS.late)).toEqual([0, 1, 0, 2, 0]);
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [14, 40])).toBe(true);
    expect(holds(p1.evidence, [14, 5])).toBe(false); // the number of bars
    expect(holds(p2.evidence, [11, 10])).toBe(true);
    expect(holds(p2.evidence, [11, 9])).toBe(false); // 16 min put in the class on its left
    expect(holds(p3.evidence, [14, 35])).toBe(true);
    expect(holds(p3.evidence, [14, 14])).toBe(false);
    // the holes of every template hold the numbers its evidence expects
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.classes.template)).toEqual([25, 9, 10]);
    expect(holes(WRITTEN.tracer.template)).toEqual([2, 3, 5]);
    expect(holes(WRITTEN.groupe.template)).toEqual([12, 48]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [14, 40],
      [11, 10],
      [14, 35],
    ]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { classe: 0, total: 0, compter: 0, groupe: 0, frequence: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    for (let n = 0; n < 400; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'classes' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const left = type === 'classe' ? Math.floor(w.v / w.step) * w.step : 0;
        const cut = type === 'groupe' ? w.cut / 10 : 0;
        const expected = {
          classe: () => `$[${left}\\,;${left + w.step}[$`,
          total: () => `$${total(w.counts)}$`,
          compter: () => `$${w.values.filter((v) => v >= 10 && v < 20).length}$`,
          groupe: () => `$${w.least ? part(w.counts, cut, 3) : part(w.counts, 0, cut - 1)}$`,
          frequence: () => `$${(100 * w.have) / w.total}\\,\\%$`,
        }[type]();
        expect(right, w.q).toBe(expected);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        if (type === 'compter') expect(w.values).toEqual(expect.arrayContaining([10, 20]));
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
