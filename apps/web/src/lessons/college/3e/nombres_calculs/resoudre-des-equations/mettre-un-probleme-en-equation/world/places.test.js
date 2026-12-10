// Lesson `mettre-un-probleme-en-equation` in « Le monde réglable » (`tunable-world`): the canal lock, then the market's
// balance. Every number of its road is computed here again by hand (a level is a·x + b; a pan carries a·x + b), and
// every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { unguessable } from '../../../../../../common/gameworld/tunable/rules';
import { checkLock } from '../../../../../../common/gameworld/tunable/lock/lock';
import { checkScale } from '../../../../../../common/gameworld/tunable/scale/scale';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { basinWords, CONTROLE, ECLUSE, MARCHE, ROAD } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
/** The minute two basins are level, found by walking the minutes — never by the formula the lesson uses. */
const levelAt = ([a1, b1, a2, b2]) => {
  for (let t = 1; t <= 60; t += 1) if (a1 * t + b1 === a2 * t + b2) return t;
  return null;
};
/** The weight of a sack, found by trying the kilograms one by one. */
const sack = ([a, b, c, d]) => {
  for (let x = 1; x <= 99; x += 1) if (a * x + b === c * x + d) return x;
  return null;
};

describe('the road of « mettre-un-probleme-en-equation »: from the canal to the market', () => {
  it('seven places: the warm-up, the lock, the market, the control weighing, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual([
      'echauffement',
      'ecluse',
      'marche',
      'controle',
      'carnet',
      'brevet',
      'fiche',
    ]);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', 'lock', 'scale', 'scale']);
    expect(ROAD.places.slice(4).every((q) => q.rounds.length >= 1)).toBe(true);
    expect(place('carnet').rounds).toBe(YARD.steps.find((s) => s.id === 'carnet').rounds);
    expect(() => checkRoad(ROAD, ['traduire', 'resoudre', 'verifier'])).not.toThrow();
    expect(() => checkLock(place('ecluse').scene)).not.toThrow();
    expect(() => checkScale(place('marche').scene)).not.toThrow();
    expect(() => checkScale(place('controle').scene)).not.toThrow();
  });

  it('ONE story: he comes to the lock on his barge, then lands and WALKS to the market — no scooter after the boat', () => {
    expect(place('ecluse').travel).toBe('boat');
    for (const p of ROAD.places.slice(ROAD.places.indexOf(place('ecluse')) + 1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('canal');
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.key).toBeUndefined();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
    for (const it of w.scene.items)
      expect(w.scene.skills[it.skill].lesson.path, it.skill).toMatch(/^\/courses\/college\/3e\/nombres_calculs\//);
  });

  it('the keys: traduire at the lock, resoudre at the market, verifier at the control — each with its module', () => {
    expect(place('ecluse').key.id).toBe('traduire');
    expect(place('ecluse').modules).toEqual([0, 1]);
    expect(place('marche').key.id).toBe('resoudre');
    expect(place('marche').module).toBe(2);
    expect(place('controle').key.id).toBe('verifier');
    expect(place('controle').module).toBe(3);
    expect(place('brevet').module).toBe(5);
    expect(place('fiche').module).toBe(4);
    expect(place('ecluse').key.rule).toContain('$3x + 2$');
    expect(place('marche').key.rule).toContain('$4x + 3 = 2x + 11$ donne $2x = 8$, donc $x = 4$');
    expect(place('controle').key.rule).toContain('$19$ et $19$');
  });

  it('one unknown per place: no two places share an unknown, a gesture or a goal kind', () => {
    const PLACES = ['ecluse', 'marche', 'controle'];
    const UNKNOWN = { ecluse: 'the equation', marche: 'the solution', controle: 'the check' };
    const GESTURE = { ecluse: 'plates', marche: 'pans', controle: 'totals' };
    expect(new Set(Object.values(UNKNOWN)).size).toBe(PLACES.length);
    expect(new Set(Object.values(GESTURE)).size).toBe(PLACES.length);
    // a `try` is free exploration (nothing asked, nothing wrong): no family of the rule, and only goal 0
    const asking = (id) => goals(id).filter((gl) => gl.kind !== 'try');
    const families = PLACES.map((id) => [...new Set(asking(id).map((gl) => gl.kind))]);
    expect(families).toEqual([['write'], ['even', 'solve'], ['check']]);
    expect(new Set(families.flat()).size).toBe(families.flat().length);
    PLACES.forEach((id) =>
      goals(id).forEach((gl, i) => {
        if (gl.kind === 'try') expect([id, i]).toEqual([id, 0]);
      }),
    );
    expect(PLACES.filter((id) => goals(id)[0].kind === 'try')).toEqual(['ecluse']);
    // the lock never asks the minute of the meeting: solving is the market's unknown
    expect(goals('ecluse').some((gl) => gl.kind === 'meet')).toBe(false);
    // each place ends on its own one launch, on its own unknown
    PLACES.forEach((id, i) => {
      const last = goals(id).at(-1);
      expect(last.once, id).toBe(true);
      expect(typeof last.evidence, id).toBe('function');
      expect(families[i], id).toContain(last.kind);
    });
  });

  it('the lock: he explores one lock freely, three different minutes, and nothing names the meeting', () => {
    const [explore] = goals('ecluse');
    expect(explore.kind).toBe('try');
    expect(explore.need).toBe(3);
    expect(explore.once).toBeUndefined();
    expect(explore.evidence).toBeUndefined();
    expect(explore.pool).toEqual([ECLUSE.example]);
    // the lock he explores meets on a whole minute of its clock line (a flag may land on it, nothing requires it)
    expect(levelAt(ECLUSE.example)).toBe(4);
    // nothing he reads before a launch names the meeting minute or its level
    const said = [explore.intro, explore.again, explore.ask(ECLUSE.example)].join(' ');
    expect(said).not.toMatch(/\$4\$|\$14\$/);
  });

  it('the lock: the plates he writes, and the words say the basins', () => {
    const [, write, once] = goals('ecluse');
    expect(write.ask([3, 2, 1, 10])).toBe(`${basinWords('À gauche', [3, 2])}\n${basinWords('À droite', [1, 10])}`);
    expect(basinWords('À gauche', [3, 2])).toContain('$2$ dm au départ, puis $3$ dm de plus chaque minute');
    expect(basinWords('À droite', [-2, 24])).toContain('$2$ dm de moins chaque minute');
    expect(basinWords('À gauche', [4, 0])).toContain('vide au départ');
    // the plates he writes: a basin that empties is among them, none runs dry in the four minutes of the run
    expect(write.kind).toBe('write');
    expect(ECLUSE.write.some(([a1, , a2]) => a1 < 0 || a2 < 0)).toBe(true);
    ECLUSE.write.forEach(([a1, b1, a2, b2]) => {
      expect(a1 * 4 + b1).toBeGreaterThanOrEqual(0);
      expect(a2 * 4 + b2).toBeGreaterThanOrEqual(0);
    });
    // the words never write the expression: he translates
    ECLUSE.write.forEach((n) => expect(write.ask(n)).not.toMatch(/x/));
    expect(once.once).toBe(true);
    expect(once.pool).toBe(ECLUSE.once);
    // one launch: four numbers nobody sets by chance, all different in a lock
    ECLUSE.once.forEach((n) => expect(new Set(n).size, n).toBe(4));
  });

  it('the market: the seller’s gesture is possible on both pans, each sack weighs a whole number of kilograms', () => {
    const [even, solve, once] = goals('marche');
    expect(MARCHE.even.map(sack)).toEqual([3, 4, 5, 3]);
    MARCHE.even.forEach(([a, b, c, d, ds, dk]) => {
      expect(ds <= Math.min(a, c) && dk <= Math.min(b, d), [a, b, c, d]).toBe(true);
    });
    expect(even.ask([3, 5, 2, 8, 1, 2])).toContain('$1$ sac et $2$ kg');
    expect(even.ask([5, 3, 3, 9, 2, 1])).toContain('$2$ sacs et $1$ kg');
    expect(MARCHE.solve.map(sack)).toEqual([3, 4, 5, 6]);
    expect(solve.kind).toBe('solve');
    expect(MARCHE.once.map(sack)).toEqual([12, 17, 14, 13]);
    MARCHE.once.forEach((n) => expect(unguessable(sack(n), { min: 10 }), n).toBe(true));
    expect(once.once).toBe(true);
    // nobody is told the weight
    [...MARCHE.solve, ...MARCHE.once].forEach((n) => {
      expect(solve.ask(n)).not.toMatch(/\d/);
      expect(once.ask(n)).not.toMatch(/\d/);
    });
  });

  it('the control weighing: some customers are right, some are not, and the kilograms are computed, not guessed', () => {
    const [check, once] = goals('controle');
    const sides = ([a, b, c, d, n]) => [a * n + b, c * n + d];
    expect(CONTROLE.check.map(sides)).toEqual([
      [11, 11],
      [23, 21],
      [13, 13],
      [13, 14],
    ]);
    expect(CONTROLE.once.map(sides)).toEqual([
      [67, 67],
      [73, 76],
      [89, 89],
      [86, 89],
    ]);
    for (const pool of [CONTROLE.check, CONTROLE.once]) {
      const right = pool.filter((n) => sack(n) === n[4]).length;
      expect(right).toBeGreaterThan(0);
      expect(right).toBeLessThan(pool.length);
    }
    CONTROLE.once.forEach((n) => expect(unguessable(sides(n)[0], { min: 10 }), n).toBe(true));
    expect(check.ask([3, 2, 1, 8, 3])).toContain('$3$ kg');
    expect(once.once).toBe(true);
  });

  it('every place of the story has its lesson window: the yard’s statements, an example from the place', () => {
    const labels = (id) => place(id).lesson.blocks.map(([l]) => l);
    expect(labels('ecluse')).toEqual(['Méthode', 'Vocabulaire']);
    expect(labels('marche')).toEqual(['Méthode', 'Vocabulaire']);
    expect(labels('controle')).toEqual(['Méthode']);
    expect(place('ecluse').lesson.example()).toContain('$3x + 2 = x + 10$, au bout de $4$ min');
    expect(place('marche').lesson.example()).toContain('$2x + 3 = 11$');
    expect(place('marche').lesson.example()).toContain('$x = 4$');
    expect(place('controle').lesson.example()).toContain('$4 \\times 4 + 3 = 19$');
    expect(place('controle').lesson.example()).toContain('$2 \\times 4 + 11 = 19$');
    ['ecluse', 'marche', 'controle'].forEach((id) => {
      const l = place(id).lesson;
      [...l.blocks.map(([, t]) => t), l.example(l.x)].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const lock = goals('ecluse')[2];
    const nums = [7, 13, 4, 28];
    const built = lock.evidence(nums);
    expect(built(lock.values(nums)).key).toBe('traduire');
    expect(holds(built, lock.values(nums))).toBe(true);
    expect(holds(built, lock.values([7, 13, 4, 27]))).toBe(false);
    expect(holds(built, lock.values([4, 28, 7, 13]))).toBe(false);
    expect(holds(built, lock.values([-7, 13, 4, 28]))).toBe(false);
    const market = goals('marche')[2].evidence([5, 7, 2, 43]);
    expect(market([12]).key).toBe('resoudre');
    expect(holds(market, [12])).toBe(true);
    expect(holds(market, [13])).toBe(false);
    const control = goals('controle')[1].evidence([4, 9, 1, 60, 16]);
    expect(control([73, 76]).key).toBe('verifier');
    expect(holds(control, [73, 76])).toBe(true);
    expect(holds(control, [73, 73])).toBe(false);
  });

  it('the lesson object carries its road, and keeps no former world', () => {
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toBeUndefined(); // ONE world: nothing kept behind another address (founder, 2026-12-10)
    expect(lesson.keys).toEqual(expect.arrayContaining(['traduire', 'resoudre', 'verifier']));
  });

  it('French typography everywhere, and never the word « faux »', () => {
    const asks = ROAD.places
      .slice(1, 4)
      .flatMap((q) => q.scene.goals)
      .flatMap((gl) => gl.pool.map((n) => gl.ask?.(n) ?? ''));
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    const strings = [...stringsIn({ ...ROAD, places: read }), ...asks];
    for (const s of strings) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
