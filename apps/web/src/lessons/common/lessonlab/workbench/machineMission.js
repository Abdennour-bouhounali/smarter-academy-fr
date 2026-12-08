/**
 * « L’atelier des machines » IN MISSION MODE — THE PURE PART (tested by `machineMission.test.js`). Owner, 2026-12-03,
 * on `docs/reports/mockups/missions-dans-l-atelier-three-propositions.html`: « use A and Some from C ». A stop of a
 * lesson opens the atelier full screen; there he plays a MISSION of four moments:
 *   1 Prédis   Zéro gives an order; he says what will come out by a gesture (a ticket laid beside the exit, two numbers
 *              laid in the kiosk's screen, a number fed to the entry);
 *   2 Lance    the machine runs HIS order; what he predicted stays beside what came out; then a NEW order is dealt;
 *   3 Règle    after the orders he writes his rule: he rebuilds the machine, writes x ↦ …, or lays the two words;
 *   4 Scelle   the world tests HIS rule on a number he has not run; the same ticket as the kiosk → the key is sealed and
 *              the rule gets its name; otherwise both tickets side by side, and he rebuilds (the right one is never shown).
 * And from C: the atelier REMEMBERS him from stop to stop (`runsBy` the runs of each situation, `built` the machines he
 * rebuilt, `notes` the kiosk's screens), and its views arrive as he earns them.
 *
 * Everything here acts on the atelier's state `w` and returns a new one; randomness comes in as `rnd` (tests pass
 * their own). The orders are the atelier's real situations (`SITUATIONS`), each with its TRUE machine.
 */
import { clampStep, exprTex, moneyTex, outOf, parseMods, calcTex, situationOf } from './machineAtelier';
import { nTex } from '../../gameworld/numberGallery/functions';

const NB = ' '; // before « : » and inside « … »
const NN = ' '; // before « ; ! ? »
const round = (n, p = 9) => Math.round(n * 10 ** p) / 10 ** p;
const same = (a, b) => Math.abs(a - b) < 1e-7;
const fail = (msg) => {
  throw new Error(`machineMission: ${msg}`);
};

/** A shuffle; `rnd` a source of numbers in [0, 1). The choices are dealt anew at each display. */
const shuffle = (a, rnd = Math.random) =>
  a
    .map((v) => [rnd(), v])
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1]);

export const MOMENTS = [
  { id: 'predict', n: 1, label: 'Prédis' },
  { id: 'run', n: 2, label: 'Lance' },
  { id: 'rule', n: 3, label: 'Écris ta règle' },
  { id: 'seal', n: 4, label: 'Scelle' },
];
/** The views a stop may show, in the order they are earned. */
const VIEWS = ['table', 'screen', 'graph'];
const MODES = ['ticket', 'write', 'find'];

/** Every value of a situation's range [lo, hi, step]. */
export function gridOf([lo, hi, step]) {
  const out = [];
  for (let v = lo; v <= hi + 1e-9; v = round(v + step)) out.push(round(v));
  return out;
}

// ───────────────────────── an order: a real situation and its true machine ─────────────────────────

/** An order of a stop, from its data `{ sit, name, x | target, say }`: the situation's true machine joins it. */
function orderOf(o, mode) {
  const sit = situationOf(o.sit);
  if (!o.sit || sit.id !== o.sit) fail(`unknown situation ${o.sit}`);
  if (sit.id === 'free') fail('an order is a real situation, never « À moi »');
  if (typeof o.name !== 'string' || !/^[a-z]$/.test(o.name)) fail(`${o.sit}: a function is named by one letter`);
  if (mode !== 'rule' && (typeof o.say !== 'string' || o.say.length < 12)) fail(`${o.sit}: Zéro gives the order (say)`);
  const mods = parseMods(sit.mods, 't');
  const range = sit.x;
  const out = { ...o, mods, range, money: Boolean(sit.money), title: sit.name, line: sit.line, icon: sit.icon };
  out.inName = sit.inName;
  out.outName = sit.outName;
  if (mode === 'find') {
    out.x = findOf(out);
  } else if (mode !== 'rule') {
    if (!Number.isFinite(o.x) || !same(clampStep(o.x, range), o.x)) fail(`${o.sit}: x = ${o.x} is not on its range`);
    if (mode === 'ticket') ticketsOf(mods, o.x);
    if (mode === 'write') screenOf(out);
  }
  return out;
}

