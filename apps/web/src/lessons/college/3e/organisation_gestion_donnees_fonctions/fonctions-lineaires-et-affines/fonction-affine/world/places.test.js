// Lesson `fonction-affine` in « Le monde réglable » (`tunable-world`): the lifts of a panoramic tower — the glass lift,
// the panoramic one, the car park's cabins, a mystery cabin, ONE UNKNOWN PER PLACE. Every number of its road and of its
// yard is computed here again by hand (an altimeter starts at b and adds a second after second), and every sentence is
// in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { unguessable } from '../../../../../../common/gameworld/tunable/rules';
import {
  checkMeter,
  quotientOf,
  rangeOf,
  saidOf,
  tariffsOf,
  towerOf,
} from '../../../../../../common/gameworld/tunable/meter/meter';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { FACADE, MYSTERE, PARKING, ROAD, TIMES, VERRE } from './places';
import { ASCENSEUR, BREVET, CITERNE, MESURES, PANORAMIQUE, QUIZ, SKILLS, W1, W2, W3, W4, WRITTEN, YARD } from './yard';
import { GENERATORS } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const LIFTS = ['ascenseur', 'panoramique', 'parking', 'mystere'];
const KEYS = ['affine', 'droite', 'signes', 'calcul'];
/** What an altimeter that starts at b displays after x seconds, counted second after second — never by a product. */
const climb = (a, b, x) => {
  let v = b;
  for (let k = 0; k < x; k += 1) v += a;
  return v;
};
/** The lift `[a, b]` that gives two readings, found by trying every one. */
const liftOf = (x1, y1, x2, y2) => {
  for (let a = -60; a <= 60; a += 1)
    for (let b = -400; b <= 400; b += 1) if (climb(a, b, x1) === y1 && climb(a, b, x2) === y2) return [a, b];
  return null;
};
/** The second at which a lift is at a height, found by walking the seconds. */
const walkTo = (a, b, y) => {
  for (let x = 0; x <= 60; x += 1) if (climb(a, b, x) === y) return x;
  return null;
};
const holes = (template) => template.filter((p) => typeof p === 'object').map((p) => p.a);
/** 1: above the ground / up; 2: under the ground / down. */
const side = (v) => (v > 0 ? 1 : 2);
/** A goal's FAMILY: its kind, and `price:draw` for a point placed on the graph (a gesture of its own). */
const family = (gl) => (gl.draw ? `${gl.kind}:draw` : gl.kind);
/** The owner's rule (2026-12-06): each place asks for its own unknown, with its own gesture. */
const UNKNOWN = {
  ascenseur: 'the formula: the two numbers of h(x) = ax + b',
  panoramique: 'the line: the start on the axis of ordinates, a point he places, the line from the start through it',
  parking: 'the signs of a and b, read on the look of a line',
  mystere: 'the expression by calculation: a from the differences of two readings, then b',
};
const GESTURE = {
  ascenseur: 'he rides for durations he chooses, then types the two numbers of h(x) = ax + b',
  panoramique: 'he places a point on the graph by typing its ordinate; the line from the start is drawn through it',
  parking: 'he picks two words: where the cabin starts, which way it goes',
  mystere: 'he carries the four numbers the keeper said into a = (☐ − ☐) ÷ (☐ − ☐), then types b',
};

