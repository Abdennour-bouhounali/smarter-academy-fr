/**
 * THE SCENE KIND `rhythm` — ITS PURE PART (tested by `rhythm.test.js`). Two or three RHYTHMS run along ONE clock: a bus
 * every 6 min and another every 10, two lighthouses, three keepers on duty. Each rhythm is a LANE of the scene with its
 * stops at its multiples; a vehicle runs it (it waits a beat at each stop, then drives to the next one, arriving exactly
 * on the next multiple). He plants a FLAG on the clock where he says they meet; « Lancer » runs time to his flag; there,
 * the pale GHOSTS of what he announced (every vehicle at a stop, together, at his flag) stand beside the real vehicles.
 * The other way round (`share`): two ribbons cut by one knife every d — his flag is the length of a piece.
 * The mathematics of the meetings are « L’atelier des rendez-vous »'s (`lessonlab/workbench/multipleAtelier.js`:
 * `lcm`, `gcd`, `clockOf`, `durationOf`, `tx` — imported, never rewritten).
 *
 * A place of kind `rhythm` (`place.scene`, the lesson's data):
 *   { kind: 'rhythm', setting: 'street' | 'coast' | 'station' | 'workshop' | 'park', sign: '…', who: { … },
 *     lanes: [{ name, look, every? }, …]   2 or 3 lanes; `look` the actor (bus, tram, beam, keeper);
 *                                           `every` how the lane says its period (« toutes les {n} min »)
 *     axis: { kind: 'clock', start: [8, 0] } | { kind: 'count', unit: 's' } | { kind: 'day' },
 *     span: 60,                             the clock's length (a goal may have its own)
 *     instruments: ['lists' | 'bricks' | 'words', …]   what he holds here (drawn in the frame's dock)
 *     goals: [GOAL, …] }
 * A GOAL — one at a time; `pool` = the numbers it deals, a NEW entry after every miss (never the same twice running):
 *   { kind: 'meet', pool: [[6, 10], …], need?: 1, battery, stops?: 'all' | 'passed', ask(nums) }
 *       his flag at the FIRST meeting (the smallest common multiple; on a `day` axis, day 1 + it)
 *   { kind: 'all', pool, count: 3, battery, ask }   `count` flags at the first `count` meetings
 *   { kind: 'set', pool: [[fixed, target], …], range: [lo, hi], battery, ask }   he sets the FIRST lane's period (its
 *       first stop dragged, ◂ ▸, ↑ ↓) so that both meet for the first time at the world's gold flag `target`
 *   { kind: 'once', pool, min?, ask, evidence?(nums) }   ONE launch, the clock jumps to his flag; every value must pass
 *       `rules.js › unguessable`; the first try of the place may count (`evidence(nums)` → the claim's builder)
 *   { kind: 'share', pool: [[A, B], …], battery, ask }   two ribbons of A and B, his flag = the length of a piece: the
 *       longest pieces that cut both without a rest (the greatest common divisor)
 * `checkRhythm(spec)` THROWS on data the scene cannot play.
 */
import { formatFr } from '@smarter-academy/core';
import { fr } from '../../kit/authoring/numbers';
import { clockOf, durationOf, gcd, lcm, tx } from '../../../lessonlab/workbench/multipleAtelier';
import { unguessable } from '../rules';

export { gcd, tx };
const NB = ' ';

/** The smallest common multiple of a list; the greatest common divisor of a list. */
export const lcmOf = (xs) => xs.reduce((m, x) => lcm(m, x), 1);
export const gcdOf = (xs) => xs.reduce((g, x) => gcd(g, x), 0);

// ───────────────────────── where a rhythm is ─────────────────────────

/** How long a vehicle waits at a stop, as a part of its period, before it drives to the next one. */
export const DWELL = 0.4;
const smooth = (u) => u * u * (3 - 2 * u);
/**
 * Where the vehicle of period p is at time t (in the clock's units): at its last stop while it waits, then driving,
 * arriving at the next stop exactly on the next multiple. So it is AT A STOP at t exactly when p divides t.
 */
export function posOf(p, t) {
  const k = Math.floor(t / p + 1e-9);
  const f = t / p - k;
  if (f <= DWELL) return k * p;
  return k * p + p * smooth((f - DWELL) / (1 - DWELL));
}
/** Is the vehicle of period p at a stop at the (whole) time t > 0? */
export const atStop = (p, t) => t > 0 && t % p === 0;
/** Its last stop at or before t. */
const lastStop = (p, t) => Math.floor(t / p + 1e-9) * p;
/** Its stops from p up to `upto`. */
export const stopsOf = (p, upto) =>
  Array.from({ length: Math.max(0, Math.floor(upto / p + 1e-9)) }, (_, i) => (i + 1) * p);

