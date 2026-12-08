// Lesson `frequence-et-probabilite` in « Le monde réglable » (`tunable-world`): the last three stands of the school
// fair — the maths club's spreadsheet that simulates its games, the automatic thrower whose frequency settles, the
// mystery dice judged against the balanced model. Every number of its road is computed here again by hand — the
// seeded series are replayed with this file's own copy of the generator —, and every sentence is in French
// typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkTrials, STEPS } from '../../../../../../common/gameworld/tunable/trials/trials';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { LANCEUR, MYSTERE, ROAD, TABLEUR } from './places';
import { BREVET, CLUB, DE, PIECE, QUIZ, ROUE, SERIE, SKILLS, TRUQUE, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['tableur-du-club', 'lanceur-automatique', 'de-mystere'];
const KEYS = ['simuler', 'stabiliser', 'juger'];
const holds = (build, values) => verifyClaim(build(values).claim);
const sum = (s) => s.reduce((t, v) => t + v, 0);
// —— the seeded series, by hand: this file's own mulberry32, the same throws as the stand's machine ——
const replay = (seed) => {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
};
/** How many of the first `upto` throws of a series give the event of probability k / n. */
const hits = (X, seed, upto) => {
  const rand = replay(seed);
  let c = 0;
  for (let t = 0; t < upto; t += 1) if (rand() < X.k / X.n) c += 1;
  return c;
};
/** How many times each face comes in N throws of a series. */
const counts = (X, seed, N) => {
  const rand = replay(seed);
  const c = Array.from({ length: X.n }, () => 0);
  for (let t = 0; t < N; t += 1) c[Math.floor(rand() * X.n)] += 1;
  return c;
};
/** The farthest count from the expected one, as a part of it. */
const off = (c) => Math.max(...c.map((v) => Math.abs(v - sum(c) / c.length) / (sum(c) / c.length)));
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the road of « frequence-et-probabilite »: the last three stands of the school fair', () => {
  it('seven places: the warm-up, three stands, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'trials')]);
    expect(place('carnet').rounds).toHaveLength(3);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkTrials(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
  });

  it('ONE story, on foot: a school fair — no money, no bet, no tree', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('fête du collège');
    expect(ROAD.world).toBe('La fête du collège');
    expect(ROOMS.map((id) => place(id).scene.host)).toEqual([
      'Malo, au club de maths',
      'Théo, au lanceur automatique',
      'Sarah, au stand des dés',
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
    expect(Object.keys(SKILLS)).toEqual(['frequence', 'compter', 'partager']);
    expect(Object.values(SKILLS).map((s) => s.lesson.path)).toEqual([
      '/courses/college/4e/donnees_probabilites/statistiques-4e',
      '/courses/college/4e/donnees_probabilites/probabilites-4e',
      '/courses/college/5e/nombres_calculs/nombres-rationnels-5e',
    ]);
  });

  it('the club’s spreadsheet: the bounds of a numbered game, then the numbers that stand for a colour', () => {
    const G = goals('tableur-du-club');
    expect(G.map((q) => q.kind)).toEqual(['bounds', 'code', 'code']);
    expect(G.map((q) => q.tool)).toEqual([undefined, undefined, 'block']);
    expect(G[2].once).toBe(true);
    expect(TABLEUR.bounds[0]).toEqual([DE]);
    expect(TABLEUR.bounds.map(([X]) => X.n)).toEqual([6, 8, 5]);
    expect(TABLEUR.code[0]).toEqual([ROUE]);
    expect(TABLEUR.code.map(([X]) => [X.n, X.k])).toEqual([
      [10, 3],
      [4, 1],
      [5, 2],
      [8, 3],
    ]);
    expect(TABLEUR.once.map(([X]) => [X.n, X.k])).toEqual([
      [6, 1],
      [10, 7],
      [8, 5],
    ]);
    // the two numbers are told apart: the coloured parts are never half the wheel, never all but… the same count
    for (const [X] of [...TABLEUR.code, ...TABLEUR.once]) expect(X.k).not.toBe(X.n - X.k);
    // the word comes after the experience, never in what is said before
    for (const t of [
      G[0].intro,
      G[0].again,
      G[0].ask(TABLEUR.bounds[0]),
      G[1].intro,
      G[1].again,
      G[1].ask(TABLEUR.code[0]),
    ])
      expect(t).not.toMatch(/simul/i);
    expect(G[2].intro).toContain('Tu viens de *simuler* une expérience');
    expect(G[2].intro).toContain('nombre aléatoire entre');
  });

  it('the automatic thrower: ONE series of a coin read later and later, then where a wheel settles', () => {
    const G = goals('lanceur-automatique');
    expect(G.map((q) => q.kind)).toEqual(['point', 'settle', 'settle']);
    expect([G[0].need, G[2].once]).toEqual([3, true]);
    expect(STEPS).toEqual([10, 20, 50, 100, 200, 500, 1000]);
    expect(LANCEUR.point.map((n) => n[2])).toEqual(STEPS);
    for (const n of LANCEUR.point) expect([n[0], n[1]]).toEqual([PIECE, SERIE]);
    // the coin's series, replayed: « pile » after 10, 20, 50 … throws, and its frequency in whole percents
    const seen = STEPS.map((n) => hits(PIECE, SERIE, n));
    expect(seen).toEqual([8, 14, 29, 47, 92, 250, 490]);
    expect(STEPS.map((n, i) => (100 * seen[i]) / n)).toEqual([80, 70, 58, 47, 46, 50, 49]);
    expect(G[0].ask(LANCEUR.point[0])).toContain('$10$ lancers, $8$ fois');
    expect(G[0].ask(LANCEUR.point[6])).toContain('$1\\,000$ lancers, $490$ fois');
    // each wheel: a probability in whole percents; its thousand throws wobble first, then stay within 3 points
    const levels = (pool) => pool.map(([X]) => (100 * X.k) / X.n);
    expect(levels(LANCEUR.settle)).toEqual([30, 25, 40, 75]);
    expect(levels(LANCEUR.once)).toEqual([20, 70, 60]);
    for (const [X, seed] of [...LANCEUR.settle, ...LANCEUR.once]) {
      const p = (100 * X.k) / X.n;
      const at = (t) => (100 * hits(X, seed, t)) / t;
      expect(
        [10, 20, 30, 40, 50, 60].some((t) => Math.abs(at(t) - p) >= 8),
        `seed ${seed}`,
      ).toBe(true);
      for (let t = 400; t <= 1000; t += 10) expect(Math.abs(at(t) - p), `seed ${seed}, ${t}`).toBeLessThanOrEqual(3);
    }
    // the answer is the probability, never a number the question gives
    for (const n of [...LANCEUR.settle, ...LANCEUR.once]) expect(G[1].ask(n)).not.toMatch(/\d/);
    expect(G[1].intro).toContain('*se stabiliser*');
  });

  it('the mystery dice: what a balanced game gives, then counts that fit the model or leave it', () => {
    const G = goals('de-mystere');
    expect(G.map((q) => q.kind)).toEqual(['expect', 'judge', 'judge']);
    expect(G[2].once).toBe(true);
    // balanced series, replayed: every face stays within a fifth of its expected count
    expect(MYSTERE.expect.map(([X, , N]) => N / X.n)).toEqual([100, 250, 200, 80]);
    expect(counts(DE, 2, 600)).toEqual([111, 88, 99, 96, 112, 94]);
    for (const [X, seed, N] of MYSTERE.expect) {
      const c = counts(X, seed, N);
      expect(sum(c)).toBe(N);
      expect(off(c)).toBeLessThanOrEqual(0.2);
      expect(c.every((v) => v === N / X.n)).toBe(false); // never exactly the expected count: chance is seen
    }
    // observed counts: one count per face, throws shared evenly; they fit (all within a fifth) or one face is far
    const verdicts = (pool) => pool.map(([X, c]) => [sum(c) / X.n, off(c) <= 0.2 ? 1 : 0]);
    expect(verdicts(MYSTERE.judge)).toEqual([
      [100, 1],
      [100, 0],
      [100, 1],
      [100, 0],
    ]);
    expect(verdicts(MYSTERE.once)).toEqual([
      [200, 1],
      [50, 0],
      [100, 1],
    ]);
    expect(MYSTERE.judge[1]).toEqual([DE, TRUQUE]);
    for (const [X, c] of [...MYSTERE.judge, ...MYSTERE.once]) {
      expect(c).toHaveLength(X.n);
      if (off(c) > 0.2) {
        expect(off(c)).toBeGreaterThanOrEqual(0.4);
        expect(c.filter((v) => Math.abs(v - sum(c) / X.n) > (0.2 * sum(c)) / X.n)).toHaveLength(1);
      }
    }
    // both words are met before the one launch
    expect(new Set(verdicts(MYSTERE.judge.slice(0, 2)).map((v) => v[1])).size).toBe(2);
    expect(G[1].intro).toContain('Le *modèle*');
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(place('tableur-du-club').lesson.example()).toContain('entre $1$ et $10$');
    expect(place('lanceur-automatique').lesson.example()).toContain('$8$ fois sur $10$, soit $80\\,\\%$');
    expect(place('lanceur-automatique').lesson.example()).toContain('$490$ fois sur $1\\,000$, soit $49\\,\\%$');
    expect(place('de-mystere').lesson.example()).toContain('\\dfrac{163}{600} \\approx 27\\,\\%');
    // the yard's own examples say the same numbers
    expect(YARD.steps.find((s) => s.id === 'k2').lesson.example).toContain('$490$ fois sur $1\\,000$');
    expect(YARD.steps.find((s) => s.id === 'k3').lesson.example).toContain('$600 \\div 6 = 100$');
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    // a wheel of six parts, one of them violet: six numbers, one for the colour
    const code = goals('tableur-du-club')[2].evidence(TABLEUR.once[0]);
    expect(code([6, 1]).key).toBe('simuler');
    expect(holds(code, [6, 1])).toBe(true);
    expect(holds(code, [5, 1])).toBe(false); // the other parts counted instead of all
    expect(holds(code, [6, 5])).toBe(false); // the other colour
    // a wheel of five parts, one of them violet: its frequency settles around 20 %
    const level = goals('lanceur-automatique')[2].evidence(LANCEUR.once[0]);
    expect(level([20]).key).toBe('stabiliser');
    expect(holds(level, [20])).toBe(true);
    expect(holds(level, [50])).toBe(false); // « one chance out of two »
    expect(holds(level, [25])).toBe(false); // one part against the four others
    // 1200 throws of a die that fits: 200 expected, the model holds
    const word = goals('de-mystere')[2].evidence(MYSTERE.once[0]);
    expect(word([200, 1]).key).toBe('juger');
    expect(holds(word, [200, 1])).toBe(true);
    expect(holds(word, [200, 0])).toBe(false); // small gaps taken for a biased die
    expect(holds(word, [100, 1])).toBe(false);
    // 300 throws whose 6 comes 75 times: 50 expected, the model does not hold
    const far = goals('de-mystere')[2].evidence(MYSTERE.once[1]);
    expect(holds(far, [50, 0])).toBe(true);
    expect(holds(far, [50, 1])).toBe(false);
  });

  it('the carnet and the brevet: every number expected is computed from its experiment', () => {
    // a wheel of eight parts, three of them green
    expect([W1.parts, W1.green]).toEqual([8, 3]);
    expect(holds(WRITTEN.simuler.evidence, [8, 3])).toBe(true);
    expect(holds(WRITTEN.simuler.evidence, [8, 5])).toBe(false);
    // 64 red out of 200 draws: 32 %; 7 red tokens out of 20: 35 %
    expect([(100 * W2.hits) / W2.draws, (100 * W2.red) / W2.tokens]).toEqual([32, 35]);
    expect(holds(WRITTEN.stabiliser.evidence, [32, 35])).toBe(true);
    expect(holds(WRITTEN.stabiliser.evidence, [64, 35])).toBe(false); // the count taken for the frequency
    expect(holds(WRITTEN.stabiliser.evidence, [32, 32])).toBe(false); // the observed frequency taken for the level
    // 600 throws of a die: 100 per face; a 6 that comes 180 times: 30 %
    expect([W3.throws / W3.faces, (100 * W3.six) / W3.throws]).toEqual([100, 30]);
    expect(holds(WRITTEN.juger.evidence, [100, 30])).toBe(true);
    expect(holds(WRITTEN.juger.evidence, [100, 18])).toBe(false);
    // the club's wheel: 5 parts, 2 red; 820 out of 2000: 41 %, near 40 %; 500 spins: 200 expected, 290 seen: 58 %
    expect([(100 * CLUB.shown) / CLUB.draws, (100 * CLUB.red) / CLUB.parts]).toEqual([41, 40]);
    expect([(CLUB.spins * CLUB.red) / CLUB.parts, (100 * CLUB.seen) / CLUB.spins]).toEqual([200, 58]);
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(KEYS);
    expect(holds(p1.evidence, [5, 2])).toBe(true);
    expect(holds(p1.evidence, [5, 3])).toBe(false);
    expect(holds(p2.evidence, [41, 40])).toBe(true);
    expect(holds(p2.evidence, [82, 40])).toBe(false);
    expect(holds(p3.evidence, [200, 58])).toBe(true);
    expect(holds(p3.evidence, [100, 58])).toBe(false); // the spins shared between the five parts
    // the holes of every template hold the numbers its evidence expects
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.simuler.template)).toEqual([8, 3]);
    expect(holes(WRITTEN.stabiliser.template)).toEqual([32, 35]);
    expect(holes(WRITTEN.juger.template)).toEqual([100, 30]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [5, 2],
      [41, 40],
      [200, 58],
    ]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(7);
    const seen = { bornes: 0, code: 0, frequence: 0, stable: 0, attendu: 0, ecart: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    for (let n = 0; n < 400; n += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'simuler' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          bornes: () => `$${w.n}$`,
          code: () => `$${w.k}$`,
          frequence: () => `$${(100 * w.hits) / w.total}\\,\\%$`,
          stable: () => `$${(100 * w.k) / w.n}\\,\\%$`,
          attendu: () => `$${w.total / w.faces}$ fois`,
          ecart: () => `$${w.far}$ fois`,
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'frequence') expect(Number.isInteger((100 * w.hits) / w.total), w.q).toBe(true);
        if (type === 'ecart') expect(w.far / w.each, w.q).toBeGreaterThanOrEqual(1.6);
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
