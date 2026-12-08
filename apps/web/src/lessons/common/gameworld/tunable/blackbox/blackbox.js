/**
 * THE SCENE KIND `blackbox` — ITS PURE PART (tested by `blackbox.test.js`). « La boîte noire » (picture D of
 * `docs/reports/mockups/l-atelier-dans-le-monde-propositions.html`) built on the people and arches of `flow`
 * (`../flow/crowd.js`, `../flow/Figures.jsx`, `../flow/flow.js` for the twin's slots) and on the atelier « Le ticket à
 * l’envers » (`lessonlab/workbench/reverseAtelier.js`: the exact numbers, the pieces that undo a module, the tray, the
 * product — imported, never rewritten).
 *
 * A place of kind `blackbox` (`place.scene`):
 *   { kind: 'blackbox', machine: MACHINE, walker?: 'kid' | 'car', sign?, goals: [GOAL, …] }
 *   MACHINE = { name, mods: 'times:6|minus:4' | [[k, n], …], unitX, unitX1? (its singular), unitY, money?: true,
 *               whole?: true }   (a goal may carry its own). `whole`: the machine counts WHOLE things only (parties):
 *               a number that is not 0, 1, 2… is stopped at its entrance — it never goes through.
 * GOALS, played in order:
 *   { kind: 'box', probe: [lo, hi, step], start, crowd: [x, …], battery }
 *       THE SHUTTERED MACHINE: he chooses what to SEND (a probe walks through, its ticket prints on the roll), then
 *       builds HIS twin on the lane below; « Lancer la foule » sends a crowd in PAIRS through both lanes. All the same →
 *       the shutters lift. A pair that differs stops with its two tickets.
 *   { kind: 'back', targets: [y, …], battery, ask(y) }     THE LANE BACKWARDS: a person comes back with a ticket; he lays
 *       the pieces that undo the machine (the tray holds the opposites AND the modules themselves) in the order he
 *       thinks; the ticket walks back through HIS pieces, arrives as a number, which is sent FORWARD through the real
 *       machine: the same ticket → served. The equation writes itself from HIS pieces (`hisLines`).
 *   { kind: 'back', once: true, pool: [y, …], ask, evidence?(y) }   the same in ONE launch, a new ticket after a miss.
 *       On a `whole` machine a ticket may have NO antecedent (27 € at 6x − 4: 31/6 is no number of parties): the number
 *       his pieces found walks up to the entrance and is stopped there; served when his pieces were the right ones.
 *   { kind: 'back', judge: true, targets, spare: [y, y, …], need: 2, battery, ask }   (a `whole` machine) THE STAMP:
 *       before the launch he also says whether the ticket has « un antécédent » or « aucun antécédent » (two buttons
 *       dealt anew for each ticket, none chosen at first). Served: his pieces AND his stamp agree with what the world
 *       shows; after a miss ANOTHER ticket comes. Done after `need` tickets served, one of each sort at least.
 *   { kind: 'zero', product: { name, factors: [[a, b], [c, d]] }, range, battery }   TWO machines whose tickets are
 *       MULTIPLIED: a pair carrying the same x walks both lanes; at the exit the two tickets multiply; every x that
 *       makes 0 is pinned on the board. Done when every antecedent of 0 is found.
 *   { kind: 'zero', once: true, pool: [product, …], range, evidence?(product) }   two pairs, two numbers he sets, ONE
 *       launch: both must make 0.
 *   { kind: 'read', reads: [{ read, target }, …], spare: [...], need, battery }   A READING on the curve (« pour 19 €,
 *       environ 5 h »): he sets HIS till to the ticket the read number will give (the check by calculation), launches;
 *       the world shows the machine's ticket beside the price read on the curve.
 *   { kind: 'read', once: true, pool: [{ read, target }, …], evidence?(item) }   the same in ONE launch.
 *   `judge: true` on a `read` goal: THE STAMP — before the launch he also says whether the reading is « exacte » or
 *       « approchée »; the world then no longer says it for him. Served: his till AND his stamp are the machine's.
 *   `solved: true` on a `read` goal: the number was FOUND BY A CALCULATION (someone solved f(x) = b), not read on a
 *       curve: the card says « Trouvé par le calcul{' '}: pour 16 €, 2,5 litres » (no curve, no « environ »), the stamp asks
 *       « Le résultat est… » « exact » / « approché », and the world's words never say « la courbe » or « la lecture »
 *       (`solvedWords`). Without the flag nothing changes.
 * `checkBlackbox(spec)` THROWS on data the scene cannot play.
 */
