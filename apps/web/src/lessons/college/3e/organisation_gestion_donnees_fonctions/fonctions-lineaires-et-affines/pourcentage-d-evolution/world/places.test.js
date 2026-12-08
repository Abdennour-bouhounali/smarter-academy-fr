// Lesson `pourcentage-d-evolution` in « Le monde réglable » (`tunable-world`): the print workshop of the school's
// exhibition — a machine that enlarges, one that reduces, machines that lost their label. Every number of its road and
// of its yard is computed here again by hand (a width gains or loses one hundredth of itself per percent, counted one
// percent at a time), and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkPercent } from '../../../../../../common/gameworld/tunable/percent/percent';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { acceptHoles } from '../../../../../../common/gameworld/slabYard';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BAISSE, ETIQUETTES, HAUSSE, ROAD } from './places';
import {
  AFFICHE,
  AGRANDISSEUR,
  BREVET,
  MEDIATHEQUE,
  QUIZ,
  REDUCTEUR,
  SANS,
  SKILLS,
  W1,
  W2,
  W3,
  WRITTEN,
  YARD,
  countedOf,
} from './yard';
import { GENERATORS } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const MACHINES = ['agrandisseur', 'reducteur', 'etiquettes'];
const KEYS = ['hausse', 'baisse', 'taux'];
/** The multiplier of an evolution of t %, in hundredths: one hundredth more (or less) per percent. */
const hundredths = (t) => {
  let c = 100;
  for (let k = 0; k < Math.abs(t); k += 1) c += Math.sign(t);
  return c;
};
/** What an evolution of t % makes of x: x gains (or loses) one hundredth of itself per percent. */
const grown = (x, t) => {
  let h = x * 100;
  for (let k = 0; k < Math.abs(t); k += 1) h += Math.sign(t) * x;
  return h / 100;
};
/** The owner's rule (2026-12-06): each place asks for its own unknown, with its own gesture. */
const UNKNOWN = {
  agrandisseur: 'the multiplier of an increase: 1 + t/100',
  reducteur: 'the width that comes out of a reducing machine: x × (1 − t/100)',
  etiquettes: 'the percentage, and its way, read in a multiplier',
};
const GESTURE = {
  agrandisseur: 'he sets the number the machine multiplies by (typed the way it is written), the test prints over it',
  reducteur: 'he pulls the right edge of the outgoing poster’s outline along the wall’s ruler (or ← →, or types it)',
  etiquettes: 'he picks « augmente » or « diminue » and types the percentage',
};
/**
 * A `try` is FREE EXPLORATION, not an unknown: it has no answer to be right or wrong (`checkPercent` refuses it a
 * pool, a one launch, evidence). So it is no goal family of the rule; it may only OPEN a labelled machine.
 */
const asking = (id) => goals(id).filter((gl) => gl.kind !== 'try');
/** A multiplier written as the student reads it in a formula. */
const tex = (c) => String(c / 100).replace('.', '{,}');
const holes = (template) => template.filter((p) => typeof p === 'object').map((p) => p.a);

