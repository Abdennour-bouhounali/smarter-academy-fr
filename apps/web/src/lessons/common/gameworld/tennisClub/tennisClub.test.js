// « Le club de tennis » — the world's machine and scoreboard (field.js) run on the kit's interpreter: every number of
// the design page comes out of a RUN, as the student sees it; and the fiche's benches (proveBench).
import { describe, expect, it } from 'vitest';
import {
  A10,
  A15,
  BENCH,
  CMP,
  POINT,
  PUT,
  REP,
  RULE,
  UNTIL,
  HOOK,
  SIM,
  SWEEP,
  V,
  aboutRight,
  aimsOf,
  boardProg,
  boardRun,
  downRun,
  gamesOf,
  inSingles,
  jeuxProg,
  hookProg,
  jumpRun,
  machine,
  probOf,
  rampRun,
  returnsRun,
  scoresOf,
  simCond,
  simProg,
  simRun,
  speedsOf,
  sweepBase,
  sweepRun,
  sweepSi,
  traceRows,
  valuesOf,
  hookSvg,
  W,
  H,
} from './field';
import { insertAt } from '../kit2d/gestures/code/ast';
import { proveBench } from '../../../../test/benchProof';
import {
  ATELIER_SET,
  COURT_SET,
  HALLE_SET,
  TOURNOI_SET,
} from '../../../college/3e/algorithmique_programmation/programmer-avec-des-blocs/boucles-et-conditions/world/story';
import { SIM_ADD, SIM_OPS, SIM_RESET, benchOf, benchRand, benchRun, rampOf, setOf, simCount, sweepOf } from './labs';

/** A seeded source of chance (the walks' and the tests', never the student's). */
const seeded = (seed) => {
  let x = seed >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) % 4294967296;
    return x / 4294967296;
  };
};
// the story's numbers (world/story.js), run on the world's machine
const RAMP = COURT_SET.ramp;
const RAMP_PREDICT = COURT_SET.predict;
const JEANNE_RAMP = COURT_SET.jeanne;
const SWEEP_PREDICT = HALLE_SET.predict;
const SIM_PREDICT = TOURNOI_SET.predict;
const DOWN_PREDICT = ATELIER_SET.predict;
const hookRun = (cmp, L) => machine(hookProg(cmp, L), { basket: HOOK.basket, stopEmpty: true });
/** The mini-set: « répéter 3 fois [mettre score à 0 ; répéter jusqu'à score = 50 [le point ; la règle]] ». */
const miniSet = (reset = 'in') => {
  const rule = [POINT, RULE([A15], [A10])];
  const inner = UNTIL(CMP('=', V('score'), 50), reset === 'point' ? [PUT('score', 0), ...rule] : rule);
  if (reset === 'before') return [PUT('score', 0), REP(3, [inner])];
  return [REP(3, reset === 'in' ? [PUT('score', 0), inner] : [inner])];
};
const gt = (L) => CMP('>', V('vitesse'), L);

describe('the opening question: « jusqu’à balles = 27 », 2 balls a turn, a basket of 58', () => {
  it('0, 2, …, 26, 28: never 27 — the 58 balls leave, the 30th turn finds the basket empty', () => {
    const r = hookRun('=', HOOK.target);
    expect(r.shots).toHaveLength(58);
    expect(r.stopped).toBe('stop');
    expect(r.turns).toBe(30);
    const vals = valuesOf(r, 'balles');
    expect(vals.slice(0, 3)).toEqual([0, 2, 4]);
    expect(vals).toContain(26);
    expect(vals).toContain(28);
    expect(vals).not.toContain(27);
    const fixed = hookRun('>', HOOK.fixed);
    expect([fixed.shots.length, fixed.turns, fixed.stopped]).toEqual([28, 14, null]);
    expect(hookSvg()).toContain('58');
  });
});