import { exprTex as lineTex, moneyTex } from '../../../lessonlab/workbench/machineAtelier';
import {
  applyPiece,
  exprTex,
  factorTex,
  inverseOf,
  numOf,
  pieceId,
  pieceTex,
  productAt,
  productTex,
  qOf,
  runBack,
  runForward,
  sameVal,
  solve,
  trayOf,
  valTex,
  zerosOf,
} from '../../../lessonlab/workbench/reverseAtelier';
import { frTex } from '../../numberGallery/rules';
import { unguessable } from '../rules';

const NB = '\u00a0';
const EPS = 1e-7;
const round = (v) => Math.round(v * 1e6) / 1e6;
const same = (a, b) => Math.abs(a - b) < EPS;

// ───────────────────────── machines ─────────────────────────

/** `'times:6|minus:4'` or `[['times', 6], ['minus', 4]]` → `[['times', 6], ['minus', 4]]`. */
export const pairsOf = (mods) =>
  Array.isArray(mods)
    ? mods.map(([k, n]) => [k, Number(n)])
    : mods
        .split('|')
        .map((s) => s.split(':'))
        .map(([k, n]) => [k, Number(n)]);
/** The atelier of the function lesson writes a line of modules as objects `{ id, k, n }`. */
export const objectsOf = (pairs) => pairs.map(([k, n], i) => ({ id: `m${i}`, k, n }));
/** A number through the machine, every stage: [x, after module 1, …, out] (plain numbers). */
export const stagesOf = (pairs, x) => runForward(pairs, qOf(x)).map((v) => round(numOf(v)));
/** The machine of a place or a goal: its modules, its function, its expression. */
export function machineOf(m) {
  const mods = pairsOf(m.mods);
  return { ...m, mods, f: (x) => stagesOf(mods, x).at(-1), tex: exprTex(mods) };
}
/** The modules of a factor ax + b, as a line of arches: × a (unless a = 1), then + b or − b (unless b = 0). */
export function factorMods([a, b]) {
  const out = [];
  if (a !== 1) out.push(['times', a]);
  if (b > 0) out.push(['plus', b]);
  if (b < 0) out.push(['minus', -b]);
  return out;
}
/** The product machine: its two lines, its zeros (plain numbers, smallest first), its expression. */
export function productMachine(P) {
  const [f1, f2] = P.factors;
  const zeros = zerosOf(f1, f2)
    .map((z) => round(numOf(z)))
    .sort((a, b) => a - b);
  return {
    name: P.name ?? 'h',
    factors: [f1, f2],
    lines: [factorMods(f1), factorMods(f2)],
    zeros,
    tex: productTex(f1, f2),
    factorTex: [factorTex(f1), factorTex(f2)],
    at: (x) => productAt(f1, f2, x),
    f: (x) => productAt(f1, f2, x)[2],
  };
}

/** A value as TeX, money with its cents (7,50) when the unit is euros. */
export const valueTex = (v, money = false) => (money ? moneyTex(v) : frTex(round(v)));

// ───────────────────────── handles ─────────────────────────