describe('the road of « pourcentage-d-evolution »: l’atelier d’affiches', () => {
  it('a workshop, indoors: he walks from one machine to the next — never on his scooter', () => {
    const after = ROAD.places.slice(1);
    expect(after.map((p) => p.travel)).toEqual(after.map(() => 'walk'));
    expect(ROAD.places[0].travel).toBeUndefined();
  });

  it('seven places: the warm-up, three machines, then the kit’s rounds', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...MACHINES, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', 'percent', 'percent', 'percent']);
    expect(ROAD.places.slice(4).every((q) => q.rounds.length >= 1)).toBe(true);
    expect(place('carnet').rounds).toBe(YARD.steps.find((s) => s.id === 'carnet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    MACHINES.forEach((id) => expect(() => checkPercent(place(id).scene), id).not.toThrow());
  });

  it('ONE story: every place is a machine of the workshop — one enlarges by 20 %, one reduces by 20 %', () => {
    expect(place('agrandisseur').scene.machine).toBe(AGRANDISSEUR);
    expect(place('reducteur').scene.machine).toBe(REDUCTEUR);
    expect([AGRANDISSEUR.t, REDUCTEUR.t]).toEqual([20, -20]);
    expect(ROAD.hello).toContain('affiches');
    expect(ROAD.world).toBe(YARD.world);
    const read = ROAD.places.map(({ rounds, lesson: l, scene, ...q }) => q);
    expect(stringsIn({ ...ROAD, places: read }).join(' '), 'no money in this story').not.toMatch(/€|euro|prix|solde/i);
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

  it('experience first: he prints and measures before he gives any multiplier or announces any print', () => {
    expect(goals('agrandisseur').map((gl) => gl.kind)).toEqual(['try', 'coef', 'coef', 'coef']);
    expect(goals('agrandisseur')[1].pool, 'the multiplier of the machine he has just used').toBeUndefined();
    expect(goals('reducteur').map((gl) => gl.kind)).toEqual(['try', 'result', 'result']);
    for (const id of ['agrandisseur', 'reducteur']) expect(goals(id)[0].need, id).toBe(3);
    expect(goals('etiquettes').map((gl) => gl.kind)).toEqual(['label', 'label']);
  });

  it('one unknown per place: no two places share an unknown, a gesture or a goal kind', () => {
    expect(Object.keys(UNKNOWN)).toEqual(MACHINES);
    expect(Object.keys(GESTURE)).toEqual(MACHINES);
    expect(new Set(Object.values(UNKNOWN)).size).toBe(MACHINES.length);
    expect(new Set(Object.values(GESTURE)).size).toBe(MACHINES.length);
    const families = MACHINES.map((id) => [...new Set(asking(id).map((gl) => gl.kind))]);
    expect(new Set(families.flat()).size).toBe(families.flat().length);
    expect(families).toEqual([['coef'], ['result'], ['label']]);
    // the free prints only OPEN a labelled machine; they never come back once he is asked something
    MACHINES.forEach((id) =>
      goals(id).forEach((gl, i) => {
        if (gl.kind === 'try') expect([id, i]).toEqual([id, 0]);
      }),
    );
    expect(MACHINES.filter((id) => goals(id)[0].kind === 'try')).toEqual(['agrandisseur', 'reducteur']);
    // each place ends on its own one launch, on its own unknown
    MACHINES.forEach((id) => {
      const last = goals(id).at(-1);
      expect(last.once, id).toBe(true);
      expect(typeof last.evidence, id).toBe('function');
      expect(last.kind, id).toBe(families[MACHINES.indexOf(id)][0]);
    });
  });

  it('the enlarger: + 20 % is × 1,2 — every width that comes out, counted one percent at a time', () => {
    expect(hundredths(AGRANDISSEUR.t)).toBe(120);
    expect(grown(AFFICHE, AGRANDISSEUR.t)).toBe(60);
    expect(grown(HAUSSE.at, AGRANDISSEUR.t)).toBe(84);
    expect(HAUSSE.coef.map(([t]) => hundredths(t))).toEqual([130, 108, 145, 105]);
    expect(HAUSSE.once.map(([t]) => hundredths(t))).toEqual([112, 106, 135, 109]);
    [...HAUSSE.coef, ...HAUSSE.once].forEach(([t]) => {
      expect(t).toBeGreaterThan(0);
      expect(t, 'never the machine he has just used').not.toBe(AGRANDISSEUR.t);
    });
    expect(place('agrandisseur').lesson.example()).toContain('$50 \\times 1{,}2 = 60$');
    expect(place('agrandisseur').key.rule).toContain('$\\times\\,1{,}2$');
  });

  it('the reducer: − 20 % is × 0,8 — every width he announces, counted one percent at a time', () => {
    expect(hundredths(REDUCTEUR.t)).toBe(80);
    expect(grown(AFFICHE, REDUCTEUR.t)).toBe(40);
    expect(BAISSE.result.map(([t, x]) => grown(x, t))).toEqual([60, 57, 30, 51]);
    expect(BAISSE.once.map(([t, x]) => grown(x, t))).toEqual([52, 46, 42, 96]);
    expect(goals('reducteur')[1].pool).toBe(BAISSE.result);
    expect(goals('reducteur')[2].pool).toBe(BAISSE.once);
    [...BAISSE.result, ...BAISSE.once].forEach(([t]) => {
      expect(t).toBeLessThan(0);
      expect(t).not.toBe(REDUCTEUR.t);
      expect(t, 'never a half: what leaves would equal what stays').not.toBe(-50);
    });
    expect(place('reducteur').lesson.example()).toContain('$50 \\times 0{,}8 = 40$');
    expect(place('reducteur').key.rule).toContain('$\\times\\,0{,}8$');
    // the lesson window STATES the rule, and « Ton exemple » is his own last print there
    const l = place('reducteur').lesson;
    expect(l.blocks.map(([, t]) => t).join(' ')).toContain('multiplier par $1 - \\dfrac{t}{100}$');
    const mine = l.example({ t: -35, x: 80, y: 52 });
    expect(mine).toContain('$1 - \\dfrac{35}{100} = 0{,}65$');
    expect(mine).toContain('$80 \\times 0{,}65 = 52$');
    expect(l.example(l.x)).toBe(l.example());
    expect(typographyErrors(mine), mine).toEqual([]);
  });

  it('each pool traps the place of the comma: a percentage under 10 is dealt among the others', () => {
    for (const pool of [HAUSSE.coef, HAUSSE.once, BAISSE.result, BAISSE.once]) {
      expect(
        pool.some(([t]) => Math.abs(t) < 10),
        `${pool}`,
      ).toBe(true);
      expect(
        pool.some(([t]) => Math.abs(t) > 10),
        `${pool}`,
      ).toBe(true);
      expect(new Set(pool.map(([t]) => t)).size).toBe(pool.length);
    }
  });

  it('the keeper’s words carry the percentage and the width, never the multiplier nor the width that comes out', () => {
    const [, , coef, once] = goals('agrandisseur');
    [
      [coef, HAUSSE.coef],
      [once, HAUSSE.once],
    ].forEach(([gl, pool]) => {
      expect(gl.pool).toBe(pool);
      pool.forEach((n) => {
        const words = gl.ask(n);
        expect(words, `${n}`).toContain(`$${Math.abs(n[0])}\\,\\%$`);
        expect(words, `${n}`).not.toContain(tex(hundredths(n[0])));
        expect(words, 'a percentage is said without its sign').not.toMatch(/[-−]\s*\d/);
      });
    });
    const [, result, last] = goals('reducteur');
    [
      [result, BAISSE.result],
      [last, BAISSE.once],
    ].forEach(([gl, pool]) =>
      pool.forEach(([t, x]) => {
        const words = gl.ask([t, x]);
        expect(words).toContain(`$${Math.abs(t)}\\,\\%$`);
        expect(words).toContain(`$${x}$`);
        expect(words).not.toContain(`$${grown(x, t)}$`);
        expect(words).not.toContain(tex(hundredths(t)));
        expect(words, 'a percentage is said without its sign').not.toMatch(/[-−]\s*\d/);
        expect(Number.isInteger(grown(x, t)), `${t}, ${x}`).toBe(true);
        expect(x, `${t}, ${x}: the print is not the poster fed`).not.toBe(grown(x, t));
      }),
    );
  });

  it('the machines without a label: each pool holds enlargers and reducers, and the words give no number', () => {
    for (const pool of [ETIQUETTES.pool, ETIQUETTES.once]) {
      expect(pool.some(([c]) => c > 100)).toBe(true);
      expect(pool.some(([c]) => c < 100)).toBe(true);
      expect(
        pool.some(([c]) => Math.abs(c - 100) < 10),
        'one of them hides its percentage in the hundredths',
      ).toBe(true);
    }
    const all = [...ETIQUETTES.pool, ...ETIQUETTES.once];
    expect(new Set(all.map(([c]) => c)).size).toBe(all.length);
    all.forEach(([c]) => {
      expect(hundredths(c - 100)).toBe(c);
      expect(c, 'never × 0,5: what stays would equal what leaves').not.toBe(50);
    });
    goals('etiquettes').forEach((gl) => expect(gl.ask(), 'the words never give a number').not.toMatch(/\d/));
    expect([SANS.up, SANS.down]).toEqual([135, 70]);
    expect(place('etiquettes').lesson.example()).toContain('$1{,}35 - 1 = 0{,}35$');
    expect(place('etiquettes').lesson.example()).toContain('$1 - 0{,}7 = 0{,}3$');
    expect(place('etiquettes').scene.machine.t).toBe(35);
  });

  it('each key place states its lesson after the experience, with its own example', () => {
    MACHINES.forEach((id) => {
      const l = place(id).lesson;
      expect(l.blocks.length, id).toBeGreaterThanOrEqual(2);
      l.blocks.forEach(([label]) =>
        expect(['Propriété', 'Méthode', 'Vocabulaire', 'Remarque'], `${id}: ${label}`).toContain(label),
      );
      [...l.blocks.map(([, t]) => t), l.example(l.x), place(id).key.rule, place(id).bravo].forEach((t) =>
        expect(typographyErrors(t), t).toEqual([]),
      );
    });
    expect(place('agrandisseur').lesson.blocks[0][0]).toBe('Propriété');
    expect(
      place('agrandisseur')
        .lesson.blocks.map(([, t]) => t)
        .join(' '),
    ).toContain('coefficient multiplicateur');
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const hausse = goals('agrandisseur')[3].evidence([6, 50]);
    expect(hausse([106]).key).toBe('hausse');
    expect(holds(hausse, [106])).toBe(true);
    expect(holds(hausse, [160])).toBe(false);
    expect(holds(hausse, [6])).toBe(false);
    // the reducer's one launch: the width he announces, 80 cm × 0,65 = 52 cm
    const baisse = goals('reducteur')[2].evidence([-35, 80]);
    expect(baisse([52]).key).toBe('baisse');
    expect(holds(baisse, [grown(80, -35)])).toBe(true);
    expect(holds(baisse, [45])).toBe(false);
    expect(holds(baisse, [28])).toBe(false);
    expect(holds(baisse, [65])).toBe(false);
    const down = goals('etiquettes')[1].evidence([85]);
    expect(down([2, 15]).key).toBe('taux');
    expect(holds(down, [2, 15])).toBe(true);
    expect(holds(down, [2, 85])).toBe(false);
    expect(holds(down, [1, 15])).toBe(false);
    const up = goals('etiquettes')[1].evidence([104]);
    expect(holds(up, [1, 4])).toBe(true);
    expect(holds(up, [1, 40])).toBe(false);
    expect(holds(up, [2, 4])).toBe(false);
  });

  it('the lesson object carries its road and its three keys, in the order of the story', () => {
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toEqual({ reglable: 'tunable-world' }); // since 2026-12-08 this road is kept behind the kit2d game
    expect(lesson.keys).toEqual(KEYS);
    expect(ROAD.places.filter((q) => q.key).map((q) => q.key.id)).toEqual(KEYS);
  });

  it('French typography everywhere, and never the word « faux »', () => {
    const asks = MACHINES.flatMap((id) => goals(id)).flatMap((gl) => (gl.pool ?? [[]]).map((n) => gl.ask?.(n) ?? ''));
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    const strings = [...stringsIn({ ...ROAD, places: read }), ...asks];
    for (const s of strings) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});

describe('the yard of « pourcentage-d-evolution »: its written answers and its brevet', () => {
  it('the club: 160 members, 25 % more — × 1,25, 200 members', () => {
    expect(holes(WRITTEN.hausse.template)).toEqual([hundredths(W1.t) / 100, grown(W1.n, W1.t)]);
    expect(holes(WRITTEN.hausse.template)).toEqual([1.25, 200]);
  });
  it('the session: 60 minutes, 35 % shorter — × 0,65, 39 minutes', () => {
    expect(W2.t).toBeLessThan(0);
    expect(holes(WRITTEN.baisse.template)).toEqual([hundredths(W2.t) / 100, grown(W2.n, W2.t)]);
    expect(holes(WRITTEN.baisse.template)).toEqual([0.65, 39]);
  });
  it('the photo: from 50 cm to 44 cm — × 0,88, a decrease of 12 %', () => {
    const [c, t] = holes(WRITTEN.taux.template);
    expect([c, t]).toEqual([0.88, 12]);
    expect(grown(W3.from, -t)).toBe(W3.to);
    expect(hundredths(-t) / 100).toBe(c);
  });
  it('the media library: 400 entries, + 15 % then − 20 % — 460, 368, × 0,92: 8 % less, not 5 %', () => {
    const second = grown(MEDIATHEQUE.n, MEDIATHEQUE.t1);
    const third = grown(second, MEDIATHEQUE.t2);
    expect([second, third]).toEqual([460, 368]);
    expect(BREVET.parts.map((p) => p.key)).toEqual(KEYS);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [1.15, second],
      [0.8, third],
      [0.92, 8],
    ]);
    expect(grown(MEDIATHEQUE.n, -8)).toBe(third);
    expect(BREVET.parts[2].ok).toContain('$1{,}15 \\times 0{,}8 = 0{,}92$');
    expect(BREVET.parts[2].ok).toContain('non de $5\\,\\%$');
  });
  it('a written answer’s claim is true exactly when its boxes are accepted — a multiplier is counted in hundredths', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const sheets = [
      ...Object.values(WRITTEN).map((w) => [w.template, w.evidence]),
      ...BREVET.parts.map((p) => [p.template, p.evidence]),
    ];
    expect(sheets).toHaveLength(6);
    sheets.forEach(([template, evidence]) => {
      const [c, n] = holes(template);
      const tries = [
        [c, n],
        [c, n + 1],
        [Math.round(c * 100 + 10) / 100, n],
        [Math.round(c * 1000 + 1) / 1000, n],
        [Math.round((2 - c) * 100) / 100, n],
        [c * 100, n],
        [null, n],
        [c, null],
      ];
      tries.forEach((values) =>
        expect(holds(evidence, values), `${JSON.stringify(values)}`).toBe(acceptHoles(template, values)),
      );
      expect(holds(evidence, [c, n])).toBe(true);
    });
    expect(countedOf('hausse', [1.25, 200], [100, 1])([1.25, 200]).key).toBe('hausse');
  });
  it('three keys, each stated with its rule and lived at a place of the road', () => {
    const keyed = YARD.steps.filter((s) => s.key);
    expect(keyed.map((s) => s.key.id)).toEqual(KEYS);
    keyed.forEach((s, i) => expect(place(MACHINES[i]).key.rule.startsWith(s.key.rule), s.id).toBe(true));
  });
  it('the yard is typeset: no sentence breaks the French typography', () => {
    for (const s of stringsIn({ WRITTEN, BREVET, SKILLS, QUIZ, YARD: { ...YARD, steps: [] } })) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});

describe('the quick questions of « pourcentage-d-evolution »', () => {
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
      for (const key of name === 'resultat' ? ['hausse', 'baisse'] : ['hausse']) {
        let dealt = 0;
        for (let seed = 1; seed <= 60; seed += 1) {
          const w = gen(seeded(seed), { key });
          if (!w) continue;
          dealt += 1;
          expect(new Set(w.o).size, `${name} ${seed}`).toBe(3);
          expect(typographyErrors(w.q), w.q).toEqual([]);
          expect(/faux/i.test(`${w.q} ${w.why.join(' ')}`), name).toBe(false);
        }
        expect(dealt, name).toBeGreaterThan(40);
      }
    }
  });
  it('the right answer of each question, computed again one percent at a time', () => {
    for (let seed = 1; seed <= 40; seed += 1) {
      const up = GENERATORS.coefficient(seeded(seed), { key: 'hausse' });
      if (up) expect(up.o[up.good], `${up.t}`).toBe(`$${tex(hundredths(up.t))}$`);
      const down = GENERATORS.reste(seeded(seed), { key: 'baisse' });
      if (down) expect(down.o[down.good], `${down.t}`).toBe(`$${tex(hundredths(-down.t))}$`);
      for (const key of ['hausse', 'baisse']) {
        const r = GENERATORS.resultat(seeded(seed), { key });
        if (r) expect(r.o[r.good], `${r.n} ${r.t}`).toBe(`$${grown(r.n, key === 'baisse' ? -r.t : r.t)}$`);
      }
      const read = GENERATORS.taux(seeded(seed), { key: 'taux' });
      if (read) {
        const t = read.c - 100;
        expect(hundredths(t)).toBe(read.c);
        expect(read.o[read.good]).toBe(`$${t > 0 ? '+' : '-'}\\,${Math.abs(t)}\\,\\%$`);
      }
    }
  });
});