describe('place 1, le court n° 4', () => {
  it('the old « répéter 10 fois » throws 10; « jusqu’à bons retours = 4 » stops after ball 6', () => {
    expect(returnsRun(null).shots).toHaveLength(10);
    expect(returnsRun(null).shots.map((s) => s.good)).toEqual([
      true,
      false,
      true,
      true,
      false,
      true,
      true,
      false,
      true,
      true,
    ]);
    const n = (k) => returnsRun(CMP('=', V('bons retours'), k)).shots.length;
    expect([n(4), n(3), n(5)]).toEqual([6, 4, 7]);
  });
  it('the ramp 37 + 7: « > 79 » 7 balls, 37…79, the variable 86; « = 79 » 6; « < 79 » 0; « > 72 » 6', () => {
    const r = rampRun(RAMP.start, RAMP.step, gt(79));
    expect(speedsOf(r)).toEqual([37, 44, 51, 58, 65, 72, 79]);
    expect(r.state.vars.vitesse).toBe(86);
    expect(speedsOf(rampRun(37, 7, CMP('=', V('vitesse'), 79)))).toEqual([37, 44, 51, 58, 65, 72]);
    expect(speedsOf(rampRun(37, 7, CMP('<', V('vitesse'), 79)))).toEqual([]);
    expect(speedsOf(rampRun(37, 7, gt(72))).at(-1)).toBe(72);
    expect(speedsOf(rampRun(82, 7, gt(79)))).toEqual([]);
  });
  it('the predictions, Jeanne’s ten balls, the copy', () => {
    for (const c of RAMP_PREDICT) expect(speedsOf(rampRun(c.a, c.d, gt(c.L))), JSON.stringify(c)).toHaveLength(c.n);
    for (const L of [71, 72, 73, 74, 75]) {
      const s = speedsOf(rampRun(JEANNE_RAMP.a, JEANNE_RAMP.d, gt(L)));
      expect([s.length, s.at(-1)]).toEqual([10, 71]);
    }
    expect(speedsOf(rampRun(26, 5, gt(70)))).toHaveLength(9);
    expect(speedsOf(rampRun(26, 5, gt(76)))).toHaveLength(11);
    expect(speedsOf(rampRun(26, 5, CMP('=', V('vitesse'), 76)))).toHaveLength(10);
    const c = rampRun(44, 5, gt(84));
    expect(speedsOf(c).slice(0, 4)).toEqual([44, 49, 54, 59]);
    expect([speedsOf(c).length, c.state.vars.vitesse]).toEqual([9, 89]);
    expect(speedsOf(rampRun(44, 5, CMP('=', V('vitesse'), 84)))).toHaveLength(8);
  });
});

describe('place 2, la halle couverte', () => {
  const at = (list, index) => insertAt(sweepBase(), { list, index }, sweepSi());
  it('without the « si », balls 11 and 12 land at 4,2 m, in the doubles alley', () => {
    const xs = aimsOf(sweepRun(sweepBase()));
    expect(xs).toEqual([-2.8, -2.8, -1.4, -1.4, 0, 0, 1.4, 1.4, 2.8, 2.8, 4.2, 4.2]);
    expect(xs.filter((x) => !inSingles(x))).toEqual([4.2, 4.2]);
    expect(4.2 < 10.97 / 2).toBe(true);
  });
  it('the « si » at the end of the « jusqu’à » mouth, or inside « répéter 2 fois »: all twelve in the singles court', () => {
    const want = [-2.8, -2.8, -1.4, -1.4, 0, 0, 1.4, 1.4, 2.8, 2.8, -2.8, -2.8];
    expect(aimsOf(sweepRun(at([1, 'body'], 2)))).toEqual(want);
    expect(aimsOf(sweepRun(at([1, 'body', 0, 'body'], 0)))).toEqual(want);
    // inside « répéter 2 fois », after « lancer vers x »: ball 11 has already left for 4,2
    expect(aimsOf(sweepRun(at([1, 'body', 0, 'body'], 1))).slice(-2)).toEqual([4.2, -2.8]);
    expect(aimsOf(sweepRun(at([1, 'body'], 0)))).toEqual(want);
    // after the loop: tested once, the same run as without it; x is −2,8 only at the end
    const after = sweepRun(at([], 2));
    expect(aimsOf(after).slice(-2)).toEqual([4.2, 4.2]);
    expect(after.state.vars.x).toBe(-2.8);
  });
  it('the predictions: 9th ball at 1, 11th at −4', () => {
    const [a, b] = SWEEP_PREDICT;
    const run = (c, n) =>
      aimsOf(
        machine(
          insertAt(
            [
              CMP && { op: 'put', args: ['x', c.from] },
              {
                op: 'until',
                args: [CMP('=', V('balles'), n)],
                body: [
                  { op: 'repeat', args: [c.per], body: [{ op: 'aim' }] },
                  { op: 'add', args: ['x', c.step] },
                ],
              },
            ],
            { list: [1, 'body'], index: 2 },
            sweepSi({ from: c.from, max: c.max }),
          ),
          { basket: 30, count: 'balles' },
        ),
      );
    expect(run(a, 12)[a.ball - 1]).toBe(a.at);
    expect(run(b, 12)[b.ball - 1]).toBe(b.at);
    expect(run(a, 6)).toEqual([-2, -1, 0, 1, 2, -2]);
    expect(SWEEP.step).toBe(1.4);
  });
  it('the scoreboard: 0, 15, 30, 40, 50; swapped 0, 10, 20, 30, 45; « ≤ 30 » 45 after 3; the mini-set 12 points', () => {
    expect(scoresOf(boardRun(boardProg([A15], [A10])))).toEqual([0, 15, 30, 40, 50]);
    expect(scoresOf(boardRun(boardProg([A10], [A15])))).toEqual([0, 10, 20, 30, 45]);
    expect(scoresOf(boardRun(boardProg([A15], [A10], 3, '≤')))).toEqual([0, 15, 30, 45]);
    expect(scoresOf(boardRun(boardProg([A15], [A10], 3))).at(-1)).toBe(40);
    const set = boardRun(miniSet('in'));
    expect([set.state.points, gamesOf(set)]).toEqual([12, 3]);
    const before = boardRun(miniSet('before'));
    expect([before.state.points, gamesOf(before)]).toEqual([4, 1]);
    expect(boardRun(miniSet('point')).stopped).toBe('maxTurns');
    expect(boardRun(miniSet('point')).state.vars.score).not.toBe(50);
    // the « si » after « jusqu’à score = 50 »: never reached, the runner stops it, the score stays 0
    const trap = boardRun([
      { op: 'put', args: ['score', 0] },
      { op: 'until', args: [CMP('=', V('score'), 50)], body: [{ op: 'point' }] },
    ]);
    expect([trap.stopped, trap.state.vars.score]).toEqual(['maxTurns', 0]);
  });
});