/** A value moved by a handle: d steps of `step`, kept inside [lo, hi]. */
export const nudge = (v, d, [lo, hi, step]) => Math.max(lo, Math.min(hi, round(v + d * step)));
/** HIS till, a cash register: digits typed push in from the right in CENTS (1 7 8 0 → 17,80), at most 999,99 €. */
export const typeCents = (v, digit) => {
  const cents = Math.round(Math.max(0, v) * 100);
  const next = cents * 10 + digit;
  return next > 99999 ? digit / 100 : next / 100;
};
export const backCents = (v) => Math.floor(Math.round(Math.max(0, v) * 100) / 10) / 100;

/** The pieces a slot of the way back cycles through with ↑ ↓ (null: the slot is empty). */
const slotChoices = (tray) => [null, ...tray];
export function cyclePiece(tray, piece, d) {
  const all = slotChoices(tray);
  const i = Math.max(
    0,
    all.findIndex((p) => (p == null ? piece == null : piece != null && pieceId(p) === pieceId(piece))),
  );
  return all[(i + d + all.length) % all.length];
}

// ───────────────────────── the way back ─────────────────────────

/**
 * HIS way back: the ticket y back through the pieces he laid (in the order the ticket meets them), each number found
 * fed FORWARD through the real machine. → { stages (exact numbers, the ticket first), x (exact) | null, forward
 * (plain numbers), out, same } — `same`: the number found gives the ticket back.
 */
export function backRun(mods, y, pieces) {
  const stages = runBack(y, pieces).map((s) => s[0] ?? null);
  const x = stages.at(-1);
  if (x == null) return { stages, x: null, forward: [], forwardTex: [], out: null, same: false, short: true };
  const exact = runForward(mods, x);
  const forward = exact.map((v) => round(numOf(v)));
  const out = forward.at(-1);
  // `short`: the number found is a short decimal (2,5) — else it is written as a fraction (31/3), never 10,333 333
  const short = !valTex(x).includes('frac');
  return {
    stages,
    x,
    forward,
    forwardTex: exact.map((v) => valTex(v)),
    out,
    same: sameVal(exact.at(-1), qOf(y)),
    short,
  };
}
/** The antecedent of y (the last module undone first). */
const antecedentOf = (mods, y) => solve(mods, y)[0];

/** Does the machine take this number in? A `whole` machine counts whole things only: 0, 1, 2… */
export const takes = (mach, x) => !mach.whole || (Number.isInteger(round(x)) && x > -EPS);
/** THE STAMP of a judged goal: its two positions [id, words], and the words before them. */
export const STAMP = {
  back: [
    ['yes', 'un antécédent'],
    ['none', 'aucun antécédent'],
  ],
  read: [
    ['exact', 'exacte'],
    ['near', 'approchée'],
  ],
  // a `read` goal with `solved: true`: a RESULT (masculine), the same two ids
  solved: [
    ['exact', 'exact'],
    ['near', 'approché'],
  ],
};
/** What the world will show for this ticket (`back`: y) or this reading (`read`: { read, target }). */
export const truthOf = (kind, mach, item) =>
  kind === 'back'
    ? takes(mach, numOf(antecedentOf(mach.mods, item)))
      ? 'yes'
      : 'none'
    : same(mach.f(item.read), item.target)
      ? 'exact'
      : 'near';

const wrapTex = (left, [k, n]) => {
  const N = frTex(n);
  if (k === 'plus') return `${left} + ${N}`;
  if (k === 'minus') return `${left} - ${N}`;
  if (k === 'times') return left === 'x' ? `${N}x` : `${N}\\left(${left}\\right)`;
  return `\\dfrac{${left}}{${N}}`;
};
/**
 * THE EQUATION WRITTEN FROM HIS PIECES: « 6x − 4 = 32 », then one line per piece he laid, the same gesture on both
 * sides. A piece that undoes the LAST module still on the left takes it away (6x − 4 + 4 → 6x); any other piece wraps
 * the left side (\dfrac{6x − 4}{6}) — and once wrapped it stays so: the last line shows whether x came out alone.
 * → [TeX line, …] (`upTo` the number of pieces the ticket has passed so far).
 */
