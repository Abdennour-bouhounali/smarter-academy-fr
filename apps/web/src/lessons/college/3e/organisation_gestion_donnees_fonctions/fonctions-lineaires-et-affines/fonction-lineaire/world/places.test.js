// Lesson `fonction-lineaire` in « Le monde réglable » (`tunable-world`): a hike to the lake — the fountain, the trail,
// the other walkers, the hut's kitchen. Every number of its road and of its yard is computed here again by hand (a
// meter adds its value unit after unit, from 0), and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { unguessable } from '../../../../../../common/gameworld/tunable/rules';
import { checkMeter, saidOf, tariffsOf } from '../../../../../../common/gameworld/tunable/meter/meter';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CLUES, CREPES, MARCHE, ROAD, SOURCE, WALKERS } from './places';
import { BREVET, FONTAINE, POMPE, QUIZ, REFUGE, SENTIER, SKILLS, W1, W2, W3, W4, WRITTEN, YARD } from './yard';
import { GENERATORS } from './waves';
import { EXPRESS } from './express';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const METERS = ['fontaine', 'sentier', 'marcheurs', 'refuge'];
const KEYS = ['lineaire', 'droite', 'coefficient', 'modeliser'];
/** What a meter that starts from 0 displays after x units, counted unit after unit — never by a product. */
const count = (a, x) => {
  let v = 0;
  for (let k = 0; k < x; k += 1) v += a;
  return v;
};
/** The x at which such a meter displays y, found by walking the units. */
const walkTo = (a, y) => {
  for (let x = 0; x <= 60; x += 1) if (count(a, x) === y) return x;
  return null;
};
/** What each unit adds, from a number and its image, found by trying. */
const perUnit = (x, y) => {
  for (let a = 1; a <= 400; a += 1) if (count(a, x) === y) return a;
  return null;
};
const holes = (template) => template.filter((p) => typeof p === 'object').map((p) => p.a);
/** A goal's FAMILY: its kind, and `price:draw` for a point placed on the graph (a gesture of its own). */
const family = (gl) => (gl.draw ? `${gl.kind}:draw` : gl.kind);
/** The owner's rule (2026-12-06): each place asks for its own unknown, with its own gesture. */
const UNKNOWN = {
  fontaine: 'the formula: the one number that multiplies x',
  sentier: 'the line: the point he places, the line from the origin through it',
  marcheurs: 'the quotient that gives the coefficient: which number is divided by which',
  refuge: 'the input: how many ladles for a mass, the situation modelled in his head',
};
const GESTURE = {
  fontaine: 'he fills his can for durations he chooses, then types the coefficient of f(x) = ax',
  sentier: 'he places a point on the graph by typing its ordinate; the line from the origin is drawn through it',
  marcheurs: 'he carries the two numbers the walker said into the holes of a = ☐ ÷ ☐',
  refuge: 'he types the number of ladles; the flour is poured into the bowl on the scale',
};