describe('place 3, le tableau du tournoi', () => {
  it('the probabilities counted on 1 … m', () => {
    expect(probOf(5, '≤', 2)).toBe(0.4);
    expect(probOf(5, '<', 2)).toBe(0.2);
    expect(probOf(8, '≤', 3)).toBe(0.375);
    expect([probOf(4, '≤', 3), probOf(4, '<', 4)]).toEqual([0.75, 0.75]);
    expect(probOf(10, '≤', 7)).toBe(0.7);
    expect(1 - probOf(5, '≤', 2)).toBe(0.6);
    for (const c of SIM_PREDICT) expect(c.N * probOf(c.m, '≤', c.k)).toBe(c.about);
    expect([aboutRight(21, 21), aboutRight(24, 21), aboutRight(25, 21), aboutRight(6, 7), aboutRight(5, 7)]).toEqual([
      true,
      true,
      false,
      true,
      false,
    ]);
    expect(80 * 0.7).toBeCloseTo(56, 9);
    expect([SIM.realRev / SIM.real, 850 * 0.4, 8500 * 0.4]).toEqual([0.4, 340, 3400]);
  });
  it('the counter: in « si » it counts the backhands; in « sinon » the forehands; reset in the loop, 0 or 1', () => {
    const r = simRun(simProg(65), seeded(7));
    expect(r.state.vars.revers).toBe(r.state.rev);
    expect(r.state.rev + r.state.fore).toBe(65);
    const s = simRun(simProg(65, { add: 'sinon' }), seeded(7));
    expect(s.state.vars.revers).toBe(s.state.fore);
    const l = simRun(simProg(65, { add: 'loop' }), seeded(7));
    expect(l.state.vars.revers).toBe(65);
    const i = simRun(simProg(65, { reset: 'in' }), seeded(7));
    expect([0, 1]).toContain(i.state.vars.revers);
  });
  it('8500 balls: the frequency within 0,02 of 0,4; twice 850 without the reset ≈ 0,8', () => {
    for (const seed of [1, 2, 3]) {
      const r = simRun(simProg(8500), seeded(seed));
      expect(r.error).toBe(null);
      expect(r.stopped).toBe(null);
      expect(Math.abs(r.state.vars.revers / 8500 - 0.4)).toBeLessThan(0.02);
    }
    const one = simRun(simProg(850, { reset: 'none' }), seeded(4));
    const two = simRun(simProg(850, { reset: 'none' }), seeded(5), { revers: one.state.vars.revers });
    expect(Math.abs(two.state.vars.revers / 850 - 0.8)).toBeLessThan(0.06);
    const q = simRun(simProg(8500, { cond: simCond(4, '≤', 3) }), seeded(6));
    expect(Math.abs(q.state.vars.revers / 8500 - 0.75)).toBeLessThan(0.02);
  });
});