describe('the road of « fonction-affine »: la tour panoramique', () => {
  it('a tower in the city: he walks from one lift to the next — never on his scooter', () => {
    const after = ROAD.places.slice(1);
    expect(after.map((p) => p.travel)).toEqual(after.map(() => 'walk'));
    expect(ROAD.places[0].travel).toBeUndefined();
  });

  it('eight places: the warm-up, four lifts, then the kit’s rounds', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...LIFTS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 5).map((q) => q.scene.kind)).toEqual(['warmup', 'meter', 'meter', 'meter', 'meter']);
    expect(ROAD.places.slice(5).every((q) => q.rounds.length >= 1)).toBe(true);
    expect(place('carnet').rounds).toBe(YARD.steps.find((s) => s.id === 'carnet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    LIFTS.forEach((id) => expect(() => checkMeter(place(id).scene), id).not.toThrow());
  });

  it('ONE story: every place is a lift of the tower, and none of the first two starts from the ground', () => {
    expect(LIFTS.map((id) => place(id).scene.setting)).toEqual(['lift', 'lift', 'lift', 'lift']);
    expect(place('ascenseur').scene.lines.map((l) => [l.a, l.b])).toEqual([[3, 12]]);
    expect(place('panoramique').scene.lines.map((l) => [l.a, l.b])).toEqual([[4, 6]]);
    [ASCENSEUR, PANORAMIQUE].forEach((t) => expect(t.b).toBeGreaterThan(0));
    expect(ROAD.hello).toContain('tour');
    expect(ROAD.world).toBe(YARD.world);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.key).toBeUndefined();
    expect(w.scene.items).toBe(QUIZ);
    expect(QUIZ).toHaveLength(6);
    QUIZ.forEach((item) => {
      expect(item.a, item.q).toBe(0);
      expect(item.o).toHaveLength(3);
      expect(item.no[0]).toBeNull();
      expect(SKILLS[item.skill].lesson.path, item.skill).toMatch(
        /^\/courses\/college\/3e\/organisation_gestion_donnees_fonctions\//,
      );
    });
  });

  it('experience first at the glass lift: he rides and reads before he writes anything', () => {
    expect(goals('ascenseur')[0].kind).toBe('try');
    expect(goals('ascenseur')[0].need).toBe(3);
    expect(goals('ascenseur')[0].secret).toBe(true);
    expect(goals('ascenseur').map((gl) => gl.kind)).toEqual(['try', 'write', 'write']);
    expect(goals('panoramique').map(family)).toEqual(['price:draw', 'price:draw', 'price:draw']);
    expect(goals('parking').map((gl) => gl.kind)).toEqual(['signs', 'signs']);
    expect(goals('mystere').map((gl) => gl.kind)).toEqual(['ratio', 'ratio']);
    goals('mystere').forEach((gl) => expect(gl.pairs).toBe(2));
  });

  // All four places stay on the scene kind `meter` — ONE story, ONE director — so the rule is checked on the goal
  // FAMILIES they play (a point placed on the graph, `price` with `draw`, is the family `price:draw`), not on the kinds.
  it('one unknown per place: no two places share an unknown, a gesture or a goal kind', () => {
    expect(Object.keys(UNKNOWN)).toEqual(LIFTS);
    expect(Object.keys(GESTURE)).toEqual(LIFTS);
    expect(new Set(Object.values(UNKNOWN)).size).toBe(LIFTS.length);
    expect(new Set(Object.values(GESTURE)).size).toBe(LIFTS.length);
    const families = LIFTS.map((id) => [...new Set(goals(id).map(family))]);
    expect(new Set(families.flat()).size).toBe(families.flat().length);
    expect(families).toEqual([['try', 'write'], ['price:draw'], ['signs'], ['ratio']]);
    // the formula is written at the glass lift alone; the routine try → write → price opens no other place
    expect(LIFTS.filter((id) => goals(id).some((gl) => gl.kind === 'write'))).toEqual(['ascenseur']);
    expect(LIFTS.filter((id) => goals(id).some((gl) => gl.kind === 'try'))).toEqual(['ascenseur']);
    expect(LIFTS.filter((id) => goals(id).some((gl) => gl.kind === 'price' && !gl.draw))).toEqual([]);
    // each place ends on its own one launch, on its own unknown
    LIFTS.forEach((id) => {
      const last = goals(id).at(-1);
      expect(last.once, id).toBe(true);
      expect(typeof last.evidence, id).toBe('function');
    });
  });

  it('an affine function is written with TWO numbers: no « write » of the road is linear', () => {
    const writes = LIFTS.flatMap((id) => goals(id)).filter((gl) => gl.kind === 'write');
    expect(writes).toHaveLength(2);
    writes.forEach((gl) => expect(gl.linear).toBeUndefined());
    [...VERRE.lifts, ...MYSTERE.pool, ...MYSTERE.once].forEach(([, b]) => expect(b).toBeGreaterThan(0));
  });

  it('the glass lift: from 12 m, 3 m a second — every height counted second after second', () => {
    expect(climb(ASCENSEUR.a, ASCENSEUR.b, 0)).toBe(12);
    expect(climb(ASCENSEUR.a, ASCENSEUR.b, place('ascenseur').scene.span)).toBe(48);
    const once = goals('ascenseur')[2];
    expect(once.once).toBe(true);
    expect(once.pool).toBe(VERRE.lifts);
    VERRE.lifts.forEach(([a, b]) => {
      expect([a, b]).not.toEqual([ASCENSEUR.a, ASCENSEUR.b]);
      expect(a).not.toBe(b);
      expect(once.ask([a, b])).toContain(`$${a}$`);
      expect(once.ask([a, b])).toContain(`$${b}$`);
    });
    expect(place('ascenseur').lesson.example()).toContain('$h(5) = 3 \\times 5 + 12 = 27$');
  });

  it('the panoramic lift: from 6 m, 4 m a second; its first point is on the axis of ordinates, not at the origin', () => {
    const [start, points, once] = goals('panoramique');
    // the formula is SAID by the keeper (writing it is the glass lift's unknown) and shown on the formula line
    expect(start.intro).toContain('$h(x) = 4x + 6$');
    expect(start.ask([0])).toContain('$6$');
    expect(start.ask([0])).toContain('$4$');
    [start, points, once].forEach((gl) => expect(gl.secret).toBeUndefined());
    expect(start.pool).toEqual([[0]]);
    expect(climb(PANORAMIQUE.a, PANORAMIQUE.b, 0)).toBe(6);
    [start, points, once].forEach((gl) => expect(gl.draw).toBe(true));
    expect(FACADE.points.map(([x]) => climb(PANORAMIQUE.a, PANORAMIQUE.b, x))).toEqual([26, 46, 38, 22]);
    const last = FACADE.once.map(([x]) => climb(PANORAMIQUE.a, PANORAMIQUE.b, x));
    expect(last).toEqual([42, 34, 14]);
    last.forEach((y) => expect(unguessable(y, { min: 10 }), `${y}`).toBe(true));
    [...FACADE.points, ...FACADE.once].forEach(([x]) => {
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThanOrEqual(place('panoramique').scene.span);
    });
    expect(place('panoramique').lesson.example()).toContain('$h(5) = 4 \\times 5 + 6 = 26$');
  });

  it('the car park: each pool holds the four cases — above or under the ground, up or down', () => {
    for (const pool of [PARKING.pool, PARKING.once]) {
      const cases = pool.map(([a, b]) => `${side(a)}${side(b)}`).sort();
      expect(cases).toEqual(['11', '12', '21', '22']);
    }
    const all = [...PARKING.pool, ...PARKING.once];
    expect(new Set(all.map((n) => n.join())).size).toBe(all.length);
    goals('parking').forEach((gl) => {
      expect(gl.until).toBe(6);
      expect(gl.ask(), 'the words never give a number').not.toMatch(/\d/);
    });
    // where each cabin is after its run, counted second after second
    expect(PARKING.pool.map(([a, b]) => climb(a, b, 6))).toEqual([9, 8, -24, 34]);
    expect(PARKING.once.map(([a, b]) => climb(a, b, 6))).toEqual([6, 4, 45, -11]);
  });

  it('the car park’s tower shows the ground and what is under it, whatever the cabin', () => {
    const span = place('parking').scene.span;
    [...PARKING.pool, ...PARKING.once].forEach((n) => {
      const tower = towerOf(rangeOf([n], span));
      expect(tower.marks, `${n}`).toContain(0);
      expect(tower.lo, `${n}`).toBeLessThanOrEqual(Math.min(0, n[1], climb(n[0], n[1], span)));
      expect(tower.top, `${n}`).toBeGreaterThanOrEqual(Math.max(n[1], climb(n[0], n[1], span)));
      expect(tower.top, `${n}`).toBeGreaterThan(0);
    });
  });

  it('the mystery cabin: two readings (never at 0 s, two seconds apart or more) give a, then b', () => {
    const all = [...MYSTERE.pool, ...MYSTERE.once];
    expect(new Set(all.map((n) => n.join())).size).toBe(all.length);
    const S = place('mystere').scene;
    all.forEach(([a, b]) => {
      const [x1, x2] = TIMES[`${a},${b}`];
      expect(x1, `${a},${b}`).toBeGreaterThan(0);
      expect(x2 - x1, `${a},${b}`).toBeGreaterThanOrEqual(2);
      expect(x2).toBeLessThanOrEqual(S.span);
      const [y1, y2] = [climb(a, b, x1), climb(a, b, x2)];
      expect(liftOf(x1, y1, x2, y2)).toEqual([a, b]);
      const gl = goals('mystere')[MYSTERE.pool.some((n) => n[0] === a && n[1] === b) ? 0 : 1];
      // the four numbers he carries are the keeper's readings: the chips {x1} {y1} {x2} {y2} of the bubble
      const said = saidOf(gl, tariffsOf(S, gl, [a, b]), [a, b]).flat();
      expect(said).toEqual([x1, y1, x2, y2]);
      expect(new Set(said).size).toBe(4);
      // the differences give a (both ways round); the start is then the reading minus a times its seconds
      expect(quotientOf({ n1: 'y2', n2: 'y1', d1: 'x2', d2: 'x1' }, said)).toBe(a);
      expect(quotientOf({ n1: 'y1', n2: 'y2', d1: 'x1', d2: 'x2' }, said)).toBe(a);
      expect(walkTo(a, b, y1)).toBe(x1);
      const words = gl.ask([a, b]);
      ['{x1}', '{y1}', '{x2}', '{y2}'].forEach((c) => expect(words).toContain(c));
      expect(words.replace(/\{[xy][12]\}/g, ''), 'no number in the bubble but the chips').not.toMatch(/\d/);
    });
    expect(liftOf(MESURES.x1, MESURES.y1, MESURES.x2, MESURES.y2)).toEqual([3, 8]);
    expect(place('mystere').scene.lines.map((l) => [l.a, l.b])).toEqual([[3, 8]]);
    expect(place('mystere').key.rule).toContain('$a = \\dfrac{23 - 14}{5 - 2} = 3$');
    expect(place('mystere').lesson.example()).toContain('$b = 14 - 3 \\times 2 = 8$');
  });

  it('the words of the keeper carry the numbers of the question', () => {
    expect(goals('ascenseur')[2].ask([4, 8])).toContain('$8$');
    expect(goals('panoramique')[1].ask([10])).toContain('$10$');
    expect(goals('panoramique')[2].ask([7])).toContain('$7$');
  });

  it('each key place states its lesson after the experience, with its own example', () => {
    LIFTS.forEach((id) => {
      const l = place(id).lesson;
      expect(l.blocks.length, id).toBeGreaterThanOrEqual(1);
      l.blocks.forEach(([label]) =>
        expect(['Définition', 'Propriété', 'Méthode', 'Vocabulaire'], `${id}: ${label}`).toContain(label),
      );
      [...l.blocks.map(([, t]) => t), l.example(l.x), place(id).key.rule, place(id).bravo].forEach((t) =>
        expect(typographyErrors(t), t).toEqual([]),
      );
    });
    expect(place('ascenseur').lesson.blocks[0][0]).toBe('Définition');
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const affine = goals('ascenseur')[2].evidence([4, 8]);
    expect(affine([4, 8]).key).toBe('affine');
    expect(holds(affine, [4, 8])).toBe(true);
    expect(holds(affine, [8, 4])).toBe(false);
    const droite = goals('panoramique')[2].evidence([9]);
    expect(droite([42]).key).toBe('droite');
    expect(holds(droite, [42])).toBe(true);
    expect(holds(droite, [36])).toBe(false);
    const signes = goals('parking')[1].evidence([-4, 30]);
    expect(signes([2, 1]).key).toBe('signes');
    expect(holds(signes, [2, 1])).toBe(true);
    expect(holds(signes, [1, 1])).toBe(false);
    expect(holds(signes, [1, 2])).toBe(false);
    const calcul = goals('mystere')[1].evidence([5, 7]);
    expect(calcul([5, 7]).key).toBe('calcul');
    expect(holds(calcul, [5, 7])).toBe(true);
    expect(holds(calcul, [5, 12])).toBe(false);
  });

  it('the lesson object carries its road and its four keys, in the order of the story', () => {
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toEqual({ reglable: 'tunable-world' });
    expect(lesson.keys).toEqual(KEYS);
    expect(ROAD.places.filter((q) => q.key).map((q) => q.key.id)).toEqual(KEYS);
  });

  it('French typography everywhere, and never the word « faux »', () => {
    const asks = LIFTS.flatMap((id) => goals(id)).flatMap((gl) => (gl.pool ?? [[]]).map((n) => gl.ask?.(n) ?? ''));
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    const strings = [...stringsIn({ ...ROAD, places: read }), ...asks];
    for (const s of strings) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});

