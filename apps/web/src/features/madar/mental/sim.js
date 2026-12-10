/**
 * « Calcul mental » — la simulation (pure : aucun DOM, aucune horloge).
 *
 * LA COURSE DE FUSÉES. Un calcul s'affiche en haut ; trois portes arrivent sur la fusée de Zéro, chacune avec une
 * réponse. L'élève MONTE ou DESCEND la fusée (`steer`, `aim`) pour la mettre dans le couloir de la bonne réponse ;
 * les portes l'atteignent au bout de `timeLimit(i)` — ou tout de suite s'il FONCE (`boost`) : le temps gagné est le
 * bonus de vitesse.
 *
 *   la bonne porte     +points (ceux du niveau × multiplicateur ≤ ×4) + bonus de vitesse
 *   une autre porte    −1 bouclier, la série retombe
 *
 * Toutes les `problemsPerRound` réponses la manche se clôt : parfaite → +bonus, un bouclier rendu, un sous-niveau
 * plus haut ; deux fautes → plus bas (sniper/adapt.js). Plus de bouclier : fin, sans reprise (le jeu est gratuit).
 *
 *   step(game, dt) → événements   (problem, hit, wrong, steer, roundEnd, over)
 *   steer(game, ±1) · aim(game, couloir) · boost(game) → événement | null
 */
import { makeProblem } from './levels';
import { LANES, LIVES, PLANET_EVERY, SCHEDULE, STREAK_STEP, timeLimit } from './constants';
import { perHit } from '../sniper/constants';
import { clampPos, levelOfPos, subOfPos } from '../sniper/levels';
import { adaptStep, warmStart } from '../sniper/adapt';

export const multiplierFor = (streak) => Math.min(SCHEDULE.maxMultiplier, 1 + Math.floor(streak / STREAK_STEP));

/**
 * `start` = la position de l'élève (`home`). Avec `warmup` (le défaut), la
 * partie commence deux niveaux plus bas et ses cinq premières
 * réponses ne coûtent aucun bouclier : on gagne d'abord (sniper/adapt.js).
 */
export function createMental(seed, { start = 0, autopilot = false, warmup = true } = {}) {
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
    // Le couloir de la fusée (0 en haut … LANES − 1 en bas) : elle y reste d'un calcul à l'autre.
    lane: Math.floor(LANES / 2),
    feedback: null,
    lastChange: null,
  };
  game.problem = makeProblem(game.seed, 0, { level: levelOfPos(pos), sub: subOfPos(pos) });
  return game;
}

export const timeLeft = (game) => Math.max(0, timeLimit(game.i) - game.t);

/** La fusée passe la porte de son couloir : la réponse qu'elle porte est la sienne. */
function cross(game) {
  const p = game.problem;
  const lane = game.lane;
  const correct = lane === p.correct;
  if (correct) {
    game.streak += 1;
    game.bestStreak = Math.max(game.bestStreak, game.streak);
    const mult = multiplierFor(game.streak);
    const speed = Math.floor(perHit(p.level) * SCHEDULE.speedFactor * (timeLeft(game) / timeLimit(game.i)));
    const points = perHit(p.level) * mult + speed;
    game.score += points;
    game.hits += 1;
    game.round.hits += 1;
    game.feedback = { correct: true, lane, left: SCHEDULE.feedbackMs / 1000, total: SCHEDULE.feedbackMs / 1000, points, speed };
    const event = { type: 'hit', points, mult, speed, streak: game.streak };
    if (game.hits % PLANET_EVERY === 0) event.planet = game.hits / PLANET_EVERY;
    return event;
  }
  game.streak = 0;
  game.round.faults += 1;
  game.wrong += 1;
  if (!game.autopilot && !isWarmingUp(game)) game.lives -= 1;
  // Une faute cale la fusée un peu plus longtemps.
  const total = (SCHEDULE.feedbackMs / 1000) * 2;
  game.feedback = { correct: false, lane, left: total, total };
  return { type: 'wrong' };
}

/** Changer de couloir : `to` est un couloir (0 … LANES − 1). La fusée répond toujours, même pendant un passage. */
export function aim(game, to) {
  if (game.status !== 'playing') return null;
  const lane = Math.max(0, Math.min(LANES - 1, Math.round(to)));
  if (lane === game.lane) return null;
  game.lane = lane;
  return { type: 'steer', lane };
}

/** Monter (−1) ou descendre (+1) d'un couloir. */
export const steer = (game, dir) => aim(game, game.lane + Math.sign(dir));

/** Foncer : la fusée rejoint les portes tout de suite — le temps gagné est le bonus de vitesse. */
export function boost(game) {
  if (game.status !== 'playing' || game.feedback) return null;
  return cross(game);
}

function next(game, events) {
  const per = SCHEDULE.problemsPerRound;
  game.i += 1;
  game.t = 0;
  game.feedback = null;
  if (game.i % per === 0) {
    const level = game.problem.level;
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
  game.problem = makeProblem(game.seed, game.i, { level: levelOfPos(game.pos), sub: subOfPos(game.pos) });
  events.push({ type: 'problem', i: game.i });
}

/** La manche d'échauffement : on peut se tromper sans perdre de bouclier. */
export const isWarmingUp = (game) => game.warmup && game.i < SCHEDULE.problemsPerRound;

export function step(game, dt) {
  const events = [];
  if (game.status !== 'playing') return events;
  if (game.feedback) {
    game.feedback.left -= dt;
    if (game.feedback.left <= 0) next(game, events);
    return events;
  }
  game.t += dt;
  if (game.autopilot) {
    // La démonstration : elle vise le bon couloir, puis fonce.
    if (game.t > 0.7) events.push(aim(game, game.problem.correct));
    if (game.t > 1.5) events.push(boost(game));
    return events.filter(Boolean);
  }
  // Les portes arrivent à la fusée : elle passe celle de son couloir.
  if (game.t >= timeLimit(game.i)) events.push(cross(game));
  return events;
}

/** Ce que la page envoie au serveur et montre à la fin. */
export function resultOf(game) {
  const tries = game.hits + game.wrong + game.timeouts;
  return {
    score: game.score,
    hits: game.hits,
    wrong: game.wrong + game.timeouts,
    bestStreak: game.bestStreak,
    problems: game.i,
    round: game.rounds,
    start: game.start,
    position: game.pos,
    peak: game.peak,
    level: levelOfPos(game.pos),
    sub: subOfPos(game.pos),
    accuracy: tries > 0 ? game.hits / tries : null,
  };
}
