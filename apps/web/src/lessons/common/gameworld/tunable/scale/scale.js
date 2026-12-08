/**
 * THE SCENE KIND `scale` — « La balance du marché » — ITS PURE PART (no React, tested in `scale.test.js`).
 *
 * A market stall and its two-pan balance. On each pan: SACKS that all weigh the same unknown weight x, and a brass
 * WEIGHT of so many kilograms. The balance in equilibrium IS the equation `a·x + b = c·x + d`.
 *
 *   spec = { kind: 'scale', unit?: 'kg', seller?: 'Le marchand', goals: [GOAL, …] }
 *   GOAL = { kind: 'even' | 'solve' | 'check', pool: [NUMS, …], need?, battery?, once?, intro?, again?,
 *            ask?(nums) → sentence, evidence?(nums) → claim builder }
 *     even   NUMS = [a, b, c, d, ds, dk]: the seller has taken ds sacks and dk kg off the LEFT pan and holds the beam.
 *            He takes what he chooses off the RIGHT pan; the launch lets the beam go: level, or it tips.
 *     solve  NUMS = [a, b, c, d]: he takes the same sacks and the same kilograms off BOTH pans (the equation on the
 *            formula line gets simpler under his hand), announces the weight of ONE sack; the launch weighs one sack
 *            against HIS kilograms.
 *     check  NUMS = [a, b, c, d, n]: a customer says « un sac pèse n kg ». He announces what each pan then carries;
 *            the launch puts n kg in every sack and the two pans show their kilograms.
 *     once   one launch, on numbers he cannot guess.
 * A wrong announcement is RUN: the world shows what HIS numbers do — never the number that was right — then deals
 * other numbers.
 */
import { frTex } from '../../numberGallery/rules';
import { calcTex, exprTex } from '../lock/lock';
import { unguessable } from '../rules';

const NB = ' ';
const NN = ' ';

/** What he can announce: the weight of a sack, the kilograms of a pan. */
const LIMIT = { x: 99, total: 999 };

/** The integer weight of one sack that keeps `[a, b, c, d]` in equilibrium (null: none, or not a whole number). */
export function sackOf([a, b, c, d]) {
  if (a === c) return null;
  const x = (d - b) / (a - c);
  return Number.isInteger(x) ? x : null;
}

/** What a pan `[sacks, kg]` carries when a sack weighs x. */
export const loadOf = ([s, k], x) => s * x + k;
const leftPan = ([a, b]) => [a, b];
const rightPan = ([, , c, d]) => [c, d];

/** His handles, per kind of goal, in reading order. */
export const HANDLES = { even: ['sacs', 'kg'], solve: ['sacs', 'kg', 'x'], check: ['left', 'right'] };

/** The most he can take: `even` off the right pan only; `solve` off both pans, so what the lighter-loaded one has. */
export function limitsOf(kind, nums) {
  const [a, b, c, d] = nums;
  if (kind === 'even') return { sacs: c, kg: d };
  if (kind === 'solve') return { sacs: Math.min(a, c), kg: Math.min(b, d), x: LIMIT.x };
  return { left: LIMIT.total, right: LIMIT.total };
}

/** His handles when a goal opens: nothing taken, nothing announced. */
export const startHis = (kind) => Object.fromEntries(HANDLES[kind].map((h) => [h, 0]));

/** One handle changed, kept inside its limits. */
export function setHandle(his, name, v, limits) {
  if (!(name in his)) return his;
  const n = Math.max(0, Math.min(limits[name], Math.round(v)));
  return n === his[name] ? his : { ...his, [name]: n };
}

/**
 * The two pans as they are WHILE HE SETS his handles: `[[sacks, kg], [sacks, kg]]`.
 * `even`: the seller's hand has already been on the left one. `solve`: his gesture is on both. `check`: untouched.
 */
export function pansOf(kind, nums, his) {
  const [a, b, c, d] = nums;
  if (kind === 'even') {
    return [
      [a - nums[4], b - nums[5]],
      [c - his.sacs, d - his.kg],
    ];
  }
  if (kind === 'solve') {
    return [
      [a - his.sacs, b - his.kg],
      [c - his.sacs, d - his.kg],
    ];
  }
  return [
    [a, b],
    [c, d],
  ];
}

/** What has been taken off each pan and lies on the table: `[[sacks, kg], [sacks, kg]]`. */
export function takenOf(kind, nums, his) {
  if (kind === 'even') {
    return [
      [nums[4], nums[5]],
      [his.sacs, his.kg],
    ];
  }
  if (kind === 'solve') {
    return [
      [his.sacs, his.kg],
      [his.sacs, his.kg],
    ];
  }
  return [
    [0, 0],
    [0, 0],
  ];
}

/** The formula line while he sets his handles: what the pans say — asked, never answered. */
export function askTex(kind, nums, his) {
  const [L, R] = pansOf(kind, nums, his);
  if (kind === 'even') return `${exprTex(L)} \\;\\overset{?}{=}\\; ${exprTex(R)}`;
  if (kind === 'solve') return `${exprTex(L)} = ${exprTex(R)} \\quad \\text{pour } x = ${frTex(his.x)}${NN}?`;
  return `${exprTex(L)} = ${exprTex(R)} \\quad \\text{pour } x = ${frTex(nums[4])}${NN}?`;
}