/** A value as he reads it: « 15 € », « 7,50 € », « 68 » (°F). TeX. */
export const valTex = (o, v) => (o.money ? `${moneyTex(v)}\\ \\text{€}` : nTex(v));
/** The same inside a sentence: « $15$ € ». */
const valSay = (o, v) => (o.money ? `$${moneyTex(v)}$${NB}€` : `$${nTex(v)}$`);

// ───────────────────────── 1 · the tickets of an order (mode « ticket ») ─────────────────────────

/**
 * The three tickets of a machine for x: the right one and two known mistakes — the order of the modules reversed, and
 * either the multiplier glued to x (4x read as 43) or what leaves the first module only. Throws if two are equal.
 */
export function ticketsOf(mods, x) {
  if (mods.length < 2) fail('a ticket order needs a machine of two modules at least');
  const right = outOf(mods, x);
  const wrongs = [{ v: outOf([...mods].reverse(), x), kind: 'order' }];
  const [m0] = mods;
  if (m0.k === 'times' && Number.isInteger(m0.n) && Number.isInteger(x) && x >= 0 && x < 10)
    wrongs.push({ v: outOf(mods.slice(1), Number(`${m0.n}${x}`)), kind: 'glued' });
  else wrongs.push({ v: outOf([m0], x), kind: 'half' });
  const all = [right, ...wrongs.map((w) => w.v)];
  if (new Set(all.map((v) => round(v, 6))).size !== 3) fail(`ticketsOf(${x}): two tickets are equal`);
  return { right, wrongs };
}
/**
 * After a missed prediction, ONLY what was seen — his ticket is another one, and the numbers each module showed —
 * never HOW the machine computes: the rule is his to write at « Écris ta règle » (review of 2026-12-03).
 */
const ticketWhy = (o, his) =>
  `Ton ticket disait ${valSay(o, his)}${NB}: c’est un autre ticket. Regarde ce que chaque module a affiché.`;

// ───────────────────────── 1 · the kiosk's screen (mode « write ») ─────────────────────────

/**
 * The tokens he writes the screen « g(□) = □ » with, before the run: the number ordered, the first module's number,
 * the right output and the two known mistakes. Throws when two tokens would look alike.
 */
export function screenOf(o) {
  const { right, wrongs } = ticketsOf(o.mods, o.x);
  const tokens = [
    { id: 'x', v: o.x },
    { id: 'k', v: o.mods[0].n },
    { id: 'y', v: right },
    { id: 'w0', v: wrongs[0].v, kind: wrongs[0].kind },
    { id: 'w1', v: wrongs[1].v, kind: wrongs[1].kind },
  ];
  if (tokens.some((t) => t.v == null)) fail(`${o.sit}: the first module carries no number`);
  if (new Set(tokens.map((t) => round(t.v, 6))).size !== 5) fail(`screenOf(${o.sit}, ${o.x}): two tokens are equal`);
  return { tokens, gaps: { in: 'x', out: 'y' } };
}
/** After a missed screen: HIS screen as he wrote it, and where the kiosk's is — what was seen, never the notation. */
function screenWhy(o, his) {
  const S = screenOf(o);
  const v = (id) => nTex(S.tokens.find((t) => t.id === id).v);
  return `Ton écran dit $${o.name}(${v(his.in)}) = ${v(his.out)}$. L’écran de la borne est juste dessous${NB}: compare-les.`;
}

// ───────────────────────── 1 · the price known (mode « find ») ─────────────────────────

