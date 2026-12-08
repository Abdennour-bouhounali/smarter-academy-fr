// Lesson `racine-carree-en-probleme` in « Le monde réglable » (`tunable-world`): the club's workshop — the square
// panel (its side framed, then to the tenth), the guy-wire (Pythagoras, then the root), the orders (the form the
// question asks for). Every answer of its road is computed here again by hand, in French typography.
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { checkRoot, outcomeOf, winOf } from '../../../../../../common/gameworld/tunable/root/root';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { COMMANDES, HAUBANS, PANNEAUX, ROAD, WARMUP, WARM_SKILLS } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const BOARDS = ['panneau', 'hauban', 'commande'];
const KEYS = ['cote', 'pythagore', 'precision'];
const holds = (build, values) => verifyClaim(build(values).claim);
/** What the scene sends for the winning handles. */
const sent = (G, pool) => pool.map((n) => outcomeOf(G, n, winOf(G, n)).values);

describe('the road of « racine-carree-en-probleme »: the club’s workshop', () => {
  it('seven places: the warm-up, three benches, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...BOARDS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', ...BOARDS.map(() => 'root')]);
    expect(place('carnet').rounds).toHaveLength(3);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    BOARDS.forEach((id) => expect(() => checkRoot(place(id).scene), id).not.toThrow());
    expect(BOARDS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(BOARDS.map((id) => place(id).module)).toEqual([1, 2, 3]);
    expect(lesson.road).toBe(ROAD);
    // since 2026-12-08 the lesson opens in « Le stand du club sciences »; this road stays at ?monde=reglable, the climb at ?monde=zoom
    expect(lesson.keep).toEqual({ reglable: 'tunable-world', zoom: 'grand-zoom' });
  });

  it('ONE story, on foot, in the lab: no ruler to climb, no jetpack of the kept world', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.world).toBe('Le labo de sciences');
    const read = ROAD.places
      .slice(0, 4)
      .map(({ rounds, scene, lesson: l, key, ...q }) => ({ ...q, example: l?.example() }));
    const asks = BOARDS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, ...G.pool.map((n) => G.ask(n))].filter(Boolean)),
    );
    expect([...stringsIn({ ...ROAD, places: read }), ...asks].join(' ')).not.toMatch(
      /phare|faisceau|jetpack|réacteur|zoome|faux\b|€|euro/i,
    );
    for (const t of [...read.map((q) => q.example).filter(Boolean), ...read.map((q) => q.bravo), ...asks])
      expect(typographyErrors(t), t).toEqual([]);
    // the host's bubble writes no bold
    for (const id of BOARDS) for (const G of goals(id)) for (const n of G.pool) expect(G.ask(n), id).not.toContain('*');
  });

  it('the warm-up: the yard’s questions and skills, and the theorem of Pythagoras', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.scene.items.slice(0, QUIZ.length)).toEqual(QUIZ);
    expect(w.scene.items.slice(QUIZ.length).map((q) => q.skill)).toEqual(['pythagore', 'pythagore']);
    expect(w.scene.skills).toEqual({ ...SKILLS, pythagore: WARM_SKILLS.pythagore });
    for (const q of WARMUP)
      for (const t of [q.q, q.why, ...q.no.filter(Boolean)]) expect(typographyErrors(t), t).toEqual([]);
  });

  it('the square panel: its side between two whole numbers, then to the tenth', () => {
    const [frame, side, once] = goals('panneau');
    expect([frame.need, side.need, once.once]).toEqual([2, 2, true]);
    // by hand: 5² = 25 < 30 < 36 ; 3² = 9 < 12 < 16 ; 7² = 49 < 55 < 64 ; 4² = 16 < 20 < 25
    expect(sent(frame, PANNEAUX.frame)).toEqual([[5], [3], [7], [4]]);
    // by hand: √12 = 3,464… ; √55 = 7,416… ; √30 = 5,477…
    expect(sent(side, PANNEAUX.side)).toEqual([
      [3, 5],
      [7, 4],
      [5, 5],
    ]);
    // by hand: √70 = 8,366… ; √40 = 6,324… ; √85 = 9,219… ; √18 = 4,242…
    expect(sent(once, PANNEAUX.once)).toEqual([
      [8, 4],
      [6, 3],
      [9, 2],
      [4, 2],
    ]);
    expect(frame.ask(PANNEAUX.frame[0])).toContain('toile carrée de $30$ m².');
  });

  it('the guy-wire: the sum of the two squares, then its root to the tenth', () => {
    const [hyp, once] = goals('hauban');
    expect([hyp.need, once.once]).toEqual([2, true]);
    // by hand: 16 + 4 = 20, √20 = 4,472… ; 25 + 9 = 34, √34 = 5,830… ; 36 + 25 = 61, √61 = 7,810…
    expect(sent(hyp, HAUBANS.hyp)).toEqual([
      [20, 4, 5],
      [34, 5, 8],
      [61, 7, 8],
    ]);
    // by hand: 10, √10 = 3,162… ; 29, √29 = 5,385… ; 45, √45 = 6,708… ; 53, √53 = 7,280…
    expect(sent(once, HAUBANS.once)).toEqual([
      [10, 3, 2],
      [29, 5, 4],
      [45, 6, 7],
      [53, 7, 3],
    ]);
    expect(place('hauban').lesson.example()).toContain('x = \\sqrt{20} \\approx 4{,}5');
  });

  it('the orders: the form asked (0 exact, 1 unit, 2 tenth, 3 hundredth), then the number', () => {
    const [order, once] = goals('commande');
    expect([order.need, once.once]).toEqual([3, true]);
    // by hand: √13 exact ; √50 = 7,07… → 7 ; √40 = 6,3245… → 6,32 ; √28 = 5,291… → 5,3
    expect(sent(order, COMMANDES.order)).toEqual([
      [0, 13, 0],
      [1, 7, 0],
      [3, 6, 32],
      [2, 5, 3],
    ]);
    // by hand: √75 = 8,6602… → 8,66 ; √41 = 6,40… → 6 ; √34 = 5,830… → 5,8 ; √26 exact
    expect(sent(once, COMMANDES.once)).toEqual([
      [3, 8, 66],
      [1, 6, 0],
      [2, 5, 8],
      [0, 26, 0],
    ]);
    // every order says its demand in the words the host uses when the form is not the one asked
    for (const n of [...COMMANDES.order, ...COMMANDES.once]) expect(n.text, n.text).toContain(n.want);
    expect(order.ask(COMMANDES.order[2])).toContain('$x^{2} = 40$');
    expect(order.ask(COMMANDES.order[1])).toContain('$50$ m²');
  });

  it('each key place states its lesson: the yard’s key and blocks, an example with the place’s own numbers', () => {
    BOARDS.forEach((id, i) => {
      const step = YARD.steps.find((s) => s.id === `k${i + 1}`);
      expect(place(id).lesson.blocks, id).toBe(step.lesson.blocks);
      expect(place(id).key, id).toBe(step.key);
    });
    expect(place('panneau').lesson.example()).toContain('5 < \\sqrt{30} < 6');
    expect(place('panneau').lesson.example()).toContain('soit $5{,}5$ m');
    expect(place('commande').lesson.example()).toContain('x \\approx 6{,}32');
    expect(place('commande').lesson.example()).toContain('x \\approx 6$');
  });

  it('a first-try one launch is evidence the server can check: every right answer holds, another does not', () => {
    BOARDS.forEach((id, i) => {
      const G = goals(id).at(-1);
      G.pool.forEach((n) => {
        const right = outcomeOf(G, n, winOf(G, n)).values;
        const build = G.evidence(n);
        expect(build(right).key, id).toBe(KEYS[i]);
        expect(holds(build, right), `${id} ${JSON.stringify(n)}`).toBe(true);
        const other = [...right];
        other[other.length - 1] += 1;
        expect(holds(build, other), id).toBe(false);
        expect(holds(build, [right[0] + 1, ...right.slice(1)]), id).toBe(false);
      });
    });
  });
});
