// Lesson `conversions-grandeurs-composees` in « Le monde réglable » (`tunable-world`): the pool's opening day — the
// slide's radar (a speed between km/h and m/s), the pump room (a flow in another unit), the tiling and the tank (an
// area, a volume and a power of ten). Every answer of its road is computed here again by hand, and every sentence is
// in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import {
  TIMES,
  checkConvert,
  convertedOf,
  outcomeOf,
  planOf,
  powerExp,
  winOf,
} from '../../../../../../common/gameworld/tunable/convert/convert';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CARREAUX, POMPES, RADARS, ROAD } from './places';
import { BREVET, CUVE, FOND, POMPE, QUIZ, RADAR, SKILLS, SOL, TOBOGGAN, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['radar-du-toboggan', 'salle-des-pompes', 'carrelage-et-cuve'];
const KEYS = ['vitesse', 'debit', 'puissance'];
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
const said = (n) => [n.v, n.from.join('/'), n.to.join('/'), convertedOf(n)];

describe('the road of « conversions-grandeurs-composees »: the pool’s opening day', () => {
  it('seven places: the warm-up, three rooms of the pool, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'convert')]);
    expect(place('carnet').rounds).toHaveLength(3);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkConvert(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(ROOMS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
  });

  it('ONE story, on foot: the same pool — no money', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('centre aquatique');
    expect(ROAD.world).toBe('Le centre aquatique');
    expect(ROOMS.map((id) => place(id).scene.host)).toEqual([
      'Sami, chronométreur',
      'Noé, technicien du bassin',
      'Lina, maître-nageuse',
    ]);
    const read = ROAD.places
      .slice(0, 4)
      .map(({ rounds, scene, lesson: l, key, ...q }) => ({ ...q, example: l?.example() }));
    const asks = ROOMS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))].filter(Boolean)),
    );
    const all = [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)].join(
      ' ',
    );
    expect(all).not.toMatch(/€|euro|\bprix\b|payer|argent|\bpari\b|\bmise\b|gagn|tombola|loterie/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it when one exists', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
    expect(QUIZ).toHaveLength(6);
    expect(Object.keys(SKILLS)).toEqual(['duree', 'longueur', 'dix']);
    expect(Object.values(SKILLS).map((s) => s.lesson?.path ?? null)).toEqual([
      null,
      null,
      '/courses/college/4e/nombres_calculs/puissances-4e',
    ]);
  });

  it('the radar: km/h to m/s divides by 3,6 — the distance, the duration, the quotient', () => {
    const [down, up, once] = goals('radar-du-toboggan');
    expect([down.kind, up.kind, once.kind]).toEqual(['chain', 'chain', 'chain']);
    expect([down.need, up.need, once.once]).toEqual([2, 2, true]);
    // by hand: 54 → 15, 36 → 10, 90 → 25, 18 → 5
    expect(RADARS.down.map(said)).toEqual([
      [54, 'km/h', 'm/s', 15],
      [36, 'km/h', 'm/s', 10],
      [90, 'km/h', 'm/s', 25],
      [18, 'km/h', 'm/s', 5],
    ]);
    // by hand: 20 → 72, 5 → 18, 30 → 108, 15 → 54
    expect(RADARS.up.map(said)).toEqual([
      [20, 'm/s', 'km/h', 72],
      [5, 'm/s', 'km/h', 18],
      [30, 'm/s', 'km/h', 108],
      [15, 'm/s', 'km/h', 54],
    ]);
    expect(RADARS.once.map(convertedOf)).toEqual([20, 90, 30]);
    for (const n of RADARS.down) {
      expect(planOf(n).steps).toEqual(['size', 'time']);
      expect(winOf(down, n)).toEqual({ size: 0, time: TIMES.indexOf(3600), v: (n.v * 1000) / 3600 });
    }
    for (const n of RADARS.up) {
      expect(planOf(n).steps).toEqual(['time', 'size']);
      expect(winOf(up, n)).toEqual({ size: 1, time: TIMES.indexOf(3600), v: (n.v * 3600) / 1000 });
    }
    expect(down.pool[0].v).toBe(RADAR.v);
    expect(down.ask(RADARS.down[0])).toContain(`$54$${NB}km/h`);
    expect(up.ask(RADARS.up[0])).toContain(`$20$${NB}m/s`);
  });

  it('the pump room: one unit changes, then the volume and the duration', () => {
    const [one, both, once] = goals('salle-des-pompes');
    expect([one.need, both.need, once.once]).toEqual([2, 3, true]);
    // by hand: 2 × 60 ; 600 ÷ 60 ; 5 × 60 ; 480 ÷ 60
    expect(POMPES.one.map(said)).toEqual([
      [2, 'L/s', 'L/min', 120],
      [600, 'L/min', 'L/s', 10],
      [5, 'L/min', 'L/h', 300],
      [480, 'L/h', 'L/min', 8],
    ]);
    POMPES.one.forEach((n) => expect(planOf(n).steps).toEqual(['time']));
    // by hand: 9 000 ÷ 60 ; 5 × 3 600 ÷ 1 000 ; 36 000 ÷ 60 ; 3 000 ÷ 60 ; 10 × 3 600 ÷ 1 000
    expect(POMPES.both.map(said)).toEqual([
      [9, 'm³/h', 'L/min', 150],
      [5, 'L/s', 'm³/h', 18],
      [36, 'm³/h', 'L/min', 600],
      [3, 'm³/min', 'L/s', 50],
      [10, 'L/s', 'm³/h', 36],
    ]);
    POMPES.both.forEach((n) => expect(planOf(n).steps).toHaveLength(2));
    expect(POMPES.once.map(convertedOf)).toEqual([100, 54, 300]);
    expect(both.pool[0].v).toBe(POMPE.D);
    expect(one.ask(POMPES.one[0])).toContain('L/min');
  });

  it('the tiling and the tank: the side’s exponent, once per direction', () => {
    const [area, volume, once] = goals('carrelage-et-cuve');
    expect([area.kind, volume.kind, once.kind]).toEqual(['power', 'power', 'power']);
    expect([area.need, volume.need, once.once]).toEqual([2, 3, true]);
    // by hand: m → cm 2 × 2 ; m → dm 1 × 2 ; dm → cm 1 × 2 ; cm² → m², the same 4, divided
    expect(CARREAUX.area.map((n) => [n.dim, powerExp(n), n.dir])).toEqual([
      [2, 4, 'down'],
      [2, 2, 'down'],
      [2, 2, 'down'],
      [2, 4, 'up'],
    ]);
    // by hand: m → cm 2 × 3 ; m³ → L 1 × 3 ; dm → cm 1 × 3 ; L → m³ 3, divided ; cm → mm 1 × 3
    expect(CARREAUX.volume.map((n) => [n.dim, powerExp(n), n.dir])).toEqual([
      [3, 6, 'down'],
      [3, 3, 'down'],
      [3, 3, 'down'],
      [3, 3, 'up'],
      [3, 3, 'down'],
    ]);
    expect(CARREAUX.once.map((n) => winOf(once, n))).toEqual([
      { op: 0, n: 4 },
      { op: 0, n: 3 },
      { op: 0, n: 6 },
      { op: 0, n: 2 },
    ]);
    expect(winOf(area, CARREAUX.area[3])).toEqual({ op: 1, n: 4 });
    expect(area.pool[0].v).toBe(SOL.A);
    expect(area.ask(CARREAUX.area[0])).toContain('cm²');
    expect(volume.ask(CARREAUX.volume[1])).toContain(`$5$${NB}m³`);
    expect(volume.ask(CARREAUX.volume[3])).toContain(`$8\\,000$${NB}L`);
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    // by hand: 54 000 ÷ 3 600 = 15 ; 9 000 ÷ 60 = 150 ; 3 × 10⁴ = 30 000
    expect(place('radar-du-toboggan').lesson.example()).toContain('\\dfrac{54\\,000}{3\\,600} = 15');
    expect(place('salle-des-pompes').lesson.example()).toContain('\\dfrac{9\\,000}{60} = 150');
    expect(place('carrelage-et-cuve').lesson.example()).toContain('3 \\times 10^4 = 30\\,000');
    expect(YARD.steps.find((s) => s.id === 'k1').lesson.example).toContain('= 15$ m/s');
    expect(YARD.steps.find((s) => s.id === 'k2').lesson.example).toContain('= 150$ L/min');
    expect(YARD.steps.find((s) => s.id === 'k3').lesson.blocks[0][1]).toContain('10^6');
  });

  it('a first-try one launch is evidence the server can check: the right answer holds, others do not', () => {
    const G1 = goals('radar-du-toboggan')[2];
    const n1 = RADARS.once[0]; // 72 km/h
    const speed = G1.evidence(n1);
    expect(speed([0, 2, 20]).key).toBe('vitesse');
    expect(holds(speed, [0, 2, 20])).toBe(true);
    expect(holds(speed, [0, 0, 20])).toBe(false); // an hour of 60 seconds
    expect(holds(speed, [0, 2, 200])).toBe(false);
    expect(holds(speed, outcomeOf(G1, n1, winOf(G1, n1)).values)).toBe(true);
    expect(holds(speed, outcomeOf(G1, n1, { size: 1, time: 2, v: 20 }).values)).toBe(false);
    const G2 = goals('salle-des-pompes')[2];
    const n2 = POMPES.once[1]; // 15 L/s
    const flow = G2.evidence(n2);
    expect(flow([1, 2, 54]).key).toBe('debit');
    expect(holds(flow, [1, 2, 54])).toBe(true);
    expect(holds(flow, [0, 2, 54])).toBe(false); // litres multiplied to make cubic metres
    expect(holds(flow, outcomeOf(G2, n2, winOf(G2, n2)).values)).toBe(true);
    const G3 = goals('carrelage-et-cuve')[2];
    const n3 = CARREAUX.once[2]; // 3 m³ in cm³
    const power = G3.evidence(n3);
    expect(power([0, 6]).key).toBe('puissance');
    expect(holds(power, [0, 6])).toBe(true);
    expect(holds(power, [0, 2])).toBe(false); // the edge's exponent
    expect(holds(power, [1, 6])).toBe(false);
    expect(holds(power, outcomeOf(G3, n3, winOf(G3, n3)).values)).toBe(true);
    for (const id of ROOMS)
      for (const G of goals(id).filter((g) => g.once))
        for (const n of G.pool) expect(outcomeOf(G, n, winOf(G, n)).values.every((v) => v >= 0 && v < 1000)).toBe(true);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    // by hand: 90 000 ÷ 3 600 and 20 × 3,6 ; 12 000 ÷ 60 and 5 × 3,6 ; 2 × 2, 2 × 3, 1 × 3
    expect([W1.kmh, W1.ms, W2.m3h, W2.ls]).toEqual([90, 20, 12, 5]);
    expect(holds(WRITTEN.vitesse.evidence, [25, 72])).toBe(true);
    expect(holds(WRITTEN.vitesse.evidence, [25, 20])).toBe(false);
    expect(holds(WRITTEN.debit.evidence, [200, 18])).toBe(true);
    expect(holds(WRITTEN.debit.evidence, [720, 18])).toBe(false);
    expect(W3).toEqual([4, 6, 3]);
    expect(holds(WRITTEN.puissance.evidence, [4, 6, 3])).toBe(true);
    expect(holds(WRITTEN.puissance.evidence, [2, 6, 3])).toBe(false);
    // by hand: 40 ÷ 4 = 10 m/s = 36 km/h ; 36 000 ÷ 60 = 600 L/min = 10 L/s ; 120 000 ÷ 400 = 300 tiles
    expect([TOBOGGAN.d, TOBOGGAN.t, CUVE.D, FOND.A, FOND.tile]).toEqual([40, 4, 36, 12, 400]);
    const [p1, p2, p3, p4] = BREVET.parts;
    expect([p1.key, p2.key, p3.key, p4.key]).toEqual(['vitesse', 'debit', 'puissance', 'puissance']);
    expect(holds(p1.evidence, [10, 36])).toBe(true);
    expect(holds(p1.evidence, [10, 600])).toBe(false);
    expect(holds(p2.evidence, [600, 10])).toBe(true);
    expect(holds(p2.evidence, [600, 36])).toBe(false);
    expect(holds(p3.evidence, [3, 6])).toBe(true);
    expect(holds(p3.evidence, [3, 2])).toBe(false);
    expect(holds(p4.evidence, [4, 300])).toBe(true);
    expect(holds(p4.evidence, [2, 3])).toBe(false);
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.vitesse.template)).toEqual([25, 72]);
    expect(holes(WRITTEN.debit.template)).toEqual([200, 18]);
    expect(holes(WRITTEN.puissance.template)).toEqual([4, 6, 3]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [10, 36],
      [600, 10],
      [3, 6],
      [4, 300],
    ]);
    expect(p4.ok).toContain('$120\\,000 \\div 400 = 300$');
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { kmh: 0, ms: 0, minute: 0, cube: 0, aire: 0, volume: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    // by hand: the unit and the factor of each sentence
    const MINUTE = [
      ['L/min', 60],
      ['L/h', 60],
      ['L/s', 1 / 60],
      ['L/min', 1 / 60],
    ];
    const AREA = [4, 2, 2, 6, 6];
    const VOLUME = [6, 3, 3, 3, 3];
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'vitesse' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          kmh: () => `$${w.v / 3.6}$${NB}m/s`,
          ms: () => `$${(w.v * 36) / 10}$${NB}km/h`,
          minute: () => `$${Math.round(w.v * MINUTE[w.s][1])}$${NB}${MINUTE[w.s][0]}`,
          cube: () => `$${(w.v * 1000) / 60}$${NB}L/min`,
          aire: () => `$10^{${AREA[w.s]}}$`,
          volume: () => `$10^{${VOLUME[w.s]}}$`,
        }[type]();
        expect(right, w.q).toBe(expected);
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
    expect(asks).toHaveLength(16 + 17 + 18);
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks, ...stringsIn(WRITTEN), ...stringsIn(BREVET)]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
