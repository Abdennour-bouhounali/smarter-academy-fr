/**
 * THE SCENE KIND `convert` — PURE (no React, no DOM): a compound quantity said in ANOTHER unit, and an area or a
 * volume changed of unit with a power of ten — in the swimming pool of the kind `rate`, whose director it shares
 * (`../rate/director.js`, these rules passed as `R`).
 *
 * A question is an object (the lesson's data). Whatever he chooses is PLAYED line after line on the board; the film
 * stops at his first step that does not hold, and the right answer is never said after a miss:
 *   `chain`  { q, v, from: [uA, uB], to: [uA2, uB2] }   `v` uA/uB to say in uA2/uB2 (q: 'speed' | 'flow'). He chooses
 *                                                       how the upper measure changes (`size`: × k, ÷ k, a decoy),
 *                                                       how many small durations the big one holds (`time`: 60, 100,
 *                                                       3 600), and writes the result (`v`). A handle whose unit does
 *                                                       not change is not shown. Then the place plays both: the
 *                                                       measure and HIS result run side by side.
 *   `power`  { dim, big, small, v, dir, litre? }        `v` big² (or big³) to say in small² (small³) — `dir: 'down'`
 *                                                       — or the other way (`'up'`). He chooses × or ÷ (`op`) and the
 *                                                       exponent of 10 (`n`). `litre`: the small cube is the dm³,
 *                                                       named L.
 * `checkConvert(spec)` THROWS on data the scene cannot play.
 */
import { addRow, nextIndex, stepChoice } from '../rate/rate';

export { addRow, nextIndex, stepChoice };

const NB = ' ';
const NN = ' ';
const KINDS = ['chain', 'power'];
const T = (s) => `\\text{${s}}`;
const M = (s) => `$${s}$`;

/** A size unit: what it measures, its power of ten against the base unit (m, L). */
const SIZE = {
  km: ['len', 3],
  m: ['len', 0],
  cm: ['len', -2],
  'm³': ['vol', 3],
  L: ['vol', 0],
  mL: ['vol', -3],
};
const TIME = { s: 1, min: 60, h: 3600 };
/** How many small durations a big one may hold: the three he chooses from. */
export const TIMES = [60, 100, 3600];
/** A length unit's power of ten against the metre (the side of a square, the edge of a cube). */
const SIDE = { km: 3, m: 0, dm: -1, cm: -2, mm: -3 };
const NAME = {
  km: 'kilomètre',
  m: 'mètre',
  cm: 'centimètre',
  'm³': 'mètre cube',
  L: 'litre',
  mL: 'millilitre',
  s: 'seconde',
  min: 'minute',
  h: 'heure',
};
const SAME = { speed: 'la même vitesse', flow: 'le même débit' };
const WHOLE = { speed: 'la même distance', flow: 'le même volume' };

// ───────────────────────── numbers ─────────────────────────
const group = (s, sep) => s.replace(/\B(?=(\d{3})+(?!\d))/g, sep);
const split = (v, n) => {
  const [i, d] = v.toFixed(n).split('.');
  return [i, (d ?? '').replace(/0+$/, '')];
};
export const numTex = (v, n = 6) => {
  const [i, d] = split(v, n);
  return `${group(i, '\\,')}${d ? `{,}${d}` : ''}`;
};
export const numText = (v, n = 6) => {
  const [i, d] = split(v, n);
  return `${group(i, NN)}${d ? `,${d}` : ''}`;
};
const clean = (v) => Math.round(v * 1e6) / 1e6;
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const qty = (v, u) => `${numTex(v)}\\,${T(u)}`;
const said = (v, u) => `${M(numTex(v))}${NB}${u}`;
const hisNum = (v) => (v ? numTex(v) : '\\ldots');
const rateUnit = ([a, b]) => `${a}/${b}`;
const inOne = (u) => `${T(` en${NB}`)} 1\\,${T(u)}`;