/** The ONE value of the range that gives the target. Throws unless there is exactly one. */
export function findOf(o) {
  if (!Number.isFinite(o.target)) fail(`${o.sit}: a find order needs its target`);
  const mods = o.mods ?? parseMods(situationOf(o.sit).mods, 't');
  const range = o.range ?? situationOf(o.sit).x;
  const xs = gridOf(range).filter((v) => same(outOf(mods, v), o.target));
  if (xs.length !== 1) fail(`${o.sit}: ${o.target} has ${xs.length} antecedents on the range`);
  return xs[0];
}
/** His try gave another ticket: his number, its ticket, the one wanted — and a QUESTION, never the answer. */
const findWhy = (o, x, y) =>
  `Tu as entré $${nTex(x)}$${NB}: la borne affiche ${valSay(o, y)}, pas ${valSay(o, o.target)}. Ton nombre doit-il être plus grand, ou plus petit${NN}?`;

// ───────────────────────── 3 · the rule ─────────────────────────

/** The expressions he may write after « x ↦ »: the machine's, the order reversed, the numbers glued (or the first module). */
export function exprChipsOf(mods) {
  const [a, b] = mods;
  const chips = [
    { id: 'expr', tex: exprTex(mods), mods },
    { id: 'rev', tex: exprTex([b, a]), mods: [b, a] },
  ];
  if (a.k === 'times' && b.k === 'plus' && Number.isInteger(a.n) && Number.isInteger(b.n)) {
    const glued = Number(`${a.n}${b.n}`);
    chips.push({ id: 'glued', tex: `x + ${glued}`, mods: [{ id: 'g0', k: 'plus', n: glued }] });
  } else chips.push({ id: 'first', tex: exprTex([a]), mods: [a] });
  if (new Set(chips.map((c) => c.tex)).size !== 3) fail('two expressions look alike');
  return chips;
}
export const WORDS = { img: 'l’image', ant: 'un antécédent' };

/**
 * 4 · the seal: a number he has NOT run (`avoid`), nearest to the situation's first number. If his machine differs
 * from the true one anywhere on the range, the number chosen is one where it differs: a wrong machine is never sealed
 * by luck.
 */
export function sealOf({ truth, his, range, avoid = [], near }) {
  const mid = near ?? (range[0] + range[1]) / 2;
  const free = (v) => !avoid.some((a) => same(a, v));
  let xs = gridOf(range)
    .filter(free)
    .sort((p, q) => Math.abs(p - mid) - Math.abs(q - mid) || p - q);
  // a stop REPLAYED with the run's memory (the gallery's plan, 2026-12-03) may have every number of the range in his
  // table already: the world then tests his rule just beyond the range, on the nearest number never run
  if (!xs.length)
    xs = gridOf([range[1] + range[2], range[1] + (range[1] - range[0]) + range[2], range[2]]).filter(free);
  if (!xs.length) fail('no number left to test');
  const diff = xs.find((v) => !same(outOf(his, v), outOf(truth, v)));
  const x = diff ?? xs[0];
  return { x, his: outOf(his, x), truth: outOf(truth, x), ok: diff == null };
}

// ───────────────────────── the stops of a lesson ─────────────────────────

/**
 * The stops of a lesson, from its data (`world/yard.js › MISSIONS`): each `{ id, mode, views, orders, rule: { sit,
 * name }, key }`. Its views become CUMULATIVE (a view earned at a stop stays at the next), and every situation gets
 * the numbers RESERVED by the lesson (its orders and antecedents), which no extra order and no seal may use.
 */
