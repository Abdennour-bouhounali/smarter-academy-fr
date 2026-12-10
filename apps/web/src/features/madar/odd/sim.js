/**
 * « Le pont des nombres » — la simulation (pure : aucun DOM, aucune horloge). Le jeu `odd` du serveur.
 *
 * Une énigme après l'autre : un VIDE d'une longueur donnée, 4 à 6 PLANCHES. L'élève en pose `k` (2 ou 3) sur le vide
 * — `toggle` pose une planche, ou la reprend ; à la `k`-ième le pont est jugé :
 *
 *   le pont comble le vide pile   +points (ceux du niveau × multiplicateur ≤ ×4), Zéro traverse
 *   trop court ou trop long       −1 bouclier, la série retombe
 *   le temps écoulé               −1 bouclier
 *
 * Après chaque pont, ce qui s'est passé reste affiché `revealMs` : SES planches, leur total, trop court ou trop long —
 * jamais les bonnes planches. Toutes les `puzzlesPerRound` énigmes, la manche se clôt : parfaite → +bonus, un bouclier
 * rendu, un sous-niveau plus haut ; deux fautes → plus bas (sniper/adapt.js). Plus de bouclier : fin, sans reprise.
 *
 *   step(game, dt) → événements   (puzzle, lay, hit, wrong, timeout, roundEnd, over)
 *   toggle(game, index) → événement | null
 */
import { makePuzzle, sizeOf, sumOf } from './puzzle';
import { LIVES, SCHEDULE, STREAK_STEP, timeLimit } from './constants';
import { perHit } from '../sniper/constants';
import { keyOf } from '../sniper/cards';
import { clampPos, levelOfPos, subOfPos } from '../sniper/levels';
import { adaptStep, warmStart } from '../sniper/adapt';

export const multiplierFor = (streak) => Math.min(SCHEDULE.maxMultiplier, 1 + Math.floor(streak / STREAK_STEP));

/**
 * `start` = la position de l'élève (`home`). Avec `warmup` (le défaut), la
 * partie commence deux niveaux plus bas et ses cinq premières
 * énigmes ne coûtent aucun bouclier : on gagne d'abord (sniper/adapt.js).
 */
export function createOdd(seed, { start = 0, autopilot = false, warmup = true } = {}) {
  const home = clampPos(start);
  const pos = warmup && !autopilot ? warmStart(home) : home;
  const game = {
    seed: seed >>> 0 || 1,
    autopilot,
    start: home,
    home,
    warmup: warmup && !autopilot,
    pos,
    peak: pos,
    prevBad: false,
    status: 'playing',
    lives: LIVES,
    score: 0,
    streak: 0,
    bestStreak: 0,
    hits: 0,
    wrong: 0,
    timeouts: 0,
    rounds: 0,
    round: { hits: 0, faults: 0 },
    i: 0,
    t: 0,
    // Les planches posées sur le vide, dans l'ordre où il les a posées.
    chosen: [],
    reveal: null,
    puzzle: null,
    lastChange: null,
  };
  game.puzzle = makePuzzle(game.seed, 0, { level: levelOfPos(pos), sub: subOfPos(pos) });
  return game;
}

export const timeLeft = (game) => Math.max(0, timeLimit(game.i) - game.t);

function loseLife(game) {
  if (game.autopilot || isWarmingUp(game)) return;
  game.lives -= 1;
}

/** Le pont est jugé : `chosen` = ses planches (null : le temps est écoulé). */
function settle(game, chosen) {
  const p = game.puzzle;
  const sum = chosen ? sumOf(chosen.map((j) => p.planks[j])) : null;
  const correct = Boolean(sum) && keyOf(sum) === keyOf(p.target);
  const left = SCHEDULE.revealMs / 1000;
  if (correct) {
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const mult = multiplierFor(game.streak);
    const points = perHit(p.level) * mult;
    game.score += points;
    game.hits += 1;
    game.round.hits += 1;
    game.reveal = { chosen, sum, correct: true, left };
    return { type: 'hit', points, mult, streak: game.streak };
  }
  game.streak = 0;
  game.round.faults += 1;
  if (chosen === null) game.timeouts += 1; else game.wrong += 1;
  loseLife(game);
  const side = chosen === null ? null : sizeOf(sum) < sizeOf(p.target) ? 'short' : 'long';
  game.reveal = { chosen, sum, correct: false, side, left };
  return { type: chosen === null ? 'timeout' : 'wrong', side };
}