describe('the yard of « fonction-affine »: its written answers and its brevet', () => {
  it('the pool: 200 L already there, 15 L a minute — 320 L after 8 minutes', () => {
    expect(holes(WRITTEN.affine.template)).toEqual([15, 200, climb(W1.a, W1.b, W1.x)]);
    expect(climb(W1.a, W1.b, W1.x)).toBe(320);
  });
  it('the line of g(x) = 2x + 3: its points (0 ; 3) and (4 ; 11)', () => {
    expect(holes(WRITTEN.droite.template)).toEqual([climb(W2.a, W2.b, 0), climb(W2.a, W2.b, W2.x)]);
    expect(holes(WRITTEN.droite.template)).toEqual([3, 11]);
  });
  it('the cabin that goes down, k(x) = −2x + 18: it starts at 18 m and is at 10 m after 4 s', () => {
    expect(W3.a).toBeLessThan(0);
    expect(holes(WRITTEN.signes.template)).toEqual([climb(W3.a, W3.b, 0), climb(W3.a, W3.b, W3.x)]);
    expect(holes(WRITTEN.signes.template)).toEqual([18, 10]);
  });
  it('f(1) = 5 and f(3) = 11: f(x) = 3x + 2', () => {
    expect(holes(WRITTEN.calcul.template)).toEqual(liftOf(W4.x1, W4.y1, W4.x2, W4.y2));
    expect(holes(WRITTEN.calcul.template)).toEqual([3, 2]);
  });
  it('the tank: 180 L at 4 min, 270 L at 10 min — 15x + 120, 210 L at 6 min; the other one is empty after 15 min', () => {
    const [a, b] = liftOf(CITERNE.x1, CITERNE.y1, CITERNE.x2, CITERNE.y2);
    expect([a, b]).toEqual([15, 120]);
    expect(BREVET.parts.map((p) => p.key)).toEqual(['calcul', 'affine', 'droite', 'signes']);
    const empty = walkTo(CITERNE.vide.a, CITERNE.vide.b, 0);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[a, b], [climb(a, b, CITERNE.k)], [b], [empty]]);
    expect([climb(a, b, CITERNE.k), empty]).toEqual([210, 15]);
  });
  it('four keys, each stated with its rule and lived at a place of the road', () => {
    const keyed = YARD.steps.filter((s) => s.key);
    expect(keyed.map((s) => s.key.id)).toEqual(KEYS);
    keyed.forEach((s, i) => expect(place(LIFTS[i]).key.rule.startsWith(s.key.rule), s.id).toBe(true));
  });
  it('the yard is typeset: no sentence breaks the French typography', () => {
    for (const s of stringsIn({ WRITTEN, BREVET, SKILLS, QUIZ, YARD: { ...YARD, steps: [] } })) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});

describe('the quick questions of « fonction-affine »', () => {
  /** A small deterministic generator of numbers in [0, 1). */
  const seeded = (seed) => {
    let s = seed;
    return () => {
      s = (s * 1664525 + 1013904223) % 4294967296;
      return s / 4294967296;
    };
  };
  it('each generator deals a question with three different answers, one of them right', () => {
    for (const [name, gen] of Object.entries(GENERATORS)) {
      let dealt = 0;
      for (let seed = 1; seed <= 60; seed += 1) {
        const w = gen(seeded(seed), { key: 'affine' });
        if (!w) continue;
        dealt += 1;
        expect(new Set(w.o).size, `${name} ${seed}`).toBe(3);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        expect(/faux/i.test(`${w.q} ${w.why.join(' ')}`), name).toBe(false);
      }
      expect(dealt, name).toBeGreaterThan(40);
    }
  });
});
