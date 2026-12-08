/**
 * THE SCENE KIND `solve` — ITS PURE PART (tested by `solve.test.js`). « Le mur d’escalade »: the unknown is THE
 * EQUATION (GAME_WORLD.md « The kind `solve` »): chercher un antécédent de b, c’est résoudre f(x) = b. The place's own
 * objects carry three chips — the tariff SIGN the expression (6x + 5), the customer's TICKET the number b (41), a
 * STOPWATCH the unknown x. HIS SHEET: line 0 « ☐ = ☐ » takes two chips; then one TYPED line per step undone, its left
 * side given (6x = ⌨, then x = ⌨). The launch reads HIS sheet: his x goes through the machine's gates.
 *
 * A place of kind `solve` (`place.scene`):
 *   { kind: 'solve', machine: { name, mods: 'times:6|plus:5', unitX, unitX1?, unitY }, goals: [GOAL, …] }
 *   (a goal may carry its own `machine`; `formula: true` on a goal: the function is given by its formula only)
 * GOALS, played in order:
 *   { kind: 'solve', targets: [b, …], battery, intro, ask(b) }   after a miss the SAME ticket stays, his sheet too.
 *   { kind: 'once', pool: [b, …], intro, ask(b), evidence?(b) }   one launch; after a miss another ticket, a blank sheet.
 * `checkSolve(spec)` THROWS on data the scene cannot play.
 */
import { moneyTex } from '../../../lessonlab/workbench/machineAtelier';
import { exprTex } from '../../../lessonlab/workbench/reverseAtelier';
import { frTex } from '../../numberGallery/rules';
import { machineOf } from '../blackbox/blackbox';

const NB = ' ';
const KINDS = ['times', 'plus', 'minus', 'div'];
export const round = (v) => Math.round(v * 1e9) / 1e9;
const same = (a, b) => Math.abs(a - b) < 1e-7;

/** A number through the machine, gate after gate: [x, after gate 1, …, the ticket]. */
export function forward(mods, x) {
  const out = [round(x)];
  for (const [k, n] of mods) {
    const v = out.at(-1);
    out.push(round({ times: v * n, div: v / n, plus: v + n, minus: v - n }[k]));
  }
  return out;
}
/** The antecedent of b: the machine undone, the last gate first. */
export const backward = (mods, b) =>
  round(mods.reduceRight((v, [k, n]) => ({ times: v / n, div: v * n, plus: v - n, minus: v + n })[k], b));

/** The left sides of his typed lines, one per step undone: for 6x + 5, ['6x', 'x']. */
export const leftsOf = (mods) => mods.map((_, i) => exprTex(mods.slice(0, mods.length - 1 - i)));

/** The six ordered ways of laying two of them (↑ ↓ on the equation). */
export const PAIRS = [
  ['expr', 'ticket'],
  ['ticket', 'expr'],
  ['expr', 'x'],
  ['x', 'expr'],
  ['x', 'ticket'],
  ['ticket', 'x'],
];
/** The next way (d = ±1) after the holes he has: from empty holes, the first one. */
export function cyclePair(holes, d) {
  const i = PAIRS.findIndex(([a, b]) => holes.in === a && holes.out === b);
  if (i < 0) return d > 0 ? PAIRS[0] : PAIRS.at(-1);
  return PAIRS[(i + d + PAIRS.length) % PAIRS.length];
}
/** What his equation says: 'ok' (expression = ticket), 'x' (x = ticket), 'noticket' (expression = x), null. */
export function equationOf(holes) {
  if (!holes.in || !holes.out || holes.in === holes.out) return null;
  const has = (c) => holes.in === c || holes.out === c;
  if (has('expr') && has('ticket')) return 'ok';
  if (has('x') && has('ticket')) return 'x';
  return 'noticket';
}

// —— a typed number: digits, one comma, ⌫; six characters at most ——
export const parseTyped = (t) => (/^\d+(,\d*)?$/.test(t ?? '') ? Number(t.replace(',', '.').replace(/\.$/, '')) : null);
export function typeKey(t, key) {
  if (key === 'back') return t.slice(0, -1);
  if (t.length >= 6) return t;
  if (key === 'comma') return t.includes(',') ? t : `${t || '0'},`;
  if (/^\d$/.test(key)) return t === '0' ? key : t + key;
  return t;
}
/** ↑ ↓ on a typed line: its number ± d, never under 0, written back with a comma. */
export function stepTyped(t, d) {
  const v = Math.max(0, round((parseTyped(t) ?? 0) + d));
  return String(v).replace('.', ',').slice(0, 6);
}
const typedOf = (v) => String(round(v)).replace('.', ',');

// —— the words of the world: what HIS sheet gave, never the right number ——
const unitXOf = (mach, x) => (Math.abs(x) < 2 ? (mach.unitX1 ?? mach.unitX) : mach.unitX) ?? '';
const valTex = (v) => frTex(round(v));
const yTex = (mach, v) =>
  mach.unitY === '€' ? `$${moneyTex(v)}$${NB}€` : `$${valTex(v)}$${mach.unitY ? `${NB}${mach.unitY}` : ''}`;