/** Poser la planche `index` sur le vide — ou la reprendre si elle y est. La `k`-ième posée, le pont est jugé. */
export function toggle(game, index) {
  if (game.status !== 'playing' || game.reveal) return null;
  const p = game.puzzle;
  if (!Number.isInteger(index) || index < 0 || index >= p.planks.length) return null;
  const at = game.chosen.indexOf(index);
  if (at >= 0) {
    game.chosen = game.chosen.filter((j) => j !== index);
    return { type: 'lift', index };
  }
  game.chosen = [...game.chosen, index];
  if (game.chosen.length < p.k) return { type: 'lay', index };
  return settle(game, game.chosen);
}

function next(game, events) {
  const per = SCHEDULE.puzzlesPerRound;
  game.i += 1;
  game.t = 0;
  game.reveal = null;
  game.chosen = [];
  if (game.i % per === 0) {
    const level = game.puzzle.level;
    const perfect = game.round.faults === 0 && game.round.hits === per;
    let bonus = 0;
    if (perfect) {
      bonus = SCHEDULE.bonusFactor * perHit(level);
      game.score += bonus;
      if (game.lives < LIVES) game.lives += 1;
    }
    const from = game.pos;
    const step = adaptStep(game.pos, { perfect, faults: game.round.faults }, game.prevBad, game.home);
    game.pos = step.pos;
    game.prevBad = step.bad;
    game.peak = Math.max(game.peak, game.pos);
    game.rounds += 1;
    game.round = { hits: 0, faults: 0 };
    if (step.change !== 'same') game.lastChange = { kind: step.change, level: levelOfPos(game.pos), sub: subOfPos(game.pos), id: game.rounds };
    events.push({ type: 'roundEnd', perfect, bonus, change: step.change, from, pos: game.pos });
  }
  if (game.lives <= 0) {
    game.status = 'over';
    events.push({ type: 'over' });
    return;
  }
  game.puzzle = makePuzzle(game.seed, game.i, { level: levelOfPos(game.pos), sub: subOfPos(game.pos) });
  events.push({ type: 'puzzle', i: game.i, level: game.puzzle.level, sub: game.puzzle.sub });
}

/** La manche d'échauffement : on peut se tromper sans perdre de bouclier. */
export const isWarmingUp = (game) => game.warmup && game.i < SCHEDULE.puzzlesPerRound;

export function step(game, dt) {
  const events = [];
  if (game.status !== 'playing') return events;
  if (game.reveal) {
    game.reveal.left -= dt;
    if (game.reveal.left <= 0) next(game, events);
    return events;
  }
  game.t += dt;
  if (game.autopilot) {
    // La démonstration : elle pose les bonnes planches, une à une.
    const want = game.puzzle.solution[game.chosen.length];
    if (game.t > 1 + game.chosen.length * 0.7) events.push(toggle(game, want));
    return events;
  }
  if (game.t >= timeLimit(game.i)) events.push(settle(game, null));
  return events;
}

/** Ce que la page envoie au serveur et montre à la fin. */
export function resultOf(game) {
  return {
    score: game.score,
    hits: game.hits,
    wrong: game.wrong + game.timeouts,
    bestStreak: game.bestStreak,
    puzzles: game.i,
    round: game.rounds,
    start: game.start,
    position: game.pos,
    peak: game.peak,
    level: levelOfPos(game.pos),
    sub: subOfPos(game.pos),
    accuracy: game.hits + game.wrong + game.timeouts > 0 ? game.hits / (game.hits + game.wrong + game.timeouts) : null,
  };
}
