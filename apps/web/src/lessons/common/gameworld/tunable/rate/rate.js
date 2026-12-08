/**
 * THE SCENE KIND `rate` — PURE (no React, no DOM): a COMPOUND quantity lived in a swimming pool — a speed (a buoy
 * carried by the current of the river), a flow (a pump that fills a tank), a mass per volume (a block on a scale).
 * Each is a quotient A ÷ B of two measures: a distance by a duration, a volume by a duration, a mass by a volume.
 *
 * A question is an object (the lesson's data). Whatever he announces is PLAYED in the place — the buoy drifts, the
 * tank fills, the scale's needle turns — and the right answer is never said after a miss:
 *   `find`   { q, uA, uB, a, b }             two measures: he writes the quantity (a ÷ b) and chooses its unit among
 *                                            `uA/uB`, `uB/uA` and `uA·uB`.
 *   `use`    { q, uA, uB, r, known, val }    the quantity r is known, and ONE measure: `known: 'B'` gives the
 *                                            duration (or the volume) and asks A = r × val; `known: 'A'` asks
 *                                            B = val ÷ r. He chooses the operation and writes the result.
 *   `check`  { x, op, y, opts }              a calculation written with its units (`x`, `y`: { v, u }, a unit being
 *                                            [tops, bottoms], `op`: '×' or '÷'): he chooses the unit of the result
 *                                            among `opts`.
 * `q`: 'speed' | 'flow' | 'dens'. `checkRate(spec)` THROWS on data the scene cannot play.
 */
const NB = ' ';
const NN = ' ';
const KINDS = ['find', 'use', 'check'];
const T = (s) => `\\text{${s}}`;
const M = (s) => `$${s}$`;

/** The three compound quantities: their name, their letters, how a sentence says « for each unit of B ». */
const QUANT = {
  speed: { name: 'vitesse', the: 'la vitesse', sym: 'v', A: 'd', B: 't', each: 'à chaque' },
  flow: { name: 'débit', the: 'le débit', sym: 'D', A: 'V', B: 't', each: 'à chaque' },
  dens: { name: 'masse volumique', the: 'la masse volumique', sym: '\\rho', A: 'm', B: 'V', each: 'pour chaque' },
};
/** What a simple unit measures, and its name in a sentence. */
const UNIT = {
  m: ['len', 'mètre'],
  km: ['len', 'kilomètre'],
  cm: ['len', 'centimètre'],
  s: ['time', 'seconde'],
  min: ['time', 'minute'],
  h: ['time', 'heure'],
  L: ['vol', 'litre'],
  'm³': ['vol', 'mètre cube'],
  'dm³': ['vol', 'décimètre cube'],
  'cm³': ['vol', 'centimètre cube'],
  g: ['mass', 'gramme'],
  kg: ['mass', 'kilogramme'],
  t: ['mass', 'tonne'],
};
const SIMPLE = { len: 'une distance', time: 'une durée', vol: 'un volume', mass: 'une masse' };
const COMPOUND = { 'len/time': 'une vitesse', 'vol/time': 'un débit', 'mass/vol': 'une masse volumique' };
const unitWord = (u) => UNIT[u]?.[1] ?? u;

// ───────────────────────── numbers ─────────────────────────
const group = (s, sep) => s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
const split = (v, n) => String(Number(v.toFixed(n))).split('.');
/** A number as French writes it — inside a formula, and in plain text. */
export const numTex = (v, n = 2) => {
  const [i, d] = split(v, n);
  return `${group(i, '\\,')}${d ? `{,}${d}` : ''}`;
};
export const numText = (v, n = 2) => {
  const [i, d] = split(v, n);
  return `${group(i, NN)}${d ? `,${d}` : ''}`;
};
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