export function stopsOf(list) {
  if (!Array.isArray(list) || !list.length) fail('a mission needs its stops');
  const seen = [];
  const stops = list.map((st) => {
    if (!MODES.includes(st.mode)) fail(`${st.id}: unknown mode ${st.mode}`);
    if (!Array.isArray(st.orders) || st.orders.length < 2) fail(`${st.id}: two orders at least`);
    (st.views ?? []).forEach((v) => VIEWS.includes(v) || fail(`${st.id}: unknown view ${v}`));
    (st.views ?? []).forEach((v) => !seen.includes(v) && seen.push(v));
    const orders = st.orders.map((o) => orderOf(o, st.mode));
    const rule = st.rule && orderOf(st.rule, 'rule');
    if (!rule) fail(`${st.id}: a stop has its rule`);
    if (st.mode === 'write' && rule.mods.length !== 2) fail(`${st.id}: the writing of a machine of two modules`);
    if (st.mode === 'find' && !orders.some((o) => o.sit === rule.sit))
      fail(`${st.id}: the rule's column is one of his`);
    if (!st.key?.name) fail(`${st.id}: the key it seals`);
    // `earned`: the views this stop GIVES (they arrive with an animation); `views`: all he has by then (C)
    return { ...st, orders, rule, views: VIEWS.filter((v) => seen.includes(v)), earned: [...(st.views ?? [])] };
  });
  const reserved = {};
  stops.forEach((st) =>
    st.orders.forEach((o) => {
      reserved[o.sit] = [...(reserved[o.sit] ?? []), o.x];
    }),
  );
  return stops.map((st) => ({ ...st, reserved }));
}
export const stopOf = (stops, id) => stops.find((s) => s.id === id) ?? fail(`no stop ${id}`);

// ───────────────────────── the mission's state: one function per gesture ─────────────────────────

const xsOf = (runs) => (runs ?? []).map((r) => r.x);
/** Another number of the same situation for a new order: not run, not reserved, its tickets all different. */
export function freshX(o, runs, reserved, mode) {
  const taken = [...xsOf(runs), ...(reserved ?? [])];
  const step = o.range[2];
  for (const d of [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, 7, 8]) {
    const x = round(o.x + d * step);
    if (x < o.range[0] || x > o.range[1] || taken.some((t) => same(t, x))) continue;
    try {
      if (mode === 'write') screenOf({ ...o, x });
      else ticketsOf(o.mods, x);
      return x;
    } catch {
      // two tickets alike for this x: the next one
    }
  }
  return null;
}
/** The atelier's line moves to a situation: the runs of the one he leaves are kept, those of the new one come back. */
function switchSit(w, sit, mods) {
  const runsBy = { ...(w.runsBy ?? {}) };
  if (w.sit && w.runs) runsBy[w.sit] = w.runs;
  return { ...w, runsBy, sit, mods, runs: runsBy[sit] ?? [], last: null };
}

/** He arrives at a stop: the atelier keeps what he did before (C) and deals the first order. */
export function enter(w0, stop, rnd = Math.random) {
  const w = {
    modsB: [],
    preset: 'rival',
    view: 'table',
    mode: 'one',
    myst: 0,
    curtain: 'hidden',
    ...(w0 ?? {}),
    runsBy: { ...(w0?.runsBy ?? {}) },
    built: { ...(w0?.built ?? {}) },
    notes: [...(w0?.notes ?? [])],
  };
  w.m = {
    stop: stop.id,
    k: 0,
    queue: stop.orders.map((o) => ({ ...o })),
    moment: 'predict',
    miss: 0,
    extra: 0,
    sealsTried: [],
  };
  return deal(w, stop, rnd);
}