describe('place 4, l’atelier du réparateur', () => {
  it('« b < 0 » with 65 balls: 65 balls and one cough, b ends at −1; « b = 0 » and « b < 1 »: 65, no cough', () => {
    const r = downRun(65, '<', 0);
    expect([r.shots.filter((s) => !s.empty).length, r.cough, r.state.vars.b]).toEqual([65, 1, -1]);
    const rows = traceRows(r, 'b');
    expect(rows).toHaveLength(67);
    expect(rows.at(-2)).toEqual({ turn: 66, v: 0, test: false, act: 'toux' });
    expect(rows.at(-1)).toEqual({ turn: 67, v: -1, test: true, act: 'fin' });
    for (const [cmp, L] of [
      ['=', 0],
      ['<', 1],
    ]) {
      const f = downRun(65, cmp, L);
      expect([f.shots.length, f.cough]).toEqual([65, 0]);
    }
    // Yanis changes the start instead: 65 balls, no cough, the counter ends at −1
    const y = downRun(64, '<', 0);
    expect([y.shots.length, y.cough, y.state.vars.b]).toEqual([65, 0, -1]);
    // two blocks changed at once (64 and « = 0 »): 64 balls
    expect(downRun(64, '=', 0).shots.length).toBe(64);
    expect(BENCH.basket).toBe(65);
  });
  it('the « jeux » counter: inside the point loop 12, after it 3', () => {
    expect(boardRun(jeuxProg('inside')).state.vars.jeux).toBe(12);
    expect(boardRun(jeuxProg('after')).state.vars.jeux).toBe(3);
  });
  it('the predictions, the basket of 43, the trap « = 22 »', () => {
    for (const c of DOWN_PREDICT) expect(downRun(c.start, c.cmp, c.L, 100, c.d).turns, JSON.stringify(c)).toBe(c.n);
    const t = downRun(43, '<', 0, 43);
    expect([t.shots.length, t.cough]).toEqual([44, 1]);
    expect(downRun(43, '=', 0, 43).shots.length).toBe(43);
    const two = jumpRun(2);
    expect([two.turns, two.shots.length, two.stopped]).toEqual([11, 22, null]);
    const three = jumpRun(3);
    expect(valuesOf(three, 'balles')).toContain(21);
    expect(valuesOf(three, 'balles')).toContain(24);
    expect(valuesOf(three, 'balles')).not.toContain(22);
    expect([three.shots.length, three.stopped, three.turns]).toEqual([66, 'stop', 23]);
  });
  it('one viewBox for every place', () => {
    expect([W, H]).toEqual([960, 712]);
  });
});

