// Lesson `oppose-d-une-expression` in « Le monde réglable » (`tunable-world`): the shared garden — the greenhouse, the
// bench, the slips made twice. Every bench of its road is computed here again by hand, and every sentence is in
// French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkNursery, HANDLES } from '../../../../../../common/gameworld/tunable/nursery/nursery';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { ETABLI, FICHES, ROAD, SERRE } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['serre', 'etabli', 'fiches'];
const KEYS = ['oppose', 'parenthese', 'facteur-negatif'];
/** The bench after the m slips, by hand. */
const after = ([p, q, a, b, m]) => [p + m * a, q + m * b];
/** c1·x + c0 as a student writes it in TeX, by hand. */
const lin = (c1, c0) => `${c1 === 1 ? '' : c1 === -1 ? '-' : c1}x ${c0 < 0 ? '-' : '+'} ${Math.abs(c0)}`;

describe('the road of « oppose-d-une-expression »: the shared garden', () => {
  it('seven places: the warm-up, the greenhouse, the bench, the slips, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', 'nursery', 'nursery', 'nursery']);
    expect(place('carnet').rounds).toHaveLength(4);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkNursery(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(lesson.road).toBe(ROAD);
    // the worlds it played before stay playable: this road (since 2026-12-09 the lesson opens in `bd-festival`) and the slab yard
    expect(lesson.keep).toEqual({ reglable: 'tunable-world', dalles: 'slab-yard' });
  });

  it('ONE story, on foot: a garden — no customer, no slab, no money', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('jardin partagé');
    const read = ROAD.places.slice(0, 4).map(({ rounds, scene, ...q }) => ({ ...q, example: q.lesson?.example() }));
    const asks = ROOMS.flatMap((id) => goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))]));
    const said = [...stringsIn({ ...ROAD, places: read }), ...asks, place('carnet').text, place('carnet').bravo].join(
      ' ',
    );
    expect(said).not.toMatch(/€|euro|prix|payer|client|dalle|chantier|commande/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
  });

  it('the greenhouse: the four shapes of a slip are met; cancelling leaves a bench that exists', () => {
    const G = goals('serre');
    expect(G.map((q) => q.kind)).toEqual(['undo', 'undo']);
    expect(G[0].need).toBe(3);
    expect(G[1].once).toBe(true);
    for (const pool of [SERRE.undo, SERRE.once]) {
      // + +, + −, − +, − −: every pair of signs
      expect(new Set(pool.map(([, , a, b]) => `${Math.sign(a)}${Math.sign(b)}`)).size).toBe(4);
      pool.forEach((n) => {
        expect(n[4]).toBe(-1);
        const [t, u] = after(n);
        expect(t >= 0 && t <= 12 && u >= 0 && u <= 16, String(n)).toBe(true);
      });
    }
    expect(after([6, 2, 2, -3, -1])).toEqual([4, 5]);
    expect(G[0].ask([6, 2, 2, -3, -1])).toContain('2 barquettes entrées et 3 pots sortis');
    expect(G[0].ask([4, 3, 1, -6, -1])).toContain('1 barquette entrée et 6 pots sortis');
    expect(G[0].ask([1, 8, -4, 2, -1])).toContain('4 barquettes sorties et 2 pots entrés');
  });

  it('the bench: a bracket after a minus — and ONE after a plus, the contrast; the sign slip gives another bench', () => {
    const G = goals('etabli');
    expect(G.map((q) => q.kind)).toEqual(['after', 'after']);
    expect(G[1].once).toBe(true);
    // among the first four benches, exactly one slip is done again
    expect(ETABLI.after.slice(0, G[0].need).filter((n) => n[4] === 1)).toHaveLength(1);
    expect(ETABLI.once.every((n) => n[4] === -1)).toBe(true);
    for (const n of [...ETABLI.after, ...ETABLI.once]) {
      const [p, q, a, b, m] = n;
      const [t, u] = after(n);
      expect(t >= 0 && u >= 0, String(n)).toBe(true);
      // the usual slip — only the first sign of the bracket changed — is ANOTHER bench
      if (m < 0) expect([p - a, q + b]).not.toEqual([t, u]);
    }
    // a bracket that holds a minus is met before the one launch
    expect(ETABLI.after.slice(0, 2).some((n) => n[3] < 0)).toBe(true);
    expect(after([7, 2, 2, -3, -1])).toEqual([5, 5]);
    expect(after([3, 5, 2, -3, 1])).toEqual([5, 2]);
    expect(G[0].ask([7, 2, 2, -3, -1])).toContain('On annule la fiche $2x - 3$');
    expect(G[0].ask([3, 5, 2, -3, 1])).toContain('On refait la fiche $2x - 3$ une deuxième fois');
  });

  it('the slips made several times: a negative factor, and a bracket with a minus among them', () => {
    const G = goals('fiches');
    expect(G.map((q) => q.kind)).toEqual(['times', 'times']);
    expect(G[1].once).toBe(true);
    for (const pool of [FICHES.times, FICHES.once]) {
      expect(pool.some((n) => n[3] < 0)).toBe(true);
      expect(new Set(pool.map((n) => n[4])).size).toBeGreaterThan(1);
      pool.forEach((n) => {
        expect(n[4]).toBeLessThanOrEqual(-2);
        const [t, u] = after(n);
        expect(t >= 0 && t <= 12 && u >= 0 && u <= 16, String(n)).toBe(true);
      });
    }
    expect(after([9, 2, 1, -2, -3])).toEqual([6, 8]);
    expect(G[0].ask([9, 2, 1, -2, -3])).toContain('La fiche $x - 2$ a été faite $3$ fois');
    // he WRITES the slip that cancels them all: the place's words say so, never « mouvement »
    for (const t of [G[0].intro, G[0].again, G[1].intro, G[0].ask([9, 2, 1, -2, -3])]) {
      expect(t, t).toMatch(/[Éé]cris la fiche qui les annule/);
      expect(t, t).not.toMatch(/mouvement/);
    }
    // every written number fits the slip: k × a trays, k × b pots
    for (const [, , a, b, m] of [...FICHES.times, ...FICHES.once]) {
      expect(Math.abs(m * a)).toBeLessThanOrEqual(18);
      expect(Math.abs(m * b)).toBeLessThanOrEqual(32);
    }
  });

  it('one unknown per place: no two places share an unknown, a gesture or a goal kind', () => {
    const UNKNOWN = {
      serre: 'the movement that cancels ONE slip: −(ax + b)',
      etabli: 'what the bench holds after px + q ∓ (ax + b), reduced',
      fiches: 'the developed slip −k × (ax + b), written term by term',
    };
    expect(new Set(Object.values(UNKNOWN)).size).toBe(ROOMS.length);
    // where his hand acts, for each goal kind (`NurseryScene.jsx`): the greenhouse's trays and pots come in and go out
    // ON THE BENCH (`.ns-move`), the bench's announce is typed on the bar, the slips' cancelling slip is WRITTEN on a
    // blank slip (`[data-ns-write]`: a sign tapped, a number typed) and the bench only moves at the launch
    const GESTURE = {
      undo: 'trays and pots moved on the bench, one at a time',
      after: 'two numbers typed on the bar',
      times: 'a slip written: each line a sign tapped and a number typed',
    };
    const families = ROOMS.map((id) => [...new Set(goals(id).map((gl) => gl.kind))]);
    expect(families).toEqual([['undo'], ['after'], ['times']]);
    expect(new Set(families.flat()).size).toBe(families.flat().length);
    const gestures = families.map((f) => new Set(f.map((kind) => GESTURE[kind])));
    gestures.forEach((g, i) =>
      gestures.forEach(
        (h, j) => i < j && [...g].forEach((x) => expect(h.has(x), `${ROOMS[i]} ${ROOMS[j]}`).toBe(false)),
      ),
    );
    // the handles: no two places share one — the movers are the greenhouse's only, the signs the slips' only
    const handles = families.map((f) => new Set(f.flatMap((kind) => HANDLES[kind])));
    handles.forEach((g, i) =>
      handles.forEach(
        (h, j) => i < j && [...g].forEach((x) => expect(h.has(x), `${ROOMS[i]} ${ROOMS[j]}: ${x}`).toBe(false)),
      ),
    );
    expect(HANDLES.times).toEqual(['sx', 'nx', 's1', 'n1']);
    // the marks of a mistake are the greenhouse's: on a written slip they would tell the answer
    expect(goals('fiches').some((gl) => gl.marks)).toBe(false);
  });

  it('no question of the road is a written answer of the carnet or of the brevet', () => {
    // −(6x − 11), 7x − (3x + 5), 8x − (5x − 4), −4(2x − 1), 9x − (4x + 7), −3(2x − 5)
    const taken = ['6,-11,-1', '3,5,-1', '5,-4,-1', '2,-1,-4', '4,7,-1', '2,-5,-3'];
    for (const n of [SERRE, ETABLI, FICHES].flatMap((P) => Object.values(P).flat()))
      expect(taken, String(n)).not.toContain(String(n.slice(2)));
  });

  it('each key place states its lesson: the yard’s blocks and key, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
      [l.example(l.x), place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    expect(place('serre').lesson.example()).toContain(`$-(${lin(2, -3)}) = ${lin(-2, 3)}$`);
    expect(place('etabli').lesson.example()).toContain(
      `$${lin(7, 2)} - (${lin(2, -3)}) = 7x + 2 - 2x + 3 = ${lin(5, 5)}$`,
    );
    expect(place('fiches').lesson.example()).toContain(`$-3(${lin(1, -2)}) = ${lin(-3, 6)}$`);
    expect(place('fiches').lesson.example()).toContain('$-3 \\times (-2) = 6$');
    // « Ton exemple »: the slips he has just cancelled by writing
    const mine = place('fiches').lesson.example({ slip: [10, 14, 2, 5, -2] });
    expect(mine).toContain(`$-2(${lin(2, 5)}) = ${lin(-4, -10)}$`);
    expect(mine).toContain('$-2 \\times 5 = -10$');
    expect(typographyErrors(mine), mine).toEqual([]);
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const undo = goals('serre')[1].evidence([4, 3, 1, -6, -1]);
    expect(undo([-1, 6]).key).toBe('oppose');
    expect(holds(undo, [-1, 6])).toBe(true);
    expect(holds(undo, [-1, -6])).toBe(false); // only the first sign changed
    expect(holds(undo, [1, -6])).toBe(false); // the slip written again
    const bench = goals('etabli')[1].evidence([9, 1, 5, -6, -1]);
    expect(bench([4, 7]).key).toBe('parenthese');
    expect(holds(bench, [4, 7])).toBe(true);
    expect(holds(bench, [4, -5])).toBe(false);
    const times = goals('fiches')[1].evidence([12, 3, 3, -2, -3]);
    expect(times([-9, 6]).key).toBe('facteur-negatif');
    expect(holds(times, [-9, 6])).toBe(true);
    expect(holds(times, [-9, -6])).toBe(false);
    expect(holds(times, [-9, 2])).toBe(false); // the second term not multiplied
  });

  it('every sentence of the road is French: its spaces, never « faux »', () => {
    const asks = ROOMS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))].filter(Boolean)),
    );
    expect(asks.length).toBeGreaterThan(30);
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