// ───────────────────────── a chain ─────────────────────────
/**
 * The PLAN of a chain: `hasSize`, `k` (the factor between the two size units), `sizeDir` (0: he multiplies, 1: he
 * divides), `decoy` (the wrong factor offered); `hasTime`, `T` (how many small durations the big one holds), `down`
 * (the new duration is the smaller one: he divides at the end), `bigT` and `smallT` (the two duration units);
 * `steps`: his word handles, in the order the board works them.
 */
export function planOf(n) {
  const e = SIZE[n.from[0]][1] - SIZE[n.to[0]][1];
  const k = 10 ** Math.abs(e);
  const tf = TIME[n.from[1]];
  const tt = TIME[n.to[1]];
  const hasSize = e !== 0;
  const hasTime = tf !== tt;
  const down = tf > tt;
  const steps = [];
  if (hasSize && (down || !hasTime)) steps.push('size');
  if (hasTime) steps.push('time');
  if (hasSize && hasTime && !down) steps.push('size');
  return {
    hasSize,
    k,
    sizeDir: e > 0 ? 0 : 1,
    decoy: k >= 100 ? k / 10 : k * 10,
    hasTime,
    T: Math.max(tf, tt) / Math.min(tf, tt),
    down,
    bigT: down ? n.from[1] : n.to[1],
    smallT: down ? n.to[1] : n.from[1],
    steps,
  };
}
/** The quantity in the new unit. */
export function convertedOf(n) {
  const e = SIZE[n.from[0]][1] - SIZE[n.to[0]][1];
  return clean((n.v * 10 ** e * TIME[n.to[1]]) / TIME[n.from[1]]);
}
/** A `size` choice: its sign and its factor — 0 × k, 1 ÷ k, 2 the decoy (the right way, another factor). */
const sizeParts = (n, c) => {
  const P = planOf(n);
  const div = c === 1 || (c === 2 && P.sizeDir === 1);
  return [div ? '÷' : '×', c === 2 ? P.decoy : P.k];
};
/** What a `size` choice does to a number. */
export function sizeMul(n, c) {
  const [op, k] = sizeParts(n, c);
  return op === '÷' ? 1 / k : k;
}
/** « × 1 000 », « ÷ 100 ». */
export const sizeLabel = (n, c) => {
  const [op, k] = sizeParts(n, c);
  return `${op}${NB}${numText(k)}`;
};
const sizeTex = (n, c) => {
  const [op, k] = sizeParts(n, c);
  return `${op === '÷' ? '\\div' : '\\times'} ${numTex(k)}`;
};
/** « 3 600 s »: a choice of the `time` handle. */
export const timeLabel = (n, i) => `${numText(TIMES[i])}${NB}${planOf(n).smallT}`;
export const rightTime = (n) => TIMES.indexOf(planOf(n).T);

// ───────────────────────── a power ─────────────────────────
const SUP = { 2: '²', 3: '³' };
/** The exponent of 10 for the side, and for the area or the volume. */
export const sideExp = (n) => SIDE[n.big] - SIDE[n.small];
export const powerExp = (n) => sideExp(n) * n.dim;
const bigUnit = (n) => `${n.big}${SUP[n.dim]}`;
const smallUnit = (n) => (n.litre ? 'L' : `${n.small}${SUP[n.dim]}`);
export const fromUnit = (n) => (n.dir === 'down' ? bigUnit(n) : smallUnit(n));
export const toUnit = (n) => (n.dir === 'down' ? smallUnit(n) : bigUnit(n));
const rightOp = (n) => (n.dir === 'down' ? 0 : 1);
/** The measure in the new unit, with HIS operation and HIS exponent. */
const poweredOf = (n, op, e) => clean(op === 0 ? n.v * 10 ** e : n.v / 10 ** e);