// ───────────────────────── the answers ─────────────────────────

/** The meeting a goal asks for, in the clock's time t (on a `day` axis day = t + 1). */
export function answerOf(goal, nums) {
  if (goal.kind === 'share') return gcdOf(nums);
  if (goal.kind === 'set') return nums[1];
  if (goal.kind === 'all') return stopsOf(lcmOf(nums), lcmOf(nums) * goal.count);
  return lcmOf(nums);
}
/** In a `set` goal: the periods he may set for lane 0 so that the first meeting with `fixed` is `target`. */
export const periodsFor = (fixed, target, [lo, hi]) =>
  Array.from({ length: hi - lo + 1 }, (_, i) => lo + i).filter((p) => lcm(p, fixed) === target);

/**
 * What the world shows at his flag T: `together` every vehicle at a stop at T; `first` and T the FIRST meeting.
 * `before` the meeting the run passed before T (or null) — never said to him: a wrong flag never shows the meeting.
 */
export function outcomeAt(periods, T) {
  const L = lcmOf(periods);
  const together = periods.every((p) => atStop(p, T));
  return { together, first: together && T === L, before: L < T ? L : null };
}
/** The share: what is left of each ribbon cut in pieces of d; `fits` both cut without a rest; `best` the longest. */
export function shareAt([A, B], d) {
  const ra = d > 0 ? A % d : A;
  const rb = d > 0 ? B % d : B;
  return { ra, rb, fits: d > 0 && ra === 0 && rb === 0, best: d === gcd(A, B) };
}

// ───────────────────────── the clock's words ─────────────────────────

/** A time of the clock as the place says it: « 8 h 24 », « 264 s », « jour 13 », « 36 cm ». */
export function labelOf(axis, t) {
  if (axis.kind === 'clock') return clockOf(axis.start, Math.round(t));
  if (axis.kind === 'day') return `jour ${formatFr(Math.round(t) + 1)}`;
  return `${formatFr(Math.round(t))}${axis.unit ? `${NB}${axis.unit}` : ''}`;
}
/** A short label for a tick of the line: « 8 h 30 », « 120 », « j. 13 ». */
export function tickOf(axis, t) {
  if (axis.kind === 'clock') return clockOf(axis.start, t);
  if (axis.kind === 'day') return `j.${NB}${formatFr(t + 1)}`;
  return formatFr(t);
}
/** A duration of the clock in words: « 24 min », « 4 min 24 s », « 12 jours ». */
export function lengthOf(axis, t) {
  if (axis.kind === 'clock') return `${formatFr(t)}${NB}min`;
  if (axis.kind === 'day') return `${formatFr(t)}${NB}jour${t > 1 ? 's' : ''}`;
  if (axis.unit === 's') return durationOf(t);
  return `${formatFr(t)}${axis.unit ? `${NB}${axis.unit}` : ''}`;
}
/** A graduation step that writes at most n labels on 0 … span. */
export function tickStep(span, n = 9) {
  for (const k of [1, 2, 5, 10, 15, 20, 30, 50, 60, 100, 120, 150, 200, 250, 300, 500, 1000])
    if (span / k <= n) return k;
  return 2000;
}

// ───────────────────────── the formula line ─────────────────────────

const sq = '\\square';
/**
 * Before the launch: « 6 × □ = 10 × □ ≟ 24 » — the equality he is trying, with HIS flag; nothing of the answer. On a day
 * axis (`o` = 1) the days are counted from day 1: « 1 + 2 × □ = 1 + 3 × □ ≟ 29 », the number on his flag.
 */
export function askTex(goal, nums, flag, o = 0) {
  if (goal.kind === 'share') {
    const d = flag;
    return `${tx(nums[0])} = ${tx(d)} \\times ${sq} \\qquad ${tx(nums[1])} = ${tx(d)} \\times ${sq}`;
  }
  const lhs = nums.map((p) => `${o ? '1 + ' : ''}${tx(p)} \\times ${sq}`).join(' = ');
  const flags = Array.isArray(flag) ? flag : [flag];
  return flags.map((T) => `${lhs} \\overset{?}{=} ${tx(T + o)}`).join(' \\quad ');
}
/** One rhythm at T: « 24 = 6 × 4 » at a stop, « 24 = 10 × 2 + 4 » on the road. */
const divTex = (p, T, o = 0) => {
  const q = Math.floor(T / p);
  const r = T - q * p;
  return `${tx(T + o)} = ${o ? '1 + ' : ''}${tx(p)} \\times ${q}${r ? ` + ${tx(r)}` : ''}`;
};
/** After the run, at his flag: what each rhythm did — a meeting « 30 = 6 × 5 = 10 × 3 », or each division. */
export function atTex(nums, T, o = 0) {
  const one = o ? '1 + ' : '';
  if (nums.every((p) => atStop(p, T)))
    return `${tx(T + o)} = ${nums.map((p) => `${one}${tx(p)} \\times ${T / p}`).join(' = ')}`;
  return nums.map((p) => divTex(p, T, o)).join(' \\qquad ');
}
/** After a share: « 36 = 12 × 3   48 = 12 × 4 », or with the rest. */
export const shareTex = ([A, B], d) => `${divTex(d, A)} \\qquad ${divTex(d, B)}`;