/**
 * THE LAUNCH: what the world does with HIS numbers.
 *   → { ok, lean, left, right, … }   `lean`: 1 the left pan goes down, −1 the right one, 0 level;
 *                                     `left`, `right`: the kilograms each pan carries in the weighing.
 */
export function outcomeOf(kind, nums, his) {
  const [a, b, c, d] = nums;
  if (kind === 'even') {
    const x = sackOf(nums);
    const [L, R] = pansOf(kind, nums, his);
    const left = loadOf(L, x);
    const right = loadOf(R, x);
    return { ok: left === right, lean: Math.sign(left - right), left, right };
  }
  if (kind === 'solve') {
    const x = sackOf(nums);
    return { ok: his.x === x, lean: Math.sign(x - his.x), left: x, right: his.x };
  }
  const n = nums[4];
  const left = a * n + b;
  const right = c * n + d;
  const part = his.left !== left ? 'left' : his.right !== right ? 'right' : null;
  return { ok: part === null, lean: Math.sign(left - right), left, right, part, same: left === right };
}

/** The formula line at the hold of a `check` run: each member computed at the customer's number. */
export const checkTex = (nums) => `${calcTex(leftPan(nums), nums[4])} \\qquad ${calcTex(rightPan(nums), nums[4])}`;

const kg = (n, unit) => `$${frTex(n)}$${NB}${unit}`;

/** What Zéro says after a launch — only what the balance shows with HIS numbers. */
export function runWords(kind, nums, his, unit = 'kg') {
  const o = outcomeOf(kind, nums, his);
  if (kind === 'even') {
    return o.ok
      ? `La balance reste en équilibre${NB}: les deux plateaux ont perdu le même poids.`
      : `La balance penche${NB}: les deux plateaux n’ont pas perdu le même poids.`;
  }
  if (kind === 'solve') {
    return o.ok
      ? `Un sac d’un côté, ${kg(his.x, unit)} de l’autre${NB}: la balance est en équilibre. Un sac pèse ${kg(his.x, unit)}${NN}!`
      : `Un sac d’un côté, ${kg(his.x, unit)} de l’autre${NB}: la balance penche. Un sac ne pèse pas ${kg(his.x, unit)}.`;
  }
  const n = nums[4];
  if (o.part) {
    const where = o.part === 'left' ? 'le plateau de gauche' : 'le plateau de droite';
    return `Avec ${kg(n, unit)} par sac, ${where} porte ${kg(o[o.part], unit)}${NN}; tu annonçais ${kg(his[o.part], unit)}.`;
  }
  return o.same
    ? `${kg(o.left, unit)} des deux côtés${NB}: $x = ${frTex(n)}$ est bien la solution.`
    : `${kg(o.left, unit)} à gauche, ${kg(o.right, unit)} à droite${NB}: $x = ${frTex(n)}$ n’est pas la solution.`;
}

/** « Démo ▸ »: the handles that win the goal. */
export function winOf(kind, nums) {
  const [a, b, c, d] = nums;
  if (kind === 'even') return { sacs: nums[4], kg: nums[5] };
  if (kind === 'solve') return { sacs: Math.min(a, c), kg: Math.min(b, d), x: sackOf(nums) };
  return { left: a * nums[4] + b, right: c * nums[4] + d };
}

export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`scale: ${why}`);
};

/** THROWS on data the scene cannot play. Returns the spec with its defaults. */
export function checkScale(spec) {
  if (!spec?.goals?.length) fail('a scale has goals');
  spec.goals.forEach((G, g) => {
    if (!HANDLES[G.kind]) fail(`goal ${g}: kind « ${G.kind} »`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    const size = { even: 6, solve: 4, check: 5 }[G.kind];
    G.pool.forEach((n) => {
      if (n.length !== size || !n.every(Number.isInteger)) fail(`goal ${g}: ${size} integers (${n})`);
      const [a, b, c, d] = n;
      if ([a, b, c, d].some((v) => v < 0)) fail(`goal ${g}: nothing negative on a pan (${n})`);
      if (a > 10 || c > 10) fail(`goal ${g}: ten sacks at most on a pan (${n})`);
      if (G.kind === 'check') {
        const o = outcomeOf('check', n, { left: -1, right: -1 });
        if (n[4] < 0 || o.left > LIMIT.total || o.right > LIMIT.total)
          fail(`goal ${g}: kilograms he can announce (${n})`);
        if (G.once && !unguessable(o.left, { min: 10 })) fail(`goal ${g}: one-launch kilograms nobody guesses (${n})`);
        return;
      }
      const x = sackOf(n);
      if (x == null || x <= 0 || x > LIMIT.x) fail(`goal ${g}: a sack weighs a whole number of kilograms (${n})`);
      if (G.kind === 'even') {
        const [, , , , ds, dk] = n;
        if (ds < 0 || dk < 0 || ds + dk === 0) fail(`goal ${g}: the seller takes something (${n})`);
        if (ds > a || dk > b || ds > c || dk > d) fail(`goal ${g}: what the seller takes is on both pans (${n})`);
        return;
      }
      if (G.once && !unguessable(x, { min: 10 })) fail(`goal ${g}: a one-launch weight nobody guesses (${n} → ${x})`);
    });
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
  });
  return { unit: 'kg', seller: 'Le marchand', ...spec };
}