/** The order k of the queue is dealt: its situation on the line, its choices shuffled, nothing predicted yet. */
export function deal(w, stop, rnd = Math.random) {
  const o0 = w.m.queue[w.m.k];
  // the machine he rebuilt is the one he meets again (C) — sealed, so it is the true one, in HIS order of modules
  const mods = stop.mode !== 'ticket' && w.built?.[o0.sit] ? w.built[o0.sit] : o0.mods;
  const v = switchSit(w, o0.sit, mods);
  const o = { ...o0 };
  // a number already in his table would show the answer: another one is dealt
  if (stop.mode !== 'find' && xsOf(v.runs).some((t) => same(t, o.x)))
    o.x =
      freshX(
        o,
        v.runs,
        stop.reserved[o.sit]?.filter((t) => !same(t, o.x)),
        stop.mode,
      ) ?? o.x;
  const m = { ...v.m, order: o, moment: 'predict', his: null, out: null, match: null, why: null, pick: null, tries: 0 };
  m.last = null;
  if (stop.mode === 'ticket') {
    const t = ticketsOf(o.mods, o.x);
    m.deal = shuffle([{ v: t.right, kind: 'right' }, ...t.wrongs], rnd);
  } else if (stop.mode === 'write') {
    m.deal = shuffle(screenOf(o).tokens, rnd);
    m.his = { in: null, out: null };
  } else m.deal = null;
  const x = stop.mode === 'find' ? (o.from ?? o.range[0]) : o.x;
  return { ...v, x, m };
}

/** 1 · he lays a ticket beside the exit (another one replaces it). */
export function lay(w, v) {
  if (w.m.moment !== 'predict' || !w.m.deal?.some((d) => same(d.v, v))) return w;
  return { ...w, m: { ...w.m, his: v, pick: null } };
}
/** 1 · he lays a token in a gap of the screen; a token is in one gap at a time. */
export function writeIn(w, gap, id) {
  if (w.m.moment !== 'predict' || !w.m.his || !['in', 'out'].includes(gap)) return w;
  if (!w.m.deal.some((t) => t.id === id)) return w;
  const his = { ...w.m.his };
  for (const g of ['in', 'out']) if (his[g] === id) his[g] = null;
  his[gap] = id;
  return { ...w, m: { ...w.m, his, pick: null } };
}
/** 1 · « find »: the number he feeds. */
export function setX(w, x) {
  if (w.m.moment !== 'predict') return w;
  return { ...w, x: clampStep(x, w.m.order.range) };
}
/** The number the machine runs: his order's, or the number he set. */
export const launchX = (w, stop) => (stop.mode === 'find' ? w.x : w.m.order.x);
export function canLaunch(w, stop) {
  if (w.m.moment !== 'predict') return false;
  if (stop.mode === 'ticket') return w.m.his != null;
  if (stop.mode === 'write') return Boolean(w.m.his?.in && w.m.his?.out);
  return true;
}

/** 2 · the run is over: what came out stays beside what he predicted. */
export function ran(w, stop) {
  const o = w.m.order;
  const x = launchX(w, stop);
  const y = outOf(w.mods, x);
  const m = { ...w.m, out: y };
  let notes = w.notes;
  if (stop.mode === 'ticket') {
    m.match = same(w.m.his, y);
    m.why = m.match ? null : ticketWhy(o, w.m.his);
  } else if (stop.mode === 'write') {
    const S = screenOf(o);
    m.match = w.m.his.in === S.gaps.in && w.m.his.out === S.gaps.out;
    m.why = m.match ? null : screenWhy(o, w.m.his);
    notes = [...notes, { name: o.name, x, y, money: o.money }].slice(-4);
  } else {
    m.tries = w.m.tries + 1;
    m.match = same(y, o.target);
    m.last = { x, y };
    m.why = m.match ? null : findWhy(o, x, y);
  }
  // searching is not missing: in « find », the first two tries are free
  if (!m.match && (stop.mode !== 'find' || m.tries > 2)) m.miss = w.m.miss + 1;
  m.moment = stop.mode === 'find' && !m.match ? 'predict' : 'ran';
  if (stop.mode === 'find' && m.match) m.found = { ...(w.m.found ?? {}), [o.sit]: x };
  // what he SAW, in real life (« 3 menus livrés coûtent 15 € »): the side's memory, from stop to stop (C)
  const seen = [...(w.seen ?? []), { sit: o.sit, x, y, key: `${o.sit}:${x}:${(w.seen ?? []).length}` }].slice(-5);
  return { ...w, last: x, notes, seen, m };
}

