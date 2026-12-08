/**
 * THE SCENE KIND `percent` — ITS PURE PART (tested by `percent.test.js`). A PRINTING MACHINE that enlarges or reduces
 * a poster by a percentage: a poster of x cm goes in, the machine prints it t % wider (t > 0) or narrower (t < 0) —
 * which is multiplying its width by 1 + t/100. Everything is counted in HUNDREDTHS (`c = 100 + t` is the multiplier
 * 1 + t/100), so no number here is rounded by the machine.
 *
 * A place of kind `percent` (`place.scene`):
 *   { kind: 'percent', machine: { t }, host?, goals: [GOAL, …] }        t: a whole percentage, not 0, −90 … 200
 * GOALS, played in order:
 *   { kind: 'try', need: 3, start?: 50 }       he chooses the width of the poster he feeds the machine (its label says
 *       « + 20 % ») and prints: the poster comes out, its ruler counts; each print is a row of his table.
 *   { kind: 'coef', at?: 60 }                  « this machine multiplies the width by … »: he sets HIS multiplier; the
 *       test prints a poster of `at` cm and lays HIS multiplication over it. The same machine after a miss.
 *   { kind: 'coef', pool: [[t, at], …], need?, once? }   another machine each time, its label shown: the multiplier of
 *       « + 8 % », of « − 35 % ». After a miss ANOTHER machine comes.
 *   { kind: 'result', pool: [[t, x], …], need?, once? }  he announces the width that comes out of a machine « t % »
 *       fed with x cm (data: a whole number of cm). HIS GESTURE IS ON THE POSTER: the outline of the outgoing poster
 *       hangs on the wall, its right edge on the wall's ruler (`widthAt`); he pulls that edge, or moves it by 1 cm
 *       with ← →, or types the number. The machine then prints the real poster over HIS outline; a miss says what HIS
 *       width means (`hisCoefOf`: the multiplication it would be) — never the width that comes out.
 *   { kind: 'label', pool: [[c], …], need?, once? }      A MACHINE WITHOUT ITS LABEL: its screen shows its multiplier
 *       (« × 1,35 », c = 135); he announces whether the poster grows or shrinks, and by which percentage. The test
 *       prints a poster of 100 cm.
 * `once: true`: ONE launch; `evidence(nums)` then builds the claim of that first try.
 * `checkPercent(spec)` THROWS on data the scene cannot play.
 */
import { frTex } from '../../numberGallery/rules';

const NB = ' ';
const NN = ' ';

export const HANDLES = { try: ['x'], coef: ['c'], result: ['y'], label: ['dir', 't'] };
/** The widest print the wall holds (cm): the wall's ruler goes from 0 to WALL. */
export const WALL = 180;
/** What he can set: a width fed (cm), a multiplier in hundredths, a width announced (cm, on the wall), a percentage. */
export const LIMIT = { x: 150, c: 300, y: WALL, t: 100, dir: 2 };
/** The widest poster he feeds (cm). */
const WIDEST = LIMIT.x;

/** The multiplier of an evolution of t %, in hundredths. */
export const coefOf = (t) => 100 + t;
/** What a multiplier of c hundredths makes of x. */
export const outOf = (x, c) => Math.round(x * c) / 100;
/** A multiplier written as a decimal number. */
export const coefTex = (c) => frTex(c / 100);
/** « + 20 % », « − 35 % ». */
export const labelTex = (t) => `${t > 0 ? '+' : '-'}\\,${Math.abs(t)}\\,\\%`;
const cm = (v) => `$${frTex(v)}$${NB}cm`;

/** The machine in play: its percentage (signed). */
export function machineOf(S, G, nums) {
  if (G?.kind === 'label') return nums[0] - 100;
  if ((G?.kind === 'coef' || G?.kind === 'result') && G.pool) return nums[0];
  return S.machine.t;
}

