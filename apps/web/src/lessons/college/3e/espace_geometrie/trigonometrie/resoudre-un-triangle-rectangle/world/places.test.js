// Lesson `resoudre-un-triangle-rectangle` in « Le monde réglable » (`tunable-world`): the treetop park raises its
// great mast — the rope workshop (which tool: a line or Pythagoras), the great mast (the whole triangle, one measure
// at a time), the two guy-wires (two right triangles that share the mast). Every measure of its road is computed here
// again by hand, with this file's own trigonometry, and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkSlope, nextIndex, outcomeOf, winOf } from '../../../../../../common/gameworld/tunable/slope/slope';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CORDES, DEUX, MATS, ROAD } from './places';
import { BREVET, CODE, CORDE, GRAND, HAUBANS, MAT, QUIZ, SKILLS, W1, W2, W3, WRITTEN, YARD } from './yard';
import { GENERATORS, isRight } from './waves';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['atelier-des-cordes', 'grand-mat', 'deux-haubans'];
const KEYS = ['outil', 'resoudre', 'accoles'];
const holds = (build, values) => verifyClaim(build(values).claim);
const rad = (a) => (a * Math.PI) / 180;
const deg = (r) => (r * 180) / Math.PI;
const sin = (a) => Math.sin(rad(a));
const cos = (a) => Math.cos(rad(a));
const tan = (a) => Math.tan(rad(a));
const tenths = (v) => Math.round(v * 10);
const SIDES = ['d', 'h', 'L'];
/** The roles of the sides for an acute angle — by hand: a is at the anchor, c at the top. */
const ROLES = { a: { adj: 'd', opp: 'h', hyp: 'L' }, c: { adj: 'h', opp: 'd', hyp: 'L' } };
/** The two roles a line compares (0 cos, 1 sin, 2 tan). */
const PARTS = [
  ['adj', 'hyp'],
  ['opp', 'hyp'],
  ['opp', 'adj'],
];
const lineOf = (corner, s1, s2) =>
  PARTS.findIndex((roles) => {
    const sides = roles.map((r) => ROLES[corner][r]);
    return sides.includes(s1) && sides.includes(s2);
  });
/** The tool a question of the workshop calls for — by hand (3 is Pythagoras). */
const toolOf = (n) => {
  const known = n.T[0].known;
  const lens = known.filter((k) => SIDES.includes(k));
  if (SIDES.includes(n.want)) return lens.length === 2 ? 3 : lineOf('a', lens[0], n.want);
  return lineOf(n.want, lens[0], lens[1]);
};
/** A deterministic source of numbers for the waves. */
const source = (seed) => {
  let x = seed;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};