/** After a run: a NEW order (another number of the same situation after a mismatch, once), or the rule. */
export function next(w, stop, rnd = Math.random) {
  if (w.m.moment !== 'ran') return w;
  const queue = [...w.m.queue];
  let extra = w.m.extra;
  if (!w.m.match && stop.mode !== 'find' && !w.m.order.again) {
    const o = w.m.order;
    const x = freshX(o, w.runs, stop.reserved[o.sit], stop.mode);
    if (x != null) {
      queue.splice(w.m.k + 1, 0, { ...queue[w.m.k], x, again: true });
      extra += 1;
    }
  }
  const k = w.m.k + 1;
  const v = { ...w, m: { ...w.m, queue, extra, k } };
  return k < queue.length ? deal(v, stop, rnd) : toRule(v, stop);
}

/** 3 · the rule: the modules leave the machine (ticket), x ↦ □ (write), or the two words on his column (find). */
function toRule(w, stop) {
  const R = stop.rule;
  if (stop.mode === 'ticket') {
    const v = switchSit(w, R.sit, []);
    return { ...v, x: R.range[0], m: { ...v.m, moment: 'rule', order: R, left: R.mods, seal: null } };
  }
  if (stop.mode === 'write') {
    const v = switchSit(w, R.sit, w.built?.[R.sit] ?? R.mods);
    return { ...v, m: { ...v.m, moment: 'rule', order: R, expr: null, seal: null } };
  }
  const col = w.m.found?.[R.sit] ?? findOf(stop.orders.find((o) => o.sit === R.sit));
  const v = switchSit(w, R.sit, R.mods);
  return { ...v, x: col, last: col, m: { ...v.m, moment: 'rule', order: R, col, words: {}, seal: null } };
}
/** 3 · « write »: the expression he lays after x ↦. */
export function pickExpr(w, id) {
  if (w.m.moment !== 'rule' || !exprChipsOf(w.m.order.mods).some((c) => c.id === id)) return w;
  return { ...w, m: { ...w.m, expr: id, pick: null } };
}
/** 3 · « find »: a word laid on a cell of a column (`x:7`, `y:7`); a word is on one cell at a time. */
export function placeWord(w, word, cell) {
  if (!['rule', 'seal'].includes(w.m.moment) || !WORDS[word]) return w;
  const words = { ...(w.m.words ?? {}) };
  for (const c of Object.keys(words)) if (words[c] === word) delete words[c];
  words[cell] = word;
  return { ...w, m: { ...w.m, words, pick: null } };
}
/** His rule for the words: which word he put on what ENTERED, which on what CAME OUT. */
const wordRuleOf = (w) => {
  const col = w.m.col;
  return { onX: w.m.words?.[`x:${col}`] ?? null, onY: w.m.words?.[`y:${col}`] ?? null };
};
export function canSeal(w, stop) {
  if (w.m.moment !== 'rule') return false;
  if (stop.mode === 'ticket') return w.mods.length > 0;
  if (stop.mode === 'write') return Boolean(w.m.expr);
  const r = wordRuleOf(w);
  return Boolean(r.onX && r.onY);
}