/** His handles when a question is dealt: an announced outline starts as wide as the poster fed (`nums[1]`). */
export function startHis(G, nums = []) {
  if (G.kind === 'try') return { x: G.start ?? 50 };
  if (G.kind === 'coef') return { c: 100 };
  if (G.kind === 'result') return { y: nums[1] ?? 50 };
  return { dir: 0, t: 0 };
}
export function setHandle(his, name, v) {
  const lo = name === 'x' ? 10 : name === 'c' || name === 'dir' || name === 'y' ? 1 : 0;
  const next = Math.max(lo, Math.min(LIMIT[name], Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}

/**
 * TYPING A MULTIPLIER, digit by digit, the way it is written (the keyboard has no comma): the first digit is its
 * units, the next two its hundredths — « 1 », « 0 », « 8 » is 1,08; « 0 », « 8 » is 0,8; « 1 », « 2 » is 1,2. A fourth
 * digit starts another number. `typed`: the digits typed so far; ⌫ takes the last one away (from the number shown when
 * nothing was typed yet). Returns the digits typed.
 */
export function typeCoef(typed, key, digit, now) {
  if (key === 'digit') return typed.length >= 3 ? String(digit) : `${typed}${digit}`;
  const shown = typed || String(now).padStart(3, '0').replace(/0+$/, '');
  return shown.slice(0, -1);
}
/** The multiplier, in hundredths, that the digits typed write. */
export const coefTyped = (typed) => Number(typed.padEnd(3, '0'));

/**
 * THE EDGE OF HIS OUTLINE on the wall's ruler: the width (whole cm, 1 … WALL) his hand points at, `dx` screen units
 * right of the ruler's 0, `px` screen units per cm.
 */
export const widthAt = (dx, px) => Math.max(1, Math.min(WALL, Math.round(dx / px)));

/**
 * WHAT HIS ANNOUNCED WIDTH MEANS: the number the poster fed would be multiplied by — `{ tex, exact }`, exact when it is
 * written with at most four decimals, else rounded to four (« environ »).
 */
export function hisCoefOf(x, y) {
  const exact = (y * 10000) % x === 0;
  return { tex: frTex(Math.round((y * 10000) / x) / 10000), exact };
}

/** What a launch plays: `{ ok, x, y, part? }` — the poster fed, what the machine prints, and HIS number beside it. */
export function outcomeOf(G, t, nums, his) {
  const c = coefOf(t);
  if (G.kind === 'try') return { ok: true, x: his.x, y: outOf(his.x, c) };
  if (G.kind === 'coef') {
    const x = G.pool ? nums[1] : (G.at ?? 60);
    const ok = his.c === c;
    return { ok, x, y: outOf(x, c), part: ok ? null : { his: outOf(x, his.c) } };
  }
  if (G.kind === 'result') {
    const y = outOf(nums[1], c);
    return { ok: his.y === y, x: nums[1], y, part: his.y === y ? null : { his: his.y } };
  }
  const mine = his.dir === 1 ? his.t : -his.t;
  return { ok: mine === t, x: 100, y: outOf(100, c), part: mine === t ? null : { his: outOf(100, coefOf(mine)) } };
}

/**
 * THE WIDTH OF THE POSTER THAT COMES OUT, as it is DRAWN: the machine's print — except after a WRONG announcement
 * (`result`), where the machine tries to print at HIS width and refuses it: what is drawn is his multiplication, never
 * the width he was asked (owner: a wrong try never shows the right answer, even on a ruler).
 */
export const drawnOf = (G, o, his) => (G.kind === 'result' && !o.ok ? his.y : o.y);

/** « Démo ▸ »: the handles that win the goal. */
export function winOf(G, t, nums, tried = []) {
  if (G.kind === 'try') return { x: [50, 80, 100, 20, 150, 30, 120].find((x) => !tried.includes(x)) ?? 60 };
  if (G.kind === 'coef') return { c: coefOf(t) };
  if (G.kind === 'result') return { y: outOf(nums[1], coefOf(t)) };
  return { dir: t > 0 ? 1 : 2, t: Math.abs(t) };
}

/** The formula line, on top: what the machine does, with HIS numbers. */
export function askTex(G, t, nums, his) {
  if (G.kind === 'try') return `${labelTex(t)} \\;:\\quad ${frTex(his.x)} \\longmapsto \\;?`;
  if (G.kind === 'coef') return `${labelTex(t)} \\;:\\quad x \\longmapsto ${coefTex(his.c)}\\,x\\;?`;
  if (G.kind === 'result') return `${labelTex(t)} \\;:\\quad ${frTex(nums[1])} \\longmapsto ${frTex(his.y)}\\;?`;
  const sign = his.dir === 1 ? '+' : his.dir === 2 ? '-' : '\\pm';
  return `\\times\\,${coefTex(nums[0])} \\;:\\quad ${sign}\\,${his.t ? his.t : '\\,?\\,'}\\,\\%\\;?`;
}
/** The formula line once a launch has been played to its end (null: it stays as it was). */
export function holdTex(G, t, o) {
  if (G.kind === 'try') return `${labelTex(t)} \\;:\\quad ${frTex(o.x)} \\longmapsto ${frTex(o.y)}`;
  if (!o.ok) return null;
  if (G.kind === 'label') return `\\times\\,${coefTex(coefOf(t))} \\;:\\quad ${labelTex(t)}`;
  // his announcement printed: HIS multiplication, the width fed times the machine's number
  if (G.kind === 'result')
    return `${labelTex(t)} \\;:\\quad ${frTex(o.x)} \\times ${coefTex(coefOf(t))} = ${frTex(o.y)}`;
  return `${labelTex(t)} \\;:\\quad x \\longmapsto ${coefTex(coefOf(t))}\\,x`;
}

/** What Zéro says after a launch. Never the multiplier or the percentage of a question he missed. */
export function runWords(G, t, o, his) {
  if (G.kind === 'try') return `L’affiche de ${cm(o.x)} sort à ${cm(o.y)}.`;
  if (G.kind === 'coef')
    return o.ok
      ? `$${frTex(o.x)} \\times ${coefTex(his.c)} = ${frTex(o.y)}$${NB}: ta multiplication donne exactement l’affiche de la machine${NN}!`
      : `La machine imprime ${cm(o.y)}${NN}; ta multiplication donne ${cm(o.part.his)}.`;
  if (G.kind === 'result') {
    if (o.ok) return `La machine imprime ${cm(o.y)}${NB}: exactement ce que tu annonçais${NN}!`;
    // what HIS width means — never the width that comes out, never the machine's multiplier
    const mine = hisCoefOf(o.x, his.y);
    return `Tu annonces ${cm(his.y)}${NB}: ce serait multiplier ${cm(o.x)} par ${mine.exact ? '' : 'environ '}$${mine.tex}$. La machine «${NB}$${labelTex(t)}$${NB}» ne multiplie pas par ce nombre.`;
  }
  return o.ok
    ? `De ${cm(100)} à ${cm(o.y)}${NB}: c’est bien ${t > 0 ? 'une augmentation' : 'une diminution'} de $${Math.abs(t)}\\,\\%$${NN}!`
    : `L’affiche de ${cm(100)} sort à ${cm(o.y)}${NN}; avec ton annonce, elle ferait ${cm(o.part.his)}.`;
}

/** His prints, in order of the width fed (one row per width, the last 7). */
export function addRow(rows, x, y) {
  const next = [...rows.filter((r) => r.x !== x), { x, y }].sort((p, q) => p.x - q.x);
  return next.length > 7 ? next.slice(next.length - 7) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`percent: ${why}`);
};
const percentage = (t) => Number.isInteger(t) && t !== 0 && t >= -90 && t <= 200;

/** THROWS on data the scene cannot play. Returns the spec with its defaults. */
export function checkPercent(spec) {
  if (!percentage(spec?.machine?.t)) fail(`a machine with a whole percentage, not 0 (${spec?.machine?.t})`);
  if (!spec.goals?.length) fail('a machine has goals');
  const S = { host: 'L’imprimeur', ...spec };
  S.goals.forEach((G, g) => {
    if (!HANDLES[G.kind]) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.kind === 'try') {
      if (G.once || G.pool) fail(`goal ${g}: a « try » goal seals nothing and deals nothing`);
      if (outOf(WIDEST, coefOf(S.machine.t)) > WALL) fail(`goal ${g}: the widest print leaves the wall`);
      return;
    }
    if (!G.pool && G.kind !== 'coef') fail(`goal ${g}: a pool`);
    if (G.once && (G.pool?.length ?? 0) < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (!G.pool) {
      const at = G.at ?? 60;
      if (at < 10 || outOf(at, coefOf(S.machine.t)) > WALL) fail(`goal ${g}: a test print on the wall`);
      return;
    }
    G.pool.forEach((n) => {
      if (G.kind === 'label') {
        const c = n[0];
        if (n.length !== 1 || !percentage(c - 100) || c - 100 > 100)
          fail(`goal ${g}: a multiplier in hundredths (${n})`);
        return;
      }
      const [t, x] = n;
      if (n.length !== 2 || !percentage(t) || !Number.isInteger(x) || x < 10 || x > WIDEST)
        fail(`goal ${g}: [t, x] (${n})`);
      const y = outOf(x, coefOf(t));
      if (y > WALL) fail(`goal ${g}: the print leaves the wall (${n} → ${y})`);
      if (G.kind === 'result' && !Number.isInteger(y)) fail(`goal ${g}: a whole width to announce (${n} → ${y})`);
    });
  });
  return S;
}
