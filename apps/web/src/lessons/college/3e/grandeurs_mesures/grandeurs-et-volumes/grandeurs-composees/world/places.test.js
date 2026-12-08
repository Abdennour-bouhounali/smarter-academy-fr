// Lesson `grandeurs-composees` in « Le monde réglable » (`tunable-world`): the day before the pool opens — the round
// of measures (two measures, their quotient and its unit), the opening day (a distance, a volume or a duration found
// from the quantity), the board of units (the unit of a calculation). Every answer of its road is computed here again
// by hand, and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkRate, outcomeOf, playOf, unitText, winOf } from '../../../../../../common/gameworld/tunable/rate/rate';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { MESURES, OUVERTURE, ROAD, TABLEAU } from './places';
import {
  BASSIN,
  BOUEE,
  BREVET,
  CALCUL,
  COMPTEUR,
  POMPE,
  QUIZ,
  SKILLS,
  TOURNE,
  W1,
  W2,
  W3,
  WRITTEN,
  YARD,
} from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['tournee-des-mesures', 'jour-d-ouverture', 'tableau-des-unites'];
const KEYS = ['composee', 'mesure', 'unites'];
const holds = (build, values) => verifyClaim(build(values).claim);
const NB = ' ';
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the road of « grandeurs-composees »: the day before the pool opens', () => {
  it('seven places: the warm-up, three rooms of the pool, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'rate')]);
    expect(place('carnet').rounds).toHaveLength(3);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkRate(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
  });

  it('ONE story, on foot: the same pool — no money', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('centre aquatique');
    expect(ROAD.world).toBe('Le centre aquatique');
    expect(ROOMS.map((id) => place(id).scene.host)).toEqual([
      'Noé, technicien du bassin',
      'Jade, cheffe de bassin',
      'Lina, maître-nageuse',
    ]);
    const read = ROAD.places
      .slice(0, 4)
      .map(({ rounds, scene, lesson: l, key, ...q }) => ({ ...q, example: l?.example() }));
    const asks = ROOMS.flatMap((id) => goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))]));
    const said = [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)].join(
      ' ',
    );
    expect(said).not.toMatch(/€|euro|\bprix\b|payer|argent|\bpari\b|\bmise\b|gagn|tombola|loterie/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it when one exists', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['prop', 'duree', 'lire']);
    expect(Object.values(SKILLS).map((s) => s.lesson?.path ?? null)).toEqual([
      '/courses/college/4e/proportionnalite_fonctions/proportionnalite-4e',
      null,
      '/courses/college/4e/proportionnalite_fonctions/grandeurs-composees-4e',
    ]);
  });

  it('the round of measures: the quantity is the first measure divided by the second, in ITS unit', () => {
    const G = goals('tournee-des-mesures');
    expect(G.map((q) => q.kind)).toEqual(['find', 'find']);
    expect([G[0].need, G[1].once]).toEqual([4, true]);
    // by hand: 90 ÷ 3, 360 ÷ 8, 150 ÷ 6, 120 ÷ 60, 90 ÷ 6, 24 ÷ 3 — then 200 ÷ 8, 450 ÷ 9, 720 ÷ 3
    const find = [
      [30, 'm/min'],
      [45, 'L/min'],
      [25, 'g/L'],
      [2, 'm/s'],
      [15, 'm³/h'],
      [8, 'kg/L'],
    ];
    const once = [
      [25, 'm/min'],
      [50, 'L/min'],
      [240, 'g/L'],
    ];
    [
      [MESURES.find, find, G[0]],
      [MESURES.once, once, G[1]],
    ].forEach(([pool, answers, goal]) =>
      pool.forEach((n, i) => {
        const [v, unit] = answers[i];
        expect(n.a / n.b, `${n.a} ÷ ${n.b}`).toBe(v);
        expect(`${n.uA}/${n.uB}`).toBe(unit);
        expect(winOf(goal, n)).toEqual({ v, unit: 0 });
        expect(outcomeOf(goal, n, { v, unit: 0 }).ok).toBe(true);
        // another number is refused for its value; the right number in another unit, for its unit
        expect(outcomeOf(goal, n, { v: v + 3, unit: 0 })).toMatchObject({ ok: false, why: 'value' });
        expect(outcomeOf(goal, n, { v, unit: 1 })).toMatchObject({ ok: false, why: 'unit' });
        expect(outcomeOf(goal, n, { v, unit: 2 })).toMatchObject({ ok: false, why: 'unit' });
        // the question gives the two measures, never their quotient
        const ask = goal.ask(n);
        expect(ask).toContain(`$${n.a}$${NB}${n.uA}`);
        expect(ask).toContain(`$${n.b}$${NB}${n.uB}`);
        expect(ask).not.toContain(unit);
      }),
    );
    // no two measures in a row give the same number
    find.slice(1).forEach(([v], i) => expect(v).not.toBe(find[i][0]));
    expect(MESURES.find.map((n) => n.q)).toEqual(['speed', 'flow', 'dens', 'speed', 'flow', 'dens']);
    expect([BOUEE.d, BOUEE.t]).toEqual([MESURES.find[0].a, MESURES.find[0].b]);
  });

  it('the opening day: a duration known, he multiplies; a distance, a volume or a mass known, he divides', () => {
    const G = goals('jour-d-ouverture');
    expect(G.map((q) => q.kind)).toEqual(['use', 'use', 'use']);
    expect([G[0].need, G[1].need, G[2].once]).toEqual([2, 3, true]);
    // by hand: 30 × 7, 150 × 6, 15 × 8 — 360 ÷ 30, 150 ÷ 2, 720 ÷ 240, 450 ÷ 15 — 400 ÷ 25, 30 × 12, 56 ÷ 8
    const times = [210, 900, 120];
    const divide = [12, 75, 3, 30];
    const once = [
      [1, 16],
      [0, 360],
      [1, 7],
    ];
    OUVERTURE.times.forEach((n, i) => {
      expect(n.known).toBe('B');
      expect(n.r * n.val).toBe(times[i]);
      expect(winOf(G[0], n)).toEqual({ op: 0, v: times[i] });
    });
    OUVERTURE.divide.forEach((n, i) => {
      expect(n.known).toBe('A');
      expect(n.val / n.r).toBe(divide[i]);
      expect(winOf(G[1], n)).toEqual({ op: 1, v: divide[i] });
    });
    OUVERTURE.once.forEach((n, i) => {
      const [op, v] = once[i];
      expect(n.known).toBe(op ? 'A' : 'B');
      expect(op ? n.val / n.r : n.r * n.val).toBe(v);
      expect(winOf(G[2], n)).toEqual({ op, v });
    });
    [
      [OUVERTURE.times, G[0]],
      [OUVERTURE.divide, G[1]],
      [OUVERTURE.once, G[2]],
    ].forEach(([pool, goal]) =>
      pool.forEach((n) => {
        const win = winOf(goal, n);
        const ok = outcomeOf(goal, n, win);
        expect(ok.ok).toBe(true);
        // the other operation is refused by its units, and nothing is played
        const other = { op: 1 - win.op, v: win.v };
        const off = outcomeOf(goal, n, other);
        expect(off).toMatchObject({ ok: false, why: 'op' });
        expect(playOf(goal, n, other, off)).toEqual([]);
        expect(outcomeOf(goal, n, { ...win, v: win.v + 5 })).toMatchObject({ ok: false, why: 'value' });
        // the question gives the quantity with its unit and the measure known, never the answer's operation
        const ask = goal.ask(n);
        expect(ask).toContain(`$${n.r}$${NB}${n.uA}/${n.uB}`);
        expect(ask).toContain(`$${n.val}$${NB}${n.known === 'B' ? n.uB : n.uA}`);
        expect(ask).not.toMatch(/multipli|divis/i);
      }),
    );
    expect([POMPE.D, POMPE.V]).toEqual([OUVERTURE.divide[0].r, OUVERTURE.divide[0].val]);
    // the one launch does not always ask the same operation
    expect(new Set(once.map(([op]) => op)).size).toBe(2);
  });

  it('the board of units: ONE of the units offered is the result’s', () => {
    const G = goals('tableau-des-unites');
    expect(G.map((q) => q.kind)).toEqual(['check', 'check']);
    expect([G[0].need, G[1].once]).toEqual([4, true]);
    // by hand: L ÷ min ; L ÷ L/min ; m/s × s ; m ÷ m/s ; L × L/min ; kg/L × L ; g ÷ g/L — L ÷ L/min ; m/min × min ; kg ÷ kg/L
    const check = ['L/min', 'min', 'm', 's', 'L²/min', 'kg', 'L'];
    const once = ['min', 'm', 'L'];
    [
      [TABLEAU.check, check, G[0]],
      [TABLEAU.once, once, G[1]],
    ].forEach(([pool, units, goal]) =>
      pool.forEach((n, i) => {
        const names = n.opts.map(unitText);
        expect(new Set(names).size, names.join(' ')).toBe(names.length);
        const at = names.indexOf(units[i]);
        expect(at, `${units[i]} in ${names.join(' ')}`).toBeGreaterThanOrEqual(0);
        expect(winOf(goal, n)).toEqual({ unit: at });
        expect(outcomeOf(goal, n, { unit: at }).ok).toBe(true);
        names.forEach((_, k) => {
          if (k !== at) expect(outcomeOf(goal, n, { unit: k })).toMatchObject({ ok: false, why: 'unit' });
        });
      }),
    );
    // the right unit does not always stand at the same place in the data, and one calculation is the slip itself
    expect(new Set(TABLEAU.check.map((n) => winOf(G[0], n).unit)).size).toBe(3);
    expect(check.filter((u) => u.includes('²'))).toHaveLength(1);
    expect([CALCUL.V, CALCUL.D]).toEqual([TABLEAU.check[1].x.v, TABLEAU.check[1].y.v]);
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    // by hand: 90 ÷ 3 = 30 ; 360 ÷ 30 = 12 and 30 × 12 = 360 ; 240 ÷ 30 = 8
    const round = place('tournee-des-mesures').lesson.example();
    expect(round).toContain('v = \\dfrac{90}{3} = 30');
    expect(round).toContain('m/min');
    const day = place('jour-d-ouverture').lesson.example();
    expect(day).toContain('$360 \\div 30 = 12$');
    expect(day).toContain('$30 \\times 12 = 360$');
    const board = place('tableau-des-unites').lesson.example();
    expect(board).toContain('\\text{L} \\times \\dfrac{\\text{min}}{\\text{L}} = \\text{min}');
    expect(board).toContain('$8$');
    expect(YARD.steps.find((s) => s.id === 'k1').lesson.blocks[0][1]).toContain('v = \\dfrac{d}{t}');
    expect(YARD.steps.find((s) => s.id === 'k1').lesson.blocks[2][1]).toContain('*grandeurs composées*');
  });

  it('a first-try one launch is evidence the server can check: the right answer holds, others do not', () => {
    const G1 = goals('tournee-des-mesures')[1];
    const n1 = MESURES.once[0]; // 200 m in 8 min
    const found = G1.evidence(n1);
    expect(found([25, 0]).key).toBe('composee');
    expect(holds(found, [25, 0])).toBe(true);
    expect(holds(found, [25, 1])).toBe(false); // minutes per metre
    expect(holds(found, [192, 0])).toBe(false); // the measures taken away
    expect(holds(found, outcomeOf(G1, n1, winOf(G1, n1)).values)).toBe(true);
    expect(holds(found, outcomeOf(G1, n1, { v: 25, unit: 2 }).values)).toBe(false);
    const G2 = goals('jour-d-ouverture')[2];
    const n2 = OUVERTURE.once[0]; // 400 L at 25 L/min
    const used = G2.evidence(n2);
    expect(used([1, 16]).key).toBe('mesure');
    expect(holds(used, [1, 16])).toBe(true);
    expect(holds(used, [0, 16])).toBe(false); // the right number, the other operation
    expect(holds(used, [1, 375])).toBe(false);
    expect(holds(used, outcomeOf(G2, n2, winOf(G2, n2)).values)).toBe(true);
    expect(holds(used, outcomeOf(G2, n2, { op: 1, v: 15 }).values)).toBe(false);
    const G3 = goals('tableau-des-unites')[1];
    const n3 = TABLEAU.once[1]; // m/min × min
    const unit = G3.evidence(n3);
    expect(unit([2]).key).toBe('unites');
    expect(holds(unit, [2])).toBe(true);
    expect(holds(unit, [0])).toBe(false); // m/min²
    expect(holds(unit, outcomeOf(G3, n3, winOf(G3, n3)).values)).toBe(true);
    expect(holds(unit, outcomeOf(G3, n3, { unit: 3 }).values)).toBe(false);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // by hand: 400 ÷ 8 and 1 200 ÷ 15 ; 12 × 25 and 180 ÷ 12 ; m ÷ s, m/s × s, m ÷ m/s
    expect([W1.d, W1.t, W1.V, W1.T]).toEqual([400, 8, 1200, 15]);
    expect(holds(WRITTEN.composee.evidence, [50, 80])).toBe(true);
    expect(holds(WRITTEN.composee.evidence, [50, 18])).toBe(false);
    expect([W2.D, W2.t, W2.V]).toEqual([12, 25, 180]);
    expect(holds(WRITTEN.mesure.evidence, [300, 15])).toBe(true);
    expect(holds(WRITTEN.mesure.evidence, [300, 168])).toBe(false);
    expect(W3.map((c) => [c.ux, c.op, c.uy])).toEqual([
      ['m', '÷', 's'],
      ['m/s', '×', 's'],
      ['m', '÷', 'm/s'],
    ]);
    expect(holds(WRITTEN.unites.evidence, [3, 1, 2])).toBe(true);
    expect(holds(WRITTEN.unites.evidence, [3, 1, 3])).toBe(false);
    // by hand: the great pool — 60 ÷ 3 = 20 m³/h ; 25 × 10 × 2 = 500 m³ ; 500 ÷ 20 = 25 h ; 20 × 8 = 160 m³
    expect([BASSIN.L, BASSIN.l, BASSIN.h, COMPTEUR.V, COMPTEUR.t, TOURNE]).toEqual([25, 10, 2, 60, 3, 8]);
    const [p1, p2, p3, p4] = BREVET.parts;
    expect([p1.key, p2.key, p3.key, p4.key]).toEqual(['composee', 'mesure', 'unites', 'mesure']);
    expect(holds(p1.evidence, [20])).toBe(true);
    expect(holds(p1.evidence, [180])).toBe(false);
    expect(holds(p2.evidence, [500, 25])).toBe(true);
    expect(holds(p2.evidence, [500, 480])).toBe(false);
    expect(holds(p3.evidence, [3, 2])).toBe(true);
    expect(holds(p3.evidence, [1, 1])).toBe(false);
    expect(holds(p4.evidence, [500, 160])).toBe(true);
    expect(holds(p4.evidence, [500, 28])).toBe(false);
    expect(p3.q).toContain('$500 \\times 20 = 10\\,000$');
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.composee.template)).toEqual([50, 80]);
    expect(holes(WRITTEN.mesure.template)).toEqual([300, 15]);
    expect(holes(WRITTEN.unites.template)).toEqual([3, 1, 2]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[20], [500, 25], [3, 2], [500, 160]]);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { quotient: 0, unite: 0, produit: 0, duree: 0, coherence: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    // by hand: the unit of each sentence
    const QUOTIENT = ['m/s', 'L/min', 'g/L'];
    const UNIT = ['km/h', 'L/s', 'kg/m³', 'm/min', 'm³/h', 'g/cm³'];
    const PRODUCT = ['m', 'L', 'cm'];
    const DURATION = ['min', 'h', 's'];
    const CHECK = ['m', 'min', 'h', 'g', 'm³', 'L'];
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'composee' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          quotient: () => `$${w.a / w.b}$${NB}${QUOTIENT[w.s]}`,
          unite: () => UNIT[w.s],
          produit: () => `$${w.r * w.b}$${NB}${PRODUCT[w.s]}`,
          duree: () => `$${w.a / w.r}$${NB}${DURATION[w.s]}`,
          coherence: () => CHECK[w.s],
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'quotient') expect(Number.isInteger(w.a / w.b)).toBe(true);
        if (type === 'duree') expect(Number.isInteger(w.a / w.r)).toBe(true);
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
    expect(asks).toHaveLength(40);
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