// ───────────────────────── the words of the world (neutral: what each did, never a verdict) ─────────────────────────

const passages = (n, word) => `${formatFr(n)} ${word}${n > 1 ? 's' : ''}`;
/**
 * What each lane did at his flag T, in the place's words: at a stop (« la ligne 1 est à l’arrêt, son 4e passage »), or
 * its last stop and still on the road (« la ligne 2 est passée à 8 h 20 et roule encore »). NEVER its next stop: that
 * would give the meeting away.
 */
function laneWords(lane, p, T, axis) {
  if (atStop(p, T)) return `${lane.name} ${lane.at ?? 'est à un arrêt'} (${passages(T / p, lane.word ?? 'passage')})`;
  const last = lastStop(p, T);
  if (last === 0)
    return `${lane.name} ${lane.none ?? `n’est pas encore revenu${lane.fem ? 'e' : ''} depuis le départ`}`;
  const when = `${axis.kind === 'day' ? 'le' : 'à'} ${labelOf(axis, last)}`;
  return `${lane.name} ${lane.past ?? `est passé${lane.fem ? 'e' : ''}`} ${when} et ${lane.on ?? 'roule encore'}`;
}
/** Zéro's sentence after a run to his flag. */
export function runWords({ lanes, periods, T, axis }) {
  const at = labelOf(axis, T);
  const o = outcomeAt(periods, T);
  if (o.first) {
    const each = lanes.map((l, i) => passages(T / periods[i], l.word ?? 'passage')).join(', ');
    return fr(`${cap(at)} : tous au rendez-vous, pour la première fois — ${each}.`);
  }
  if (o.together)
    return fr(
      `${cap(at)} : tous au rendez-vous. Mais ce n’est pas leur premier : ils s’étaient déjà retrouvés plus tôt.`,
    );
  return fr(`${cap(at)} : ${lanes.map((l, i) => laneWords(l, periods[i], T, axis)).join(' ; ')}.`);
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** Zéro's sentence after a share. */
export function shareWords([A, B], d, unit = 'cm') {
  const s = shareAt([A, B], d);
  const piece = (L, r) =>
    r
      ? `le ruban de ${formatFr(L)}${NB}${unit} garde un bout de ${formatFr(r)}${NB}${unit}`
      : `le ruban de ${formatFr(L)}${NB}${unit} tombe juste (${passages(L / d, 'morceau')})`;
  if (s.fits && s.best) return fr(`Des morceaux de ${formatFr(d)}${NB}${unit} : ${piece(A, 0)}, ${piece(B, 0)}.`);
  if (s.fits)
    return fr(
      `Des morceaux de ${formatFr(d)}${NB}${unit} : les deux rubans tombent juste. Mais on voulait les morceaux les plus longs possible.`,
    );
  return fr(`Des morceaux de ${formatFr(d)}${NB}${unit} : ${piece(A, s.ra)}, ${piece(B, s.rb)}.`);
}
/** The strip « Les mots » after a run: the sentence of the lesson, written from HIS run. */
export function stripWords({ lanes, periods, T, axis }) {
  const o = outcomeAt(periods, T);
  if (o.together)
    return [
      fr(
        `${cap(labelOf(axis, T))} : ${lanes.map((l, i) => `${l.name}, ${passages(T / periods[i], l.word ?? 'passage')}`).join(' ; ')}.`,
      ),
      fr(
        `$${tx(T)}$ est un multiple commun de ${periods.map((p) => `$${tx(p)}$`).join(' et de ')}${o.first ? ', le plus petit qui n’est pas $0$' : ''}.`,
      ),
    ];
  return periods
    .filter((p) => !atStop(p, T))
    .map((p) => fr(`$${tx(T)}$ n’est pas un multiple de $${tx(p)}$ : $${divTex(p, T)}$.`));
}

/** The strip « Les mots » after a share: d a common divisor of both, or the division that leaves a rest. */
export function shareStrip([A, B], d) {
  if (shareAt([A, B], d).fits) return [fr(`$${tx(d)}$ est un diviseur commun de $${tx(A)}$ et de $${tx(B)}$.`)];
  return [A, B].filter((L) => L % d).map((L) => fr(`$${tx(d)}$ ne divise pas $${tx(L)}$ : $${divTex(d, L)}$.`));
}

// ───────────────────────── dealing and the flag ─────────────────────────

/** The next entry of a pool after index i (a miss): the following one, round the pool. */
export const nextIndex = (pool, i) => (i + 1) % pool.length;
/**
 * Where his flags stand when a goal opens: on the first passages of the SLOWER rhythm (flag k on its passage k + 1) —
 * near the play, never on a meeting (it would be a free answer). A share: a third of the ruler, never the answer.
 */
export function startFlags(nums, count, wrong = [], span = Infinity) {
  const slow = Math.max(...nums);
  const out = [];
  let f = slow;
  while (out.length < count) {
    while (wrong.includes(f) || out.includes(f)) f += 1;
    out.push(Math.min(span, f));
    f += slow;
  }
  return out;
}
export function shareStart(span, best) {
  let f = Math.max(1, Math.round(span * 0.28));
  while (f === best) f += 1;
  return f;
}
/** A flag moved by d steps, kept on 0 … span (1 … span: a flag at 0 is the departure, not a meeting). */
export const nudgeFlag = (v, d, span) => Math.max(1, Math.min(span, Math.round(v + d)));

// ───────────────────────── the check of a place's data ─────────────────────────

const GOALS = ['meet', 'all', 'set', 'once', 'share'];
/** The span of a goal: its own or the place's. */
export const spanOf = (spec, goal) => goal.span ?? spec.span;
/** THROWS on data the scene cannot play; returns the spec. */
export function checkRhythm(spec) {
  const fail = (why) => {
    throw new Error(`tunable/rhythm: ${why}`);
  };
  if (!Array.isArray(spec?.lanes) || spec.lanes.length < 2 || spec.lanes.length > 3)
    fail('a rhythm place has 2 or 3 lanes');
  if (!['clock', 'count', 'day'].includes(spec.axis?.kind)) fail('an axis: clock, count or day');
  if (!Array.isArray(spec.goals) || !spec.goals.length) fail('a rhythm place has goals');
  spec.goals.forEach((g, i) => {
    const at = `goal ${i} (${g.kind})`;
    if (!GOALS.includes(g.kind)) fail(`${at}: unknown kind`);
    const span = spanOf(spec, g);
    if (!(Number.isInteger(span) && span >= 10)) fail(`${at}: a span`);
    if (g.kind !== 'once' && !(Number.isInteger(g.battery) && g.battery >= 1 && g.battery <= 8))
      fail(`${at}: a battery of 1 to 8 launches`);
    if (!Array.isArray(g.pool) || g.pool.length < 2) fail(`${at}: two entries at least in its pool, dealt anew`);
    const lanes = g.kind === 'share' ? 2 : spec.lanes.length;
    g.pool.forEach((nums) => {
      if (!Array.isArray(nums) || nums.length !== lanes || !nums.every((n) => Number.isInteger(n) && n >= 2))
        fail(`${at}: ${JSON.stringify(nums)} is ${lanes} whole numbers ≥ 2`);
      if (g.kind === 'set') {
        const [fixed, target] = nums;
        if (!periodsFor(fixed, target, g.range).length)
          fail(`${at}: no period of ${g.range} meets ${fixed} first at ${target}`);
        if (target > span) fail(`${at}: the target ${target} is on the clock`);
        return;
      }
      if (g.kind === 'share') {
        if (gcd(nums[0], nums[1]) < 2) fail(`${at}: ${nums} share a divisor ≥ 2`);
        if (Math.max(...nums) > span) fail(`${at}: both ribbons on the ruler`);
        return;
      }
      if (nums.some((a) => nums.some((b) => a !== b && b % a === 0))) fail(`${at}: ${nums}: no period divides another`);
      const A = answerOf(g, nums);
      const last = Array.isArray(A) ? A.at(-1) : A;
      if (last > span) fail(`${at}: ${nums} meet at ${last}, beyond the clock (${span})`);
      if (g.kind === 'once') {
        const shown = spec.axis.kind === 'day' ? A + 1 : A;
        if (!unguessable(shown, { min: g.min ?? 30 })) fail(`${at}: ${nums} → ${shown} could be guessed`);
      }
    });
    if (g.kind === 'all' && !(Number.isInteger(g.count) && g.count >= 2 && g.count <= 4)) fail(`${at}: 2 to 4 flags`);
  });
  return spec;
}