// ───────────────────────── units ─────────────────────────
/** A unit is [tops, bottoms]: [['m'], ['s']] is m/s, [['L'], []] is L. */
const power = (list) => {
  const out = [];
  for (const u of list) {
    const at = out.find((e) => e[0] === u);
    if (at) at[1] += 1;
    else out.push([u, 1]);
  }
  return out.map(([u, k]) => (k === 1 ? u : `${u}${k === 2 ? '²' : '³'}`));
};
/** « m/s », « L », « m·s », « L²/min », « 1/min », « sans unité ». */
export function unitText([tops, bottoms]) {
  if (!tops.length && !bottoms.length) return 'sans unité';
  const top = tops.length ? power(tops).join('·') : '1';
  return bottoms.length ? `${top}/${power(bottoms).join('·')}` : top;
}
const sorted = (u) => unitText([[...u[0]].sort(), [...u[1]].sort()]);
const sameUnit = (a, b) => sorted(a) === sorted(b);
/** What a unit measures in these places: « une vitesse », « une durée » — or null. */
export function measureOf([tops, bottoms]) {
  if (tops.length === 1 && !bottoms.length) return SIMPLE[UNIT[tops[0]]?.[0]] ?? null;
  if (tops.length === 1 && bottoms.length === 1)
    return COMPOUND[`${UNIT[tops[0]]?.[0]}/${UNIT[bottoms[0]]?.[0]}`] ?? null;
  return null;
}
/**
 * The units of a calculation worked as fractions: `left` and `right` (the second one turned over for a division),
 * `struck` (which tops and bottoms cancel: [leftTops, leftBottoms, rightTops, rightBottoms] of booleans) and `unit`
 * (what is left).
 */
export function workOf(x, op, y) {
  const left = [[...x[0]], [...x[1]]];
  const right = op === '÷' ? [[...y[1]], [...y[0]]] : [[...y[0]], [...y[1]]];
  const tops = [...left[0].map((u) => ({ u, side: 0 })), ...right[0].map((u) => ({ u, side: 2 }))];
  const bottoms = [...left[1].map((u) => ({ u, side: 1 })), ...right[1].map((u) => ({ u, side: 3 }))];
  for (const b of bottoms) {
    const t = tops.find((e) => !e.gone && e.u === b.u);
    if (t) {
      t.gone = true;
      b.gone = true;
    }
  }
  const all = [...tops, ...bottoms];
  const struck = [0, 1, 2, 3].map((side) => all.filter((e) => e.side === side).map((e) => Boolean(e.gone)));
  const unit = [tops.filter((e) => !e.gone).map((e) => e.u), bottoms.filter((e) => !e.gone).map((e) => e.u)];
  return { left, right, struck, unit };
}
export const resultUnit = (n) => workOf(n.x.u, n.op, n.y.u).unit;
const fracTex = ([tops, bottoms], marks = [[], []]) => {
  const one = (list, gone) => list.map((u, i) => (gone[i] ? `\\cancel{${T(u)}}` : T(u))).join('\\cdot ');
  if (!bottoms.length) return tops.length ? one(tops, marks[0]) : '1';
  return `\\dfrac{${tops.length ? one(tops, marks[0]) : '1'}}{${one(bottoms, marks[1])}}`;
};
const unitTex = (u) => T(unitText(u));
/** The board of a `check` question: the units as fractions; `step` 1 turns a division over, 2 strikes and concludes. */
export function boardTex(n, step = 0) {
  const w = workOf(n.x.u, n.op, n.y.u);
  if (!step) return `${fracTex(n.x.u)} \\;${n.op === '÷' ? '\\div' : '\\times'}\\; ${fracTex(n.y.u)}`;
  if (step === 1) return `${fracTex(w.left)} \\times ${fracTex(w.right)}`;
  const left = fracTex(w.left, [w.struck[0], w.struck[1]]);
  const right = fracTex(w.right, [w.struck[2], w.struck[3]]);
  return `${left} \\times ${right} = ${unitTex(w.unit)}`;
}
/** The three units he may give to a quantity found from two measures. */
export const findUnits = (n) => [
  [[n.uA], [n.uB]],
  [[n.uB], [n.uA]],
  [[n.uA, n.uB], []],
];
const rateUnit = (n) => `${n.uA}/${n.uB}`;