describe('the road of « resoudre-un-triangle-rectangle »: the park raises its great mast', () => {
  it('seven places: the warm-up, three places of the park, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...ROOMS.map(() => 'slope')]);
    expect(ROOMS.map((id) => place(id).scene.skin)).toEqual(['zip', 'mast', 'mast']);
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
    expect(Object.keys(SKILLS)).toEqual(['pythagore', 'quotient', 'angle']);
    expect(Object.values(SKILLS).map((s) => s.lesson.path)).toEqual([
      '/courses/college/4e/espace_geometrie/pythagore-4e',
      '/courses/college/3e/espace_geometrie/cosinus-sinus-tangente',
      '/courses/college/3e/espace_geometrie/calculer-un-angle',
    ]);
  });

  it('the rope workshop: two data, one item asked — ONE of the four tools fits', () => {
    const G = goals('atelier-des-cordes');
    expect(G.map((q) => [q.kind, q.ops, q.tools])).toEqual([
      ['step', false, [0, 1, 2, 3]],
      ['step', false, [0, 1, 2, 3]],
    ]);
    expect([G[0].need, G[1].once]).toEqual([4, true]);
    for (const n of [...CORDES.tool, ...CORDES.once]) {
      expect(n.T).toHaveLength(1);
      expect(n.T[0].known).toHaveLength(2);
      const right = toolOf(n);
      expect(winOf(G[0], n).tool, `${n.want} ${n.T[0].known}`).toBe(right);
      for (const tool of [0, 1, 2, 3])
        expect(outcomeOf(G[0], n, { tool, op: -1 }).ok, `${tool} ${n.want}`).toBe(tool === right);
    }
    expect(CORDES.tool.map(toolOf)).toEqual([3, 1, 0, 3, 2, 2]);
    expect(CORDES.once.map(toolOf)).toEqual([3, 0, 1]);
    // by hand: what each right tool finds
    const found = (n) => outcomeOf(G[0], n, { tool: toolOf(n), op: -1 }).value;
    const tool = [Math.hypot(6, 8), 10 * sin(40), deg(Math.acos(4 / 9)), 12, 7 * tan(35), deg(Math.atan(9 / 5))];
    CORDES.tool.forEach((n, i) => expect(found(n)).toBeCloseTo(tool[i], 9));
    const once = [Math.sqrt(121 - 36), 12 * cos(55), deg(Math.asin(7 / 10))];
    CORDES.once.forEach((n, i) => expect(found(n)).toBeCloseTo(once[i], 9));
    // Pythagoras gives no angle; a line needs an acute angle
    expect(outcomeOf(G[0], CORDES.tool[2], { tool: 3, op: -1 }).why).toBe('kind');
    expect(outcomeOf(G[0], CORDES.tool[0], { tool: 0, op: -1 }).why).toBe('noangle');
    expect(outcomeOf(G[0], CORDES.tool[1], { tool: 3, op: -1 }).why).toBe('missing');
    // the pool meets the four tools, lengths and angles
    expect(new Set(CORDES.tool.map(toolOf))).toEqual(new Set([0, 1, 2, 3]));
    expect(new Set(CORDES.tool.map((n) => SIDES.includes(n.want))).size).toBe(2);
    expect(G[0].ask(CORDES.tool[0])).toContain('$AB = 6$');
    expect(G[0].ask(CORDES.tool[0])).toContain('la longueur $AC$');
    expect(G[0].ask(CORDES.tool[2])).toContain('l’angle $\\widehat{BAC}$');
    expect(G[0].ask(CORDES.tool[1])).toContain('$\\widehat{BAC} = 40^\\circ$');
  });

  it('the great mast: the whole triangle from two data, one measure at a time', () => {
    const G = goals('grand-mat');
    expect(G.map((q) => [q.kind, q.ops, q.tools])).toEqual([
      ['step', undefined, [0, 1, 2, 3, 4]],
      ['step', undefined, [0, 1, 2, 3, 4]],
      ['step', undefined, [0, 1, 2, 3, 4]],
    ]);
    expect([G[0].need, G[1].need, G[2].once]).toEqual([3, 3, true]);
    // a wire of 20 m at 50°: the height, the ground, the other angle — what was found is written for the next step
    expect(MATS.angle.slice(0, 3).map((n) => [n.want, n.T[0].known])).toEqual([
      ['h', ['L', 'a']],
      ['d', ['L', 'a', 'h']],
      ['c', ['L', 'a', 'h', 'd']],
    ]);
    // a step that writes a measure FOLLOWS the one that asked it: after a miss it is skipped, a second mast is dealt
    for (const pool of [MATS.angle, MATS.sides]) {
      expect(pool.map((n) => Boolean(n.follows))).toEqual([false, true, true, false, true, true]);
      expect(nextIndex(pool, 0, false)).toBe(3);
      expect(nextIndex(pool, 0)).toBe(1);
      pool.forEach((n, i) => {
        if (n.follows) expect(n.T[0].known).toContain(pool[i - 1].want);
      });
    }
    const second = [15 * sin(35), 15 * cos(35), 55, 17, deg(Math.atan(15 / 8)), 90 - deg(Math.atan(15 / 8))];
    [...MATS.angle.slice(3), ...MATS.sides.slice(3)].forEach((n, i) => {
      const o = outcomeOf(G[0], n, winOf(G[0], n));
      expect(o.value, `${i}`).toBeCloseTo(second[i], 9);
    });
    expect(MATS.angle[0].T[0]).toMatchObject(MAT);
    const [h, d, c] = MATS.angle;
    expect(G[0].pool).toBe(MATS.angle);
    expect(winOf(G[0], h)).toEqual({ tool: 1, op: 0 });
    expect(outcomeOf(G[0], h, { tool: 1, op: 0 }).value).toBeCloseTo(20 * sin(50), 9);
    expect(outcomeOf(G[0], h, { tool: 1, op: 1 }).ok).toBe(false); // ÷ instead of ×
    expect(outcomeOf(G[0], h, { tool: 0, op: 0 }).why).toBe('unlinked'); // the cosine does not hold BC
    expect(winOf(G[0], d)).toEqual({ tool: 0, op: 0 });
    expect(outcomeOf(G[0], d, { tool: 0, op: 0 }).value).toBeCloseTo(20 * cos(50), 9);
    // Pythagoras closes the triangle too, from the height found
    expect(outcomeOf(G[0], d, { tool: 3, op: 1 }).ok).toBe(true);
    expect(outcomeOf(G[0], d, { tool: 3, op: 0 }).ok).toBe(false);
    const comp = outcomeOf(G[0], c, { tool: 4, op: -1 });
    expect([comp.ok, comp.value]).toEqual([true, 40]);
    expect(outcomeOf(G[0], c, { tool: 3, op: 0 }).why).toBe('kind');
    // two lengths, 9 m and 12 m: the wire, an angle, the other angle
    expect(MATS.sides.slice(0, 3).map((n) => [n.want, n.T[0].known])).toEqual([
      ['L', ['d', 'h']],
      ['a', ['d', 'h', 'L']],
      ['c', ['d', 'h', 'L', 'a']],
    ]);
    const [L, a, c2] = MATS.sides;
    expect(winOf(G[1], L)).toEqual({ tool: 3, op: 0 });
    expect(outcomeOf(G[1], L, { tool: 3, op: 0 }).value).toBeCloseTo(15, 9);
    expect(outcomeOf(G[1], L, { tool: 2, op: 0 }).why).toBe('noangle');
    const foot = deg(Math.atan(12 / 9));
    for (const tool of [0, 1, 2]) {
      expect(outcomeOf(G[1], a, { tool, op: 1 }).value, `arc ${tool}`).toBeCloseTo(foot, 9);
      expect(outcomeOf(G[1], a, { tool, op: 0 }).why).toBe('key');
    }
    expect(outcomeOf(G[1], a, { tool: 4, op: -1 }).why).toBe('missing'); // the other angle is not known yet
    expect(outcomeOf(G[1], c2, { tool: 4, op: -1 }).value).toBeCloseTo(90 - foot, 9);
    // the one launch: a wire, an angle at the top, a height
    const once = [7 / sin(25), deg(Math.asin(8 / 17)), 6 * tan(65)];
    MATS.once.forEach((n, i) => {
      const o = outcomeOf(G[2], n, winOf(G[2], n));
      expect(o.ok).toBe(true);
      expect(o.value).toBeCloseTo(once[i], 9);
    });
    expect(MATS.once.map((n) => n.want)).toEqual(['L', 'c', 'h']);
    expect(winOf(G[2], MATS.once[0])).toEqual({ tool: 1, op: 1 }); // the wire is under the quotient: ÷
    expect(G[0].ask(d)).toContain('$BC \\approx 15{,}3$');
    expect(G[0].ask(d)).toContain('la longueur $AB$');
    expect(G[1].ask(c2)).toContain('$\\widehat{BAC} \\approx 53^\\circ$');
  });

  it('the two wires: the mast found in one triangle is a datum of the other', () => {
    const G = goals('deux-haubans');
    expect(G.map((q) => [q.kind, q.tools])).toEqual([
      ['step', [0, 1, 2, 3]],
      ['step', [0, 1, 2, 3]],
    ]);
    expect([G[0].need, G[1].once]).toEqual([4, true]);
    expect(DEUX.pair).toHaveLength(8);
    // by hand: the four masts — their height, then what the second triangle is asked
    const heights = [HAUBANS.d * tan(HAUBANS.a), 15 * sin(40), 8 * tan(60), 12 * sin(65)];
    const seconds = [
      ['L', heights[0] / sin(HAUBANS.b)],
      ['d', heights[1] / tan(55)],
      ['a', deg(Math.atan(heights[2] / 10))],
      ['L', heights[3] / sin(30)],
    ];
    heights.forEach((height, i) => {
      const [first, second] = [DEUX.pair[2 * i], DEUX.pair[2 * i + 1]];
      // 1. the height, in the triangle that has two data: ABC
      expect([first.t, first.want, first.T.length]).toEqual([0, 'h', 2]);
      expect(first.T[0].known).toHaveLength(2);
      expect(first.T[1].known).toHaveLength(1);
      const win = winOf(G[0], first);
      expect(win.tri).toBe(0);
      expect(outcomeOf(G[0], first, win).value).toBeCloseTo(height, 9);
      // in BCD a single datum is known: no tool finds the mast there
      for (const tool of [0, 1, 2, 3])
        for (const op of [0, 1]) expect(outcomeOf(G[0], first, { tri: 1, tool, op }).ok).toBe(false);
      // 2. the mast is now written in both triangles: the item asked belongs to BCD
      expect([second.t, second.want]).toEqual([1, seconds[i][0]]);
      expect([first.follows, second.follows]).toEqual([undefined, true]);
      // after a miss on the height, the question that writes it is skipped
      expect(nextIndex(DEUX.pair, 2 * i, false)).toBe((2 * i + 2) % 8);
      expect(second.T[0].known).toContain('h');
      expect(second.T[1].known).toContain('h');
      expect(second.T[1].h).toBeCloseTo(height, 9);
      const win2 = winOf(G[0], second);
      expect(win2.tri).toBe(1);
      expect(outcomeOf(G[0], second, win2).value).toBeCloseTo(seconds[i][1], 9);
      expect(outcomeOf(G[0], second, { ...win2, tri: 0 }).why).toBe('elsewhere');
    });
    expect(tenths(heights[0])).toBe(77);
    expect(tenths(seconds[0][1])).toBe(134);
    // the one launch: the height is written, the second triangle is asked
    const once = [(5 * tan(55)) / sin(40), (10 * sin(35)) / tan(50), deg(Math.atan(9 / 12))];
    DEUX.once.forEach((n, i) => {
      expect(n.t).toBe(1);
      expect(n.follows).toBeUndefined();
      const o = outcomeOf(G[1], n, winOf(G[1], n));
      expect(o.ok).toBe(true);
      expect(o.value).toBeCloseTo(once[i], 9);
    });
    // the shared mast is said once
    const ask = G[0].ask(DEUX.pair[1]);
    expect(ask.match(/BC/g)).toHaveLength(1);
    expect(ask).toContain('$\\widehat{BDC} = 35^\\circ$');
    expect(ask).toContain('la longueur $CD$');
    expect(G[0].ask(DEUX.pair[0])).toContain('la longueur $BC$');
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(Math.sqrt(CORDE.L ** 2 - CORDE.d ** 2)).toBe(8);
    expect(place('atelier-des-cordes').lesson.example()).toContain('BC^2 = 10^2 - 6^2 = 64');
    expect(place('atelier-des-cordes').lesson.example()).toContain('$BC = 8$');
    expect([tenths(MAT.L * sin(MAT.a)), tenths(MAT.L * cos(MAT.a))]).toEqual([153, 129]);
    const mast = place('grand-mat').lesson.example();
    expect(mast).toContain('BC = 20 \\times \\sin 50^\\circ \\approx 15{,}3');
    expect(mast).toContain('AB = 20 \\times \\cos 50^\\circ \\approx 12{,}9');
    expect(mast).toContain('90^\\circ - 50^\\circ = 40^\\circ');
    const two = place('deux-haubans').lesson.example();
    expect(two).toContain('BC = 6 \\times \\tan 52^\\circ \\approx 7{,}7');
    expect(two).toContain('CD = BC \\div \\sin 35^\\circ \\approx 13{,}4');
    expect(YARD.steps.find((s) => s.id === 'k2').lesson.blocks[0][1]).toContain('*Résoudre*');
  });

  it('a first-try one launch is evidence the server can check: the right answer holds, others do not', () => {
    const G1 = goals('atelier-des-cordes')[1];
    const n1 = CORDES.once[0]; // a height of 6 m, a rope of 11 m: the ground, by Pythagoras
    const tool = G1.evidence(n1);
    const right = tenths(Math.sqrt(121 - 36));
    expect(right).toBe(92);
    expect(tool([right]).key).toBe('outil');
    expect(holds(tool, [right])).toBe(true);
    expect(holds(tool, [tenths(Math.hypot(11, 6))])).toBe(false); // the squares added
    expect(holds(tool, outcomeOf(G1, n1, winOf(G1, n1)).values)).toBe(true);
    for (const t of [0, 1, 2]) expect(holds(tool, outcomeOf(G1, n1, { tool: t, op: -1 }).values)).toBe(false);
    const G2 = goals('grand-mat')[2];
    const n2 = MATS.once[0]; // a mast of 7 m, a wire at 25°: the wire
    const solved = G2.evidence(n2);
    expect(solved([166]).key).toBe('resoudre');
    expect(holds(solved, [tenths(7 / sin(25))])).toBe(true);
    expect(holds(solved, [tenths(7 * sin(25))])).toBe(false); // × instead of ÷
    expect(holds(solved, outcomeOf(G2, n2, winOf(G2, n2)).values)).toBe(true);
    expect(holds(solved, outcomeOf(G2, n2, { tool: 1, op: 0 }).values)).toBe(false);
    expect(holds(solved, outcomeOf(G2, n2, { tool: 2, op: 1 }).values)).toBe(false); // the tangent gives the ground
    const G3 = goals('deux-haubans')[1];
    const n3 = DEUX.once[0]; // the second wire at 40°, the mast found
    const shared = G3.evidence(n3);
    expect(shared([111]).key).toBe('accoles');
    expect(holds(shared, [tenths((5 * tan(55)) / sin(40))])).toBe(true);
    expect(holds(shared, outcomeOf(G3, n3, winOf(G3, n3)).values)).toBe(true);
    expect(holds(shared, outcomeOf(G3, n3, { tri: 0, tool: 1, op: 1 }).values)).toBe(false); // the other triangle
    expect(holds(shared, outcomeOf(G3, n3, { tri: 1, tool: 1, op: 0 }).values)).toBe(false);
  });

  it('the carnet and the brevet: every number expected is computed from its data', () => {
    expect(W1.map((t) => CODE[t])).toEqual([4, 1, 3]);
    expect(holds(WRITTEN.outil.evidence, [4, 1, 3])).toBe(true);
    expect(holds(WRITTEN.outil.evidence, [4, 2, 3])).toBe(false);
    const w2 = [W2.L * sin(W2.a), W2.L * cos(W2.a)];
    expect(w2.map(tenths)).toEqual([107, 119]);
    expect(holds(WRITTEN.resoudre.evidence, [10.7, 11.9, 48])).toBe(true);
    expect(holds(WRITTEN.resoudre.evidence, [11.9, 10.7, 48])).toBe(false); // sine and cosine swapped
    expect(holds(WRITTEN.resoudre.evidence, [10.7, 11.9, 138])).toBe(false);
    const w3H = W3.d * tan(W3.a);
    const w3L = w3H / sin(W3.b);
    expect([tenths(w3H), tenths(w3L)]).toEqual([89, 148]);
    expect(holds(WRITTEN.accoles.evidence, [8.9, 14.8])).toBe(true);
    expect(holds(WRITTEN.accoles.evidence, [8.9, tenths(w3H / cos(W3.b)) / 10])).toBe(false); // the cosine
    const [p1, p2, p3] = BREVET.parts;
    expect([p1.key, p2.key, p3.key]).toEqual(KEYS);
    // by hand: the mast is opposite the angle, the wire is the hypotenuse — the sine; then three lengths
    const high = GRAND.L * sin(GRAND.a);
    const ground = GRAND.L * cos(GRAND.a);
    const wire = Math.hypot(high, GRAND.far);
    const angle = deg(Math.atan(high / GRAND.far));
    expect(holds(p1.evidence, [2, 4])).toBe(true);
    expect(holds(p1.evidence, [1, 4])).toBe(false);
    expect(holds(p1.evidence, [2, 3])).toBe(false);
    expect([tenths(high), tenths(ground)]).toEqual([221, 117]);
    expect(holds(p2.evidence, [22.1, 11.7, 28])).toBe(true);
    expect(holds(p2.evidence, [11.7, 22.1, 28])).toBe(false);
    expect([tenths(wire), Math.round(angle)]).toEqual([267, 56]);
    expect(holds(p3.evidence, [26.7, 56])).toBe(true);
    expect(holds(p3.evidence, [26.7, 34])).toBe(false); // the angle at the top
    const holes = (t) => t.filter((c) => typeof c === 'object').map((c) => c.a);
    expect(holes(WRITTEN.outil.template)).toEqual([4, 1, 3]);
    expect(holes(WRITTEN.resoudre.template)).toEqual([10.7, 11.9, 48]);
    expect(holes(WRITTEN.accoles.template)).toEqual([8.9, 14.8]);
    expect(BREVET.parts.map((p) => holes(p.template))).toEqual([
      [2, 4],
      [22.1, 11.7, 28],
      [26.7, 56],
    ]);
    // no rounding of a written answer is doubtful…
    for (const [v, k] of [
      [w2[0], 10],
      [w2[1], 10],
      [w3H, 10],
      [w3L, 10],
      [high, 10],
      [ground, 10],
      [wire, 10],
      [angle, 1],
    ])
      expect(Math.abs(v * k - Math.floor(v * k) - 0.5), `${v}`).toBeGreaterThan(0.04);
    // … and a second step computed from the ROUNDED first result gives the same answer
    expect(tenths(8.9 / sin(W3.b))).toBe(148);
    expect(tenths(Math.hypot(22.1, GRAND.far))).toBe(267);
    expect(Math.round(deg(Math.atan(22.1 / GRAND.far)))).toBe(56);
    expect(tenths(7.7 / sin(HAUBANS.b))).toBe(134);
  });

  it('the quick questions: three answers that differ, the right one computed again', () => {
    const rand = source(11);
    const seen = { choix: 0, pythagore: 0, complement: 0, mesure: 0, commun: 0 };
    expect(Object.keys(GENERATORS)).toEqual(Object.keys(seen));
    const TOOL = ['le cosinus', 'le sinus', 'la tangente', 'le théorème de Pythagore'];
    // by hand: the tool of each choice, the calculation of each measure, the answer of each shared question
    const CHOICE = [0, 1, 2, 1, 0, 3, 3];
    const MEASURE = ['\\times \\sin', '\\times \\cos', '\\times \\tan', '\\div \\cos', '\\div \\sin', '\\div \\tan'];
    const SHARED = [
      '$BC$, dans $ABC$',
      'le triangle $BCD$',
      'le sinus',
      'le théorème de Pythagore',
      'est une donnée de l’autre',
    ];
    for (let k = 0; k < 400; k += 1) {
      for (const [type, make] of Object.entries(GENERATORS)) {
        const w = make(rand, { key: 'outil' });
        if (!w) continue;
        seen[type] += 1;
        expect(new Set(w.o).size, `${type}: ${w.q}`).toBe(3);
        const right = w.o.find((_, i) => isRight(w, i));
        const expected = {
          choix: () => TOOL[CHOICE[w.c]],
          pythagore: () => {
            expect(w.a * w.a + w.b * w.b).toBe(Math.round(Math.hypot(w.a, w.b)) ** 2);
            return `$${w.hyp ? Math.hypot(w.a, w.b) : w.b}$ cm`;
          },
          complement: () => `$${90 - w.x}^\\circ$`,
          mesure: () => `$${w.len} ${MEASURE[w.m]} ${w.a}^\\circ$`,
          commun: () => SHARED[w.s],
        }[type]();
        expect(right, w.q).toBe(expected);
        if (type === 'pythagore' && !w.hyp) expect(w.q).toContain(`$${Math.hypot(w.a, w.b)}$`);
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