export function hisLines(mods, y, pieces, upTo = pieces.length) {
  const lines = [`${exprTex(mods)} = ${valTex(qOf(y), true)}`];
  let pending = mods.slice();
  let left = exprTex(mods);
  let wrapped = false;
  let v = qOf(y);
  for (const piece of pieces.slice(0, upTo)) {
    const out = applyPiece(piece, v)[0];
    if (out == null) break;
    v = out;
    const last = pending.at(-1);
    if (!wrapped && last && pieceId(piece) === pieceId(inverseOf(last))) {
      pending = pending.slice(0, -1);
      left = exprTex(pending);
    } else {
      wrapped = true;
      left = wrapTex(left, piece);
    }
    lines.push(`${left} = ${valTex(v, true)}`);
  }
  return lines;
}

export { trayOf, pieceTex, pieceId, valTex, numOf, qOf };

// ───────────────────────── the words of the world (what each showed, never a verdict) ─────────────────────────

const m = (v) => `$${frTex(round(v))}$`;
const money = (v, unit) => (unit === '€' ? `$${moneyTex(v)}$${NB}€` : `${m(v)}${unit ? `${NB}${unit}` : ''}`);
/** The unit of what goes in, in the singular under 2 (`unitX1`: « 1 partie », « 1,5 heure »). */
export const unitXOf = (mach, x = null) =>
  (x != null && Number.isFinite(x) && Math.abs(x) < 2 ? (mach.unitX1 ?? mach.unitX) : mach.unitX) ?? '';
const unitX = (mach, x = null) => (unitXOf(mach, x) ? `${NB}${unitXOf(mach, x)}` : '');

/** After a probe: what went in, what came out. */
export const probeWords = (mach, x, y) =>
  `${m(x)}${unitX(mach, x)} ${Math.abs(x) < 2 ? 'entre' : 'entrent'}, la machine imprime ${money(y, mach.unitY)}.`;
