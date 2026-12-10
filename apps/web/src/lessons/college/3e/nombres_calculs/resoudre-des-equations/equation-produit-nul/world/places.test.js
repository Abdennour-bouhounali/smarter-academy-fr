// Lesson `equation-produit-nul` in « Le monde réglable » (`tunable-world`): the film club's screen, its remote, the
// film's card. Every number of its road is computed here again by hand (an area is a product; a solution is found by
// trying every value of the remote), and every sentence is in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { CARD, checkScreen, outcomeOf } from '../../../../../../common/gameworld/tunable/screen/screen';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { CARTE, ECRAN, ROAD, TELECOMMANDE } from './places';
import { QUIZ, SKILLS, YARD } from './yard';
import { lesson } from '.';

const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const ROOMS = ['ecran', 'telecommande', 'carte'];
const KEYS = ['produit-nul', 'resoudre', 'factoriser'];
/** The values of x, from −9 to 9, for which (ax + b)(cx + d) is zero — found by trying each of them. */
const zeros = ([a, b, c, d]) => {
  const out = [];
  for (let x = -9; x <= 9; x += 1) if ((a * x + b) * (c * x + d) === 0) out.push(x);
  return out;
};
/** The values of x for which a card is zero: x² − kx, or x² − k². */
const cardZeros = ([type, k]) => {
  const out = [];
  for (let x = -9; x <= 9; x += 1) if ((type === CARD.common ? x * x - k * x : x * x - k * k) === 0) out.push(x);
  return out;
};

