/**
 * THE SCENE KIND `lock` — « L’écluse » — ITS PURE PART (no React, tested in `lock.test.js`).
 *
 * A canal lock: TWO BASINS side by side, a gate between them, Zéro on his barge in the left one. Each basin's water
 * level is a first-degree expression of the time x (minutes): `a·x + b` — a tap fills it (a > 0), a sluice empties it
 * (a < 0). A REAL lock gate opens only when the water stands at the same level on both sides: the solution of
 * `a1·x + b1 = a2·x + b2` is the MOMENT the gate opens. He plants his FLAG on the clock line at the minute he
 * announces, launches, time runs, and at his flag time HOLDS: equal levels → the gate opens and the barge goes through;
 * else the gate stays shut, the two levels are shown — never the minute that was right — and NEW numbers are dealt.
 *
 *   spec  = { kind: 'lock', unit?: 'dm', keeper?: 'L’éclusier', goals: [GOAL, …] }
 *   GOAL  = { kind: 'try' | 'meet' | 'write', pool: [[a1, b1, a2, b2], …], need?, battery?, once?, span?, step?, until?,
 *             intro?, again?, ask?(nums) → sentence, evidence?(nums) → claim builder,
 *             values?(his) → what the claim builder reads of his four plates (default: the four) }
 *     try    FREE EXPLORATION (goal 0 only, one lock in its pool, no once, no evidence): the plates are written; he
 *            plants his flag on ANY minute and launches, `need` DIFFERENT minutes (default 3). Time runs to his flag and
 *            holds; the two levels are a new row of his table (`addTry`). No miss: nothing is asked, nothing is wrong. If
 *            his minute happens to be the meeting, the gate opens and the barge sails through — never required.
 *     meet   the two plates are written (the expressions): he plants the flag where the levels are equal.
 *     write  the keeper SAYS the two basins in words; the plates are his: he sets « a » and « b » of each (TRADUIRE).
 *            The launch runs `until` minutes: beside the water, a violet mark follows what HIS plates announce.
 *     once   one launch, on numbers he cannot guess (a meeting above 10 that is not a multiple of 5).
 */
import { frTex } from '../../numberGallery/rules';
import { unguessable } from '../rules';

const NB = ' ';
const NN = ' ';

/** The plates he sets in a `write` goal: the rise per minute and the level at the start. */
export const RANGE = { a: [-9, 9], b: [0, 60] };
/** The handles of a `write` goal, in reading order: left basin's a and b, right basin's a and b. */
export const PLATES = ['a1', 'b1', 'a2', 'b2'];

/** The level of a basin `[a, b]` after t minutes. */
export const levelOf = ([a, b], t) => a * t + b;
export const leftOf = ([a1, b1]) => [a1, b1];
export const rightOf = ([, , a2, b2]) => [a2, b2];

/** The minute the two levels are equal (null: never — same rise). */
export const meetOf = ([a1, b1, a2, b2]) => (a1 === a2 ? null : (b2 - b1) / (a1 - a2));

/** « 3x + 2 », « x + 10 », « −2x + 30 », « 12 » — an expression a·x + b as TeX. */
export function exprTex([a, b]) {
  if (a === 0) return frTex(b);
  const ax = a === 1 ? 'x' : a === -1 ? '-x' : `${frTex(a)}x`;
  if (b === 0) return ax;
  return `${ax} ${b > 0 ? '+' : '-'} ${frTex(Math.abs(b))}`;
}

/** « 3 × 4 + 2 = 14 » — the calculation of a level at t. */
export function calcTex([a, b], t) {
  const v = levelOf([a, b], t);
  const T = t < 0 ? `(${frTex(t)})` : frTex(t);
  if (a === 0) return frTex(b);
  const ax = a === 1 ? T : a === -1 ? `-${T}` : `${frTex(a)} \\times ${T}`;
  return `${b === 0 ? ax : `${ax} ${b > 0 ? '+' : '-'} ${frTex(Math.abs(b))}`} = ${frTex(v)}`;
}

/** The equation of the lock: « 3x + 2 = x + 10 ». */
export const equationTex = (nums) => `${exprTex(leftOf(nums))} = ${exprTex(rightOf(nums))}`;