// ───────────────────────── a question ─────────────────────────
export const rateOf = (n) => n.a / n.b;
export const askedOf = (n) => (n.known === 'B' ? n.r * n.val : n.val / n.r);
/** 0: he multiplies, 1: he divides. */
export const opOf = (n) => (n.known === 'B' ? 0 : 1);
export const rightUnit = (n) => n.opts.findIndex((u) => sameUnit(u, resultUnit(n)));
/** The number a `check` calculation gives. */
export const calcOf = (n) => (n.op === '÷' ? n.x.v / n.y.v : n.x.v * n.y.v);

// ───────────────────────── his handles ─────────────────────────
export function handlesOf(G) {
  if (G.kind === 'find') return ['v', 'unit'];
  if (G.kind === 'use') return ['op', 'v'];
  return ['unit'];
}
/** A handle that is a WORD he chooses (the others are numbers he sets). */
export const isChoice = (name) => name === 'unit' || name === 'op';
/** The word on the launch button, by goal. */
export const LEVER = { find: 'Mesurer', use: 'Lancer', check: 'Vérifier' };
/** The order in which the screen shows each word handle's choices: the units dealt anew, × then ÷. */
export const ordersOf = (G, n, dealt) => ({ unit: dealt(rangeOf(G, 'unit', n)), op: [0, 1] });
/** The values a handle takes: [lo, hi] for a number, the list of its choices for a word. */
export function rangeOf(G, name, n = null) {
  if (name === 'op') return [0, 1];
  if (name === 'unit') return G.kind === 'find' ? [0, 1, 2] : (n?.opts ?? []).map((_, i) => i);
  return [0, 9999];
}
/** The units a `unit` handle offers, in the order of its values. */
export const unitsOf = (G, n) => (G.kind === 'find' ? findUnits(n) : n.opts);
/** His numbers start at 0; his words start unsaid (−1). */
export const startHis = (G) => Object.fromEntries(handlesOf(G).map((k) => [k, isChoice(k) ? -1 : 0]));
export function setHandle(G, his, name, v, n = null) {
  let next;
  if (isChoice(name)) {
    if (!rangeOf(G, name, n).includes(v)) return his;
    next = v;
  } else {
    const [lo, hi] = rangeOf(G, name, n);
    next = Math.max(lo, Math.min(hi, Math.round(v)));
  }
  return next === his[name] ? his : { ...his, [name]: next };
}
/** The next choice of a word handle (↑ ↓), in the order the screen shows (`order`). */
export function stepChoice(order, now, dir) {
  const i = order.indexOf(now);
  return order[i < 0 ? (dir > 0 ? 0 : order.length - 1) : (i + dir + order.length) % order.length];
}
/** What is still to choose before a launch: null, or a sentence. */
export function mustChoose(G, his) {
  if (G.kind === 'find' && his.unit < 0) return 'Choisis d’abord l’unité de ton résultat.';
  if (G.kind === 'use' && his.op < 0) return 'Choisis d’abord ton opération.';
  if (G.kind === 'check' && his.unit < 0) return 'Choisis d’abord une unité.';
  return null;
}

/** The numbers the right answer of a question carries (what a claim compares). */
export function answerOf(G, n) {
  if (G.kind === 'find') return [rateOf(n), 0];
  if (G.kind === 'use') return [opOf(n), askedOf(n)];
  return [rightUnit(n)];
}
/**
 * What a launch gives: `ok`, `why` (what is off in HIS answer), `values` (his numbers, as `answerOf` orders them) and
 * what the place plays, in the unit of A: `reached` (where the buoy, the water, the needle stop), `mark` (what he
 * announced), `target` (a measure the question gives), `ref` (the amount the gauge is drawn for), `count` (the
 * duration or the volume the counter shows).
 */