// ───────────────────────── his handles ─────────────────────────
export function handlesOf(G, n = null) {
  if (G.kind === 'power') return ['op', 'n'];
  return n ? [...planOf(n).steps, 'v'] : ['v'];
}
export const isChoice = (name) => name === 'size' || name === 'time' || name === 'op';
export const LEVER = { chain: 'Convertir', power: 'Convertir' };
export const ordersOf = (G, n, dealt) =>
  G.kind === 'power' ? { op: [0, 1] } : { size: dealt([0, 1, 2]), time: dealt([0, 1, 2]) };
export function rangeOf(G, name) {
  if (name === 'op') return [0, 1];
  if (name === 'size' || name === 'time') return [0, 1, 2];
  if (name === 'n') return [0, 12];
  return [0, 9999];
}
export const startHis = (G, n) => Object.fromEntries(handlesOf(G, n).map((k) => [k, isChoice(k) ? -1 : 0]));
export function setHandle(G, his, name, v) {
  if (!(name in his)) return his;
  let next;
  if (isChoice(name)) {
    if (!rangeOf(G, name).includes(v)) return his;
    next = v;
  } else {
    const [lo, hi] = rangeOf(G, name);
    next = Math.max(lo, Math.min(hi, Math.round(v)));
  }
  return next === his[name] ? his : { ...his, [name]: next };
}
export function mustChoose(G, his) {
  if (G.kind === 'power') {
    if (his.op < 0) return 'Choisis d’abord ton opération.';
    return his.n ? null : 'Règle d’abord l’exposant de 10.';
  }
  if ('size' in his && his.size < 0) return 'Choisis d’abord comment change la première mesure.';
  if ('time' in his && his.time < 0) return 'Choisis d’abord la durée.';
  return his.v ? null : 'Écris d’abord ton résultat.';
}

/** The numbers the right answer carries (what a claim compares): three naturals under 1 000 at most. */
export function answerOf(G, n) {
  if (G.kind === 'power') return [rightOp(n), powerExp(n)];
  const P = planOf(n);
  return [P.hasSize ? P.sizeDir : 0, P.hasTime ? rightTime(n) : 0, convertedOf(n)];
}
/**
 * What a launch gives: `ok`, `why` (HIS first step that does not hold: 'size', 'time', 'value', 'op', 'n'), `values`
 * (his numbers, as `answerOf` orders them); for a chain whose steps hold, `mine` (where HIS result leads on the lane,
 * the measure standing at 0.7) and `back` (his result said in the first unit).
 */
export function outcomeOf(G, n, his) {
  if (G.kind === 'power') {
    const ok = his.op === rightOp(n) && his.n === powerExp(n);
    return { ok, why: ok ? null : his.op !== rightOp(n) ? 'op' : 'n', values: [his.op, his.n] };
  }
  const P = planOf(n);
  const right = { size: P.sizeDir, time: rightTime(n) };
  const values = [P.hasSize ? his.size : 0, P.hasTime ? his.time : 0, his.v];
  const off = P.steps.find((s) => his[s] !== right[s]);
  if (off) return { ok: false, why: off, values };
  const ans = convertedOf(n);
  const ok = his.v === ans;
  return {
    ok,
    why: ok ? null : 'value',
    values,
    mine: Math.max(0.06, Math.min((his.v / ans) * 0.7, 0.95)),
    back: clean((his.v * n.v) / ans),
  };
}
/** The FILM of a launch: `line` (how many lines of the board are written), `run` (the two lanes run). */
export function playOf(G, n, his, o) {
  if (G.kind === 'power') {
    if (o.why === 'op') return [];
    return o.ok ? [{ line: 1 }, { line: 2 }, { line: 3 }] : [{ line: 1 }];
  }
  const { steps } = planOf(n);
  const at = steps.indexOf(o.why);
  if (at >= 0) return steps.slice(0, at + 1).map((_, i) => ({ line: i + 1 }));
  const all = steps.length + 1;
  return [...Array.from({ length: all }, (_, i) => ({ line: i + 1 })), { line: all, run: true }];
}
export function winOf(G, n) {
  if (G.kind === 'power') return { op: rightOp(n), n: powerExp(n) };
  const P = planOf(n);
  return {
    ...(P.hasSize ? { size: P.sizeDir } : {}),
    ...(P.hasTime ? { time: rightTime(n) } : {}),
    v: convertedOf(n),
  };
}

