// Lesson `calculer-un-angle` in « Le monde réglable » (`tunable-world`): the treetop park builds its children's
// corner — the slide (an angle looked for by trials, then with the arc key), the climbing net (which line the two
// known lengths give), the safety sheet (rounding the display). Every angle of its road is computed here again by
// hand, with this file's own trigonometry, and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkSlope, outcomeOf, winOf } from '../../../../../../common/gameworld/tunable/slope/slope';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { FICHES, FILETS, ROAD, TOBOGGANS } from './places';
import {
  BREVET,
  CODE,
  FICHE,
  FILET,
  LIMITE,
  PETITS,
  QUIZ,
  SKILLS,
  TOBOGGAN,
  W1,
  W2,
  W3,
  WRITTEN,
  YARD,
  display,
} from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['toboggan-des-petits', 'filet-d-escalade', 'fiche-de-securite'];
const KEYS = ['mesure', 'ligne', 'arrondir'];
const holds = (build, values) => verifyClaim(build(values).claim);
const rad = (a) => (a * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const tenths = (v) => Math.round(v * 10);
/** The angle at the foot (a) of a triangle, from the two lengths its figure writes — by hand. */
const footAngle = (X) => {
  const has = (k) => X.known.includes(k);
  if (has('d') && has('h')) return deg(Math.atan(X.h / X.d));
  if (has('d') && has('L')) return deg(Math.acos(X.d / X.L));
  return deg(Math.asin(X.h / X.L));
};
/** The line two known lengths give for an angle (0 cos, 1 sin, 2 tan) — by hand. */
const LINE = {
  a: { 'd,h': 2, 'd,L': 0, 'h,L': 1 },
  c: { 'd,h': 2, 'h,L': 0, 'd,L': 1 },
};
const lineOf = (n) => LINE[n.want][n.T[0].known.join(',')];
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the road of « calculer-un-angle »: the park builds its children’s corner', () => {
  it('seven places: the warm-up, three places of the park, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'slope')]);
    expect(ROOMS.map((id) => place(id).scene.skin)).toEqual(['slide', 'ladder', 'slide']);
    expect(place('carnet').rounds).toHaveLength(3);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkSlope(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
  });

  it('ONE story, on foot: the same park in the trees — no money', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('parc dans les arbres');
    expect(ROAD.world).toBe('Le parc dans les arbres');
    expect(ROOMS.map((id) => place(id).scene.host)).toEqual([
      'Malik, moniteur du parc',
      'Inès, monitrice du parc',
      'Jade, monitrice du parc',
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

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['ecrire', 'nommer', 'arrondir']);
    expect(Object.values(SKILLS).map((s) => s.lesson.path)).toEqual([
      '/courses/college/3e/espace_geometrie/cosinus-sinus-tangente',
      '/courses/college/3e/espace_geometrie/cosinus-sinus-tangente',
      '/courses/college/6e/nombres_calculs/nombres-decimaux',
    ]);
  });

  it('the slide: the angle by trials first, then the key that goes back from the quotient to the angle', () => {
    const G = goals('toboggan-des-petits');
    expect(G.map((q) => q.kind)).toEqual(['seek', 'step', 'step']);
    expect([G[0].need, G[1].need, G[2].once]).toEqual([2, 2, true]);
    expect(TOBOGGANS.seek[0].T[0]).toMatchObject(TOBOGGAN);
    // by trials: two lengths written, the angle within reach of a whole number of degrees
    for (const n of TOBOGGANS.seek) {
      const [X] = n.T;
      expect(X.known).toHaveLength(2);
      const angle = footAngle(X);
      expect(Math.abs(angle - Math.round(angle))).toBeLessThan(0.2);
      expect(winOf(G[0], n)).toEqual({ deg: Math.round(angle) });
      // the line of the question is the one the two known lengths give
      expect(n.line).toBe(LINE.a[X.known.join(',')]);
      expect(outcomeOf(G[0], n, { deg: Math.round(angle) }).ok).toBe(true);
      const over = outcomeOf(G[0], n, { deg: Math.round(angle) + 1 });
      expect([over.ok, over.side]).toEqual([false, 1]);
    }
    expect(TOBOGGANS.seek.map((n) => winOf(G[0], n).deg)).toEqual([30, 35, 40, 52]);
    // the word « arc » comes AFTER the trials
    for (const t of [G[0].intro, G[0].again, ...TOBOGGANS.seek.map((n) => G[0].ask(n))]) expect(t).not.toMatch(/arc/i);
    expect(G[1].intro).toMatch(/\*arc\*/);
    expect(G[1].intro).toContain('\\arcsin');
    // with the key: the line of the two lengths, then the ARC key — the direct key gives no angle
    for (const n of [...TOBOGGANS.key, ...TOBOGGANS.once]) {
      const [X] = n.T;
      expect(n.want).toBe('a');
      const win = winOf(G[1], n);
      expect(win).toEqual({ tool: lineOf(n), op: 1 });
      const o = outcomeOf(G[1], n, win);
      expect(o.ok).toBe(true);
      expect(o.value).toBeCloseTo(footAngle(X), 9);
      const direct = outcomeOf(G[1], n, { ...win, op: 0 });
      expect([direct.ok, direct.why]).toEqual([false, 'key']);
      // the question names the line the two lengths give
      expect(G[1].ask(n)).toContain(['le cosinus', 'le sinus', 'la tangente'][lineOf(n)]);
    }
    expect(TOBOGGANS.key.map((n) => Math.round(footAngle(n.T[0])))).toEqual([30, 60, 45, 37]);
    expect(TOBOGGANS.once.map((n) => Math.round(footAngle(n.T[0])))).toEqual([53, 28, 22]);
    expect(new Set(TOBOGGANS.key.map(lineOf))).toEqual(new Set([0, 1, 2]));
    expect(G[1].ask(TOBOGGANS.key[0])).toContain('AC = 10');
    expect(G[1].ask(TOBOGGANS.key[0])).toContain('BC = 5');
  });

  it('the climbing net: two lengths known, an angle asked at the foot or at the top — ONE line compares them', () => {
    const G = goals('filet-d-escalade');
    expect(G.map((q) => [q.kind, q.ops])).toEqual([
      ['step', false],
      ['step', false],
    ]);
    expect([G[0].need, G[1].once]).toEqual([3, true]);
    expect(FILETS.tool[0].T[0]).toMatchObject(FILET);
    for (const n of [...FILETS.tool, ...FILETS.once]) {
      const [X] = n.T;
      expect(X.known).toHaveLength(2);
      const right = lineOf(n);
      expect(winOf(G[0], n).tool, `${n.want} ${X.known}`).toBe(right);
      for (const tool of [0, 1, 2]) expect(outcomeOf(G[0], n, { tool, op: -1 }).ok).toBe(tool === right);
      // the angle his line gives is the one this file computes
      const angle = n.want === 'a' ? footAngle(X) : 90 - footAngle(X);
      expect(outcomeOf(G[0], n, { tool: right, op: -1 }).value).toBeCloseTo(angle, 9);
    }
    expect(new Set(FILETS.tool.map(lineOf))).toEqual(new Set([0, 1, 2]));
    // both angles are met, in the goal and in the one-launch pool
    for (const pool of [FILETS.tool, FILETS.once])
      expect(new Set(pool.map((n) => n.want))).toEqual(new Set(['a', 'c']));
    expect(G[0].ask(FILETS.tool[3])).toContain('\\widehat{ACB}');
    // the same two lengths, the other angle: another line
    expect(LINE.a['d,L']).not.toBe(LINE.c['d,L']);
  });

  it('the safety sheet: the display rounded to the degree, then to the tenth of a degree', () => {
    const G = goals('fiche-de-securite');
    expect(G.map((q) => q.kind)).toEqual(['round', 'round', 'round']);
    expect([G[0].need, G[1].need, G[2].once]).toEqual([2, 2, true]);
    expect(FICHES.unit.map((n) => n.digits)).toEqual([0, 0, 0, 0]);
    expect(FICHES.tenth.map((n) => n.digits)).toEqual([1, 1, 1, 1]);
    for (const n of [...FICHES.unit, ...FICHES.tenth, ...FICHES.once]) expect(n.unit).toBe('°');
    // by hand: the displays
    const unit = [Math.asin(5 / 13), Math.acos(8 / 17), Math.atan(7 / 4), Math.asin(3 / 7)].map(deg);
    const tenth = [Math.asin(4 / 9), Math.acos(5 / 12), Math.atan(9 / 5), Math.asin(11 / 15)].map(deg);
    const once = [Math.acos(4 / 11), Math.asin(7 / 12), Math.atan(11 / 6)].map(deg);
    FICHES.unit.forEach((n, i) => expect(n.value).toBeCloseTo(unit[i], 9));
    FICHES.tenth.forEach((n, i) => expect(n.value).toBeCloseTo(tenth[i], 9));
    FICHES.once.forEach((n, i) => expect(n.value).toBeCloseTo(once[i], 9));
    expect(FICHES.unit.map((n) => winOf(G[0], n))).toEqual([{ u: 23 }, { u: 62 }, { u: 60 }, { u: 25 }]);
    expect(FICHES.tenth.map((n) => winOf(G[1], n))).toEqual([
      { u: 26, t: 4 },
      { u: 65, t: 4 },
      { u: 60, t: 9 },
      { u: 47, t: 2 },
    ]);
    expect(FICHES.once.map((n) => winOf(G[2], n))).toEqual([{ u: 68, t: 7 }, { u: 36 }, { u: 61, t: 4 }]);
    // cutting is not rounding: where the next digit is 5 or more, the cut display does not hold
    for (const n of [...FICHES.unit, ...FICHES.tenth, ...FICHES.once]) {
      const k = 10 ** n.digits;
      const cut = Math.floor(n.value * k);
      const his = n.digits ? { u: Math.floor(cut / 10), t: cut % 10 } : { u: cut };
      const up = n.value * k - cut >= 0.5;
      expect(outcomeOf(G[0], n, his).ok, display(n.value)).toBe(!up);
      expect(outcomeOf(G[0], n, winOf(G[0], n)).ok).toBe(true);
      // no rounding is doubtful
      expect(Math.abs(n.value * k - cut - 0.5)).toBeGreaterThan(0.04);
    }
    // both cases are met in each goal: the digit kept, the next one
    for (const pool of [FICHES.unit, FICHES.tenth]) {
      const ups = pool.map((n) => n.value * 10 ** n.digits - Math.floor(n.value * 10 ** n.digits) >= 0.5);
      expect(new Set(ups).size).toBe(2);
    }
    expect(G[0].ask(FICHES.unit[0])).toContain('22{,}619864\\ldots');
    expect(G[0].ask(FICHES.unit[0])).toContain('\\arcsin\\left(\\dfrac{5}{13}\\right)');
    expect(new Set(FICHES.once.map((n) => n.digits)).size).toBe(2);
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(deg(Math.asin(TOBOGGAN.h / TOBOGGAN.L))).toBeCloseTo(30, 9);
    expect(place('toboggan-des-petits').lesson.example()).toContain('\\arcsin(0{,}5) = 30^\\circ');
    expect(Math.round(deg(Math.atan(FILET.h / FILET.d)))).toBe(53);
    expect(place('filet-d-escalade').lesson.example()).toContain('\\tan \\widehat{BAC} = \\dfrac{4}{3}');
    expect(place('filet-d-escalade').lesson.example()).toContain('\\approx 53^\\circ');
    expect(display(deg(Math.asin(FICHE.h / FICHE.L)))).toBe('22{,}619864');
    const fiche = place('fiche-de-securite').lesson.example();
    expect(fiche).toContain('22{,}619864\\ldots');
    expect(fiche).toContain('$23^\\circ$, car le chiffre des dixièmes est $6$');
    expect(fiche).toContain('$22{,}6^\\circ$, car le chiffre des centièmes est $1$');
    expect(YARD.steps.find((s) => s.id === 'k3').lesson.example).toContain('22{,}619864');
  });

  it('a first-try one launch is evidence the server can check: the right answer holds, others do not', () => {
    const G1 = goals('toboggan-des-petits')[2];
    const n1 = TOBOGGANS.once[0]; // a ground of 9 m, a chute of 15 m
    const angle = G1.evidence(n1);
    const right = tenths(deg(Math.acos(9 / 15)));
    expect(right).toBe(531);
    expect(angle([right]).key).toBe('mesure');
    expect(holds(angle, [right])).toBe(true);
    expect(holds(angle, [tenths(90 - deg(Math.acos(9 / 15)))])).toBe(false); // the other acute angle
    expect(holds(angle, outcomeOf(G1, n1, winOf(G1, n1)).values)).toBe(true);
    expect(holds(angle, outcomeOf(G1, n1, { tool: 0, op: 0 }).values)).toBe(false); // the direct key
    expect(holds(angle, outcomeOf(G1, n1, { tool: 1, op: 1 }).values)).toBe(false); // a line that lacks a side
    const G2 = goals('filet-d-escalade')[1];
    const n2 = FILETS.once[0]; // the angle at the top: a ground of 2 m, a height of 5 m
    const line = G2.evidence(n2);
    expect(line([218]).key).toBe('ligne');
    expect(holds(line, [tenths(deg(Math.atan(2 / 5)))])).toBe(true);
    expect(holds(line, [tenths(deg(Math.atan(5 / 2)))])).toBe(false); // the roles of the other angle
    expect(holds(line, outcomeOf(G2, n2, winOf(G2, n2)).values)).toBe(true);
    expect(holds(line, outcomeOf(G2, n2, { tool: 0, op: -1 }).values)).toBe(false);
    const G3 = goals('fiche-de-securite')[2];
    const n3 = FICHES.once[0]; // 68,676…, to the tenth
    const rounded = G3.evidence(n3);
    expect(rounded([68, 7]).key).toBe('arrondir');
    expect(holds(rounded, [68, 7])).toBe(true);
    expect(holds(rounded, [68, 6])).toBe(false); // cut
    expect(holds(rounded, [69, 0])).toBe(false); // to the degree
    expect(holds(rounded, outcomeOf(G3, n3, winOf(G3, n3)).values)).toBe(true);
    // a display rounded to the degree claims its degrees and no tenth
    const whole = G3.evidence(FICHES.once[1]);
    expect(holds(whole, outcomeOf(G3, FICHES.once[1], { u: 36 }).values)).toBe(true);
    expect(holds(whole, outcomeOf(G3, FICHES.once[1], { u: 35 }).values)).toBe(false);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    const w1 = [deg(Math.asin(W1.sin)), deg(Math.acos(W1.cos)), deg(Math.atan(W1.tan))].map(Math.round);
    expect(w1).toEqual([30, 60, 45]);
    expect(holds(WRITTEN.mesure.evidence, w1)).toBe(true);
    expect(holds(WRITTEN.mesure.evidence, [60, 30, 45])).toBe(false); // sine and cosine swapped
    expect(W2.map((l) => CODE[l])).toEqual([2, 3, 1]);
    expect(holds(WRITTEN.ligne.evidence, [2, 3, 1])).toBe(true);
    expect(holds(WRITTEN.ligne.evidence, [1, 3, 2])).toBe(false);
    expect(W3).toBeCloseTo(deg(Math.acos(0.8)), 12);
    expect(display(W3)).toBe('36{,}869897');
    expect(holds(WRITTEN.arrondir.evidence, [37, 36.9])).toBe(true);
    expect(holds(WRITTEN.arrondir.evidence, [36, 36.9])).toBe(false); // cut to the degree
    expect(holds(WRITTEN.arrondir.evidence, [37, 36.8])).toBe(false); // cut to the tenth
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(['ligne', 'mesure', 'arrondir']);
    // by hand: the tower is opposite, the chute is the hypotenuse — the sine
    const slide = deg(Math.asin(PETITS.h / PETITS.L));
    expect(display(slide)).toBe('23{,}578178');
    expect(holds(p1.evidence, [2])).toBe(true);
    expect(holds(p1.evidence, [3])).toBe(false);
    expect(holds(p2.evidence, [24])).toBe(true);
    expect(holds(p2.evidence, [23])).toBe(false); // cut
    expect(holds(p2.evidence, [Math.round(deg(Math.acos(PETITS.h / PETITS.L)))])).toBe(false); // the cosine
    expect(slide).toBeLessThan(LIMITE);
    expect(holds(p3.evidence, [23.6, 1])).toBe(true);
    expect(holds(p3.evidence, [23.5, 1])).toBe(false);
    expect(holds(p3.evidence, [23.6, 2])).toBe(false);
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.mesure.template)).toEqual([30, 60, 45]);
    expect(holes(WRITTEN.ligne.template)).toEqual([2, 3, 1]);
    expect(holes(WRITTEN.arrondir.template)).toEqual([37, 36.9]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([[2], [24], [23.6, 1]]);
    expect(p2.ok).toContain('23{,}578178\\ldots');
    expect(BREVET.statement).toContain('7{,}5');
    // no rounding of a written answer is doubtful
    for (const [v, k] of [
      [W3, 1],
      [W3, 10],
      [slide, 1],
      [slide, 10],
    ])
      expect(Math.abs(v * k - Math.floor(v * k) - 0.5)).toBeGreaterThan(0.04);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { touche: 0, connu: 0, deux: 0, degre: 0, dixieme: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const comma = (v) => String(v).replace('.', '{,}');
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'mesure' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          touche: () => ['$\\arccos$', '$\\arcsin$', '$\\arctan$'][w.line],
          connu: () => {
            // the value given in the question is the line of its angle, to the hundredth
            const said = Number(w.q.match(/(?:=|\\approx) ([\d{},]+)\$/)[1].replace('{,}', '.'));
            const value = [Math.cos, Math.sin, Math.tan][w.line](rad(w.angle));
            expect(Math.abs(said - value), w.q).toBeLessThan(0.006);
            return `$${w.angle}^\\circ$`;
          },
          deux: () => ['son cosinus', 'son sinus', 'sa tangente'][w.line],
          degre: () => `$${Math.round(w.u + w.h / 100)}^\\circ$`,
          dixieme: () => {
            const v = w.u + w.t / 10 + w.c / 100 + w.m / 1000;
            return `$${comma(Math.round(v * 10) / 10)}^\\circ$`;
          },
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'degre') expect(w.q).toContain(`${w.u}{,}${w.h}\\ldots`);
        if (type === 'dixieme') expect(w.q).toContain(`${w.u}{,}${w.t}${w.c}${w.m}\\ldots`);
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
    expect(asks.length).toBeGreaterThan(35);
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
