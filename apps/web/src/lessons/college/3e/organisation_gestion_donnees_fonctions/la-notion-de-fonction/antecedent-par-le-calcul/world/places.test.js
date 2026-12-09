// Lesson `antecedent-par-le-calcul` in « Le monde réglable » (`tunable-world`), scene kind `blackbox`: every number of
// its road computed here again by hand from the functions (p = 6x − 4, m = 6x + 5, f = 3x − 5, v = 3x + 4, j = 6x + 1,
// h = (x − 3)(2x + 8), q = (2x − 10)(x + 2)), every sentence in French typography, never « faux ».
import { describe, it, expect } from 'vitest';
import { checkRoad } from '../../../../../../common/gameworld/tunable/lesson';
import { unguessable } from '../../../../../../common/gameworld/tunable/rules';
import {
  checkBlackbox,
  checkGate,
  checkReading,
  machineOf,
  truthOf,
} from '../../../../../../common/gameworld/tunable/blackbox/blackbox';
import { answerOf, checkSolve, verdictOf } from '../../../../../../common/gameworld/tunable/solve/solve';
import { checkWarmup } from '../../../../../../common/gameworld/tunable/warmup/warmup';
import { verifyClaim } from '../../../../../../common/gameworld/kit/claims';
import { stringsIn, typographyErrors } from '../../../../../../common/gameworld/kit/authoring/test/suites';
import { ARCADE, BIKE, ROAD, STOPS, WALL, WARMUP } from './places';
import { QUIZ, YARD } from './yard';
import { lesson } from '.';

const p = (x) => 6 * x - 4;
const m = (x) => 6 * x + 5;
const f = (x) => 3 * x - 5;
const v = (x) => 3 * x + 4;
const j = (x) => 6 * x + 1;
const r = (x) => Math.round(x * 1e6) / 1e6;
const place = (id) => ROAD.places.find((q) => q.id === id);
const goals = (id) => place(id).scene.goals;
const holds = (build, values) => verifyClaim(build(values).claim);
const BOXES = ROAD.places.slice(1, 5);
const CHECK = { blackbox: checkBlackbox, solve: checkSolve, gate: checkGate, reading: checkReading };
// what the student looks for in each place, and what his hand does there: never twice the same
const UNKNOWN = {
  arcade: 'the way back',
  escalade: 'the equation',
  arrets: 'the antecedents of 0',
  velo: 'is a result exact',
};
const GESTURE = {
  arcade: 'lays undo pieces on the return lane',
  escalade: 'carries two chips into ☐ = ☐, types each line undone',
  arrets: 'sets the number of the pair until the gate opens',
  velo: 'sets his till, stamps « exacte » or « approchée »',
};