// ───────────────────────── the board ─────────────────────────
/** What the board says before anything is chosen. */
export function startTex(G, n) {
  if (G.kind === 'power') return `${qty(n.v, fromUnit(n))} = \\;?\\; ${T(toUnit(n))}`;
  return `${qty(n.v, rateUnit(n.from))} : \\; ${qty(n.v, n.from[0])}${inOne(n.from[1])}`;
}
/**
 * The lines of the board, written with HIS choices: one per step, then the conclusion. `bare` (his steps hold, his
 * result does not): the calculations are written but NOT worked — the board must not tell the number he missed.
 */
export function linesOf(G, n, his, bare = false) {
  if (G.kind === 'power') {
    const p = sideExp(n);
    const N = powerExp(n);
    const small = `${n.small}${SUP[n.dim]}`;
    const tens = Array.from({ length: n.dim }, () => `10^{${p}}`).join(' \\times ');
    const litre = n.litre ? ` = 10^{${N}}\\,${T('L')}` : '';
    const op = his.op === 1 ? '\\div' : '\\times';
    return [
      `1\\,${T(n.big)} = ${qty(10 ** p, n.small)} = 10^{${p}}\\,${T(n.small)}`,
      `1\\,${T(bigUnit(n))} = ${tens}\\,${T(small)} = 10^{${N}}\\,${T(small)}${litre}`,
      `${numTex(n.v)} ${op} 10^{${his.n}} = ${qty(poweredOf(n, his.op, his.n), toUnit(n))}`,
    ];
  }
  const P = planOf(n);
  const [uA, uB] = n.from;
  const [uA2, uB2] = n.to;
  const Tm = P.hasTime ? TIMES[his.time] : 1;
  const mul = P.hasSize ? sizeMul(n, his.size) : 1;
  const sizeOn = (x) => `${x} ${sizeTex(n, his.size)}\\,${T(uA2)}`;
  const last = `${qty(n.v, rateUnit(n.from))} ${bare ? '\\neq' : '='} ${hisNum(his.v)}\\,${T(rateUnit(n.to))}`;
  if (!P.hasTime) {
    const sized = `${qty(n.v, uA)} = ${sizeOn(numTex(n.v))}`;
    return [bare ? sized : `${sized} = ${qty(clean(n.v * mul), uA2)}`, last];
  }
  if (P.down) {
    const a = clean(n.v * mul);
    const sized = `${qty(n.v, uA)} = ${sizeOn(numTex(n.v))}`;
    const top = !P.hasSize ? qty(n.v, uA2) : bare ? sizeOn(numTex(n.v)) : qty(a, uA2);
    const end = `${hisNum(his.v)}\\,${T(rateUnit(n.to))}`;
    return [
      ...(P.hasSize ? [bare ? sized : `${sized} = ${qty(a, uA2)}`] : []),
      `1\\,${T(uB)} = ${qty(Tm, uB2)}`,
      `\\dfrac{${top}}{${qty(Tm, uB2)}} ${bare ? '\\neq' : '='} ${end}`,
    ];
  }
  const a = clean(n.v * Tm);
  const prod = `${numTex(n.v)} \\times ${numTex(Tm)}`;
  const first = `1\\,${T(uB2)} = ${qty(Tm, uB)} : \\; ${prod}${bare ? `\\,${T(uA)}` : ` = ${qty(a, uA)}`}`;
  if (!P.hasSize) return [first, last];
  const second = bare
    ? `${prod}\\,${T(uA)} = ${sizeOn(prod)}`
    : `${qty(a, uA)} = ${sizeOn(numTex(a))} = ${qty(clean(a * mul), uA2)}`;
  return [first, second, last];
}