/** The formula line while he sets his flag: the equation and HIS minute, asked — never a result. */
export const askTex = (nums, T) => `${equationTex(nums)} \\quad \\text{pour } x = ${frTex(T)}${NN}?`;

/** The formula line at his flag: both members computed at HIS minute. */
export const atTex = (nums, T) => `${calcTex(leftOf(nums), T)} \\qquad ${calcTex(rightOf(nums), T)}`;

/** What the world shows at minute T: the two levels, and whether they are the same. */
export function outcomeAt(nums, T) {
  const left = levelOf(leftOf(nums), T);
  const right = levelOf(rightOf(nums), T);
  return { left, right, same: Math.abs(left - right) < 1e-9, gap: Math.abs(left - right) };
}

const minutes = (t) => `$${frTex(t)}$${NB}min`;

/**
 * What Zéro says at his flag — only what the world shows at HIS minute; never the minute of the meeting.
 * Equal: the gate opens. Not equal: both levels, and which side is higher.
 */
export function runWords(nums, T, unit = 'dm') {
  const o = outcomeAt(nums, T);
  if (o.same) return `À ${minutes(T)}${NB}: $${frTex(o.left)}$${NB}${unit} des deux côtés. La porte s’ouvre${NN}!`;
  return `À ${minutes(T)}${NB}: $${frTex(o.left)}$${NB}${unit} à gauche, $${frTex(o.right)}$${NB}${unit} à droite. Les niveaux ne sont pas égaux${NB}: la porte reste fermée.`;
}

/**
 * A `write` goal: HIS plates `his = [a1, b1, a2, b2]` against the real basins, minute after minute up to `until`.
 * `part`: the first basin and minute where his mark leaves the water (null: his plates say what the water does).
 */
export function writeOutcome(nums, his, until = 4) {
  for (let t = 0; t <= until; t += 1) {
    for (const [side, real, mine] of [
      ['left', leftOf(nums), leftOf(his)],
      ['right', rightOf(nums), rightOf(his)],
    ]) {
      const w = levelOf(real, t);
      const m = levelOf(mine, t);
      if (m !== w) return { ok: false, part: { side, t, his: m, real: w } };
    }
  }
  return { ok: true, part: null };
}

/** What Zéro says after a `write` run: where HIS mark left the water — never the plate that was right. */
export function writeWords(out, unit = 'dm') {
  if (out.ok) return `Tes deux plaques disent exactement ce que fait l’eau${NB}: tu as traduit les deux bassins.`;
  const { side, t, his, real } = out.part;
  const where = side === 'left' ? 'À gauche' : 'À droite';
  const when = t === 0 ? 'au départ' : `à ${minutes(t)}`;
  return `${where}, ${when}${NB}: ta plaque annonce $${frTex(his)}$${NB}${unit}, l’eau est à $${frTex(real)}$${NB}${unit}. Ta plaque ne dit pas ce bassin.`;
}

/** The plates of a `write` goal when it opens: nothing said yet (« 1x + 0 » on both). */
export const startPlates = () => [1, 0, 1, 0];

/** One plate changed, kept inside its range. */
export function setPlate(his, name, v) {
  const i = PLATES.indexOf(name);
  if (i < 0) return his;
  const [lo, hi] = RANGE[name[0]];
  const n = Math.max(lo, Math.min(hi, Math.round(v)));
  return his.map((x, j) => (j === i ? n : x));
}

/** His flag when a goal opens: a third of the clock line, never on the meeting (it would be a free answer). */
export function startFlag(nums, span, step = 1) {
  const meet = meetOf(nums);
  let f = Math.max(step, Math.round(span / 3 / step) * step);
  if (meet != null && Math.abs(f - meet) < 1e-9) f += step;
  return Math.min(span, f);
}

/** The flag moved by `d` steps, kept on the clock line. */
export const nudgeFlag = (v, d, span, step = 1) =>
  Math.max(0, Math.min(span, Math.round((v + d * step) / step) * step));

/** The clock line of a goal: its own `span`, else far enough for every meeting of its pool (or its `until`). */
export function spanOf(goal) {
  if (goal.span) return goal.span;
  // a `write` goal runs `until` minutes: its clock line is that long
  if (goal.kind === 'write') return goal.until ?? 4;
  const far = Math.max(...goal.pool.map((n) => meetOf(n) ?? 0));
  return Math.max(8, Math.ceil((far * 1.35) / 2) * 2);
}