describe('the fiche’s benches: the club’s machine, court, scoreboard and trace, moved by hand', () => {
  const outside = (s) => String(s).replace(/\$[^$]*\$/g, '');
  const typeset = (spec) => {
    const d = spec.draw({ ...spec.first, ...(spec.settle?.(spec.first) ?? {}) });
    for (const s of [spec.tag, ...spec.quests.map((q) => q.ask), ...spec.cases.map((c) => c.label), ...d.lines])
      expect(outside(s), s).not.toMatch(/ [:;!?»]|« /);
  };
  it('rampe: the comparator pressed, the marker dragged; 37 … 79 stops at 86; « = 27 » by 2 never stops', () => {
    const S = benchOf({ kind: 'rampe', first: 'jusqua' });
    typeset(S);
    proveBench(
      S,
      [
        { a: 26, d: 5, op: 0, L: 72 },
        { a: 88, d: -6, op: 2, L: 47 },
      ],
      [
        { a: 99, d: 9, op: 1, L: 0 },
        { a: 0, d: -9, op: 0, L: 99 },
        { a: 50, d: 0, op: 1, L: 51 },
      ],
    );
    const v = S.settle({ ...S.first });
    expect(rampOf({ ...S.first, ...v }).speeds).toEqual([37, 44, 51, 58, 65, 72, 79]);
    expect(rampOf({ ...S.first, ...v }).last).toBe(86);
    expect(rampOf({ a: 26, d: 5, op: 0, L: 72 }).speeds.length).toBe(10);
    expect(rampOf({ a: 88, d: -6, op: 2, L: 47 }).speeds).toEqual([88, 82, 76, 70, 64, 58, 52]);
    expect(rampOf({ a: 26, d: 2, op: 1, L: 27 }).stops).toBe(false);
    expect(rampOf({ a: 82, d: 7, op: 0, L: 79 }).speeds).toEqual([]);
    expect(S.press.op({ op: 2 }).op).toBe(0);
    expect(S.drag.stop([40 + 5 * 60, 0]).L).toBe(60);
  });
  it('tableau: the « si » moved from place to place; seven aims −3,3 … 3,3; a set of 2 games is 8 points', () => {
    const S = benchOf({ kind: 'tableau', first: 'balayage' });
    typeset(S);
    proveBench(
      S,
      [
        { from: -3.3, step: 1.1, max: 3.3, pos: 1 },
        { mode: 1, games: 2 },
      ],
      [
        { pos: 2 },
        { pos: 3 },
        { pos: 0 },
        { mode: 1, swap: 1 },
        { mode: 1, reset: 1 },
        { mode: 1, reset: 2 },
        { from: -5, step: 0.1, max: 0 },
      ],
    );
    expect(sweepOf({ from: -2.8, step: 1.4, max: 2.8, pos: 1 }).aims.every(inSingles)).toBe(true);
    expect(sweepOf({ from: -2.8, step: 1.4, max: 2.8, pos: 2 }).aims.some((x) => !inSingles(x))).toBe(true);
    expect(sweepOf({ from: -3.3, step: 1.1, max: 3.3, pos: 0 }).aims.slice(0, 8)).toEqual([
      -3.3, -2.2, -1.1, 0, 1.1, 2.2, 3.3, -3.3,
    ]);
    const two = setOf({ games: 2, reset: 0, swap: 0 });
    expect([two.points, two.won, two.stops]).toEqual([8, 2, true]);
    expect(setOf({ games: 3, reset: 0, swap: 1 }).stops).toBe(false);
    expect(setOf({ games: 3, reset: 1, swap: 0 }).points).toBe(4);
    expect(setOf({ games: 3, reset: 2, swap: 0 }).stops).toBe(false);
  });
  it('simulation: the bench counts as the machine runs; probability 0,75 and 1/6 are its challenges', () => {
    const S = benchOf({ kind: 'simulation', first: 'deux-sur-cinq' });
    typeset(S);
    proveBench(
      S,
      [
        { m: 4, k: 3, op: 0 },
        { m: 6, k: 1, op: 0 },
      ],
      [{ m: 10, k: 10, N: 10000 }, { m: 2, k: 1, op: 1, N: 10 }, { reset: 1 }, { reset: 2, add: 1 }, { add: 2 }],
    );
    // the bench's quick count is the machine's run, block for block
    for (const v of [
      { m: 5, k: 2, op: 0, N: 65, reset: 0, add: 0 },
      { m: 8, k: 3, op: 1, N: 120, reset: 1, add: 0 },
      { m: 4, k: 1, op: 2, N: 90, reset: 2, add: 1 },
      { m: 6, k: 4, op: 0, N: 70, reset: 0, add: 2 },
    ]) {
      const seed = v.m * 1000 + v.k * 100 + v.N + v.op * 7;
      const run = machine(
        simProg(v.N, {
          reset: SIM_RESET[v.reset],
          add: SIM_ADD[v.add],
          cond: simCond(v.m, SIM_OPS[v.op], v.k),
        }),
        { rand: benchRand(seed), vars: { revers: 26 }, maxSteps: 60000 },
      );
      expect(simCount(v), JSON.stringify(v)).toBe(run.state.vars.revers);
    }
    // the frequency comes near the probability on many balls
    expect(Math.abs(simCount({ m: 5, k: 2, op: 0, N: 10000, reset: 0, add: 0 }) / 10000 - 0.4)).toBeLessThan(0.02);
  });
  it('etabli: the runner steps the trace; the cough found at b = −1; ONE change repairs it', () => {
    const S = benchOf({ kind: 'etabli', first: 'toux' });
    typeset(S);
    const v0 = { ...S.first, ...S.settle(S.first) };
    expect(v0.coughed).toBe(1);
    const r = benchRun(v0);
    expect([r.balls, r.cough, r.rows.length]).toEqual([65, 1, 67]);
    expect(r.rows[65]).toMatchObject({ v: 0, test: false, act: 'toux' });
    expect(S.press.run(v0, 'back').at).toBe(66);
    expect(S.press.run({ ...v0, at: 66 }, 'next').at).toBe(67);
    expect(S.press.run(v0, 'start').at).toBe(1);
    proveBench(
      S,
      [{ op: 1 }],
      [
        { prog: 1 },
        { prog: 1, jeux: 1 },
        { prog: 2, per: 3 },
        { prog: 2, per: 2 },
        { prog: 0, start: 64, op: 1 },
        { prog: 0, start: 0, op: 2, L: 99 },
        { at: 1 },
      ],
    );
    expect(benchRun({ ...v0, start: 64, op: 1 }).balls).toBe(64);
    expect(benchRun({ ...v0, op: 0, L: 1 }).cough).toBe(0);
    expect(benchRun({ prog: 1, jeux: 1 }).jeux).toBe(3);
  });
});
