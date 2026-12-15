// « La game jam » — the world's stage and scripts (field.js): every number of the design page comes out of a RUN of
// the scripts in parallel, as the student sees it; and the fiche's benches (proveBench).
import { describe, expect, it } from 'vitest';
import {
  BALL0,
  FLAG,
  GLIDE_TO,
  GOTO,
  HOOK,
  KEEPER,
  REACH,
  STEP,
  WAIT,
  FOREVER,
  RECEIVE,
  ADDV,
  STOP,
  ballScript,
  gameScripts,
  keeperAt,
  keeperScript,
  keyEffect,
  runScripts,
  sendIf,
  shotOf,
  teamScripts,
  touching,
  hookSvg,
} from './field';
import { proveBench } from '../../../../test/benchProof';
import {
  ESPACE_SET,
  HOOK as STORY_HOOK,
  MEDIA_SET,
  SALLE_SET,
  SIZES,
} from '../../../college/3e/algorithmique_programmation/programmer-avec-des-blocs/scripts-en-parallele/world/story';
import { atelierOf, benchOf, collisionOf, montageOf } from './labs';

const r9 = (x) => Math.round(x * 1e9) / 1e9;
/** The keeper's x at t, read on a RUN of his script (not on the closed form). */
const runKeeper = (t, keeper = KEEPER) =>
  runScripts([{ id: 'k', sprite: 'Gardien', blocks: keeperScript(keeper) }], {
    horizon: t + 1,
    start: { Gardien: { x: -keeper.a, y: keeper.y } },
  }).posOf('Gardien', t).x;

describe('the stage: the keeper, the costumes', () => {
  it('the closed form agrees with a run of « répéter indéfiniment » at every tenth of a second', () => {
    for (let k = 0; k <= 80; k += 1) expect(r9(runKeeper(k / 10))).toBeCloseTo(keeperAt(k / 10), 6);
  });
  it('the costumes 46 and 18 touch under 32 pas, never at 32', () => {
    expect(REACH).toBe(SIZES.reach);
    expect(touching(0, 31)).toBe(true);
    expect(touching(0, 32)).toBe(false);
  });
  it('the opening question: arrival 5,5 s, the keeper at 39, 10 pas apart: a save', () => {
    const k = { a: HOOK.a, T: HOOK.T, y: KEEPER.y };
    const arrive = HOOK.wait + 1;
    expect(arrive).toBe(STORY_HOOK.arrive);
    expect(r9(runKeeper(arrive, k))).toBe(STORY_HOOK.keeper);
    expect(Math.abs(HOOK.aim - STORY_HOOK.keeper)).toBe(STORY_HOOK.gap);
    expect(touching(STORY_HOOK.keeper, HOOK.aim)).toBe(true);
    expect(hookSvg()).toMatch(/data-gj-stage/);
  });
});

describe('place 1, la médiathèque: two scripts in parallel', () => {
  it('Nathan’s single script: the ball’s blocks after « répéter indéfiniment » are never reached', () => {
    const run = runScripts(teamScripts({ one: true, wait: MEDIA_SET.nathan.wait, aim: MEDIA_SET.nathan.aim }), {
      horizon: 8,
    });
    expect(run.segs.k.some((s) => s.op === 'wait')).toBe(false);
    expect(run.posOf('Ballon', 5)).toEqual(BALL0);
  });
  it('two flags: the ball waits 1,8 s, arrives at 2,8 s, when the keeper is back at −63', () => {
    const run = runScripts(teamScripts({ wait: MEDIA_SET.left.wait, aim: 0 }), { horizon: 6 });
    const glide = run.segs.b.find((s) => s.op === 'glide');
    expect(glide.t0).toBe(MEDIA_SET.left.wait);
    expect(glide.t1).toBe(MEDIA_SET.left.arrive);
    expect(r9(run.posOf('Gardien', glide.t1).x)).toBe(-KEEPER.a);
  });
  it('the scrub at 2,5 s: the keeper at −36, the ball at 34,4 of its way up', () => {
    const run = runScripts(teamScripts({ wait: MEDIA_SET.scrub.wait, aim: 0 }), { horizon: 6 });
    expect(r9(run.posOf('Gardien', MEDIA_SET.scrub.t).x)).toBe(MEDIA_SET.scrub.keeper);
    expect(r9(run.posOf('Ballon', MEDIA_SET.scrub.t).y)).toBe(MEDIA_SET.scrub.ball);
  });
  it('the centre (wait 2,5, arrive 3,5: keeper at 0), the predictions, the reverse and the trap', () => {
    expect(keeperAt(MEDIA_SET.centre.arrive)).toBe(0);
    for (const p of MEDIA_SET.predict) {
      const run = runScripts(teamScripts({ wait: p.wait, aim: p.aim }), { horizon: p.arrive + 0.5 });
      expect(r9(run.posOf('Gardien', p.arrive).x)).toBe(p.keeper);
      expect(run.posOf('Ballon', p.arrive)).toEqual({ x: p.aim, y: KEEPER.y });
      expect(Math.abs(p.aim - p.keeper)).toBe(p.gap);
    }
    expect(keeperAt(MEDIA_SET.reverse.arrive)).toBe(MEDIA_SET.reverse.at);
    expect(keeperAt(MEDIA_SET.trap.wait + 1)).toBe(MEDIA_SET.trap.want);
    expect(keeperAt(MEDIA_SET.trap.slipArrive)).toBe(MEDIA_SET.trap.slipKeeper);
    expect(keeperAt(MEDIA_SET.trapGoal.arrive)).toBe(MEDIA_SET.trapGoal.keeper);
    const c = MEDIA_SET.copyN;
    expect(keeperAt(c.arrive, { a: c.a, T: c.T })).toBe(c.keeper);
    expect(r9((2 * c.a) / c.T)).toBe(c.speed);
  });
});

