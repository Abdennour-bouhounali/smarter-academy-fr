// Lesson `modeliser-avec-une-fonction` in « Le monde réglable » (`tunable-world`): two taxis, then Léa's kitchen. Every
// number of its road and of its yard is computed here again by hand (a meter adds its price kilometre after kilometre),
// and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { unguessable } from '../../../../../../common/gameworld/tunable/rules';
import { checkMeter } from '../../../../../../common/gameworld/tunable/meter/meter';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CUISINE, DUEL, RETOUR, ROAD, TAXI } from './places';
import { BLEU, BOL, BREVET, CLUB, QUIZ, SKILLS, VERT, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const METERS = ['taxi-bleu', 'taxi-vert', 'deux-taxis', 'cuisine'];
/** What a meter displays after x units, counted unit after unit — never by the formula the lesson uses. */
const NBSP = '\u00a0';
const count = ({ a, b }, x) => {
  let v = b;
  for (let k = 0; k < x; k += 1) v += a;
  return v;
};
/** The x at which a meter displays y, found by walking the units. */
const walkTo = (t, y) => {
  for (let x = 0; x <= 60; x += 1) if (count(t, x) === y) return x;
  return null;
};
/** The x at which two meters display the same, found by walking. */
const cross = (p, q) => {
  for (let x = 1; x <= 60; x += 1) if (count(p, x) === count(q, x)) return x;
  return null;
};
const holes = (template) => template.filter((p) => typeof p === 'object').map((p) => p.a);
/**
 * ONE UNKNOWN PER PLACE (the owner's rule, 2026-12-06): the four places stay scenes of the kind `meter`, so the rule is
 * checked on the goal FAMILIES they play. A `try` is FREE EXPLORATION — no answer to be right or wrong — so it is no
 * family of the rule; it may only OPEN a place (goal 0), as in `pourcentage-d-evolution`.
 */
const asking = (id) => goals(id).filter((gl) => gl.kind !== 'try');
const UNKNOWN = {
  'taxi-bleu': 'the formula: the two numbers of f(x) = ax + b',
  'taxi-vert': 'the distance a sum pays for, the tariff being said',
  'deux-taxis': 'the comparison: where the two prices meet, which one is cheaper',
  cuisine: 'the tool: the table, the graph or the calculation, whichever gives the answer exactly',
};
const GESTURE = {
  'taxi-bleu': 'he rides distances he chooses (his table fills), then types the two numbers of the formula',
  'taxi-vert': 'he types a distance; the green taxi rides it and its meter says what that distance costs',
  'deux-taxis': 'he types the distance where the two meters agree, then clicks the cheaper taxi',
  cuisine: 'he taps a row of the table, drags the reading point along the graph, or types on the calculation line',
};

describe('the road of « modeliser-avec-une-fonction »: en route pour la fête', () => {
  it('he travels the way the story says: on foot to the rank, by the blue taxi to B, by the green one to C, then on foot — never on his scooter', () => {
    const how = Object.fromEntries(ROAD.places.map((p) => [p.id, [p.travel, p.car]]));
    expect(how['taxi-bleu']).toEqual(['walk', undefined]);
    expect(how['taxi-vert']).toEqual(['taxi', 'blue']);
    expect(how['deux-taxis']).toEqual(['taxi', 'green']);
    for (const id of ['cuisine', 'carnet', 'brevet', 'fiche']) expect(how[id][0], id).toBe('walk');
  });

  it('eight places: the warm-up, the blue taxi, the green taxi, the two taxis, the kitchen, then the kit’s rounds', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...METERS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 5).map((q) => q.scene.kind)).toEqual(['warmup', 'meter', 'meter', 'meter', 'meter']);
    expect(ROAD.places.slice(5).every((q) => q.rounds.length >= 1)).toBe(true);
    expect(place('carnet').rounds).toBe(YARD.steps.find((s) => s.id === 'carnet').rounds);
    expect(() => checkRoad(ROAD, ['formule', 'comparer', 'choisir'])).not.toThrow();
    METERS.forEach((id) => expect(() => checkMeter(place(id).scene), id).not.toThrow());
  });

  it('ONE story: a taxi from A to B, another from B to C, the two compared, then the kitchen', () => {
    expect(METERS.map((id) => place(id).scene.setting)).toEqual(['taxi', 'taxi', 'taxi', 'kitchen']);
    expect(place('taxi-bleu').scene.lines.map((l) => [l.a, l.b])).toEqual([[2, 5]]);
    expect(place('taxi-vert').scene.lines.map((l) => [l.a, l.b])).toEqual([[3, 0]]);
    expect(place('deux-taxis').scene.lines.map((l) => l.name)).toEqual(['f', 'g']);
    expect(place('cuisine').scene.lines.map((l) => [l.a, l.b])).toEqual([[30, 250]]);
    expect(ROAD.hello).toContain('Léa');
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

  it('experience first: at the blue taxi he rides and fills his table before he writes the formula', () => {
    expect(goals('taxi-bleu').map((gl) => gl.kind)).toEqual(['try', 'write', 'write']);
    expect(goals('taxi-bleu')[0].need).toBe(3);
    expect(goals('taxi-bleu')[0].secret && goals('taxi-bleu')[1].secret).toBe(true);
    expect(goals('taxi-vert').map((gl) => gl.kind)).toEqual(['reverse']);
    expect(goals('deux-taxis').map((gl) => gl.kind)).toEqual(['try', 'meet', 'best', 'meet']);
    expect(goals('cuisine').map((gl) => gl.kind)).toEqual(['tool', 'tool']);
  });

  it('one unknown per place: no two places share an unknown, a gesture or a goal kind', () => {
    expect(Object.keys(UNKNOWN)).toEqual(METERS);
    expect(Object.keys(GESTURE)).toEqual(METERS);
    expect(new Set(Object.values(UNKNOWN)).size).toBe(METERS.length);
    expect(new Set(Object.values(GESTURE)).size).toBe(METERS.length);
    const families = METERS.map((id) => [...new Set(asking(id).map((gl) => gl.kind))]);
    expect(new Set(families.flat()).size).toBe(families.flat().length);
    expect(families).toEqual([['write'], ['reverse'], ['meet', 'best'], ['tool']]);
    // a `try` only opens a place
    METERS.forEach((id) => goals(id).forEach((gl, i) => gl.kind === 'try' && expect([id, i]).toEqual([id, 0])));
    expect(METERS.filter((id) => goals(id)[0].kind === 'try')).toEqual(['taxi-bleu', 'deux-taxis']);
    // the formula is written at the blue taxi alone; no place announces a price any more
    expect(METERS.filter((id) => goals(id).some((gl) => gl.kind === 'write'))).toEqual(['taxi-bleu']);
    expect(METERS.filter((id) => goals(id).some((gl) => gl.kind === 'price'))).toEqual([]);
    // each KEY place ends on its own one launch, on its own unknown; the green taxi has no key
    ['taxi-bleu', 'deux-taxis', 'cuisine'].forEach((id) => {
      const last = goals(id).at(-1);
      expect(last.once, id).toBe(true);
      expect(typeof last.evidence, id).toBe('function');
    });
    expect(place('taxi-vert').key).toBeUndefined();
  });

  it('the blue taxi: the pick-up charge, and other tariffs written from the driver’s words', () => {
    expect(count(BLEU, 0)).toBe(5);
    expect(count(BLEU, TAXI.example)).toBe(21);
    const once = goals('taxi-bleu')[2];
    expect(once.once).toBe(true);
    expect(once.pool).toBe(TAXI.posters);
    TAXI.posters.forEach(([a, b]) => {
      expect([a, b]).not.toEqual([BLEU.a, BLEU.b]);
      expect(once.ask([a, b])).toContain(`$${b}$`);
      expect(once.ask([a, b])).toContain(`$${a}$`);
    });
  });

  it('the green taxi: the driver SAYS her tariff, the formula line shows it; the ride each sum pays', () => {
    expect(count(VERT, 0)).toBe(0);
    expect(RETOUR.reverse.map(([y]) => walkTo(VERT, y))).toEqual([9, 14, 12]);
    const [rev] = goals('taxi-vert');
    expect(rev.secret).toBeFalsy();
    expect(rev.ask([27])).toContain(`$3$${NBSP}€ par kilomètre, sans prise en charge`);
    expect(rev.ask([27])).not.toContain('$9$');
  });

  it('the two taxis: they cost the same at 5 km; green is cheaper before, blue after', () => {
    expect(cross(BLEU, VERT)).toBe(5);
    expect(count(BLEU, 5)).toBe(15);
    const cheaper = DUEL.best.map(([x]) => Math.sign(count(BLEU, x) - count(VERT, x)));
    expect(cheaper).toEqual([1, -1, -1, 0]);
    const meets = DUEL.once.map(([a1, b1, a2, b2]) => cross({ a: a1, b: b1 }, { a: a2, b: b2 }));
    expect(meets).toEqual([12, 13, 11]);
    meets.forEach((m) => expect(unguessable(m, { min: 10 }), `${m}`).toBe(true));
  });

  it('the kitchen: the bowl weighs 250 g, a ladle 30 g; Léa’s table and graph are given', () => {
    const [tool, once] = goals('cuisine');
    expect(tool.table).toBe(CUISINE.table);
    expect(once.table).toBe(CUISINE.table);
    expect(CUISINE.table.map((x) => count(BOL, x))).toEqual([250, 310, 370, 430, 490]);
    // the graph's graduations: 50 g a gridline, one per ladle — the line crosses a gridline at 0, 5, 10, 15 ladles only
    const span = place('cuisine').scene.span;
    const exact = Array.from({ length: span + 1 }, (_, x) => x).filter((x) => count(BOL, x) % CUISINE.grid === 0);
    expect(exact).toEqual([0, 5, 10, 15]);
  });

  it('the kitchen: each display is found by the tool its case says, counted ladle after ladle', () => {
    /** The quickest exact tool, found by walking: 1 a row of the table, 2 a graph crossing, 3 the calculation alone. */
    const caseBy = (y) => {
      const x = walkTo(BOL, y);
      if (CUISINE.table.some((r) => count(BOL, r) === y)) return 1;
      return count(BOL, x) % CUISINE.grid === 0 ? 2 : 3;
    };
    expect(CUISINE.tool.map(([y]) => walkTo(BOL, y))).toEqual([10, 7, 4, 15, 9, 6]);
    CUISINE.tool.forEach(([y, c]) => expect(caseBy(y), `${y}`).toBe(c));
    expect(new Set(CUISINE.tool.map(([, c]) => c))).toEqual(new Set([1, 2, 3]));
    // a wrong tool first, then a reading between graduations: the walk meets a graph case, then a calculation case
    expect(CUISINE.tool.slice(0, 2).map(([, c]) => c)).toEqual([2, 3]);
    const ladles = CUISINE.once.map(([y]) => walkTo(BOL, y));
    expect(ladles).toEqual([12, 13, 14]);
    CUISINE.once.forEach(([y, c]) => expect([caseBy(y), c]).toEqual([3, 3]));
    ladles.forEach((x) => expect(unguessable(x, { min: 10 }), `${x}`).toBe(true));
    expect(place('cuisine').scene.span).toBeGreaterThanOrEqual(15);
    expect(goals('cuisine')[0].need).toBe(3);
  });

  it('the kitchen refuses a pool that lacks a case, a table question absent from the table, a broken answer', () => {
    const scene = place('cuisine').scene;
    const withPool = (pool) => () => checkMeter({ ...scene, goals: [{ ...scene.goals[0], pool }] });
    expect(withPool(CUISINE.tool.filter(([, c]) => c !== 2))).toThrow(/three cases/);
    expect(withPool([...CUISINE.tool, [460, 1]])).toThrow(/absent from the table/);
    expect(withPool([...CUISINE.tool, [465, 3]])).toThrow(/whole answer/);
  });

  it('the words of the people carry the numbers of the question', () => {
    expect(goals('taxi-vert')[0].ask([42])).toContain('$42$');
    expect(goals('deux-taxis')[2].ask([9])).toContain('$9$');
    const words = goals('deux-taxis')[3].ask([2, 24, 4, 0]);
    expect(words).toContain('$24$');
    expect(words).toContain('sans prise en charge');
    expect(goals('cuisine')[0].ask([550])).toContain('$550$');
    expect(goals('cuisine')[0].ask([550])).toContain('$p(x) = 30x + 250$');
    expect(goals('cuisine')[1].ask([610])).toContain('$610$');
  });

  it('each key place states its lesson after the experience, with its own example', () => {
    const labels = (id) => place(id).lesson.blocks.map(([l]) => l);
    expect(labels('taxi-bleu')).toEqual(['Méthode', 'Vocabulaire']);
    expect(labels('deux-taxis')).toEqual(['Méthode']);
    expect(labels('cuisine')).toEqual(['Méthode']);
    expect(place('taxi-bleu').lesson.example()).toContain('$f(8) = 2 \\times 8 + 5 = 21$');
    expect(place('deux-taxis').lesson.example()).toContain('$2x + 5 = 3x$');
    expect(place('deux-taxis').lesson.example()).toContain('$x = 5$');
    expect(place('cuisine').lesson.example()).toContain('$30x = 360$ et $x = 12$');
    expect(place('taxi-vert').lesson).toBeUndefined();
    ['taxi-bleu', 'deux-taxis', 'cuisine'].forEach((id) => {
      const l = place(id).lesson;
      [...l.blocks.map(([, t]) => t), l.example(l.x)].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    // the kitchen's « Ton exemple » says the tool he answered with, on his own numbers
    const ex = place('cuisine').lesson.example;
    const mine = [ex({ x: 4, y: 370, tool: 1 }), ex({ x: 15, y: 700, tool: 2 }), ex({ x: 13, y: 640, tool: 3 })];
    expect(mine[0]).toContain('tu as choisi le tableau');
    expect(mine[0]).toContain('$p(4) = 370$');
    expect(mine[1]).toContain('tu as choisi le graphique');
    expect(mine[1]).toContain('$p(15) = 30 \\times 15 + 250 = 700$');
    expect(mine[2]).toContain('tu as choisi le calcul');
    expect(mine[2]).toContain('$30x = 390$ et $x = 13$');
    mine.forEach((t) => expect(typographyErrors(t), t).toEqual([]));
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const formule = goals('taxi-bleu')[2].evidence([3, 7]);
    expect(formule([3, 7]).key).toBe('formule');
    expect(holds(formule, [3, 7])).toBe(true);
    expect(holds(formule, [7, 3])).toBe(false);
    const comparer = goals('deux-taxis')[3].evidence([2, 24, 4, 0]);
    expect(comparer([12]).key).toBe('comparer');
    expect(holds(comparer, [12])).toBe(true);
    expect(holds(comparer, [11])).toBe(false);
    const choisir = goals('cuisine')[1].evidence([640]);
    expect(choisir([13]).key).toBe('choisir');
    expect(holds(choisir, [13])).toBe(true);
    expect(holds(choisir, [12])).toBe(false);
  });

  it('the lesson object carries its road and its three keys', () => {
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toEqual({ reglable: 'tunable-world' });
    expect(lesson.keys).toEqual(['formule', 'comparer', 'choisir']);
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

describe('the yard of « modeliser-avec-une-fonction »: its written answers and its brevet', () => {
  it('the bike rental: 4 € an hour, 6 € once, 26 € for 5 hours', () => {
    expect(holes(WRITTEN.formule.template)).toEqual([4, 6, count(W1, W1.x)]);
    expect(count(W1, 5)).toBe(26);
  });
  it('the laser game: the same price for 7 games; 75 € with the card for 10 games', () => {
    expect(cross(W2.A, W2.B)).toBe(7);
    expect(holes(WRITTEN.comparer.template)).toEqual([7, count(W2.B, 10)]);
    expect(count(W2.B, 10)).toBe(75);
    expect(count(W2.A, 10)).toBe(90);
  });
  it('the rain tank: 570 L in the table at 6 min; 930 L after 14 min, by the calculation', () => {
    expect(holes(WRITTEN.choisir.template)).toEqual([570, 14]);
    expect(count(W3, 6)).toBe(570);
    expect(walkTo(W3, W3.target)).toBe(14);
    expect(W3.xs).toContain(W3.read);
    expect(W3.xs).not.toContain(14);
  });
  it('the climbing club: the formula, the same price for 5 entries, 14 entries with 62 €', () => {
    expect(BREVET.parts.map((p) => p.key)).toEqual(['formule', 'comparer', 'choisir']);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[3, 20], [5, 35], [14]]);
    expect(cross(CLUB.A, CLUB.B)).toBe(5);
    expect(count(CLUB.A, 5)).toBe(35);
    expect(walkTo(CLUB.B, CLUB.budget)).toBe(14);
  });
  it('three keys, each stated with its rule and lived at a place of the road', () => {
    const keys = YARD.steps.filter((s) => s.key).map((s) => s.key.id);
    expect(keys).toEqual(['formule', 'comparer', 'choisir']);
    expect(ROAD.places.filter((q) => q.key).map((q) => q.key.id)).toEqual(keys);
  });
});

describe('the quick questions of « modeliser-avec-une-fonction »', () => {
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
        const w = gen(seeded(seed), { key: 'formule' });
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