describe('the road of « fonction-lineaire »: la randonnée au lac', () => {
  it('a hike: he walks from the fountain to the last place, on a meadow path — never on his scooter', () => {
    const after = ROAD.places.slice(1);
    expect(after.map((p) => p.travel)).toEqual(after.map(() => 'walk'));
    expect(after.map((p) => p.land)).toEqual(after.map(() => 'meadow'));
    expect(ROAD.places[0].travel).toBeUndefined();
  });

  it('eight places: the warm-up, the fountain, the trail, the walkers, the hut, then the kit’s rounds', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...METERS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 5).map((q) => q.scene.kind)).toEqual(['warmup', 'meter', 'meter', 'meter', 'meter']);
    expect(ROAD.places.slice(5).every((q) => q.rounds.length >= 1)).toBe(true);
    expect(place('carnet').rounds).toBe(YARD.steps.find((s) => s.id === 'carnet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    METERS.forEach((id) => expect(() => checkMeter(place(id).scene), id).not.toThrow());
  });

  it('ONE story, every meter starts from 0: a tap, his walk, the walkers’ walk, the flour on a scale set to zero', () => {
    expect(METERS.map((id) => place(id).scene.setting)).toEqual(['fountain', 'trail', 'trail', 'kitchen']);
    expect(METERS.map((id) => place(id).scene.lines.map((l) => [l.a, l.b]))).toEqual([
      [[15, 0]],
      [[52, 0]],
      [[52, 0]],
      [[40, 0]],
    ]);
    [FONTAINE, SENTIER, REFUGE].forEach((t) => expect(t.b).toBe(0));
    expect(ROAD.hello).toContain('lac');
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

  it('experience first at the fountain: he fills before he writes anything', () => {
    expect(goals('fontaine')[0].kind).toBe('try');
    expect(goals('fontaine')[0].need).toBe(3);
    expect(goals('fontaine')[0].secret).toBe(true);
    expect(goals('fontaine').map((gl) => gl.kind)).toEqual(['try', 'write', 'write']);
    expect(goals('sentier').map(family)).toEqual(['price:draw', 'price:draw', 'price:draw']);
    expect(goals('marcheurs').map((gl) => gl.kind)).toEqual(['ratio', 'ratio']);
    expect(goals('refuge').map((gl) => gl.kind)).toEqual(['reverse', 'reverse']);
  });

  // All four places stay on the scene kind `meter` — ONE story, ONE director — so the rule is checked on the goal
  // FAMILIES they play (a point placed on the graph, `price` with `draw`, is the family `price:draw`), not on the kinds.
  it('one unknown per place: no two places share an unknown, a gesture or a goal kind', () => {
    expect(Object.keys(UNKNOWN)).toEqual(METERS);
    expect(Object.keys(GESTURE)).toEqual(METERS);
    expect(new Set(Object.values(UNKNOWN)).size).toBe(METERS.length);
    expect(new Set(Object.values(GESTURE)).size).toBe(METERS.length);
    const families = METERS.map((id) => [...new Set(goals(id).map(family))]);
    expect(new Set(families.flat()).size).toBe(families.flat().length);
    expect(families).toEqual([['try', 'write'], ['price:draw'], ['ratio'], ['reverse']]);
    // the formula is written at the fountain alone; the routine try → write → price opens no other place
    expect(METERS.filter((id) => goals(id).some((gl) => gl.kind === 'write'))).toEqual(['fontaine']);
    expect(METERS.filter((id) => goals(id).some((gl) => gl.kind === 'try'))).toEqual(['fontaine']);
    expect(METERS.filter((id) => goals(id).some((gl) => gl.kind === 'price' && !gl.draw))).toEqual([]);
    // each place ends on its own one launch, on its own unknown
    METERS.forEach((id) => {
      const last = goals(id).at(-1);
      expect(last.once, id).toBe(true);
      expect(typeof last.evidence, id).toBe('function');
    });
  });

  it('a linear function is written with ONE number: every « write » of the road is linear', () => {
    const writes = METERS.flatMap((id) => goals(id)).filter((gl) => gl.kind === 'write');
    expect(writes).toHaveLength(2);
    writes.forEach((gl) => expect(gl.linear).toBe(true));
    [...SOURCE.taps, ...WALKERS.pool, ...WALKERS.once].forEach(([, b]) => expect(b).toBe(0));
  });

  it('the fountain: 15 cL a second, every volume counted second after second', () => {
    expect(count(FONTAINE.a, 0)).toBe(0);
    expect(count(FONTAINE.a, place('fontaine').scene.span)).toBe(180);
    const once = goals('fontaine')[2];
    expect(once.once).toBe(true);
    expect(once.pool).toBe(SOURCE.taps);
    SOURCE.taps.forEach(([a]) => {
      expect(a).not.toBe(FONTAINE.a);
      expect(once.ask([a, 0])).toContain(`$${a}$`);
    });
    expect(place('fontaine').lesson.example()).toContain('$f(8) = 15 \\times 8 = 120$');
  });

  it('the trail: 52 m a minute; the first point is the origin, the others are drawn on his line', () => {
    const [start, points, once] = goals('sentier');
    // the pace is SAID (the formula is no more his to write here: the fountain asked for it)
    expect(start.intro).toContain(`$52$`);
    expect(start.ask([0])).toContain(`$52$`);
    expect(start.pool).toEqual([[0]]);
    expect(count(SENTIER.a, 0)).toBe(0);
    [start, points, once].forEach((gl) => expect(gl.draw).toBe(true));
    expect(MARCHE.points.map(([x]) => count(SENTIER.a, x))).toEqual([260, 520, 416, 624]);
    const last = MARCHE.once.map(([x]) => count(SENTIER.a, x));
    expect(last).toEqual([676, 572, 728]);
    last.forEach((y) => expect(unguessable(y, { min: 10 }), `${y}`).toBe(true));
    MARCHE.once.forEach(([x]) => expect(x).toBeLessThanOrEqual(place('sentier').scene.span));
    expect(place('sentier').lesson.example()).toContain('$d(5) = 52 \\times 5 = 260$');
  });

  it('the walkers: each one says a duration (never 1 minute) and a distance; the coefficient is their quotient', () => {
    const all = [...WALKERS.pool, ...WALKERS.once];
    expect(new Set(all.map(([a]) => a)).size).toBe(all.length);
    const S = place('marcheurs').scene;
    all.forEach(([a]) => {
      const gl = goals('marcheurs')[WALKERS.once.some(([o]) => o === a) ? 1 : 0];
      const minutes = CLUES[a];
      expect(minutes, `${a}`).toBeGreaterThan(1);
      const metres = count(a, minutes);
      expect(perUnit(minutes, metres)).toBe(a);
      // the two numbers he carries are the walker's pair: the chips {x} and {y} of the bubble
      const [x, y] = saidOf(gl, tariffsOf(S, gl, [a, 0]), [a, 0])[0];
      expect([x, y]).toEqual([minutes, metres]);
      expect(x).not.toBe(y);
      const words = gl.ask([a, 0]);
      expect(words).toContain('{x}');
      expect(words).toContain('{y}');
      expect(words, 'the coefficient is never said').not.toContain(`$${a}$`);
      expect(words).not.toMatch(/\d/);
      expect(a).not.toBe(SENTIER.a);
    });
    expect(goals('marcheurs').map((gl) => gl.pool)).toEqual([WALKERS.pool, WALKERS.once]);
    expect(perUnit(...WALKERS.example)).toBe(70);
    expect(place('marcheurs').key.rule).toContain('$280 \\div 4 = 70$');
  });

  it('the hut: a ladle weighs 40 g and the scale starts from 0 — Inès says it, the formula is his', () => {
    expect(count(REFUGE.a, 0)).toBe(0);
    goals('refuge').forEach((gl) => {
      expect(gl.secret).toBe(true);
      const words = gl.ask(gl.pool[0]);
      expect(words).toContain(`$${REFUGE.a}$`);
      [words, gl.intro].forEach((t) => expect(t, t).not.toMatch(/\d+x|m\(x\)/));
    });
    expect(goals('refuge')[0].ask([240])).toContain('zéro');
    expect(CREPES.reverse.map(([y]) => walkTo(REFUGE.a, y))).toEqual([6, 9, 5]);
    const ladles = CREPES.once.map(([y]) => walkTo(REFUGE.a, y));
    expect(ladles).toEqual([11, 13, 14, 16]);
    ladles.forEach((x) => expect(unguessable(x, { min: 10 }), `${x}`).toBe(true));
    expect(Math.max(...ladles)).toBeLessThanOrEqual(place('refuge').scene.span);
    expect(place('refuge').lesson.example()).toContain('$40x = 520$');
    expect(place('refuge').lesson.example()).toContain('$x = 13$');
  });

  it('the words of the people carry the numbers of the question', () => {
    expect(goals('fontaine')[2].ask([25, 0])).toContain('$25$');
    expect(goals('sentier')[1].ask([10])).toContain('$10$');
    expect(goals('sentier')[2].ask([13])).toContain('$13$');
    expect(goals('refuge')[0].ask([240])).toContain('$240$');
    expect(goals('refuge')[1].ask([520])).toContain('$520$');
  });

  it('each key place states its lesson after the experience, with its own example', () => {
    const labels = (id) => place(id).lesson.blocks.map(([l]) => l);
    expect(labels('fontaine')).toEqual(['Définition', 'Propriété']);
    expect(labels('sentier')).toEqual(['Propriété', 'Méthode']);
    expect(labels('marcheurs')).toEqual(['Méthode']);
    expect(labels('refuge')).toEqual(['Propriété', 'Vocabulaire']);
    METERS.forEach((id) => {
      const l = place(id).lesson;
      [...l.blocks.map(([, t]) => t), l.example(l.x), place(id).key.rule, place(id).bravo].forEach((t) =>
        expect(typographyErrors(t), t).toEqual([]),
      );
    });
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const lineaire = goals('fontaine')[2].evidence([25, 0]);
    expect(lineaire([25]).key).toBe('lineaire');
    expect(holds(lineaire, [25])).toBe(true);
    expect(holds(lineaire, [15])).toBe(false);
    const droite = goals('sentier')[2].evidence([13]);
    expect(droite([676]).key).toBe('droite');
    expect(holds(droite, [676])).toBe(true);
    expect(holds(droite, [650])).toBe(false);
    const coefficient = goals('marcheurs')[1].evidence([65, 0]);
    expect(coefficient([65]).key).toBe('coefficient');
    expect(holds(coefficient, [65])).toBe(true);
    expect(holds(coefficient, [390])).toBe(false);
    const modeliser = goals('refuge')[1].evidence([520]);
    expect(modeliser([13]).key).toBe('modeliser');
    expect(holds(modeliser, [13])).toBe(true);
    expect(holds(modeliser, [12])).toBe(false);
  });

  it('the lesson object carries its road and its four keys, in the order of the story', () => {
    expect(lesson.road).toBe(ROAD);
    // since 2026-12-06 the lesson opens in « Ligne Express »; this road stays playable at `?monde=randonnee`
    expect(lesson.keep).toEqual({ randonnee: 'tunable-world' });
    expect(lesson.express.title).toBe('Ligne Express');
    expect(lesson.keys).toEqual(KEYS);
    expect(ROAD.places.filter((q) => q.key).map((q) => q.key.id)).toEqual(KEYS);
  });

  it('French typography everywhere, and never the word « faux »', () => {
    const asks = METERS.flatMap((id) => goals(id)).flatMap((gl) => (gl.pool ?? [[]]).map((n) => gl.ask?.(n) ?? ''));
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    const strings = [...stringsIn({ ...ROAD, places: read }), ...asks];
    for (const s of strings) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});

describe('the yard of « fonction-lineaire »: its written answers and its brevet', () => {
  it('the drinks dispenser: 18 cL a second, 126 cL in 7 seconds', () => {
    expect(holes(WRITTEN.lineaire.template)).toEqual([18, count(W1.a, W1.x)]);
    expect(count(W1.a, W1.x)).toBe(126);
  });
  it('the line of g(x) = 9x: the point of abscissa 6 has ordinate 54; ordinate 108 at abscissa 12', () => {
    expect(holes(WRITTEN.droite.template)).toEqual([count(W2.a, W2.x), walkTo(W2.a, W2.y)]);
    expect(holes(WRITTEN.droite.template)).toEqual([54, 12]);
  });
  it('h(8) = 360: the coefficient is 45, and h(3) = 135', () => {
    const a = perUnit(W4.x, W4.y);
    expect(a).toBe(45);
    expect(holes(WRITTEN.coefficient.template)).toEqual([a, count(a, W4.k)]);
    expect(count(a, W4.k)).toBe(135);
  });
  it('the cake: 35 g of sugar a person — 420 g for 12, and 525 g for 15', () => {
    expect(holes(WRITTEN.modeliser.template)).toEqual([count(W3.a, W3.x), walkTo(W3.a, W3.y)]);
    expect(holes(WRITTEN.modeliser.template)).toEqual([420, 15]);
  });
  it('the pump: 54 L in 3 min — 18 L a minute, 126 L at 7 min, the point (10 ; 180), full after 15 min', () => {
    const a = perUnit(POMPE.x, POMPE.y);
    expect(a).toBe(18);
    expect(BREVET.parts.map((p) => p.key)).toEqual(['coefficient', 'lineaire', 'droite', 'modeliser']);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [a],
      [a, count(a, POMPE.k)],
      [count(a, POMPE.at)],
      [walkTo(a, POMPE.target)],
    ]);
    expect([count(a, POMPE.k), count(a, POMPE.at), walkTo(a, POMPE.target)]).toEqual([126, 180, 15]);
  });
  it('four keys, each stated with its rule and lived at a place of the road', () => {
    const keyed = YARD.steps.filter((s) => s.key);
    expect(keyed.map((s) => s.key.id)).toEqual(KEYS);
    keyed.forEach((s, i) => expect(place(METERS[i]).key.rule.startsWith(s.key.rule), s.id).toBe(true));
  });
  it('the yard is typeset: no sentence breaks the French typography', () => {
    for (const s of stringsIn({ WRITTEN, BREVET, SKILLS, QUIZ, YARD: { ...YARD, steps: [] } })) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});

describe('the quick questions of « fonction-lineaire »', () => {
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
        const w = gen(seeded(seed), { key: 'lineaire' });
        if (!w) continue;
        dealt += 1;
        expect(new Set(w.o).size, `${name} ${seed}`).toBe(3);
        expect(typographyErrors(w.q), w.q).toEqual([]);
        expect(/faux/i.test(`${w.q} ${w.why.join(' ')}`), name).toBe(false);
      }
      expect(dealt, name).toBeGreaterThan(40);
    }
  });

  // owner, 2026-12-07: « the questions of la dernière tournée are not being read » — its questions draw their numbers,
  // so Zéro's voice holds a line for every text the round can show
  it('the last round: every question dealt and every reason of a wrong parcel has its line in Zéro’s voice', () => {
    const screens = new Set(Object.values(EXPRESS.voice.lines).map((l) => l.screen));
    for (const kind of new Set(EXPRESS.rush.kinds))
      for (let seed = 1; seed <= 400; seed += 1) {
        const w = GENERATORS[kind](seeded(seed), { key: kind });
        if (!w) continue;
        expect(screens.has(w.q), `${kind}: ${w.q}`).toBe(true);
        w.why.filter(Boolean).forEach((why) => expect(screens.has(why), `${kind}: ${why}`).toBe(true));
      }
  });
});
