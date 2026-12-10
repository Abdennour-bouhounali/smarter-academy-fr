// Lesson `difference-de-deux-carres` in « Le monde réglable » (`tunable-world`): the shared garden — the exchange, the
// pond, the square. Every area of its road is computed here again by hand, and every sentence is in French
// typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkPlot } from '../../../../../../common/gameworld/tunable/plot/plot';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { BASSIN, CARRE, ECHANGE, ROAD } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['echange', 'bassin', 'carre'];
const KEYS = ['somme-difference', 'factoriser', 'carres'];

describe('the road of « difference-de-deux-carres »: an exchange, a pond, a square', () => {
  it('seven places: the warm-up, the exchange, the pond, the square, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', 'plot', 'plot', 'plot']);
    expect(place('carnet').rounds).toHaveLength(6);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkPlot(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
    // the world it played before stays playable
    expect(lesson.keep).toEqual({ reglable: 'tunable-world', dalles: 'slab-yard' });
    // the tablet of each rule: the yard's worked examples and its sentence
    expect(lesson.rules['somme-difference'].math).toEqual(['(x + 5)(x - 5) = x^2 - 25']);
    expect(lesson.rules.carres.math).toHaveLength(2);
    expect(lesson.rules.factoriser.notes[0]).toContain('Deux carrés');
  });

  it('ONE story, on foot: a garden — no customer, no slab, no terrace, no money', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('jardin partagé');
    const read = ROAD.places.slice(0, 4).map(({ rounds, scene, ...q }) => ({ ...q, example: q.lesson?.example() }));
    const asks = ROOMS.flatMap((id) => goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))]));
    const said = [...stringsIn({ ...ROAD, places: read }), ...asks, place('carnet').text, place('carnet').bravo].join(
      ' ',
    );
    expect(said).not.toMatch(/€|euro|prix|payer|client|dalle|chantier|terrasse|palette/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
  });

  it('the exchange: the same length taken and given back loses b × b squares — the same b for two different x', () => {
    const G = goals('echange');
    expect(G.map((q) => q.kind)).toEqual(['swap', 'swapx', 'swapx']);
    expect(G[0].need).toBe(3);
    expect(G[2].once).toBe(true);
    // by hand: the old square minus the new plot, at the tape's x
    for (const [b, c, X] of Object.values(ECHANGE).flat()) {
      expect((c * X) ** 2 - (c * X - b) * (c * X + b), `${b},${c},${X}`).toBe(b * b);
      expect(c * X - b, `${b},${c},${X}`).toBeGreaterThanOrEqual(1);
    }
    // the same exchange on two plots: the loss does not depend on x — and never twice in a row
    const bs = ECHANGE.swap.map((n) => n[0]);
    expect(bs.filter((b) => b === 3)).toHaveLength(2);
    bs.forEach((b, i) => expect(b === bs[(i + 1) % bs.length], `swap ${i}`).toBe(false));
    expect(new Set(ECHANGE.swap.filter((n) => n[0] === 3).map((n) => n[2])).size).toBe(2);
    expect(new Set([...ECHANGE.swapx, ...ECHANGE.once].map((n) => n[1]))).toEqual(new Set([2, 3]));
    expect(G[0].ask([3, 1, 5])).toContain('prend $3$ m en largeur');
    expect(G[0].ask([3, 1, 5])).toContain('$x - 3$ sur $x + 3$ mètres');
    expect(G[1].ask([1, 2, 3])).toContain('$(2x - 1)(2x + 1)$');
  });

  it('the pond: the plan writes its AREA, the side is his to find; a side 2x is met', () => {
    const G = goals('bassin');
    expect(G.map((q) => q.kind)).toEqual(['pond', 'pond']);
    expect(G[0].need).toBe(3);
    expect(G[1].once).toBe(true);
    for (const pool of [BASSIN.pond, BASSIN.once]) expect(new Set(pool.map((n) => n[1]))).toEqual(new Set([1, 2]));
    for (const [b, c, X] of [...BASSIN.pond, ...BASSIN.once]) {
      // the rectangle (cx + b)(cx − b) counts what is left around the pond
      expect((c * X + b) * (c * X - b), `${b},${c},${X}`).toBe((c * X) ** 2 - b * b);
      expect(c * X, `${b},${c},${X}`).toBeGreaterThan(b);
    }
    const ask = G[0].ask([5, 2, 4]);
    expect(ask).toContain('côté $2x$ mètres');
    expect(ask).toContain('occupe $25$ m²');
    expect(ask).toContain('Il reste $4x^2 - 25$');
    expect(ask).not.toMatch(/\$5\$/);
  });

  it('the square: a sum first, then a difference — the product is written as a square', () => {
    const G = goals('carre');
    expect(G.map((q) => q.kind)).toEqual(['sum', 'signs', 'signs']);
    expect(G.every((q) => q.square)).toBe(true);
    expect(G[2].once).toBe(true);
    for (const n of Object.values(CARRE).flat()) {
      expect(n[0], String(n)).toBe(n[2]);
      expect(n[1], String(n)).toBe(1);
      expect(n[3] + n[0], String(n)).toBeGreaterThanOrEqual(1);
    }
    expect(CARRE.plus.every((n) => n[0] > 0)).toBe(true);
    expect([...CARRE.minus, ...CARRE.once].every((n) => n[0] < 0)).toBe(true);
    expect(G[0].ask([2, 1, 2, 4])).toContain('un carré de côté $x + 2$');
    expect(G[1].ask([-3, 1, -3, 6])).toContain('prennent $3$ m en largeur');
    expect(G[1].ask([-3, 1, -3, 6])).toContain('un carré de côté $x - 3$');
  });

  it('no question of the road is a written answer of the carnet or of the brevet', () => {
    // written: (2x + 3)(2x − 3), 36x² − 121, x² − 64, 9x² − 25, (x − 4)², (x + 3)²; brevet: (2x + 3)² − 16
    const pairs = [...Object.values(ECHANGE).flat(), ...Object.values(BASSIN).flat()].map(([b, c]) => `${c}x,${b}`);
    for (const taken of ['2x,3', '6x,11', '1x,8', '3x,5']) expect(pairs, taken).not.toContain(taken);
    const squares = Object.values(CARRE)
      .flat()
      .map((n) => n[0]);
    for (const taken of [-4, 3]) expect(squares, String(taken)).not.toContain(taken);
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(place('echange').lesson.example()).toContain('$(x - 3)(x + 3) = x^2 + 3x - 3x - 9 = x^2 - 9$');
    expect(place('echange').lesson.example()).toContain('perd $9$ carrés');
    expect(place('bassin').lesson.example()).toContain('$4x^2 - 25 = (2x)^2 - 5^2 = (2x + 5)(2x - 5)$');
    expect(place('carre').lesson.example()).toBe(
      '$(x + 2)^2 = x^2 + 2x + 2x + 4 = x^2 + 4x + 4$ et $(x - 2)^2 = x^2 - 4x + 4$.',
    );
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    // (2x − 5)(2x + 5) = 4x² − 25
    const swap = goals('echange')[2].evidence([5, 2, 3]);
    expect(swap([4, 25]).key).toBe('somme-difference');
    expect(holds(swap, [4, 25])).toBe(true);
    expect(holds(swap, [2, 25])).toBe(false); // the 2 not squared
    expect(holds(swap, [4, 10])).toBe(false); // 2 × 5
    expect(holds(swap, [4, 0])).toBe(false); // « the same area »
    // 4x² − 16 = (2x + 4)(2x − 4)
    const pond = goals('bassin')[1].evidence([4, 2, 3]);
    expect(pond([4, 4]).key).toBe('factoriser');
    expect(holds(pond, [4, 4])).toBe(true);
    expect(holds(pond, [16, 16])).toBe(false); // the area for the side
    expect(holds(pond, [8, 8])).toBe(false); // the half
    expect(holds(pond, [4, 0])).toBe(false);
    expect(holds(pond, [2, 8])).toBe(false); // the right product of numbers, another rectangle
    // (x − 7)² = x² − 14x + 49
    const square = goals('carre')[2].evidence([-7, 1, -7, 8]);
    expect(square([-14, 49]).key).toBe('carres');
    expect(holds(square, [-14, 49])).toBe(true);
    expect(holds(square, [0, 49])).toBe(false); // the double product forgotten
    expect(holds(square, [-14, -49])).toBe(false);
    expect(holds(square, [-7, 49])).toBe(false);
  });

  it('every sentence of the road is French: its spaces, never « faux »', () => {
    const asks = ROOMS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))].filter(Boolean)),
    );
    expect(asks.length).toBeGreaterThan(40);
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