// ───────────────────────── the words ─────────────────────────
const OP = ['\\times', '\\div'];
/** The formula line while he sets his handles. */
export function askTex(G, n, his) {
  if (G.kind === 'power') {
    const op = his.op < 0 ? '\\;\\ldots\\;' : OP[his.op];
    return `${qty(n.v, fromUnit(n))} = ${numTex(n.v)} ${op} 10^{${his.n || '\\ldots'}}\\;${T(toUnit(n))}`;
  }
  return `${qty(n.v, rateUnit(n.from))} = ${hisNum(his.v)}\\,${T(rateUnit(n.to))}`;
}
/** The formula line once a launch is played. */
export function holdTex(G, n, o, his) {
  if (G.kind === 'power')
    return o.ok ? `${qty(n.v, fromUnit(n))} = ${qty(poweredOf(n, his.op, his.n), toUnit(n))}` : askTex(G, n, his);
  if (o.why !== 'value') return askTex(G, n, his);
  const from = rateUnit(n.from);
  return `${qty(his.v, rateUnit(n.to))} = ${qty(o.back, from)} \\; ${o.back > n.v ? '>' : '<'} \\; ${qty(n.v, from)}`;
}
/** The row a launch leaves in his table. */
export function rowTex(G, n, o, his) {
  if (G.kind === 'power') return `${qty(n.v, fromUnit(n))} \\to ${OP[his.op]}\\, 10^{${his.n}}`;
  return `${qty(n.v, rateUnit(n.from))} \\to ${hisNum(his.v)}\\,${T(rateUnit(n.to))}`;
}
const plural = (u) => `${NAME[u] ?? u}s`;
/** What the host says after a launch: HIS choices and what they mean, never the answer he missed. */
export function runWords(S, G, n, o, his) {
  if (G.kind === 'power') {
    const p = sideExp(n);
    const big = bigUnit(n);
    const small = smallUnit(n);
    const shape = n.dim === 2 ? 'Une aire a deux directions' : 'Un volume a trois directions';
    if (o.ok) {
      const how = n.dir === 'down' ? 'tu multiplies' : 'tu divises';
      const fact = M(`1\\,${T(big)} = 10^{${powerExp(n)}}\\,${T(small)}`);
      return `Dans ${M(`1\\,${T(n.big)}`)}, il y a ${said(10 ** p, n.small)}. ${shape}${NB}: ${fact}, donc ${how} par ${M(`10^{${powerExp(n)}}`)}.`;
    }
    if (o.why === 'op')
      return his.op === 1
        ? `Tu divises${NB}: il y aurait moins de ${small} que de ${big}. Or le ${small} est la plus petite des deux unités${NB}: il en faut davantage.`
        : `Tu multiplies${NB}: il y aurait plus de ${big} que de ${small}. Or le ${big} est la plus grande des deux unités${NB}: il en faut moins.`;
    if (his.n === p)
      return `${M(`10^{${p}}`)}, c’est pour le côté${NB}: une longueur. ${shape}${NB}: compte dans chacune.`;
    const side = his.n > powerExp(n) ? 'trop' : 'trop peu';
    return `Avec ${M(`10^{${his.n}}`)}, tu comptes ${side} de ${small} dans ${M(`1\\,${T(big)}`)}. Regarde le côté, puis compte dans chaque direction.`;
  }
  const P = planOf(n);
  const [uA] = n.from;
  const [uA2] = n.to;
  const from = rateUnit(n.from);
  if (o.ok) {
    const ways = [];
    if (P.hasSize) ways.push(`${M(sizeTex(n, his.size))} pour passer des ${uA} aux ${uA2}`);
    if (P.hasTime) ways.push(`${M(`${P.down ? '\\div' : '\\times'} ${numTex(P.T)}`)} pour changer de durée`);
    const fact = M(`${qty(n.v, from)} = ${qty(his.v, rateUnit(n.to))}`);
    return `${fact}${NB}: ${ways.join(', puis ')}. Les deux avancent ensemble${NB}: c’est ${SAME[n.q]}.`;
  }
  if (o.why === 'size') {
    const [op, k] = sizeParts(n, his.size);
    if (his.size === 2) {
      const [many, one] = P.sizeDir === 0 ? [uA2, uA] : [uA, uA2];
      return `Ce n’est pas ${M(numTex(k))} qui sépare les ${plural(uA)} des ${plural(uA2)}. Retrouve combien de ${plural(many)} il y a dans un seul ${NAME[one]}.`;
    }
    return op === '÷'
      ? `Tu divises${NB}: il y aurait moins de ${plural(uA2)} que de ${plural(uA)} dans ${WHOLE[n.q]}. Or le ${NAME[uA2]} est le plus petit des deux.`
      : `Tu multiplies${NB}: il y aurait plus de ${plural(uA2)} que de ${plural(uA)} dans ${WHOLE[n.q]}. Or le ${NAME[uA2]} est le plus grand des deux.`;
  }
  if (o.why === 'time')
    return `${M(`1\\,${T(P.bigT)}`)} ne dure pas ${said(TIMES[his.time], P.smallT)}. Retrouve combien de ${plural(P.smallT)} il y a dans une seule ${NAME[P.bigT]}.`;
  const side = o.back > n.v ? 'plus' : 'moins';
  return `${said(his.v, rateUnit(n.to))}, cela ferait ${said(o.back, from)}${NB}: c’est ${side} que les ${said(n.v, from)} mesurés. Tes premières lignes tiennent${NB}: refais le dernier calcul.`;
}