export function outcomeOf(G, n, his) {
  if (G.kind === 'find') {
    const value = his.v === rateOf(n);
    const ok = value && his.unit === 0;
    return {
      ok,
      why: ok ? null : value ? 'unit' : 'value',
      values: [his.v, his.unit],
      reached: n.a,
      target: n.a,
      mark: value ? null : his.v * n.b,
      ref: n.a,
      count: n.b,
    };
  }
  if (G.kind === 'use') {
    const ans = askedOf(n);
    const ok = his.op === opOf(n) && his.v === ans;
    const base = { ok, why: ok ? null : his.op !== opOf(n) ? 'op' : 'value', values: [his.op, his.v] };
    if (n.known === 'B') return { ...base, reached: ans, target: null, mark: his.v, ref: ans, count: n.val };
    return { ...base, reached: n.r * his.v, target: n.val, mark: null, ref: n.val, count: his.v };
  }
  const ok = his.unit === rightUnit(n);
  return { ok, why: ok ? null : 'unit', values: [his.unit] };
}
/**
 * The FILM of a launch, frame after frame: `mark` (what he announced is planted on the gauge), `run` (the buoy has
 * drifted, the tank has filled, the block is on the scale), `ghost` (where HIS quantity would have led), `step` (the
 * board of units: 1 the division turned over, 2 the units struck).
 */
export function playOf(G, n, his, o) {
  if (G.kind === 'check') return o.ok ? [{ step: 1 }, { step: 2 }] : [];
  if (G.kind === 'find') return o.mark === null ? [{ run: true }] : [{ run: true }, { run: true, ghost: true }];
  if (o.why === 'op') return [];
  return n.known === 'B' ? [{ mark: true }, { mark: true, run: true }] : [{ run: true }];
}
/** The handles that win a question. */
export function winOf(G, n) {
  if (G.kind === 'find') return { v: rateOf(n), unit: 0 };
  if (G.kind === 'use') return { op: opOf(n), v: askedOf(n) };
  return { unit: rightUnit(n) };
}

// ───────────────────────── the words ─────────────────────────
const qty = (v, u) => `${numTex(v)}\\,${T(u)}`;
const said = (v, u) => `${M(numTex(v))}${NB}${u}`;
const hisNum = (v) => (v ? numTex(v) : '\\ldots');
const OP = ['\\times', '\\div'];
const hisOp = (op) => (op < 0 ? '\\;\\ldots\\;' : OP[op]);
/** The two terms of a `use` calculation, in the order he writes them. */
const termsOf = (n) =>
  n.known === 'B' ? [qty(n.r, rateUnit(n)), qty(n.val, n.uB)] : [qty(n.val, n.uA), qty(n.r, rateUnit(n))];
const askedUnit = (n) => (n.known === 'B' ? n.uA : n.uB);
const askedSym = (n) => QUANT[n.q][n.known === 'B' ? 'A' : 'B'];
/** A `check` calculation, with its numbers and its units. */
export const calcTex = (n) =>
  `${qty(n.x.v, unitText(n.x.u))} ${n.op === '÷' ? '\\div' : '\\times'} ${qty(n.y.v, unitText(n.y.u))}`;