/** 4 · the world tests HIS rule on a number he has not run (and not tested before). */
export function seal(w, stop) {
  if (!canSeal(w, stop)) return w;
  const R = stop.rule;
  const avoid = [
    ...xsOf(w.runs),
    ...w.m.sealsTried,
    ...(stop.reserved?.[R.sit] ?? []),
    ...(stop.mode === 'find' ? [w.m.col] : []),
  ];
  let his = w.mods;
  if (stop.mode === 'write') his = exprChipsOf(R.mods).find((c) => c.id === w.m.expr).mods;
  if (stop.mode === 'find') his = R.mods; // the machine is the kiosk; what is tested is his words
  const s = sealOf({ truth: R.mods, his, range: R.range, avoid, near: situationOf(R.sit).x0 });
  if (stop.mode === 'find') {
    const r = wordRuleOf(w);
    s.ok = r.onX === 'ant' && r.onY === 'img';
    s.rule = r;
  }
  return { ...w, m: { ...w.m, moment: 'seal', seal: { ...s, shown: false }, sealsTried: [...w.m.sealsTried, s.x] } };
}
/** 4 · the test run is over: sealed, or both tickets side by side. */
export function sealed(w) {
  if (w.m.moment !== 'seal' || w.m.seal.shown) return w;
  const s = { ...w.m.seal, shown: true };
  const m = { ...w.m, seal: s };
  if (s.ok) m.moment = 'sealed';
  else m.miss = w.m.miss + 1;
  const built = s.ok ? { ...w.built, [w.sit]: w.mods } : w.built;
  return { ...w, built, m };
}
/** 4 · the seal failed: back to his rule, which he keeps and changes. */
export function rebuild(w) {
  if (w.m.moment !== 'seal' || !w.m.seal.shown || w.m.seal.ok) return w;
  return { ...w, last: null, m: { ...w.m, moment: 'rule' } };
}

// ───────────────────────── what the screen says ─────────────────────────

/** The formula line on top, centred (TeX). It never holds a value he has to predict. */
export function formulaOf(w, stop, running) {
  const m = w.m;
  const o = m.order;
  const n = o.name;
  if (m.moment === 'predict' && stop.mode === 'find')
    return m.last && !running
      ? `${n}(${nTex(m.last.x)}) = ${nTex(m.last.y)} \\qquad ${n}(x) = ${nTex(o.target)} \\quad x = \\,?`
      : `${n}(x) = ${nTex(o.target)} \\qquad x = \\,?`;
  if (m.moment === 'predict') return `${n}(${nTex(o.x)}) = \\,?`;
  if (m.moment === 'ran') return calcTex(n, w.mods, launchX(w, stop));
  if (m.moment === 'rule' && stop.mode === 'ticket') return `${n}(x) = ${w.mods.length ? exprTex(w.mods) : '\\,?'}`;
  if (m.moment === 'rule' && stop.mode === 'write') {
    const c = exprChipsOf(o.mods).find((e) => e.id === m.expr);
    return `${n} : x \\mapsto ${c ? c.tex : '\\,?'}`;
  }
  if (m.moment === 'rule') return `${n}(${nTex(m.col)}) = ${nTex(outOf(o.mods, m.col))}`;
  if (m.moment === 'seal') return `${n}(${nTex(m.seal.x)}) = \\,?`;
  return calcTex(n, o.mods, m.seal.x);
}

/** The name the rule gets once sealed. */
export function namedOf(w, stop) {
  const s = w.m.seal;
  const o = w.m.order;
  const n = o.name;
  if (stop.mode === 'ticket')
    return `Clé scellée. $${nTex(s.truth)}$ est *l’image* de $${nTex(s.x)}$ par $${n}$${NB}: on écrit $${n}(${nTex(s.x)}) = ${nTex(s.truth)}$.`;
  if (stop.mode === 'write')
    return `Clé scellée. On écrit $${n} : x \\mapsto ${exprTex(o.mods)}$${NB}: à chaque nombre $x$, la machine associe *un seul* nombre, $${n}(x)$.`;
  return `Clé scellée. $${nTex(s.truth)}$ est *l’image* de $${nTex(s.x)}$ par $${n}$${NN}; $${nTex(s.x)}$ est *un antécédent* de $${nTex(s.truth)}$.`;
}