/** After a crowd: every pair the same, or the pairs that differ (their own two tickets only). */
export function crowdWords(mach, pairs) {
  const off = pairs.filter((p) => !same(p.real, p.his));
  if (!off.length) return `Toutes les paires sortent avec le même ticket${NB}: les volets se lèvent.`;
  const one = off[0];
  const u = unitX(mach, one.x);
  return `${off.length === 1 ? 'Une paire n’a' : `${off.length} paires n’ont`} pas le même ticket${NB}: pour ${m(one.x)}${u}, la machine imprime ${money(one.real, mach.unitY)}, la tienne ${money(one.his, mach.unitY)}.`;
}
/** After a way back: the number his pieces found, and what the machine gives with it. */
export function backWords(mach, y, run) {
  if (run.x == null) return `Ton chemin du retour ne donne aucun nombre.`;
  const xT = `$${valTex(run.x, true)}$`;
  const u = unitX(mach, numOf(run.x));
  return run.same
    ? `Avec ${xT}${u}, la machine imprime ${money(y, mach.unitY)}${NB}: le même ticket.`
    : `Avec ${xT}${u}, la machine imprime ${money(run.out, mach.unitY)}. Le ticket rapporté dit ${money(y, mach.unitY)}.`;
}
/** A number stopped at the entrance of a `whole` machine: what it is, never a verdict on him. */
export function refusedWords(mach, run) {
  return `$${valTex(run.x, true)}$${NB}: ce n’est pas un nombre entier de ${mach.unitX}, la machine ne le prend pas.`;
}
/** …and what that means for the ticket: no number of the situation gives it. */
export function noneWords(mach, y) {
  return `Aucun nombre entier de ${mach.unitX} ne donne ${money(y, mach.unitY)}${NB}: ici, ${m(y)} n’a *pas d’antécédent*.`;
}
/** His stamp is not what the world showed: what is wrong with HIS choice. */
export function stampWords(mach, kind, his, { y, run, item, real } = {}) {
  const said = `Tu annonçais «${NB}${STAMP[kind].find(([id]) => id === his)[1]}${NB}»${NB}: pourtant`;
  if (kind === 'back') {
    const xT = `$${valTex(run.x, true)}$`;
    return his === 'none'
      ? `${said}, avec ${xT}${unitX(mach, numOf(run.x))}, la machine imprime bien ${money(y, mach.unitY)}.`
      : `${said} ${xT} n’est pas un nombre entier de ${mach.unitX}${NB}: la machine ne le prend pas.`;
  }
  return his === 'exact'
    ? `${said} la machine compte ${money(real, mach.unitY)} et la courbe disait ${money(item.target, mach.unitY)}.`
    : `${said} la machine et la courbe disent toutes les deux ${money(real, mach.unitY)}.`;
}
/** After a pair of the product: the two tickets and their product. */
const par = (v) => (v < 0 ? `(${frTex(v)})` : frTex(v));
/** The product of the two tickets, as TeX: 2 \times (-3) = -6. */
const productLine = ([u, v, w]) => `${frTex(u)} \\times ${par(v)} = ${frTex(w)}`;
export function zeroWords(x, uvw) {
  return uvw[2] === 0
    ? `Avec ${m(x)}${NB}: $${productLine(uvw)}$. Le portique s’ouvre.`
    : `Avec ${m(x)}${NB}: $${productLine(uvw)}$.`;
}
/** After a reading checked: his till, the machine's ticket, and what had been read on the curve (« pour 19 €, 5 h »). */
export function readWords(mach, item, his, real, stamp = null) {
  const head = same(his, real)
    ? `Ta caisse et la machine disent ${money(real, mach.unitY)}.`
    : `Ta caisse annonçait ${money(his, mach.unitY)}. La machine a compté ${money(real, mach.unitY)}.`;
  const read = `Sur la courbe, on avait lu ${m(item.read)}${unitX(mach, item.read)} pour ${money(item.target, mach.unitY)}`;
  // a goal where HE stamps the reading: the world says « exacte / approchée » only once he has it right himself
  if (stamp && !(same(his, real) && stamp === truthOf('read', mach, item)))
    return same(his, real) ? `${head} ${stampWords(mach, 'read', stamp, { item, real })}` : `${head} ${read}.`;
  return `${head} ${read}${NB}: ${same(real, item.target) ? 'la lecture est exacte.' : 'la lecture n’est qu’approchée.'}`;
}
/**
 * After a RESULT found by a calculation (`solved: true`) is checked: his till, the machine's ticket, and — only once his
 * till is the machine's — whether the result is exact; a stamp that is not the world's says what is wrong with HIS
 * choice. Never « la courbe », never « la lecture ».
 */
export function solvedWords(mach, item, his, real, stamp = null) {
  const x = `${m(item.read)}${unitX(mach, item.read)}`;
  if (!same(his, real))
    return `Ta caisse annonçait ${money(his, mach.unitY)}. Avec ${x}, la machine a compté ${money(real, mach.unitY)}.`;
  const exact = same(real, item.target);
  const says = `Ta caisse et la machine disent ${money(real, mach.unitY)}`;
  const prints = exact
    ? `avec ${x}, la machine imprime bien ${money(real, mach.unitY)}.`
    : `avec ${x}, la machine imprime ${money(real, mach.unitY)}, pas ${money(item.target, mach.unitY)}.`;
  if (stamp && stamp !== truthOf('read', mach, item)) {
    const word = STAMP.solved.find(([id]) => id === stamp)[1];
    return `${says}. Tu annonçais «${NB}${word}${NB}»${NB}: pourtant, ${prints}`;
  }
  return exact
    ? `${says}${NB}: avec ${x}, on paie bien ${money(real, mach.unitY)}. Le résultat est exact.`
    : `${says}. Avec ${x}, la machine imprime ${money(real, mach.unitY)}, pas ${money(item.target, mach.unitY)}${NB}: ce résultat n’est qu’une valeur approchée.`;
}