/** A `use` question seen as a calculation on units (the board that confirms it). */
function boardOfUse(n) {
  const rate = [[n.uA], [n.uB]];
  return n.known === 'B'
    ? { x: { u: rate }, op: '×', y: { u: [[n.uB], []] } }
    : { x: { u: [[n.uA], []] }, op: '÷', y: { u: rate } };
}
/** The formula line while he sets his handles. */
export function askTex(G, n, his) {
  if (G.kind === 'find') {
    const unit = his.unit < 0 ? '\\ldots' : unitTex(findUnits(n)[his.unit]);
    return `${QUANT[n.q].sym} = \\dfrac{${qty(n.a, n.uA)}}{${qty(n.b, n.uB)}} = ${hisNum(his.v)}\\;${unit}`;
  }
  if (G.kind === 'use') {
    const [x, y] = termsOf(n);
    return `${askedSym(n)} = ${x} ${hisOp(his.op)} ${y} = ${hisNum(his.v)}\\,${T(askedUnit(n))}`;
  }
  const unit = his.unit < 0 ? '\\ldots' : unitTex(n.opts[his.unit]);
  return `${calcTex(n)} = ${numTex(calcOf(n))}\\;${unit}`;
}
const sideTex = (mine, truth) => (mine > truth ? '>' : '<');
const sideWords = (mine, truth) => (mine > truth ? 'moins' : 'plus');
/** The formula line once a launch is played. */
export function holdTex(G, n, o, his) {
  if (G.kind === 'find') {
    if (o.why !== 'value') return askTex(G, n, his);
    const mine = `${qty(his.v, rateUnit(n))} \\times ${qty(n.b, n.uB)} = ${qty(o.mark, n.uA)}`;
    return `${mine} \\; ${sideTex(o.mark, n.a)} \\; ${qty(n.a, n.uA)}`;
  }
  if (G.kind === 'use') {
    const [x, y] = termsOf(n);
    if (o.ok) return askTex(G, n, his);
    if (o.why === 'op') return `${x} ${OP[his.op]} ${y} \\;\\ne\\; \\ldots\\,${T(askedUnit(n))}`;
    if (n.known === 'B') return `${qty(his.v, n.uA)} \\; ${sideTex(o.mark, o.reached)} \\; ${T('la mesure')}`;
    const mine = `${qty(n.r, rateUnit(n))} \\times ${qty(his.v, n.uB)} = ${qty(o.reached, n.uA)}`;
    return `${mine} \\; ${sideTex(o.reached, n.val)} \\; ${qty(n.val, n.uA)}`;
  }
  return o.ok ? `${calcTex(n)} = ${qty(calcOf(n), unitText(resultUnit(n)))}` : askTex(G, n, his);
}
/** The row a launch leaves in his table. */
export function rowTex(G, n, o, his) {
  if (G.kind === 'find') return `${QUANT[n.q].sym} = ${qty(his.v, unitText(findUnits(n)[his.unit]))}`;
  if (G.kind === 'use') return `${askedSym(n)} = ${termsOf(n).join(` ${OP[his.op]} `)} = ${numTex(his.v)}`;
  return `${calcTex(n)} \\to ${unitTex(n.opts[his.unit])}`;
}
/** What the host says after a launch: HIS numbers and what the place did, never the answer he missed. */
export function runWords(S, G, n, o, his) {
  if (G.kind === 'find') {
    const Q = QUANT[n.q];
    if (o.ok) {
      const calc = M(`${numTex(n.a)} \\div ${numTex(n.b)} = ${numTex(his.v)}`);
      return `${calc}${NB}: ${Q.the} est de ${said(his.v, rateUnit(n))}, soit ${said(his.v, n.uA)} ${Q.each} ${unitWord(n.uB)}.`;
    }
    if (o.why === 'unit') {
      if (his.unit === 1)
        return `Des ${n.uB}/${n.uA} diraient combien de ${unitWord(n.uB)}s il faut pour un seul ${unitWord(n.uA)}${NB}: ce n’est pas ce que tu as calculé.`;
      return `L’unité ${n.uA}·${n.uB} viendrait d’une multiplication${NB}: toi, tu as divisé une mesure par l’autre.`;
    }
    const side = o.mark > n.a ? 'plus' : 'moins';
    return `À ${said(his.v, rateUnit(n))}, en ${said(n.b, n.uB)}, cela ferait ${said(o.mark, n.uA)}${NB}: c’est ${side} que les ${said(n.a, n.uA)} mesurés.`;
  }
  if (G.kind === 'use') {
    const u = askedUnit(n);
    if (o.ok) {
      const [x, y] = n.known === 'B' ? [n.r, n.val] : [n.val, n.r];
      const calc = M(`${numTex(x)} ${OP[his.op]} ${numTex(y)} = ${numTex(his.v)}`);
      return `${calc}${NB}: ${said(his.v, u)}. Les unités le confirment${NB}: ${M(boardTex(boardOfUse(n), 2))}.`;
    }
    if (o.why === 'op')
      return n.known === 'B'
        ? `Tu divises des ${rateUnit(n)} par des ${n.uB}${NB}: le résultat ne serait pas en ${n.uA}. Regarde les unités.`
        : `Tu multiplies des ${n.uA} par des ${rateUnit(n)}${NB}: le résultat ne serait pas en ${n.uB}. Regarde les unités.`;
    if (n.known === 'B')
      return `Tu annonces ${said(his.v, u)}${NB}; la mesure en donne ${sideWords(o.mark, o.reached)}.`;
    const side = o.reached > n.val ? 'plus' : 'moins';
    return `En ${said(his.v, n.uB)}, à ${said(n.r, rateUnit(n))}, cela fait ${said(o.reached, n.uA)}${NB}: c’est ${side} que les ${said(n.val, n.uA)} voulus.`;
  }
  const mine = n.opts[his.unit];
  const what = measureOf(mine);
  if (o.ok)
    return `Les unités se calculent comme des nombres${NB}: il reste des ${unitText(mine)}${what ? `, c’est ${what}` : ''}.`;
  return `Ce calcul ne donne pas des ${unitText(mine)}${what ? ` (${what})` : ''}. Écris chaque unité comme une fraction, puis simplifie comme avec des nombres.`;
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 6 ? next.slice(next.length - 6) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;
/** Where an amount stands on the gauge, from 0 to 1 (the reference amount stands at 0.7; nothing goes past 0.95). */
export const gaugeAt = (amount, ref) => Math.min((amount / ref) * 0.7, 0.95);

// ───────────────────────── the check of a place ─────────────────────────
const fail = (why) => {
  throw new Error(`rate: ${why}`);
};
const isUnit = (u) => Array.isArray(u) && u.length === 2 && u.every((l) => Array.isArray(l) && l.every((e) => UNIT[e]));
const twoDecimals = (v) => Math.abs(v * 100 - Math.round(v * 100)) < 1e-9;
export function checkRate(spec) {
  if (!spec?.goals?.length) fail('a place has goals');
  const S = { host: 'Le maître-nageur', ...spec };
  S.goals.forEach((G, g) => {
    if (!KINDS.includes(G.kind)) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !isInt(G.battery, 1, 8)) fail(`goal ${g}: a battery has 1 to 8 cells`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals another question after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      if (G.kind === 'check') {
        if (!['×', '÷'].includes(n.op)) fail(`${where}: × or ÷`);
        if (!isUnit(n.x?.u) || !isUnit(n.y?.u)) fail(`${where}: two terms with their units`);
        if (!(n.x.v > 0) || !(n.y.v > 0)) fail(`${where}: two positive numbers`);
        if (!isInt(n.opts?.length, 3, 4) || !n.opts.every(isUnit)) fail(`${where}: three or four units to choose from`);
        if (n.opts.filter((u) => sameUnit(u, resultUnit(n))).length !== 1) fail(`${where}: ONE unit is the result's`);
        if (new Set(n.opts.map(unitText)).size !== n.opts.length) fail(`${where}: a unit is offered once`);
        if (!twoDecimals(calcOf(n))) fail(`${where}: a result with two decimals at most`);
        return;
      }
      if (!QUANT[n.q]) fail(`${where}: a quantity (${n.q})`);
      if (!UNIT[n.uA] || !UNIT[n.uB]) fail(`${where}: units that exist`);
      if (G.kind === 'find') {
        if (!isInt(n.a, 1, 9999) || !isInt(n.b, 2, 9999)) fail(`${where}: two whole measures`);
        if (!isInt(rateOf(n), 2, 999)) fail(`${where}: a whole quantity from 2 to 999 (${rateOf(n)})`);
        if (rateOf(n) === n.b) fail(`${where}: a quantity that is not one of the measures`);
        return;
      }
      if (!['A', 'B'].includes(n.known)) fail(`${where}: the known measure is A or B`);
      if (!isInt(n.r, 2, 999) || !isInt(n.val, 2, 9999)) fail(`${where}: a whole quantity and a whole measure`);
      if (!isInt(askedOf(n), 2, 999)) fail(`${where}: a whole answer from 2 to 999 (${askedOf(n)})`);
      // the other operation must not give the same number
      const other = n.known === 'B' ? n.val / n.r : n.val * n.r;
      if (other === askedOf(n)) fail(`${where}: ONE operation gives it`);
    });
  });
  return S;
}
