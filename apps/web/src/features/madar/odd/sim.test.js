import { describe, expect, it } from 'vitest';
import { createOdd, resultOf, step, toggle } from './sim.js';
import { fits, makePuzzle, sizeOf, sumOf } from './puzzle.js';
import { BRIDGE_LEVELS, bridgeLevelsByDomain } from './levels.js';
import { LIVES, SCHEDULE, timeLimit } from './constants.js';
import { maxPuzzles, maxRounds, perfectScore } from './bound.js';
import { perHit } from '../sniper/constants.js';
import { keyOf } from '../sniper/cards.js';
import { POSITIONS, posOf } from '../sniper/levels.js';

const DT = 1 / 60;
const run = (game, seconds, onEvent = () => {}) => {
  const end = (game.clock ?? 0) + seconds;
  while ((game.clock ?? 0) < end && game.status === 'playing') {
    game.clock = (game.clock ?? 0) + DT;
    for (const e of step(game, DT)) if (e) onEvent(e, game);
  }
};
/** Un joueur parfait et rapide : il pose les bonnes planches dès que l'énigme paraît. */
const perfect = (game) => { let e = null; if (!game.reveal) for (const j of game.puzzle.solution) e = toggle(game, j); return e; };
/** Il pose des planches qui ne comblent pas le vide. */
const botch = (game) => {
  const p = game.puzzle;
  const bad = p.planks.map((_, j) => j).filter((j) => !p.solution.includes(j));
  let e = null;
  for (const j of [...p.solution.slice(0, p.k - 1), bad[0]]) e = toggle(game, j);
  return e;
};

describe('« Le pont des nombres » (the game `odd`)', () => {
  it('has 50 distinct levels in eight families', () => {
    expect(BRIDGE_LEVELS).toHaveLength(50);
    expect(new Set(BRIDGE_LEVELS.map((l) => l.id)).size).toBe(50);
    expect(bridgeLevelsByDomain().flatMap((d) => d.levels)).toHaveLength(50);
  });

  it('every puzzle of every level has exactly ONE choice of k planks that fills the gap, all planks different, the gap positive and visible', () => {
    for (const level of BRIDGE_LEVELS) {
      for (let sub = 1; sub <= 3; sub += 1) {
        for (const seed of [11, 2026]) {
          for (const i of [0, 1, 2, 3, 4, 5]) {
            const p = makePuzzle(seed, i, { level: level.n, sub });
            const where = `level ${level.n}/${sub} seed ${seed} puzzle ${i}: ${p.planks.map((x) => x.text).join(' | ')}`;
            expect(p.planks.length, where).toBeGreaterThanOrEqual(4);
            expect(p.planks.length, where).toBeLessThanOrEqual(6);
            expect(p.k, where).toBe(level.k);
            expect(new Set(p.planks.map((c) => keyOf(c.value))).size, where).toBe(p.planks.length);
            expect(fits(p.planks, p.k, p.target), where).toEqual([p.solution]);
            expect(keyOf(sumOf(p.solution.map((j) => p.planks[j]))), where).toBe(keyOf(p.target));
            expect(sizeOf(p.target), where).toBeGreaterThan(0);
            expect(sizeOf(p.target) * 4, where).toBeGreaterThanOrEqual(Math.max(...p.planks.map((c) => Math.abs(sizeOf(c.value)))));
            for (const c of p.planks) expect(c.cut, where).toBe(sizeOf(c.value) < 0);
          }
        }
      }
    }
  });

  it('the bridge that fills the gap scores, a wrong bridge or the clock costs a shield, and what happened stays on screen', () => {
    const game = createOdd(5, { start: posOf(20), warmup: false });
    expect(botch(game)).toMatchObject({ type: 'wrong' });
    expect(['short', 'long']).toContain(game.reveal.side);
    expect(game.lives).toBe(LIVES - 1);
    expect(toggle(game, 0)).toBeNull();
    run(game, SCHEDULE.revealMs / 1000 + 0.05);
    expect(game.i).toBe(1);
    expect(game.chosen).toEqual([]);
    expect(perfect(game)).toMatchObject({ type: 'hit', points: perHit(20) });
    run(game, SCHEDULE.revealMs / 1000 + 0.05);
    run(game, timeLimit(game.i) + 0.05);
    expect(game.timeouts).toBe(1);
    expect(game.lives).toBe(LIVES - 2);
  });

  it('a plank laid can be taken back; the bridge is judged at the last plank only', () => {
    const game = createOdd(8, { start: posOf(3), warmup: false });
    const [a, b] = game.puzzle.solution;
    expect(toggle(game, a)).toMatchObject({ type: 'lay', index: a });
    expect(toggle(game, a)).toMatchObject({ type: 'lift', index: a });
    expect(game.chosen).toEqual([]);
    expect(game.reveal).toBeNull();
    toggle(game, b);
    expect(toggle(game, a)).toMatchObject({ type: 'hit' });
    expect(game.reveal.chosen).toEqual([b, a]);
    expect(toggle(game, 99)).toBeNull();
  });

  it('adapts every five puzzles and ends with no revive', () => {
    const climber = createOdd(9, { start: posOf(30), warmup: false });
    for (let n = 0; n < 10; n += 1) { perfect(climber); run(climber, SCHEDULE.revealMs / 1000 + 0.05); }
    expect(climber.rounds).toBe(2);
    expect(resultOf(climber).position).toBe(posOf(30) + 2);

    const lost = createOdd(9, { start: posOf(30), warmup: false });
    run(lost, 200);
    expect(lost.status).toBe('over');
    expect(step(lost, 1)).toEqual([]);
  });

  it('a perfect, fast player never goes above the server bound nor beyond the reachable rounds or level', () => {
    for (const start of [0, posOf(12), posOf(40, 2), POSITIONS - 2]) {
      const game = createOdd(3, { start });
      for (let n = 0; n < 60; n += 1) {
        perfect(game);
        run(game, SCHEDULE.revealMs / 1000 + DT);
        const seconds = game.clock;
        expect(game.score).toBeLessThanOrEqual(perfectScore(seconds, start));
        expect(game.i).toBeLessThanOrEqual(maxPuzzles(seconds));
        expect(game.rounds).toBeLessThanOrEqual(maxRounds(seconds));
        expect(game.peak).toBeLessThanOrEqual(Math.min(POSITIONS - 1, start + game.rounds));
      }
    }
  });

  it('never starts hard: five warm-up puzzles two levels below cost no shield', () => {
    const game = createOdd(6, { start: posOf(25) });
    expect(game.puzzle.level).toBe(23);
    for (let n = 0; n < 5; n += 1) {
      botch(game);
      run(game, SCHEDULE.revealMs / 1000 + 0.05);
    }
    expect(game.lives).toBe(LIVES);
    expect(game.puzzle.level).toBe(22);
  });

  it('is the same game for the same seed', () => {
    expect(makePuzzle(7, 3, { level: 15, sub: 2 })).toEqual(makePuzzle(7, 3, { level: 15, sub: 2 }));
    const auto = createOdd(4, { autopilot: true, start: posOf(33) });
    run(auto, 120);
    expect(auto.status).toBe('playing');
    expect(auto.hits).toBeGreaterThan(20);
  });
});