/**
 * The formula line WHILE a walker goes forward, written arch after arch (`done` arches passed): « f(2,5) = 6 × 2,5 =
 * 15 », then « f(2,5) = 6 × 2,5 + 5 = 20 ». Before the launch the line never shows a calculation.
 */
export function growLine(mach, x, done, value) {
  const head = `${mach.name}(${frTex(round(x))})`;
  if (!done) return `$${head} = \\ldots$`;
  const calc = lineTex(objectsOf(mach.mods.slice(0, done)), x);
  const tail = mach.unitY === '€' ? moneyTex(value) : frTex(round(value));
  return `$${head} = ${calc} = ${tail}$`;
}

/** The formula line of a run forward: f(5) = 6 \times 5 - 4 = 26 (with HIS value after ≟ before the run). */
export function runLine(mach, x, { his = null, real = null } = {}) {
  const head = `${mach.name}(${frTex(x)})`;
  const calc = lineTex(objectsOf(mach.mods), x);
  const tail = (v) => (mach.unitY === '€' ? moneyTex(v) : frTex(round(v)));
  if (real != null) return `$${head} = ${calc} = ${tail(real)}$`;
  if (his != null) return `$${head} = ${calc} \\overset{?}{=} ${tail(his)}$`;
  return `$${head} = ${calc}$`;
}

// ───────────────────────── the check of a place's data ─────────────────────────

const GOALS = ['box', 'back', 'zero', 'read'];
const KINDS = ['times', 'plus', 'minus', 'div'];
const onGrid = (v, [lo, hi, step]) =>
  v >= lo - EPS && v <= hi + EPS && same((v - lo) / step, Math.round((v - lo) / step));