describe('place 2, l’espace jeunes: the sensor and the messages', () => {
  it('the « si » at the arrival answers « touche le Gardien ? » on the run; tested too early it is always no', () => {
    const at = (wait, aim, early) => {
      const blocks = early
        ? [FLAG, GOTO(BALL0.x, BALL0.y), WAIT(wait), sendIf(), GLIDE_TO(1, aim, KEEPER.y)]
        : [...ballScript(wait, aim), sendIf()];
      const run = runScripts(
        [
          { id: 'k', sprite: 'Gardien', blocks: keeperScript() },
          { id: 'b', sprite: 'Ballon', blocks },
          { id: 'r', sprite: 'Tableau', blocks: [RECEIVE('but'), ADDV('buts', 1)] },
        ],
        { horizon: 6 },
      );
      return { yes: run.tests[0].yes, buts: run.vars.buts ?? 0 };
    };
    for (const s of ESPACE_SET.shots) {
      const want = touching(keeperAt(s.wait + 1), s.aim);
      expect(at(s.wait, s.aim, false)).toEqual({ yes: want, buts: want ? 0 : 1 });
      expect(at(s.wait, s.aim, true).yes).toBe(false);
    }
  });
  it('the predictions, the reverse 61 from 30 (29 is edge to edge), the copy', () => {
    for (const p of ESPACE_SET.predict) {
      expect(Math.abs(p.keeper - p.ball)).toBe(p.gap);
      expect(touching(p.keeper, p.ball)).toBe(p.save);
    }
    const r = ESPACE_SET.reverse;
    expect(r.ball - r.from).toBeLessThan(REACH);
    expect(r.ball - r.edge).toBe(REACH);
    expect(touching(r.edge, r.ball)).toBe(false);
    const c = ESPACE_SET.copyN;
    expect(Math.abs(c.near - c.keeper)).toBe(c.nearGap);
    expect(Math.abs(c.far - c.keeper)).toBe(c.farGap);
  });
});