describe('the road of « antecedent-par-le-calcul » in « Le monde réglable »', () => {
  it('eight places: the warm-up, four scenes, then the written answers, the brevet challenge and the fiche', () => {
    expect(ROAD.places.map((q) => q.id)).toEqual([
      'echauffement',
      'arcade',
      'escalade',
      'arrets',
      'velo',
      'carnet',
      'brevet',
      'fiche',
    ]);
    expect(ROAD.places[0].scene.kind).toBe('warmup');
    // the wall writes THE EQUATION (`solve`), the two stops are a gate (`gate`), the bike checks results (`reading`)
    expect(BOXES.map((q) => q.scene.kind)).toEqual(['blackbox', 'solve', 'gate', 'reading']);
    expect(ROAD.hello).toContain('échauffement');
    expect(place('carnet').rounds).toBe(YARD.steps.find((s) => s.id === 'carnet').rounds);
    expect(() => checkRoad(ROAD, ['remonter', 'produit', 'verifier'])).not.toThrow();
    BOXES.forEach((q) => expect(() => CHECK[q.scene.kind](q.scene), q.id).not.toThrow());
  });

  it('the warm-up: what the chapter’s two earlier lessons taught, then an equation and the zero product', () => {
    const w = ROAD.places[0];
    expect(() => checkWarmup(w.scene)).not.toThrow();
    expect(w.key).toBeUndefined();
    expect(w.scene.items).toBe(WARMUP);
    expect(WARMUP.map((q) => q.skill)).toEqual(['antecedent', 'lecture', 'equation', 'produit']);
    // three of the four are the yard's own questions
    expect(WARMUP.filter((q) => QUIZ.includes(q))).toHaveLength(3);
    const base = '/courses/college/3e/organisation_gestion_donnees_fonctions/';
    expect(w.scene.skills.antecedent.lesson.path).toBe(`${base}notion-de-fonction`);
    expect(w.scene.skills.lecture.lesson.path).toBe(`${base}lire-une-fonction`);
    for (const q of WARMUP) {
      const skill = w.scene.skills[q.skill];
      expect(skill.recall.length, q.skill).toBeGreaterThan(10);
      expect(skill.more.length, q.skill).toBeGreaterThanOrEqual(2);
      expect(skill.lesson.path, q.skill).toMatch(/^\/courses\/college\/(3e|4e)\/[a-z_]+\/[a-z0-9-]+$/);
      expect(skill.lesson.title.length, q.skill).toBeGreaterThan(3);
      // a lane that is not the right one says what is wrong with HIS choice
      q.no.forEach((no, n) => expect(n === q.a || no.length > 8, q.q).toBe(true));
    }
  });

  it('one unknown per place: no two places share a scene kind, an unknown or a gesture', () => {
    const kinds = BOXES.map((q) => q.scene.kind);
    expect(new Set(kinds).size).toBe(kinds.length);
    const ids = BOXES.map((q) => q.id);
    expect(Object.keys(UNKNOWN)).toEqual(ids);
    expect(Object.keys(GESTURE)).toEqual(ids);
    expect(new Set(Object.values(UNKNOWN)).size).toBe(ids.length);
    expect(new Set(Object.values(GESTURE)).size).toBe(ids.length);
    // the goal kinds a place plays are its own: no goal kind is played in two places
    const goalKinds = BOXES.map((q) => [...new Set(q.scene.goals.map((gl) => gl.kind))]);
    expect(new Set(goalKinds.flat()).size).toBe(goalKinds.flat().length);
    // the undo pieces (`back`) are the arcade's alone, the readings the bike's alone
    expect(BOXES.filter((q) => q.scene.goals.some((gl) => gl.kind === 'back')).map((q) => q.id)).toEqual(['arcade']);
    expect(BOXES.filter((q) => q.scene.goals.some((gl) => gl.kind === 'read')).map((q) => q.id)).toEqual(['velo']);
  });

  it('the machines are the yard’s functions', () => {
    expect(place('arcade').scene.machine.mods).toBe('times:6|minus:4');
    expect(place('escalade').scene.machine.mods).toBe('times:6|plus:5');
    expect(goals('escalade')[1].machine.mods).toBe('times:3|minus:5');
    expect(goals('escalade')[1].formula).toBe(true);
    expect(place('velo').scene.machine.mods).toBe('times:3|plus:4');
    expect(goals('velo')[1].machine.mods).toBe('times:6|plus:1');
  });

  it('the keys, their modules, the instruments in order: roll and strip, then neon', () => {
    expect(ROAD.places.filter((q) => q.key).map((q) => [q.id, q.key.id])).toEqual([
      ['escalade', 'remonter'],
      ['arrets', 'produit'],
      ['velo', 'verifier'],
    ]);
    expect(BOXES.map((q) => q.module ?? q.modules)).toEqual([[0], 1, 2, 3]);
    expect(BOXES.map((q) => q.earns ?? [])).toEqual([['roll', 'strip'], [], [], ['neon']]);
    expect(place('escalade').key.rule).toContain('$6x + 5 = 143$, $6x = 138$, $x = 23$');
    expect(place('velo').key.rule).toContain('= 19$');
  });

  it('the arcade: the crowd and the tickets brought back have whole antecedents', () => {
    expect(ARCADE.crowd.map(p)).toEqual([2, 14, 26, 38]);
    expect(ARCADE.back.map((y) => (y + 4) / 6)).toEqual([6, 9]);
    expect(ARCADE.crowd.every((x) => x >= ARCADE.probe[0] && x <= ARCADE.probe[1])).toBe(true);
  });

  it('the arcade counts whole parties: a ticket no number of parties gives, then tickets he stamps himself', () => {
    const whole = (y) => Number.isInteger((y + 4) / 6);
    expect(place('arcade').scene.machine.whole).toBe(true);
    const [, , none, stamped] = goals('arcade');
    // 27 + 4 = 31, and 31 / 6 is no number of parties
    expect(none.targets).toEqual([27]);
    expect(whole(27)).toBe(false);
    expect(none.judge).toBeUndefined();
    expect(none.ask(27)).toContain('$27$');
    // the stamped tickets: one of each sort first, both sorts among the spare ones
    expect(stamped.judge).toBe(true);
    expect(stamped.targets.map(whole)).toEqual([true, false]);
    expect(stamped.spare.map(whole)).toEqual([true, false, true, false]);
    expect(stamped.targets.map((y) => (y + 4) / 6)[0]).toBe(8);
    const mach = machineOf(place('arcade').scene.machine);
    expect([...stamped.targets, ...stamped.spare].map((y) => truthOf('back', mach, y))).toEqual(
      [...stamped.targets, ...stamped.spare].map((y) => (whole(y) ? 'yes' : 'none')),
    );
    // the words « antécédent » and « aucun » are his to choose only AFTER the world has shown a ticket with none
    expect(goals('arcade').indexOf(none)).toBeLessThan(goals('arcade').indexOf(stamped));
    expect(stamped.intro).toMatch(/un antécédent, ou aucun/);
  });

  it('the wall: one ticket with a non-whole antecedent, the formula-only f, a one launch that cannot be guessed', () => {
    expect(WALL.back.map((y) => (y - 5) / 6)).toEqual([6, 2.5]);
    expect((WALL.formula + 5) / 3).toBe(7);
    expect(f(7)).toBe(16);
    // the same function, asked as an equation to solve: « résous 3x − 5 = 31 »
    expect(goals('escalade')[1].targets).toEqual([WALL.formula, WALL.equation]);
    expect((WALL.equation + 5) / 3).toBe(12);
    expect(f(12)).toBe(31);
    expect(goals('escalade')[1].ask(WALL.equation)).toContain('Résous l’équation $3x - 5 = 31$');
    expect(goals('escalade')[1].ask(WALL.formula)).toContain('antécédent de $16$ par $f$');
    const xs = WALL.once.map((y) => (y - 5) / 6);
    expect(xs).toEqual([23, 17, 21]);
    xs.forEach((x) => {
      expect(m(x)).toBe(WALL.once[xs.indexOf(x)]);
      expect(unguessable(x, { min: 12 }), x).toBe(true);
    });
    // the wall's unknown is the equation: he writes it, then each line undone, and the world reads HIS sheet
    expect(goals('escalade').map((g) => g.kind)).toEqual(['solve', 'solve', 'once']);
    const S = checkSolve(place('escalade').scene);
    expect(answerOf(S.machine, 41).lines).toEqual([String(m(6) - 5), '6']);
    expect(answerOf(S.machine, 20).lines).toEqual(['15', '2,5']);
    expect(answerOf(S.goals[1].machine, 31).lines).toEqual(['36', '12']);
    WALL.back.forEach((y) => expect(verdictOf(S.machine, y, answerOf(S.machine, y)).ok, y).toBe(true));
    const ev = goals('escalade')[2].evidence(143);
    expect(ev([23]).key).toBe('remonter');
    expect(holds(ev, [23])).toBe(true);
    expect(holds(ev, [22])).toBe(false);
  });

  it('the two stops: each product has two different zeros; the one-launch products’ zeros cannot be guessed', () => {
    const [h, q, once] = goals('arrets');
    const zeros = ([[a, b], [c, d]]) => [-b / a, -d / c].sort((s, t) => s - t);
    expect(zeros(h.product.factors)).toEqual([-4, 3]);
    expect(zeros(q.product.factors)).toEqual([-2, 5]);
    [...zeros(h.product.factors), ...zeros(q.product.factors)].forEach((z) =>
      expect(z >= STOPS.range[0] && z <= STOPS.range[1]).toBe(true),
    );
    expect(STOPS.once.map((P) => zeros(P.factors))).toEqual([
      [-8, 7],
      [-6, 9],
      [-7, 11],
    ]);
    const ev = once.evidence(STOPS.once[0]);
    expect(holds(ev, [7, -8])).toBe(true);
    expect(holds(ev, [-8, 7])).toBe(true);
    expect(holds(ev, [7, 8])).toBe(false);
    // the second pair is asked with the words: « tous les antécédents de 0 par q »
    expect(q.intro).toContain('$q(x) = (2x - 10)(x + 2)$');
    expect(q.intro).toContain('antécédents de $0$');
  });

  it('a singular under 2: every machine names what goes in, one and several', () => {
    expect(place('arcade').scene.machine).toMatchObject({ unitX: 'parties', unitX1: 'partie' });
    expect(place('escalade').scene.machine).toMatchObject({ unitX: 'heures', unitX1: 'heure' });
    expect(goals('velo')[1].machine).toMatchObject({ unitX: 'litres', unitX1: 'litre' });
  });

  it('every machine place has its lesson window: what he lived there, stated as a lesson, with his own example', () => {
    const labels = (id) => place(id).lesson.blocks.map(([l]) => l);
    expect(labels('arcade')).toEqual(['Méthode', 'À retenir', 'Attention']);
    expect(labels('escalade')).toEqual(['Définition', 'Méthode', 'À retenir']);
    expect(labels('arrets')).toEqual(['Définition', 'Méthode', 'À retenir']);
    expect(labels('velo')).toEqual(['Méthode', 'Vocabulaire', 'À retenir']);
    const text = (id, x = place(id).lesson.x) =>
      [...place(id).lesson.blocks.map(([, t]) => t), place(id).lesson.example(x)].join(' ');
    // not before its place: « résoudre f(x) = b » is the wall's, the zero product the two stops', « valeur approchée » the bikes'
    expect(text('arcade')).not.toMatch(/équation|résoudre|produit|facteur|approchée|exacte/);
    expect(text('escalade')).not.toMatch(/produit|facteur|approchée|exacte/);
    expect(text('arrets')).not.toMatch(/approchée|exacte|courbe/);
    expect(text('escalade')).toContain('résoudre l’équation $f(x) = b$');
    expect(text('arrets')).toContain('facteurs est nul');
    expect(text('velo')).toMatch(/\*exacte\*.*\*valeur approchée\*/);
    // the examples are computed from the place's function, for what he last launched
    expect(place('arcade').lesson.example(9)).toContain(`$${p(9)} + 4 = 54$, puis $54 \\div 6 = 9$`);
    expect(place('arcade').lesson.example(1)).toContain('$1$\u00a0partie,');
    // his last launch was a ticket stopped at the entrance: the example is that ticket
    expect(place('arcade').lesson.example({ none: 33 })).toContain('$33 + 4 = 37$, puis $37 \\div 6 = \\dfrac{37}{6}$');
    expect(place('arcade').lesson.example({ none: 33 })).toContain('$33$ n’a pas d’antécédent');
    expect(place('arcade').lesson.blocks[2][1]).toContain('Aucun entier ne donne $27$');
    expect(place('escalade').lesson.example(23)).toContain(`$6x + 5 = ${m(23)}$, donc $6x = 138$, donc $x = 23$`);
    expect(place('escalade').lesson.example(2.5)).toContain('$x = 2{,}5$');
    expect(place('escalade').lesson.blocks[2][1]).toContain('$6x + 5 = 20$ donne $x = 2{,}5$');
    expect(place('arrets').lesson.example(3)).toContain('$h(x) = (x - 3)(2x + 8)$');
    expect(place('arrets').lesson.example(3)).toContain('sont $3$ et $-4$');
    expect(place('arrets').lesson.example(-8)).toContain('$k(x) = (x - 7)(2x + 16)$');
    expect(place('velo').lesson.example(5)).toContain(`= ${v(5)}$ : la lecture est exacte`.replace(' :', '\u00a0:'));
    expect(place('velo').lesson.example(4.6)).toContain('$v(4{,}6) = 3 \\times 4{,}6 + 4 = 17{,}8$, pas $18$');
    BOXES.forEach((q) => {
      expect(q.lesson.blocks.length, q.id).toBeLessThanOrEqual(3);
      [...q.lesson.blocks.map(([, t]) => t), q.lesson.example(q.lesson.x)].forEach((t) => {
        expect(typographyErrors(t), t).toEqual([]);
        expect(t, q.id).not.toMatch(/undefined|NaN|null/);
      });
    });
  });

  it('the bike: the readings checked by a calculation, exact or not, and the one launch on the tenths', () => {
    expect(BIKE.reads.map((it) => [v(it.read), it.target])).toEqual([
      [19, 19],
      [14.5, 14],
    ]);
    expect(BIKE.juice.map((it) => r(j(it.read)))).toEqual([15.4]);
    // results SOLVED by others (6x + 1 = b), checked like a reading: 2,5 for 16 is exact; the spares one of each sort
    expect((BIKE.solved[0].target - 1) / 6).toBe(2.5);
    expect(BIKE.solved.map((it) => r(j(it.read)) === it.target)).toEqual([true]);
    expect(BIKE.solvedSpare.map((it) => [r(j(it.read)), it.target])).toEqual([
      [21.4, 22],
      [28, 28],
    ]);
    const solvedGoal = goals('velo')[2];
    expect(solvedGoal).toMatchObject({
      kind: 'read',
      judge: true,
      solved: true,
      need: 1,
      reads: BIKE.solved,
      spare: BIKE.solvedSpare,
    });
    expect(solvedGoal.machine.mods).toBe('times:6|plus:1');
    expect(new Set([...BIKE.solved, ...BIKE.solvedSpare].map((it) => r(j(it.read)) === it.target))).toEqual(
      new Set([true, false]),
    );
    expect(BIKE.once.map((it) => r(v(it.read)))).toEqual([17.8, 22.6, 15.1, 20.2]);
    // he stamps the juice reading and the one-launch reading himself: both sorts exist where he chooses
    expect(goals('velo').map((g) => Boolean(g.judge))).toEqual([false, true, true, true]);
    expect(BIKE.once.map((it) => r(v(it.read)) === it.target)).toEqual([false, true, false, true]);
    expect([...BIKE.juice, ...BIKE.juiceSpare].map((it) => r(j(it.read)) === it.target)).toEqual([false, true, false]);
    const ev = goals('velo')[3].evidence(BIKE.once[0]);
    expect(holds(ev, [17.8])).toBe(true);
    expect(holds(ev, [17.9])).toBe(false);
    expect(holds(ev, [17.84])).toBe(false);
  });

  it('the lesson object carries its road, kept at « ?monde=reglable », and the gallery at « ?monde=galerie »', () => {
    expect(lesson.road).toBe(ROAD);
    expect(lesson.keep).toEqual({ reglable: 'tunable-world', galerie: 'number-gallery' });
  });

  it('French typography everywhere, and never the word « faux »', () => {
    const asks = BOXES.flatMap((q) => q.scene.goals).flatMap((g) =>
      (g.targets ?? [g.pool?.[0] ?? 1]).map((y) => g.ask?.(y) ?? ''),
    );
    const read = ROAD.places.map(({ rounds, ...q }) =>
      q.scene?.goals
        ? {
            ...q,
            scene: {
              ...q.scene,
              machine: { ...q.scene.machine, mods: '' },
              goals: q.scene.goals.map((g) => ({ ...g, machine: g.machine ? { ...g.machine, mods: '' } : undefined })),
            },
          }
        : q,
    );
    const strings = [...stringsIn({ ...ROAD, places: read }), ...asks];
    for (const s of strings) {
      expect(typographyErrors(s), s).toEqual([]);
      expect(/\bfaux\b|\bfausse\b/i.test(s), s).toBe(false);
    }
  });
});
