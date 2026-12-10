import { describe, expect, it } from 'vitest';
import { aim, boost, createMental, resultOf, steer, step } from './sim.js';
import { LANES, LIVES, SCHEDULE, timeLimit } from './constants.js';
import { maxProblems, maxRounds, perfectScore } from './bound.js';
import { perHit } from '../sniper/constants.js';
import { POSITIONS, posOf } from '../sniper/levels.js';

const DT = 1 / 60;
const run = (game, seconds) => {
  const end = (game.clock ?? 0) + seconds;
  while ((game.clock ?? 0) < end && game.status === 'playing') {
    game.clock = (game.clock ?? 0) + DT;
    step(game, DT);
  }
};
/** Il met la fusée dans le couloir de la bonne réponse et fonce. */
const answer = (game) => { aim(game, game.problem.correct); return boost(game); };
/** Il fonce dans une porte qui n'est pas la bonne. */
const miss = (game) => { aim(game, (game.problem.correct + 1) % LANES); return boost(game); };
const wait = (game) => run(game, (SCHEDULE.feedbackMs / 1000) * 2 + DT);

describe('mental arithmetic game', () => {
  it('the rocket crosses the gate of its lane: the right one pays the level points + a speed bonus', () => {
    const game = createMental(3, { start: posOf(28), warmup: false });
    const e = answer(game);
    expect(e.type).toBe('hit');
    expect(e.points).toBeGreaterThanOrEqual(perHit(28));
    expect(e.points).toBeLessThanOrEqual(perHit(28) * 2);
    // Une porte passée ne se repasse pas.
    expect(boost(game)).toBeNull();
  });

  it('another gate costs a shield, and so does the gate of the lane it sits in when the gates arrive', () => {
    const game = createMental(4, { start: posOf(10), warmup: false });
    expect(miss(game).type).toBe('wrong');
    expect(game.lives).toBe(LIVES - 1);
    wait(game);
    // Il ne fonce pas : les portes arrivent au bout du temps, la fusée passe celle de son couloir.
    aim(game, (game.problem.correct + 1) % LANES);
    run(game, timeLimit(game.i) - 0.2);
    expect(game.feedback).toBeNull();
    run(game, 0.3);
    expect(game.wrong).toBe(2);
    expect(game.lives).toBe(LIVES - 2);
  });

  it('steering never sticks: one lane per press, held at the edges, free even while a gate is crossed', () => {
    const game = createMental(5, { start: posOf(30) });
    expect(game.lane).toBe(1);
    expect(steer(game, -1)).toMatchObject({ type: 'steer', lane: 0 });
    expect(steer(game, -1)).toBeNull();
    expect(game.lane).toBe(0);
    steer(game, 1);
    steer(game, 1);
    expect(game.lane).toBe(LANES - 1);
    expect(steer(game, 1)).toBeNull();
    boost(game);
    expect(game.feedback).not.toBeNull();
    expect(aim(game, 0)).toMatchObject({ lane: 0 });
  });

  it('adapts every five answers and ends with no revive', () => {
    const game = createMental(9, { start: posOf(15), warmup: false });
    for (let n = 0; n < 10; n += 1) { answer(game); wait(game); }
    expect(game.rounds).toBe(2);
    expect(resultOf(game).position).toBe(posOf(15) + 2);
    const idle = createMental(9, { start: posOf(15), warmup: false });
    run(idle, 120);
    expect(idle.status).toBe('over');
  });

  it('a perfect, instant player never goes above the server bound', () => {
    for (const start of [0, posOf(20), POSITIONS - 3]) {
      const game = createMental(11, { start });
      for (let n = 0; n < 50; n += 1) {
        answer(game);
        run(game, SCHEDULE.feedbackMs / 1000 + DT);
        expect(game.score).toBeLessThanOrEqual(perfectScore(game.clock, start));
        expect(game.i).toBeLessThanOrEqual(maxProblems(game.clock));
        expect(game.rounds).toBeLessThanOrEqual(maxRounds(game.clock));
        expect(game.peak).toBeLessThanOrEqual(Math.min(POSITIONS - 1, start + game.rounds));
      }
    }
  });

  it('never starts hard: the warm-up is two levels easier, free, and a good warm-up climbs back fast', () => {
    const game = createMental(2, { start: posOf(20) });
    expect(game.problem.level).toBe(18);
    for (let n = 0; n < 5; n += 1) { answer(game); wait(game); }
    expect(game.lives).toBe(LIVES);
    expect(game.problem.level).toBe(19);
    for (let n = 0; n < 5; n += 1) { answer(game); wait(game); }
    expect(game.problem.level).toBe(20);
    for (let n = 0; n < 5; n += 1) { answer(game); wait(game); }
    expect(resultOf(game).position).toBe(posOf(20) + 1);
  });

  it('the attract mode steers and dashes by itself', () => {
    const game = createMental(1, { autopilot: true, start: posOf(20) });
    run(game, 60);
    expect(game.status).toBe('playing');
    expect(game.hits).toBeGreaterThan(10);
  });
});