/** The highest level the basins reach on a goal's clock line: the top of the rulers. */
export function topOf(goal, span = spanOf(goal)) {
  const until = goal.kind === 'write' ? (goal.until ?? 4) : span;
  const top = Math.max(
    ...goal.pool.flatMap((n) => [
      levelOf(leftOf(n), 0),
      levelOf(rightOf(n), 0),
      levelOf(leftOf(n), until),
      levelOf(rightOf(n), until),
    ]),
  );
  return Math.max(10, Math.ceil((top * 1.1) / 5) * 5);
}

export const nextIndex = (pool, i) => (i + 1) % pool.length;

/** A `try` goal: his table of tries, one row per minute he ran, sorted by minute (a minute run twice is one row). */
export function addTry(rows, nums, T) {
  if (rows.some((r) => r.T === T)) return rows;
  const o = outcomeAt(nums, T);
  return [...rows, { T, left: o.left, right: o.right }].sort((a, b) => a.T - b.T);
}

/** What Zéro says when he launches a minute he has already run in a `try` goal (the run is not played again). */
export const triedWords = (T) => `Tu as déjà lancé la minute $${frTex(T)}$${NB}: plante ton drapeau sur une autre.`;

const fail = (why) => {
  throw new Error(`lock: ${why}`);
};

/** THROWS on data the scene cannot play. Returns the spec with its defaults. */
export function checkLock(spec) {
  if (!spec?.goals?.length) fail('a lock has goals');
  spec.goals.forEach((G, g) => {
    if (!['try', 'meet', 'write'].includes(G.kind)) fail(`goal ${g}: kind « ${G.kind} »`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    const span = spanOf(G);
    const step = G.step ?? 1;
    if (G.kind === 'try') {
      if (g !== 0) fail(`goal ${g}: a « try » goal opens the place (goal 0)`);
      if (G.once || G.evidence) fail(`goal ${g}: a « try » goal seals nothing (no once, no evidence)`);
      if (G.pool.length !== 1) fail(`goal ${g}: a « try » goal explores ONE lock`);
      if ((G.need ?? 3) > Math.floor(span / step) + 1) fail(`goal ${g}: as many different minutes as he must try`);
    }
    const until = G.until ?? 4;
    G.pool.forEach((n) => {
      if (n.length !== 4 || !n.every(Number.isInteger)) fail(`goal ${g}: [a1, b1, a2, b2] integers (${n})`);
      const [a1, b1, a2, b2] = n;
      if (b1 < 0 || b2 < 0) fail(`goal ${g}: a level is never negative at the start (${n})`);
      if (G.kind === 'write') {
        [a1, a2].forEach((a) => (a < RANGE.a[0] || a > RANGE.a[1]) && fail(`goal ${g}: a rise he can set (${n})`));
        [b1, b2].forEach((b) => b > RANGE.b[1] && fail(`goal ${g}: a start he can set (${n})`));
        if (a1 === a2 && b1 === b2) fail(`goal ${g}: two different basins (${n})`);
        for (let t = 0; t <= until; t += 1)
          if (levelOf([a1, b1], t) < 0 || levelOf([a2, b2], t) < 0) fail(`goal ${g}: a basin runs dry (${n})`);
        return;
      }
      const m = meetOf(n);
      if (m == null || m <= 0) fail(`goal ${g}: the levels meet after the start (${n})`);
      if (m > span) fail(`goal ${g}: the meeting is on the clock line (${n})`);
      if (Math.abs(m / step - Math.round(m / step)) > 1e-9)
        fail(`goal ${g}: the meeting is on a step of the flag (${n})`);
      for (const t of [0, span])
        if (levelOf([a1, b1], t) < 0 || levelOf([a2, b2], t) < 0) fail(`goal ${g}: a basin runs dry (${n})`);
      if (G.once && !unguessable(m, { min: 10 })) fail(`goal ${g}: a one-launch meeting nobody guesses (${n} → ${m})`);
    });
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
  });
  return { unit: 'dm', keeper: 'L’éclusier', ...spec };
}