/** Zéro's band: what he says, and the next gesture. */
export function bandOf(w, stop, running) {
  const m = w.m;
  const o = m.order;
  if (running && m.moment === 'seal')
    return {
      say: `Je teste ta règle sur un nombre que tu n’as pas lancé${NB}: $${nTex(m.seal.x)}$.`,
      hint: 'Regarde.',
    };
  if (running) return { say: 'La machine calcule ta commande…', hint: 'Regarde les modules travailler.' };
  if (m.moment === 'predict') {
    if (stop.mode === 'ticket')
      return { say: o.say, hint: `Glisse un ticket sur «${NB}ton ticket${NB}», puis lance la machine.` };
    if (stop.mode === 'write') return { say: o.say, hint: 'Glisse deux nombres dans l’écran, puis lance la machine.' };
    return {
      say: m.why ?? o.say,
      hint: 'Glisse un nombre dans l’entrée (ou règle-le), puis lance. Tes essais restent dans le tableau.',
    };
  }
  if (m.moment === 'ran') {
    const y = valSay(o, m.out);
    if (stop.mode === 'find')
      return {
        say: `Le ticket affiche ${valSay(o, o.target)}${NB}: il fallait entrer $${nTex(launchX(w, stop))}$. Tu l’as trouvé.`,
        hint: 'Une nouvelle commande t’attend.',
      };
    if (m.match)
      return { say: `C’est bien ton ticket${NB}: la machine sort ${y}.`, hint: 'Une nouvelle commande t’attend.' };
    return { say: `La machine sort ${y}. ${m.why}`, hint: 'Une nouvelle commande t’attend.' };
  }
  if (m.moment === 'rule') {
    if (stop.mode === 'ticket')
      return {
        say: `${o.title}${NB}: les modules ont quitté sa machine${NN}! Reconstruis-la avec le plateau${NB}: tes lancers sont dans le tableau.`,
        hint: 'Glisse les modules, règle leurs nombres avec − et +, puis scelle.',
      };
    if (stop.mode === 'write')
      return {
        say: `Écris ce que fait la machine du ${o.title.replace(/^Le /, '')} à *n’importe quel* nombre $x$.`,
        hint: `Glisse une expression après $x \\mapsto$, puis scelle.`,
      };
    return {
      say: `Ta colonne${NB}: $${nTex(m.col)}$ est entré, $${nTex(outOf(o.mods, m.col))}$ est sorti. Pose les deux mots sur tes deux nombres.`,
      hint: 'Glisse chaque mot sur une case de ta colonne, puis scelle.',
    };
  }
  if (m.moment === 'seal') {
    const s = m.seal;
    if (stop.mode === 'find')
      return {
        say: `J’ai lancé $${nTex(s.x)}$, il est sorti $${nTex(s.truth)}$. Avec tes mots, la phrase ne dit pas ce qui est entré et ce qui est sorti.`,
        hint: 'Change tes mots de place, puis scelle à nouveau.',
      };
    return {
      say: `Avec $${nTex(s.x)}$, ta règle donne ${valSay(o, s.his)}, la borne ${valSay(o, s.truth)}.`,
      hint: `Reconstruis ta règle${NB}: je la testerai sur un autre nombre.`,
    };
  }
  return { say: namedOf(w, stop), hint: `Continue${NB}: la galerie t’attend.` };
}

/** The number of the stop: what the walk reads. */
export const missionData = (w, stop, running) => ({
  'data-lab-mission': stop.id,
  'data-lab-moment': running ? (w.m.moment === 'seal' ? 'seal' : 'run') : w.m.moment === 'ran' ? 'run' : w.m.moment,
  'data-lab-order': `${w.m.k + 1}/${w.m.queue.length}`,
  'data-lab-order-x': w.m.order?.x != null ? String(launchX(w, stop)) : '',
  'data-lab-his':
    w.m.his == null ? '' : typeof w.m.his === 'object' ? `${w.m.his.in ?? ''}|${w.m.his.out ?? ''}` : String(w.m.his),
  'data-lab-match': w.m.match == null ? '' : w.m.match ? '1' : '0',
  'data-lab-miss': String(w.m.miss),
  'data-lab-seal': w.m.seal ? (w.m.seal.shown ? (w.m.seal.ok ? 'ok' : 'no') : 'test') : '',
});