/** THROWS on data the scene cannot play; returns the spec with its machines parsed. */
export function checkBlackbox(spec) {
  const fail = (why) => {
    throw new Error(`tunable/blackbox: ${why}`);
  };
  if (!spec?.machine?.name || !spec.machine.mods) fail('a blackbox place has a machine { name, mods }');
  if (!Array.isArray(spec.goals) || !spec.goals.length) fail('a blackbox place has goals');
  const seenZeros = [];
  const goals = spec.goals.map((g, i) => {
    const at = `goal ${i} (${g.kind})`;
    if (!GOALS.includes(g.kind)) fail(`${at}: unknown kind`);
    const mach = machineOf(g.machine ?? spec.machine);
    if (mach.mods.length < 1 || mach.mods.length > 3 || mach.mods.some(([k]) => !KINDS.includes(k)))
      fail(`${at}: a machine of 1 to 3 modules × ÷ + −`);
    if (!g.once && !(Number.isInteger(g.battery) && g.battery >= 1 && g.battery <= 8))
      fail(`${at}: a battery of 1 to 8 launches`);
    if (g.once && (!Array.isArray(g.pool) || g.pool.length < 3))
      fail(`${at}: three one-launch goals at least, dealt anew`);
    if (g.kind === 'box') {
      if (mach.mods.some(([k, n]) => !['times', 'plus', 'minus'].includes(k) || n > 12))
        fail(`${at}: a machine he can build from the tray`);
      if (!Array.isArray(g.crowd) || g.crowd.length < 3 || g.crowd.length > 4) fail(`${at}: a crowd of 3 or 4 pairs`);
      if (!onGrid(g.start ?? g.probe[0], g.probe)) fail(`${at}: the first probe is on the probe's grid`);
    }
    if (g.kind === 'back') {
      const ys = g.once ? g.pool : g.targets;
      if (!ys?.length) fail(`${at}: tickets to bring back`);
      ys.forEach((y) => {
        // exact numbers: a ticket whose antecedent is a fraction (31/6) is still the image of that fraction
        const exact = antecedentOf(mach.mods, y);
        const x = numOf(exact);
        if (!sameVal(runForward(mach.mods, exact).at(-1), qOf(y))) fail(`${at}: ${y} has an antecedent`);
        if (g.once && !unguessable(x, { min: g.min ?? 12 }))
          fail(`${at}: the antecedent ${x} of ${y} could be guessed`);
      });
      if (g.judge) {
        if (g.once || !mach.whole) fail(`${at}: the stamp is for the tickets of a whole machine, several launches`);
        if ((g.spare ?? []).length < 2) fail(`${at}: two spare tickets (another comes after a miss)`);
        const all = [...g.targets, ...g.spare];
        if (new Set(all.map((y) => truthOf('back', mach, y))).size < 2)
          fail(`${at}: tickets with an antecedent AND tickets with none`);
        if (new Set(g.targets.map((y) => truthOf('back', mach, y))).size < 2)
          fail(`${at}: the first tickets are one of each sort`);
      }
    }
    if (g.kind === 'zero') {
      const items = g.once ? g.pool : [g.product];
      items.forEach((P) => {
        const PM = productMachine(P);
        if (PM.lines.some((l) => !l.length)) fail(`${at}: a factor that is not x alone`);
        if (same(PM.zeros[0], PM.zeros[1])) fail(`${at}: two different antecedents of 0`);
        PM.zeros.forEach((z) => {
          if (!onGrid(z, g.range)) fail(`${at}: the zero ${z} is on the grid of the numbers he sets`);
          if (g.once) {
            if (!Number.isInteger(z) || !unguessable(Math.abs(z), { min: 5, seen: seenZeros.map(Math.abs) }))
              fail(`${at}: the zero ${z} could be guessed`);
          }
        });
        if (!g.once) seenZeros.push(...PM.zeros);
      });
    }
    if (g.solved != null && (g.kind !== 'read' || typeof g.solved !== 'boolean'))
      fail(`${at}: \`solved: true\` is for a \`read\` goal only`);
    if (g.kind === 'read') {
      const items = g.once ? g.pool : [...g.reads, ...(g.spare ?? [])];
      if (!g.once && (g.reads.length < (g.need ?? 1) || (g.spare ?? []).length < 2))
        fail(`${at}: the readings it needs and two spare ones`);
      items.forEach((it) => {
        if (!Number.isFinite(it.read) || !Number.isFinite(it.target)) fail(`${at}: a reading { read, target }`);
        const out = mach.f(it.read);
        if (!same(round(out * 100), Math.round(out * 100))) fail(`${at}: a ticket to the cent`);
        if (g.once && !unguessable(out, { min: g.min ?? 10 }))
          fail(`${at}: ${mach.name}(${it.read}) = ${out} could be guessed`);
      });
      if (g.judge && new Set(items.map((it) => truthOf('read', mach, it))).size < 2)
        fail(`${at}: exact readings AND approximate ones (a stamp that is always the same is no choice)`);
    }
    return { ...g, machine: mach };
  });
  return { ...spec, machine: machineOf(spec.machine), goals };
}

/**
 * THE KINDS `gate` AND `reading` — two names over the blackbox's own scenes, no new drawing (one unknown per place):
 * `gate` plays only `zero` goals (two machines whose tickets multiply), `reading` only `read` goals (a reading checked
 * on a till). Each THROWS on a goal of another family, then on whatever `checkBlackbox` refuses.
 */
const only = (kind, family) => (spec) => {
  (spec?.goals ?? []).forEach((g, i) => {
    if (g.kind !== family)
      throw new Error(`tunable/${kind}: goal ${i} (${g.kind}): a ${kind} place plays ${family} goals only`);
  });
  return checkBlackbox(spec);
};
export const checkGate = only('gate', 'zero');
export const checkReading = only('reading', 'read');