/** « Avec 7 heures, la machine imprime 47 €, pas 41 €. » — or, for a formula: « Avec x = 7, 3x − 5 vaut 16, pas 31. » */
function prints(mach, formula, x, out, b) {
  if (formula || !mach.unitX)
    return `Avec $x = ${valTex(x)}$, $${mach.tex}$ vaut $${valTex(out)}$, pas $${valTex(b)}$.`;
  return `Avec $${valTex(x)}$${NB}${unitXOf(mach, x)}, la machine imprime ${yTex(mach, out)}, pas ${yTex(mach, b)}.`;
}
const chipTex = (mach, b, c) => (c === 'expr' ? mach.tex : c === 'ticket' ? valTex(b) : 'x');

/**
 * THE LAUNCH reads HIS sheet: { holes, lines: [text, …] } for the ticket b.
 * → { ok, kind: 'x' | 'noticket' | 'ticket' | 'line' | 'ok', x (the number sent through, or null), stages, words }.
 */
export function verdictOf(mach, b, { holes, lines }, formula = false) {
  const eq = equationOf(holes);
  const his = parseTyped(lines.at(-1));
  if (eq === 'x') {
    const stages = forward(mach.mods, b);
    const said = `${chipTex(mach, b, holes.in)} = ${chipTex(mach, b, holes.out)}`;
    return {
      ok: false,
      kind: 'x',
      x: b,
      his,
      stages,
      words: `Ton équation dit $${said}$. ${prints(mach, formula, b, stages.at(-1), b)}`,
    };
  }
  if (eq === 'noticket') {
    const of = formula || !mach.unitY ? `du nombre $${valTex(b)}$` : `du ticket de ${yTex(mach, b)}`;
    return { ok: false, kind: 'noticket', x: null, his, stages: [], words: `Ton équation ne parle pas ${of}.` };
  }
  const stages = forward(mach.mods, his);
  const n = mach.mods.length;
  if (!same(stages.at(-1), b))
    return {
      ok: false,
      kind: 'ticket',
      x: his,
      his,
      stages,
      words: `Tu trouves $x = ${valTex(his)}$. ${prints(mach, formula, his, stages.at(-1), b)}`,
    };
  const lefts = leftsOf(mach.mods);
  for (let i = 0; i < n - 1; i += 1) {
    const want = stages[n - 1 - i];
    const typed = parseTyped(lines[i]);
    if (!same(typed, want))
      return {
        ok: false,
        kind: 'line',
        line: i,
        x: his,
        his,
        stages,
        words: `Avec $x = ${valTex(his)}$, $${lefts[i]}$ vaut $${valTex(want)}$${NB}: ta ligne dit $${lefts[i]} = ${valTex(typed)}$.`,
      };
  }
  const chain = [`${mach.tex} = ${valTex(b)}`, ...lefts.map((l, i) => `${l} = ${valTex(stages[n - 1 - i])}`)];
  return {
    ok: true,
    kind: 'ok',
    x: his,
    his,
    stages,
    words: `${chain.map((c) => `$${c}$`).join(', donc ')}${NB}: l’antécédent de $${valTex(b)}$ par $${mach.name}$ est $${valTex(his)}$.`,
  };
}

/** The right sheet for b (the demo's): the two chips, then each line's number. */
export function answerOf(mach, b) {
  const x = backward(mach.mods, b);
  const st = forward(mach.mods, x);
  const n = mach.mods.length;
  return { holes: { in: 'expr', out: 'ticket' }, lines: leftsOf(mach.mods).map((_, i) => typedOf(st[n - 1 - i])) };
}

const twoDecimals = (v) => v >= -1e-9 && same(v * 100, Math.round(v * 100));

export function checkSolve(spec) {
  const fail = (why) => {
    throw new Error(`solve: ${why}`);
  };
  const parse = (m) => {
    if (!m?.name || !m.mods) fail('a machine without mods');
    const M = machineOf(m);
    if (!M.mods.length || M.mods.some(([k, n]) => !KINDS.includes(k) || !Number.isFinite(n) || n === 0))
      fail('a machine without mods');
    return M;
  };
  const machine = parse(spec.machine);
  if (!spec.goals?.length) fail('no goal');
  const goals = spec.goals.map((G, i) => {
    const at = `goal ${i} (${G.kind})`;
    const mach = G.machine ? parse(G.machine) : machine;
    let bs;
    if (G.kind === 'solve') {
      bs = G.targets;
      if (!(Number.isInteger(G.battery) && G.battery >= 1 && G.battery <= 8))
        fail(`${at}: a battery of 1 to 8 launches`);
    } else if (G.kind === 'once') bs = G.pool;
    else fail(`${at}: unknown goal`);
    if (!bs?.length) fail(`${at}: an empty goal`);
    bs.forEach((b) => {
      const x = backward(mach.mods, b);
      if (!same(forward(mach.mods, x).at(-1), b)) fail(`${at}: ${b} has no antecedent`);
      if (forward(mach.mods, x).some((v) => !twoDecimals(v)))
        fail(`${at}: the antecedent of ${b} or a value on its way is negative or has more than two decimals`);
      if (same(x, b)) fail(`${at}: ${b} is its own antecedent`);
    });
    return { ...G, machine: mach };
  });
  return { ...spec, machine, goals };
}
