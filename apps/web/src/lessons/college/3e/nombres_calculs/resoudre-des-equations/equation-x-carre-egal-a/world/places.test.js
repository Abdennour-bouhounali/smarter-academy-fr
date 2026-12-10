// Lesson `equation-x-carre-egal-a` in « Le monde réglable » (`tunable-world`): the film club's SQUARE screen, two
// opposite settings, the wall of photos. Every number of its road is computed here again by hand (a solution is found
// by trying every value of the remote), and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkScreen, HANDLES, outcomeOf, winOf } from '../../../../../../common/gameworld/tunable/screen/screen';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CARRE, MUR, OPPOSES, ROAD } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['carre', 'opposes', 'mur'];
const KEYS = ['combien', 'racines', 'ramener'];
/** The settings of the remote, from −9 to 9, whose square is a — found by trying each of them. */
const roots = (a) => {
  const out = [];
  for (let x = -9; x <= 9; x += 1) if (x * x === a) out.push(x);
  return out;
};

describe('the road of « equation-x-carre-egal-a »: the photo evening', () => {
  it('seven places: the warm-up, the square screen, two opposite settings, the wall, then carnet, brevet, fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', 'screen', 'screen', 'screen']);
    expect(place('carnet').rounds).toHaveLength(5);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    // every room is played on the SQUARE screen
    ROOMS.forEach((id) => expect(checkScreen(place(id).scene).square, id).toBe(true));
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toBeUndefined(); // ONE world: nothing kept behind another address (founder, 2026-12-10)
  });

  it('ONE story, indoors: he WALKS — no scooter, no money, and no word of the island', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('ciné-club');
    const read = ROAD.places.slice(0, 4).map(({ rounds, scene, ...q }) => ({ ...q, example: q.lesson?.example() }));
    const said = stringsIn({ ...ROAD, places: read }).join(' ');
    expect(said).not.toMatch(/€|euro|prix|billet/i);
    expect(said).not.toMatch(/\bclés?\b|île|machine miroir/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
  });

  it('the square screen: two settings searched, then counted — two, one and none are all met', () => {
    const g = goals('carre');
    expect(g.map((q) => q.kind)).toEqual(['zero', 'count', 'count']);
    expect(g[0].square && g[2].once).toBe(true);
    CARRE.search.forEach(([a]) => expect(roots(a), String(a)).toHaveLength(2));
    for (const pool of [CARRE.count, CARRE.once]) {
      const counts = pool.map(([a]) => roots(a).length);
      expect(new Set(counts)).toEqual(new Set([0, 1, 2]));
      // a positive area is always a perfect square: the room can find its two settings
      pool.filter(([a]) => a > 0).forEach(([a]) => expect(roots(a), String(a)).toHaveLength(2));
      // no two questions in a row have the same answer
      counts.forEach((n, i) => expect(n === counts[(i + 1) % counts.length], `${pool[i]}`).toBe(false));
    }
    expect(g[1].ask([-9])).toContain('x^2 = -9');
  });

  it('two opposite settings: perfect squares solved, other numbers framed by two squares in a row', () => {
    const g = goals('opposes');
    expect(g.map((q) => q.kind)).toEqual(['solve', 'frame', 'solve']);
    expect(g[0].square && g[2].square && g[2].once).toBe(true);
    for (const [a] of [...OPPOSES.solve, ...OPPOSES.once]) {
      const [u, v] = roots(a);
      expect(u, String(a)).toBe(-v);
      expect(v).toBeGreaterThan(0);
    }
    const all = [...OPPOSES.solve, ...OPPOSES.once].map(String);
    expect(new Set(all).size).toBe(all.length);
    OPPOSES.frame.forEach(([a]) => {
      expect(roots(a), String(a)).toHaveLength(0);
      const n = Math.floor(Math.sqrt(a));
      expect(n * n < a && a < (n + 1) * (n + 1) && n + 1 <= 9, String(a)).toBe(true);
    });
    const { exact, lo, hi } = OPPOSES.example;
    expect(lo * lo < exact && exact < hi * hi && hi === lo + 1).toBe(true);
    expect(g[1].ask([20])).toContain('x^2 = 20');
  });

  it('the wall: x² isolated gives a perfect square; a strip and a number of photos are both met', () => {
    const g = goals('mur');
    expect(g.map((q) => q.kind)).toEqual(['isolate', 'isolate']);
    expect(g[1].once).toBe(true);
    for (const pool of [MUR.isolate, MUR.once]) {
      pool.forEach(([k, b, c]) => {
        expect((c - b) % k, `${k} ${b} ${c}`).toBe(0);
        expect(roots((c - b) / k), `${k} ${b} ${c}`).toHaveLength(2);
        expect(b).toBeGreaterThanOrEqual(0);
      });
      expect(pool.some(([k, b]) => k > 1 && b === 0)).toBe(true); // a division only
      expect(pool.some(([k, b]) => k === 1 && b > 0)).toBe(true); // a subtraction only
      expect(pool.some(([k, b]) => k > 1 && b > 0)).toBe(true); // both
    }
    expect(g[0].ask([2, 6, 56])).toContain('Deux photos carrées et un bandeau de $6$');
    expect(g[0].ask([1, 9, 25])).toContain('Une photo carrée et un bandeau');
    expect(g[0].ask([3, 0, 48])).toContain('Trois photos carrées couvrent');
  });

  it('the wall asks ONE unknown: what x² is worth, typed on a photo — never the two solutions', () => {
    const g = goals('mur');
    for (const G of g) {
      expect(HANDLES[G.kind]).toEqual(['a']);
      for (const n of G.pool) {
        const [k, b, c] = n;
        // the area he types is checked against the wall: k photos of that area and the strip cover c
        const right = winOf(G, n);
        expect(right, String(n)).toEqual({ a: (c - b) / k });
        expect(outcomeOf(G, n, right).ok).toBe(true);
        expect(k * right.a + b).toBe(c);
        expect(G.ask(n), String(n)).toMatch(/Combien vaut \$x\^2\$ \?$/);
        expect(G.ask(n)).not.toMatch(/puis \$x\$/);
      }
    }
    for (const t of [g[0].intro, g[0].again, g[1].intro, place('mur').bravo]) expect(t).not.toMatch(/puis \$x\$/);
    expect(g[0].intro).toContain('*tape*');
    // nothing on the wall's goals is a solution's handle
    expect(g.some((G) => G.kind === 'solve')).toBe(false);
  });

  it('one unknown per place: no two places share an unknown, a gesture or a goal kind', () => {
    const UNKNOWN = { carre: 'how many solutions', opposes: 'the two solutions', mur: 'what x² is worth' };
    const GESTURE = {
      carre: 'the remote, then a count',
      opposes: 'two settings announced',
      mur: 'a photo’s area typed',
    };
    expect(new Set(Object.values(UNKNOWN)).size).toBe(ROOMS.length);
    expect(new Set(Object.values(GESTURE)).size).toBe(ROOMS.length);
    // `zero` is free exploration (a search, nothing wrong): no family of the rule, and only goal 0
    const FREE = ['try', 'zero'];
    const asking = (id) => goals(id).filter((gl) => !FREE.includes(gl.kind));
    const families = ROOMS.map((id) => [...new Set(asking(id).map((gl) => gl.kind))]);
    expect(families).toEqual([['count'], ['solve', 'frame'], ['isolate']]);
    expect(new Set(families.flat()).size).toBe(families.flat().length);
    ROOMS.forEach((id) =>
      goals(id).forEach((gl, i) => {
        if (FREE.includes(gl.kind)) expect([id, i]).toEqual([id, 0]);
      }),
    );
    // the wall's handle meets no other place's: it has no setting to announce, no count to give
    const handles = families.map((f) => new Set(f.flatMap((kind) => HANDLES[kind])));
    expect([...handles[2]]).toEqual(['a']);
    handles.slice(0, 2).forEach((h, i) => expect(h.has('a'), ROOMS[i]).toBe(false));
    // each place ends on its own one launch, on its own unknown
    ROOMS.forEach((id, i) => {
      const last = goals(id).at(-1);
      expect(last.once, id).toBe(true);
      expect(typeof last.evidence, id).toBe('function');
      expect(families[i], id).toContain(last.kind);
    });
  });

  it('each key place states its lesson: the yard’s rule, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(l.blocks[0], id).toBe(step.lesson.blocks[0]);
      expect(place(id).key.rule.startsWith(step.key.rule), id).toBe(true);
      [l.example(l.x), place(id).key.rule, place(id).bravo, ...l.blocks.flat()].forEach((t) =>
        expect(typographyErrors(t), t).toEqual([]),
      );
    });
    expect(place('carre').lesson.example()).toContain('$x = 5$ et $x = -5$');
    expect(place('opposes').lesson.example()).toContain('$2^2 = 4$ et $3^2 = 9$');
    expect(place('opposes').key.rule).toContain('$x = 9$ ou $x = -9$');
    expect(place('mur').lesson.example()).toContain('$2x^2 = 50$');
    expect(place('mur').lesson.example()).toContain('$x^2 = 25$');
    // « Ton exemple » is HIS last right wall (`ctx.lived`)
    const mine = place('mur').lesson.example({ wall: [3, 0, 27] });
    expect(mine).toContain('$3x^2 = 27$');
    expect(mine).toContain('$x^2 = 9$');
    expect(mine).toContain('$3$ et $-3$');
    expect(typographyErrors(mine)).toEqual([]);
    expect(place('mur').lesson.example({ wall: [1, 15, 64] })).toContain('$x^2 = 49$');
    expect(place('mur').key.rule).toContain('$2x^2 = 50$');
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const none = goals('carre')[2].evidence([-16]);
    expect(none([0]).key).toBe('combien');
    expect(holds(none, [0])).toBe(true);
    expect(holds(none, [2])).toBe(false);
    expect(holds(goals('carre')[2].evidence([64]), [2])).toBe(true);
    expect(holds(goals('carre')[2].evidence([0]), [1])).toBe(true);
    expect(holds(goals('carre')[2].evidence([0]), [2])).toBe(false);
    const eq = goals('opposes')[2].evidence([36]);
    expect(eq([-6, 6]).key).toBe('racines');
    expect(holds(eq, [-6, 6])).toBe(true);
    expect(holds(eq, [6, 6])).toBe(false); // the negative solution forgotten
    expect(holds(eq, [-18, 18])).toBe(false); // the half instead of the root
    // the wall: HIS typed area of one photo, checkable from his number alone
    const wall = goals('mur')[1].evidence([2, 10, 82]);
    expect(wall([36]).key).toBe('ramener');
    expect(holds(wall, [36])).toBe(true);
    expect(holds(wall, [72])).toBe(false); // the strip removed, not shared between the photos
    expect(holds(wall, [41])).toBe(false); // shared, the strip not removed
    expect(holds(wall, [6])).toBe(false); // the side, not the area
    MUR.once.forEach((n) => {
      const [k, b, c] = n;
      expect(holds(goals('mur')[1].evidence(n), [(c - b) / k]), String(n)).toBe(true);
    });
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