describe('place 3, la salle des fêtes: the keys and « stop »', () => {
  const caps = { right: '→', left: '←', shoot: 'espace' };
  it('17 pas a press; swapped caps send the ball the other way', () => {
    expect(keyEffect(caps, '→')).toBe(STEP);
    expect(keyEffect({ right: '←', left: '→', shoot: 'espace' }, '→')).toBe(-STEP);
    expect(keyEffect(caps, 'espace')).toBe('shoot');
  });
  it('the predictions are runs of the game’s scripts with the presses', () => {
    for (const p of SALLE_SET.predict) {
      const presses = [
        ...Array.from({ length: p.presses }, (_, i) => ({ t: r9(0.1 * (i + 1)), key: p.dir })),
        { t: p.at, key: 'espace' },
      ];
      const run = runScripts([{ id: 'k', sprite: 'Gardien', blocks: keeperScript() }, ...gameScripts(caps)], {
        horizon: p.arrive + 0.5,
        presses,
      });
      const test = run.tests.find((x) => x.sprite === 'Ballon');
      expect(test.t).toBe(p.arrive);
      expect(test.me.x).toBe(p.x);
      expect(r9(test.it.x)).toBe(p.keeper);
      expect(test.yes).toBe(p.save);
      expect(Math.abs(p.x - p.keeper)).toBe(p.gap);
      const s = shotOf(Array(p.presses).fill(p.dir), p.at);
      expect([s.x, s.at, s.kx, s.d, s.save]).toEqual([p.x, p.arrive, p.keeper, p.gap, p.save]);
    }
    expect(-SALLE_SET.reverse.presses * STEP).toBe(SALLE_SET.reverse.aim);
    const c = SALLE_SET.copyN;
    const s = shotOf(Array(c.presses).fill('←'), c.at);
    expect([s.x, s.at, s.kx, s.d]).toEqual([c.x, c.arrive, c.keeper, c.gap]);
  });
  it('« stop tout » at the goal freezes the keeper; « stop ce script » lets him glide on', () => {
    const presses = [1, 2, 3, 4].map((i) => ({ t: i / 10, key: '←' })).concat({ t: 0.8, key: 'espace' });
    const run = (stop) =>
      runScripts([{ id: 'k', sprite: 'Gardien', blocks: keeperScript() }, ...gameScripts(caps, { stop })], {
        horizon: 4,
        presses,
      });
    const all = run('tout');
    expect(all.stopAt).toBe(1.8);
    expect(all.posOf('Gardien', 3).x).toBe(all.posOf('Gardien', 1.8).x);
    const one = run('ce script');
    expect(one.stopAt).toBe(Infinity);
    expect(r9(one.posOf('Gardien', 3).x)).toBe(keeperAt(3));
    expect(one.vars.buts).toBe(1);
  });
  it('a script under no hat never starts; « répéter indéfiniment » holds what follows', () => {
    const run = runScripts([{ id: 'x', sprite: 'Ballon', blocks: [FOREVER([WAIT(1)]), STOP('tout')] }], { horizon: 3 });
    expect(run.segs.x).toEqual([]);
  });
});

describe('the fiche’s benches: the team’s stage, scripts and time line, moved by hand', () => {
  it('montage: one script or two, the hat; a wait of 0,4 s lands when the keeper is at 63', () => {
    const spec = benchOf({ kind: 'montage' });
    proveBench(spec, [{ wait: 0.4 }], [{ wait: 0, glide: 0.1 }, { wait: 5, glide: 5, t: 6 }, { one: 1 }, { hat: 0 }]);
    expect(montageOf({ ...spec.first, wait: 0.4 }).keeper).toBe(63);
    expect(montageOf({ ...spec.first }).arrive).toBe(2.8);
    expect(montageOf({ ...spec.first, one: 1 }).moves).toBe(false);
    expect(spec.draw(spec.first).svg).toMatch(/data-press="one"/);
  });
  it('collisions: edge to edge 29 and 61 is no; too early or self-tested is no; 64 + 18 makes 40 a save', () => {
    const spec = benchOf({ kind: 'collisions' });
    proveBench(
      spec,
      [{ wk: 64 }],
      [
        { wk: 10, wb: 10 },
        { wk: 80, wb: 80 },
        { kx: -200, bx: 200 },
      ],
    );
    const v = spec.first;
    expect(collisionOf({ ...v, kx: 29, bx: 61 }).yes).toBe(false);
    expect(collisionOf({ ...v, kx: 20, bx: 30 }).yes).toBe(true);
    expect(collisionOf({ ...v, kx: 20, bx: 30, early: 1 }).yes).toBe(false);
    expect(collisionOf({ ...v, kx: 20, bx: 30, self: 1 }).yes).toBe(false);
    expect(collisionOf({ ...v, kx: 0, bx: 40, wk: 64 }).yes).toBe(true);
  });
  it('atelier: −68 is a goal; swapped it lands at 68; « stop tout » freezes at 1,8 s; a keeper at 2,8 s', () => {
    const spec = benchOf({ kind: 'atelier' });
    proveBench(spec, [{ two: 1, T2: 2.8 }], [{ n: 8, s0: 2.5 }, { n: -8, s0: 0 }, { stop: 1 }, { stop: 2, t: 4 }]);
    const v = spec.first;
    expect(atelierOf(v)).toMatchObject({ x: -68, arrive: 1.8, k1: 27, save: false, buts: 1 });
    expect(atelierOf({ ...v, swap: 1 }).x).toBe(68);
    expect(atelierOf({ ...v, stop: 2 }).frozen).toBe(1.8);
    expect(atelierOf({ ...v, stop: 1 }).frozen).toBe(null);
    expect(atelierOf({ ...v, n: 2 })).toMatchObject({ x: 34, save: true, by: 1 });
  });
});