// ───────────────────────── the check of a place ─────────────────────────
const fail = (why) => {
  throw new Error(`convert: ${why}`);
};
export function checkConvert(spec) {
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
      if (!isInt(n.v, 1, 9999)) fail(`${where}: a whole measure`);
      if (G.kind === 'power') {
        if (![2, 3].includes(n.dim)) fail(`${where}: an area (2) or a volume (3)`);
        if (!(n.big in SIDE) || !(n.small in SIDE) || !(sideExp(n) > 0))
          fail(`${where}: a big and a small length unit`);
        if (!['down', 'up'].includes(n.dir)) fail(`${where}: down or up`);
        if (n.litre && (n.dim !== 3 || n.small !== 'dm')) fail(`${where}: the litre is the cubic decimetre`);
        if (!isInt(powerExp(n), 2, 9)) fail(`${where}: an exponent from 2 to 9`);
        return;
      }
      if (!SAME[n.q]) fail(`${where}: a speed or a flow (${n.q})`);
      const [uA, uB] = n.from ?? [];
      const [uA2, uB2] = n.to ?? [];
      if (!SIZE[uA] || !SIZE[uA2] || SIZE[uA][0] !== SIZE[uA2][0]) fail(`${where}: two size units of one kind`);
      if (SIZE[uA][0] !== (n.q === 'speed' ? 'len' : 'vol')) fail(`${where}: the size unit of a ${n.q}`);
      if (!TIME[uB] || !TIME[uB2]) fail(`${where}: two duration units`);
      const P = planOf(n);
      if (!P.steps.length) fail(`${where}: a unit changes`);
      if (P.hasTime && !TIMES.includes(P.T)) fail(`${where}: a duration ratio among ${TIMES.join(', ')}`);
      if (P.hasSize && P.k < 10) fail(`${where}: a size factor of 10 at least`);
      if (!isInt(convertedOf(n), 1, 999)) fail(`${where}: a whole result under 1 000 (${convertedOf(n)})`);
      if (convertedOf(n) === n.v) fail(`${where}: a result that is not the measure`);
    });
  });
  return S;
}