describe('the road of « equation-produit-nul »: the film club', () => {
  it('seven places: the warm-up, the screen, the remote, the card, then the carnet, the brevet, the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual(['echauffement', ...ROOMS, 'carnet', 'brevet', 'fiche']);
    expect(ROAD.places.slice(0, 4).map((q) => q.scene.kind)).toEqual(['warmup', 'screen', 'screen', 'screen']);
    expect(ROAD.places.slice(4).every((q) => q.rounds.length >= 1)).toBe(true);
    expect(place('carnet').rounds).toHaveLength(5);
    expect(place('brevet').rounds).toBe(YARD.steps.find((s) => s.id === 'brevet').rounds);
    expect(() => checkRoad(ROAD, KEYS)).not.toThrow();
    ROOMS.forEach((id) => expect(() => checkScreen(place(id).scene), id).not.toThrow());
    expect(ROOMS.map((id) => place(id).key.id)).toEqual(KEYS);
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toBeUndefined(); // ONE world: nothing kept behind another address (founder, 2026-12-10)
  });

  it('ONE story, indoors: he WALKS from the screen to the desk — no scooter, and no money', () => {
    for (const p of ROAD.places.slice(1)) expect(p.travel, p.id).toBe('walk');
    expect(ROAD.hello).toContain('ciné-club');
    const read = ROAD.places.map(({ rounds, lesson: l, scene, ...q }) => q);
    expect(stringsIn({ ...ROAD, places: read }).join(' ')).not.toMatch(/€|euro|prix|billet/i);
  });

  it('the warm-up: the yard’s questions, every skill with the lesson that teaches it', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.key).toBeUndefined();
    expect(w.scene.items).toBe(QUIZ);
    expect(w.scene.skills).toBe(SKILLS);
  });

  it('the screen: he projects, puts the image out in two ways, then announces areas — with and without an image', () => {
    const g = goals('ecran');
    expect(g.map((q) => q.kind)).toEqual(['try', 'dark', 'area', 'area']);
    expect(g[0].need).toBe(3);
    expect(g[3].once).toBe(true);
    for (const pool of [ECRAN.area, ECRAN.once]) {
      const dark = pool.filter(([w, h]) => w === 0 || h === 0);
      // a width of 0 AND a height of 0 are both met, and so are real images
      expect(dark.some(([w]) => w === 0) && dark.some(([, h]) => h === 0)).toBe(true);
      expect(pool.length - dark.length).toBeGreaterThanOrEqual(2);
      expect(new Set(pool.map(String)).size).toBe(pool.length);
    }
    // no two questions in a row have the same answer: « 0 » cannot be guessed from the one before
    ECRAN.once.forEach(([w, h], i) => {
      const [nw, nh] = ECRAN.once[(i + 1) % ECRAN.once.length];
      expect(w * h === 0 && nw * nh === 0, `${w}x${h}`).toBe(false);
    });
    expect(g[2].ask([6, 3])).toContain('$6$');
  });

  it('the remote: every equation has two whole solutions on the remote; signs, a coefficient and 0 are all met', () => {
    const g = goals('telecommande');
    expect(g.map((q) => q.kind)).toEqual(['zero', 'solve', 'solve', 'solve']);
    expect(g[3].once).toBe(true);
    const all = [...TELECOMMANDE.zero, ...TELECOMMANDE.solve, ...TELECOMMANDE.coef, ...TELECOMMANDE.once];
    expect(new Set(all.map(String)).size).toBe(all.length);
    all.forEach((n) => {
      const z = zeros(n);
      expect(z, String(n)).toHaveLength(2);
      // each solution makes ONE factor zero, never both
      z.forEach((x) => expect((n[0] * x + n[1] === 0) !== (n[2] * x + n[3] === 0), `${n} ${x}`).toBe(true));
    });
    expect(zeros(TELECOMMANDE.zero[0])).toEqual([-1, 4]);
    expect(zeros(TELECOMMANDE.zero[1])).toEqual([0, 6]); // x itself is a factor: the solution 0
    // the sign trap: a factor « x + k » whose solution is −k, in every pool he announces from
    for (const pool of [TELECOMMANDE.solve, TELECOMMANDE.coef, TELECOMMANDE.once])
      expect(pool.some((n) => zeros(n).some((x) => x < 0))).toBe(true);
    TELECOMMANDE.solve.forEach((n) => expect([n[0], n[2]]).toEqual([1, 1]));
    TELECOMMANDE.coef.forEach((n) => expect(n[0]).toBeGreaterThan(1));
    expect(TELECOMMANDE.once.filter((n) => n[0] > 1).length).toBeGreaterThanOrEqual(2);
    expect(g[1].ask(TELECOMMANDE.solve[0])).toContain('(x - 3)(x + 5) = 0');
    expect(g[2].ask(TELECOMMANDE.coef[0])).toContain('(2x - 8)(x + 3) = 0');
  });

  it('one unknown per place: no two places share an unknown, a gesture or a goal kind', () => {
    const UNKNOWN = { ecran: 'the product', telecommande: 'the solutions', carte: 'the factorised form' };
    const GESTURE = { ecran: 'curtains and canvas', telecommande: 'the remote', carte: 'plates on the motors' };
    expect(new Set(Object.values(UNKNOWN)).size).toBe(ROOMS.length);
    expect(new Set(Object.values(GESTURE)).size).toBe(ROOMS.length);
    // `try` and `zero` are free exploration (a search, nothing wrong): no family of the rule, and only goal 0
    const FREE = ['try', 'zero'];
    const asking = (id) => goals(id).filter((gl) => !FREE.includes(gl.kind));
    const families = ROOMS.map((id) => [...new Set(asking(id).map((gl) => gl.kind))]);
    expect(families).toEqual([['dark', 'area'], ['solve'], ['plates']]);
    expect(new Set(families.flat()).size).toBe(families.flat().length);
    ROOMS.forEach((id) =>
      goals(id).forEach((gl, i) => {
        if (FREE.includes(gl.kind)) expect([id, i]).toEqual([id, 0]);
      }),
    );
    expect(ROOMS.map((id) => goals(id)[0].kind)).toEqual(['try', 'zero', 'plates']);
    // the card never asks the solutions: solving is the remote's unknown
    expect(goals('carte').some((gl) => gl.kind === 'solve' || gl.card)).toBe(false);
    // each place ends on its own one launch, on its own unknown
    ROOMS.forEach((id, i) => {
      const last = goals(id).at(-1);
      expect(last.once, id).toBe(true);
      expect(typeof last.evidence, id).toBe('function');
      expect(families[i], id).toContain(last.kind);
    });
  });

  it('the card: a common factor and a difference of two squares; he builds the factorised form', () => {
    const g = goals('carte');
    expect(g.map((q) => q.kind)).toEqual(['plates', 'plates']);
    expect(g[0].once).toBeUndefined();
    expect(g[1].once).toBe(true);
    // the pooled cards start with two squares, so that a common factor read on it can be tried first
    expect(CARTE.plates[0][0]).toBe(CARD.squares);
    for (const pool of [CARTE.plates, CARTE.once]) {
      const types = pool.map(([type]) => type);
      expect(types.includes(CARD.common) && types.includes(CARD.squares)).toBe(true);
      // no two cards in a row of the same type: the shapes cannot be guessed from the card before
      types.forEach((t, i) => expect(t === types[(i + 1) % types.length], String(pool[i])).toBe(false));
      expect(new Set(pool.map(String)).size).toBe(pool.length);
      pool.forEach((n) => {
        const z = cardZeros(n);
        expect(z, String(n)).toEqual(n[0] === CARD.common ? [0, n[1]] : [-n[1], n[1]]);
      });
    }
    const all = [...CARTE.plates, ...CARTE.once];
    expect(new Set(all.map(String)).size).toBe(all.length);
    // the plates that factorise each card, found by hand, are right for the room; the common factor read on two
    // squares (x and x − k²) is not
    const P = (m1, k1, m2, k2) => ({ m1, k1, m2, k2 });
    all.forEach(([type, k]) => {
      const right = type === CARD.common ? P('minus', k, 'x', null) : P('minus', k, 'plus', k);
      expect(outcomeOf(g[0], [type, k], right).ok, `${type} ${k}`).toBe(true);
      if (type === CARD.squares) expect(outcomeOf(g[0], [type, k], P('x', null, 'minus', k * k)).ok).toBe(false);
    });
    // nothing he reads before a launch names a plate
    const said = all.map((n) => g[0].ask(n) + g[1].ask(n)).join(' ') + g[0].intro + g[1].intro + g[0].again;
    expect(said).not.toMatch(/\(x [+-] \d/);
    expect(g[0].ask([CARD.common, 5])).toContain('x^2 - 5x');
    expect(g[1].ask([CARD.squares, 5])).toContain('x^2 - 25');
  });

  it('« Ton exemple » at the card is HIS last right plates, then the image put out', () => {
    const l = place('carte').lesson;
    const mine = l.example({
      card: [CARD.squares, 9],
      plates: [
        [1, -9],
        [1, 9],
      ],
    });
    expect(mine).toContain('x^2 - 81 = (x - 9)(x + 9)');
    expect(mine).toContain('$x = -9$ ou $x = 9$');
    expect(typographyErrors(mine)).toEqual([]);
    const common = l.example({
      card: [CARD.common, 6],
      plates: [
        [1, 0],
        [1, -6],
      ],
    });
    expect(common).toContain('x^2 - 6x = x(x - 6)');
    expect(common).toContain('$x = 0$ ou $x = 6$');
  });

  it('each key place states its lesson: the yard’s blocks, an example with the place’s own numbers', () => {
    ROOMS.forEach((id, i) => {
      const l = place(id).lesson;
      expect(l.blocks, id).toBe(YARD.steps.find((s) => s.id === `k${i + 1}`).lesson.blocks);
      const rule = YARD.steps.find((s) => s.id === `k${i + 1}`).key.rule;
      expect(place(id).key.rule.startsWith(rule), id).toBe(true);
      [l.example(l.x), place(id).key.rule, place(id).bravo].forEach((t) => expect(typographyErrors(t), t).toEqual([]));
    });
    const [w, h] = ECRAN.example;
    expect(place('ecran').lesson.example()).toContain(`${w} \\times ${h} = ${w * h}`);
    const [u, v] = zeros(TELECOMMANDE.coef[0]);
    expect(place('telecommande').lesson.example()).toContain(`$${u}$ et $${v}$`);
    expect(place('telecommande').key.rule).toContain('$x = 4$ ou $x = -3$');
    expect([u, v]).toEqual([-3, 4]);
    expect(place('carte').lesson.example()).toContain('x^2 - 5x = x(x - 5)');
    expect(place('carte').lesson.example()).toContain('x^2 - 36 = (x + 6)(x - 6)');
  });

  it('a first-try one launch is evidence the server can check: the right numbers hold, others do not', () => {
    const holds = (build, values) => verifyClaim(build(values).claim);
    const nul = goals('ecran')[3].evidence([8, 0]);
    expect(nul([0]).key).toBe('produit-nul');
    expect(holds(nul, [0])).toBe(true);
    expect(holds(nul, [8])).toBe(false);
    const image = goals('ecran')[3].evidence([4, 3]);
    expect(holds(image, [12])).toBe(true);
    expect(holds(image, [0])).toBe(false);
    const eq = goals('telecommande')[3].evidence([2, -10, 1, 4]);
    expect(eq([-4, 5]).key).toBe('resoudre');
    expect(holds(eq, [-4, 5])).toBe(true);
    expect(holds(eq, [4, 5])).toBe(false); // the sign copied from the factor
    expect(holds(eq, [-4, 10])).toBe(false); // the coefficient forgotten
    expect(holds(eq, [5, 5])).toBe(false); // the same solution twice
    // his plates, each counted as one number: x → 0, x − n → 100 + n, x + n → 200 + n, in increasing order
    const common = goals('carte')[1].evidence([CARD.common, 9]);
    expect(common([0, 109]).key).toBe('factoriser');
    expect(holds(common, [0, 109])).toBe(true); // x(x − 9)
    expect(holds(common, [0, 209])).toBe(false); // x(x + 9)
    expect(holds(common, [109, 209])).toBe(false); // (x − 9)(x + 9)
    const squares = goals('carte')[1].evidence([CARD.squares, 7]);
    expect(holds(squares, [107, 207])).toBe(true); // (x − 7)(x + 7)
    expect(holds(squares, [107, 107])).toBe(false); // (x − 7)(x − 7)
    expect(holds(squares, [0, 149])).toBe(false); // x(x − 49): the common factor read on two squares
  });

  it('every sentence of the road is French: its spaces, never « faux »', () => {
    const asks = ROOMS.flatMap((id) =>
      goals(id).flatMap((G) => [G.intro, G.again, G.ask?.(G.pool?.[0] ?? [])].filter(Boolean)),
    );
    expect(asks.length).toBeGreaterThan(20);
    const read = ROAD.places.slice(1).map(({ rounds, lesson: l, ...q }) => q);
    for (const s of [...stringsIn({ ...ROAD, places: read }), ...asks]) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
