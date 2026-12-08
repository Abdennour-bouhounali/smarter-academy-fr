/**
 * THE SCENE KIND `plot` — PURE (no React, no DOM): the plan of a plot in a shared garden. The old plot is a square of
 * side x metres — x is NOT measured yet; the new plot is (x + a) wide and (cx + d) deep: its area is a PRODUCT of two
 * sums, and each bed of the plan is one product of two terms. Whatever he announces is checked by THE TAPE: x is
 * measured (`X`), the plan is drawn to scale with its squares of one metre, and the squares are counted against HIS
 * numbers — one value that does not fit is enough.
 *
 * A question is `[a, c, d, X]` — the plot (x + a)(cx + d), the tape's x. Five kinds of goal:
 *   `parts`  a, d > 0: the area of each of the three beds he does not know — d·x, ac·x, a·d (c·x² is written).
 *   `sum`    a, d > 0: the whole area, reduced: cx² + [ ]x + [ ].
 *   `bands`  a, d > 0: a string cuts the plot in TWO bands — x(cx + d) = cx² + [ ]x and a(cx + d) = [ ]x + [ ].
 *   `signs`  a or d under 0 (a path takes width away): the area reduced, each term with ITS sign.
 *   `check`  `[a, d, w1, w0]`: a signboard claims (x + a)(x + d) = x² + w1·x + w0 — it is wrong. He chooses a value
 *            of x and computes both sides: a value for which they differ REFUTES the board; a value for which they
 *            agree proves nothing (the launch is spent, the question stays).
 * Three kinds about a SQUARE plot of side cx, whose question is `[b, c, X]`:
 *   `swap`   c = 1: a path takes b metres of width, b metres of depth are given back — the plot (x − b)(x + b).
 *            Its area: x² − [ ] (how many squares the exchange loses).
 *   `swapx`  c = 2 or 3: the same exchange on a side cx — [ ]x² − [ ].
 *   `pond`   a square pond of b² square metres in a corner: the area c²x² − b². He orders ONE rectangle of the same
 *            area: (cx + [ ]) wide, (cx − [ ]) deep.
 * A goal with `square: true` writes a product of two equal factors as a square: (x + 3)².
 * `checkPlot(spec)` THROWS on data the scene cannot play.
 */
const NB = ' ';
const NN = ' ';

export const HANDLES = {
  parts: ['b', 'c', 'k'],
  sum: ['c1', 'c0'],
  bands: ['l1', 'r1', 'r0'],
  signs: ['s1', 'n1', 's0', 'n0'],
  check: ['x', 'l', 'r'],
  swap: ['k'],
  swapx: ['m', 'k'],
  pond: ['p', 'q'],
};
/** The kinds about a square plot of side cx: their question is [b, c, X]. */
export const isSide = (kind) => kind === 'swap' || kind === 'swapx' || kind === 'pond';
/** What he can set. A sign (`s1`, `s0`: 0 « + », 1 « − ») starts unchosen (−1). */
export const RANGE = {
  b: [0, 60],
  c: [0, 60],
  k: [0, 99],
  c1: [0, 60],
  c0: [0, 99],
  l1: [0, 60],
  r1: [0, 60],
  r0: [0, 99],
  s1: [0, 1],
  s0: [0, 1],
  n1: [0, 60],
  n0: [0, 99],
  x: [0, 9],
  l: [0, 400],
  r: [0, 400],
  m: [0, 30],
  p: [0, 30],
  q: [0, 30],
};
/** The side of the old plot as the plan draws it while x is not measured: no whole number of metres. */
export const NOMINAL = 4.4;
/** The side x the plan draws for a question: long enough for what a path or a pond takes away. */
export function nominalOf(G, n) {
  if (!G || !n?.length || G.kind === 'check') return NOMINAL;
  const need = isSide(G.kind) ? n[0] / n[1] : Math.max(-n[0], -n[2] / n[1], 0);
  return Math.max(NOMINAL, need + 1.4);
}

const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
/** k·x + b as TeX: « x + 3 », « 2x − 1 », « x ». */
export function linT(k, b) {
  const parts = [];
  if (k) parts.push(`${k < 0 ? '-' : ''}${Math.abs(k) === 1 ? '' : Math.abs(k)}x`);
  if (b) parts.push(parts.length ? `${b < 0 ? '-' : '+'} ${Math.abs(b)}` : String(b));
  return parts.length ? parts.join(' ') : '0';
}
/** c2·x² + c1·x + c0 as TeX: a term that is 0 is not written. */
export function quadT(c2, c1, c0) {
  const rest = linT(c1, c0);
  if (!c2) return rest;
  const head = `${c2 < 0 ? '-' : ''}${Math.abs(c2) === 1 ? '' : Math.abs(c2)}x^2`;
  if (rest === '0') return head;
  return `${head} ${rest.startsWith('-') ? `- ${rest.slice(1)}` : `+ ${rest}`}`;
}
/** The two factors of a question: [[1, a], [c, d]]. */
const factorsOf = (G, n) =>
  G.kind === 'check'
    ? [
        [1, n[0]],
        [1, n[1]],
      ]
    : isSide(G.kind)
      ? [
          [n[1], -n[0]],
          [n[1], n[0]],
        ]
      : [
          [1, n[0]],
          [n[1], n[2]],
        ];
/** The question's expression: a product — for a pond, the difference of two squares. */
export const productTex = (G, n) => {
  if (G.kind === 'pond') return quadT(n[1] * n[1], 0, -n[0] * n[0]);
  const f = factorsOf(G, n);
  if (G.square && String(f[0]) === String(f[1])) return `(${linT(...f[0])})^2`;
  return f.map(([k, b]) => `(${linT(k, b)})`).join('');
};
/** The question's expression expanded and reduced: [c2, c1, c0]. */
export const expandOf = (G, n) => {
  const [[k1, a], [c, d]] = factorsOf(G, n);
  return [k1 * c, k1 * d + a * c, a * d];
};
/** The squares of one metre in the plot when x is `x`. */
export const squaresAt = (G, n, x) => {
  const [[k1, a], [c, d]] = factorsOf(G, n);
  return (k1 * x + a) * (c * x + d);
};
const at = ([c2, c1, c0], x) => c2 * x * x + c1 * x + c0;
/** The expression of the question, for a claim `poly`. */
export const termsOf = (G, n) => [{ k: 1, f: factorsOf(G, n) }];
const signed = (s, v) => (s === 1 ? -v : v);

export function startHis(G) {
  if (G.kind === 'parts') return { b: 0, c: 0, k: 0 };
  if (G.kind === 'sum') return { c1: 0, c0: 0 };
  if (G.kind === 'bands') return { l1: 0, r1: 0, r0: 0 };
  if (G.kind === 'signs') return { s1: -1, n1: 0, s0: -1, n0: 0 };
  if (G.kind === 'swap') return { k: 0 };
  if (G.kind === 'swapx') return { m: 0, k: 0 };
  if (G.kind === 'pond') return { p: 0, q: 0 };
  return { x: 1, l: 0, r: 0 };
}
export function setHandle(his, name, v) {
  const [lo, hi] = RANGE[name];
  const next = Math.max(lo, Math.min(hi, Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}
/** A launch needs both signs chosen. */
export const mustChoose = (G, his) => G.kind === 'signs' && (his.s1 < 0 || his.s0 < 0);

/** The first x from `X` on for which every expression of `diffs` ([d1, d0]: d1·x + d0) that is not 0 is not 0. */
function tape(X, diffs) {
  const live = diffs.filter(([d1, d0]) => d1 || d0);
  for (let x = X; x < X + 3; x += 1) if (live.every(([d1, d0]) => d1 * x + d0 !== 0)) return x;
  return X;
}

/** The first x from `X` on (three tries) that `shows` a wrong expression. */
function firstX(X, shows) {
  for (let x = X; x < X + 3; x += 1) if (shows(x)) return x;
  return X;
}

/**
 * What a launch plays. `X`: the tape's x; `beds`: what the plan counts and what HE announced, bed by bed
 * ({ id, count, mine, fits }); `ok`: every bed fits. For a `check`: `right` (his two computations), `refuted`.
 */
export function outcomeOf(G, nums, his) {
  if (G.kind === 'check') {
    const [, , w1, w0] = nums;
    const x = his.x;
    const L = squaresAt(G, nums, x);
    const R = at([1, w1, w0], x);
    const right = [his.l === L, his.r === R];
    const refuted = L !== R;
    return {
      ok: right[0] && right[1] && refuted,
      open: right[0] && right[1] && !refuted,
      right,
      refuted,
      X: x,
      L,
      R,
      values: [x, his.l, his.r],
      beds: [{ id: 'all', count: L, mine: his.l, fits: right[0] }],
    };
  }
  if (G.kind === 'swap' || G.kind === 'swapx') {
    const [b, c, X0] = nums;
    const m = G.kind === 'swap' ? c * c : his.m;
    const ok = m === c * c && his.k === b * b;
    const mine = [m, 0, -his.k];
    const X = firstX(X0, (x) => ok || at(mine, x) !== squaresAt(G, nums, x));
    return {
      ok,
      X,
      mine,
      beds: [{ id: 'all', count: squaresAt(G, nums, X), mine: at(mine, X), fits: ok }],
      values: G.kind === 'swap' ? [his.k] : [his.m, his.k],
    };
  }
  if (G.kind === 'pond') {
    const [b, c, X0] = nums;
    const ok = his.p === b && his.q === b;
    const rect = (x) => (c * x + his.p) * (c * x - his.q);
    const X = firstX(X0, (x) => ok || rect(x) !== squaresAt(G, nums, x));
    return {
      ok,
      X,
      flat: c * X - his.q <= 0,
      beds: [{ id: 'all', count: squaresAt(G, nums, X), mine: rect(X), fits: ok }],
      values: [his.p, his.q],
    };
  }
  const [a, c, d, X0] = nums;
  const want = expandOf(G, nums);
  if (G.kind === 'parts') {
    const X = X0;
    const beds = [
      { id: 'bas', count: d * X, mine: his.b * X, fits: his.b === d },
      { id: 'droite', count: a * c * X, mine: his.c * X, fits: his.c === a * c },
      { id: 'coin', count: a * d, mine: his.k, fits: his.k === a * d },
    ];
    return { ok: beds.every((q) => q.fits), X, beds, values: [his.b, his.c, his.k] };
  }
  if (G.kind === 'bands') {
    const X = tape(X0, [
      [his.l1 - d, 0],
      [his.r1 - a * c, his.r0 - a * d],
    ]);
    const beds = [
      { id: 'gauche', count: X * (c * X + d), mine: c * X * X + his.l1 * X, fits: his.l1 === d },
      { id: 'droite', count: a * (c * X + d), mine: his.r1 * X + his.r0, fits: his.r1 === a * c && his.r0 === a * d },
    ];
    return { ok: beds.every((q) => q.fits), X, beds, values: [his.l1, his.r1, his.r0] };
  }
  const mine = G.kind === 'signs' ? [c, signed(his.s1, his.n1), signed(his.s0, his.n0)] : [c, his.c1, his.c0];
  const ok = mine[1] === want[1] && mine[2] === want[2];
  const X = tape(X0, [[mine[1] - want[1], mine[2] - want[2]]]);
  return {
    ok,
    X,
    mine,
    beds: [{ id: 'all', count: squaresAt(G, nums, X), mine: at(mine, X), fits: ok }],
    values: [mine[1], mine[2]],
  };
}

/** « Démo ▸ »: the handles that win the question. */
export function winOf(G, nums) {
  if (G.kind === 'check') {
    const [, , w1, w0] = nums;
    for (let x = 0; x <= 9; x += 1) {
      const L = squaresAt(G, nums, x);
      const R = at([1, w1, w0], x);
      if (L !== R) return { x, l: L, r: R };
    }
    return { x: 0, l: 0, r: 0 };
  }
  if (G.kind === 'swap') return { k: nums[0] * nums[0] };
  if (G.kind === 'swapx') return { m: nums[1] * nums[1], k: nums[0] * nums[0] };
  if (G.kind === 'pond') return { p: nums[0], q: nums[0] };
  const [a, c, d] = nums;
  const [, w1, w0] = expandOf(G, nums);
  if (G.kind === 'parts') return { b: d, c: a * c, k: a * d };
  if (G.kind === 'bands') return { l1: d, r1: a * c, r0: a * d };
  if (G.kind === 'signs') return { s1: w1 < 0 ? 1 : 0, n1: Math.abs(w1), s0: w0 < 0 ? 1 : 0, n0: Math.abs(w0) };
  return { c1: w1, c0: w0 };
}

const sq = (c) => `${c === 1 ? '' : c}x^2`;
/** His answer as he is writing it (a sign not chosen yet is an empty square). */
function hisTex(G, nums, his) {
  const c = G.kind === 'check' ? 1 : nums[1];
  if (G.kind === 'swap') return `x^2 - ${his.k}`;
  if (G.kind === 'swapx') return `${his.m}x^2 - ${his.k}`;
  if (G.kind === 'pond') return `(${c === 1 ? '' : c}x + ${his.p})(${c === 1 ? '' : c}x - ${his.q})`;
  if (G.kind === 'parts') return `${sq(c)} + ${his.b}x + ${his.c}x + ${his.k}`;
  if (G.kind === 'bands') return `${sq(c)} + ${his.l1}x + ${his.r1}x + ${his.r0}`;
  if (G.kind === 'sum') return `${sq(c)} + ${his.c1}x + ${his.c0}`;
  const sign = (s) => (s < 0 ? '\\;\\square\\;' : s === 1 ? ' - ' : ' + ');
  return `${sq(c)}${sign(his.s1)}${his.n1}x${sign(his.s0)}${his.n0}`;
}
/** The left side: the product — for the bands, the product cut once. */
export function leftTex(G, nums) {
  if (G.kind !== 'bands') return productTex(G, nums);
  const [a, c, d] = nums;
  return `x(${linT(c, d)}) + ${a}(${linT(c, d)})`;
}
/** The signboard's claim. */
export const boardTex = (G, nums) => `${productTex(G, nums)} = ${quadT(1, nums[2], nums[3])}`;
/** The formula line, on top, with HIS numbers. */
export function askTex(G, nums, his) {
  if (G.kind === 'check')
    return `x = ${his.x}\\text{${NB}:}\\quad ${productTex(G, nums)} = ${his.l} \\qquad ${quadT(1, nums[2], nums[3])} = ${his.r}`;
  return `${leftTex(G, nums)} = ${hisTex(G, nums, his)}\\;?`;
}
/** A row of his table. */
export function rowTex(G, nums, o, his) {
  if (G.kind === 'check') return `x = ${o.X}\\text{${NB}:}\\; ${his.l} ${his.l === his.r ? '=' : '\\neq'} ${his.r}`;
  return `${productTex(G, nums)} ${o.ok ? '=' : '\\neq'} ${hisTex(G, nums, his)}`;
}
/** The formula line once the launch is played. */
export function holdTex(G, nums, o, his) {
  if (G.kind === 'check') return rowTex(G, nums, o, his);
  if (o.ok && G.kind === 'pond') return `${productTex(G, nums)} = ${hisTex(G, nums, his)}`;
  if (o.ok)
    return G.kind === 'parts' || G.kind === 'bands'
      ? `${productTex(G, nums)} = ${hisTex(G, nums, his)} = ${quadT(...expandOf(G, nums))}`
      : `${productTex(G, nums)} = ${quadT(...o.mine)}`;
  const bed = o.beds.find((q) => !q.fits);
  return `x = ${o.X}\\text{${NB}:}\\quad ${bed.mine} \\neq ${bed.count}`;
}

const BED = {
  bas: 'la bande du bas',
  droite: 'la bande de droite',
  coin: 'le coin',
  gauche: 'la bande de gauche',
};
/** What Zéro says of a launch. A miss says what the tape counted against HIS number, never the answer. */
export function runWords(G, nums, o) {
  const tapeSays = `Le mètre dit $x = ${o.X}$${NB}m`;
  if (G.kind === 'check') {
    if (o.ok)
      return `Pour $x = ${o.X}$, la parcelle vaut $${o.L}$ et le panneau $${o.R}$. Une seule valeur qui ne marche pas suffit${NB}: le panneau est réfuté.`;
    if (o.open)
      return `Pour $x = ${o.X}$, les deux donnent $${o.L}$. Cela marche, mais une valeur qui marche ne prouve rien${NB}: essaie une autre valeur.`;
    const which =
      !o.right[0] && !o.right[1]
        ? 'Ni la parcelle ni le panneau ne donnent tes nombres'
        : o.right[0]
          ? 'Le panneau ne donne pas ton nombre'
          : 'La parcelle ne compte pas ton nombre de carrés';
    return `${which} pour $x = ${o.X}$. Remplace bien chaque $x$, puis calcule dans l’ordre.`;
  }
  if (o.ok) {
    if (G.kind === 'parts')
      return `${tapeSays}${NB}: chaque parterre compte ce que tu as annoncé. Quatre parterres, quatre produits${NB}: chaque terme multiplie chaque terme.`;
    if (G.kind === 'bands')
      return `${tapeSays}${NB}: les deux bandes comptent ce que tu as annoncé. Deux distributivités simples redonnent les quatre produits.`;
    const count = o.beds[0].count;
    if (G.kind === 'swap') {
      const b = nums[0];
      return `${tapeSays}${NB}: la parcelle compte bien $${count}$ carrés, $${b * b}$ de moins que l’ancienne. La bande rendue est plus courte que la bande prise${NB}: il manque un coin de $${b} \\times ${b}$.`;
    }
    if (G.kind === 'swapx')
      return `${tapeSays}${NB}: ton expression donne bien $${count}$. Le carré de $${nums[1]}x$ est $${nums[1] * nums[1]}x^2$${NB}: le $${nums[1]}$ est au carré lui aussi.`;
    if (G.kind === 'pond')
      return `${tapeSays}${NB}: ton rectangle compte $${count}$ carrés, comme la parcelle au bassin. Une différence de deux carrés devient un produit.`;
    if (G.kind === 'sum')
      return `${tapeSays}${NB}: ton expression donne $${count}$ et la parcelle compte $${count}$ carrés. Les deux bandes en $x$ se regroupent.`;
    const both = nums[0] < 0 && nums[2] < 0;
    return `${tapeSays}${NB}: ton expression donne bien $${count}$. ${both ? 'Moins par moins donne plus.' : 'Plus par moins donne moins.'}`;
  }
  const off = o.beds.filter((q) => !q.fits);
  if (G.kind === 'parts' || G.kind === 'bands') {
    const names = off.map((q) => BED[q.id]);
    const list = names.length > 1 ? `${names.slice(0, -1).join(', ')} et ${names.at(-1)}` : names[0];
    const one = off[0];
    return `${tapeSays}${NB}: ${list} ne ${names.length > 1 ? 'comptent' : 'compte'} pas ce que tu as annoncé. Pour ${BED[one.id]}, tu annonces $${one.mine}$${NN}; on compte $${one.count}$ carrés.`;
  }
  const bed = off[0];
  if (G.kind === 'pond')
    return o.flat
      ? `${tapeSays}${NB}: ton rectangle n’a plus de profondeur. Il doit avoir la même aire que la parcelle au bassin.`
      : `${tapeSays}${NB}: ton rectangle compte $${bed.mine}$ carrés${NN}; la parcelle au bassin en compte $${bed.count}$. Les deux aires doivent être égales.`;
  return `${tapeSays}${NB}: ton expression donne $${bed.mine}$${NN}; la parcelle compte $${bed.count}$ carrés d’un mètre. Une seule valeur suffit${NB}: ce n’est pas la bonne expression.`;
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 7 ? next.slice(next.length - 7) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`plot: ${why}`);
};
export function checkPlot(spec) {
  if (!spec?.goals?.length) fail('a plan has goals');
  const S = { host: 'Malo, au jardin', ...spec };
  S.goals.forEach((G, g) => {
    if (!HANDLES[G.kind]) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (new Set(G.pool.map(String)).size !== G.pool.length) fail(`goal ${g}: a question is dealt once`);
    G.pool.forEach((n) => {
      if (isSide(G.kind)) {
        if (n.length !== 3 || !n.every(Number.isInteger)) fail(`goal ${g}: three whole numbers [b, c, X] (${n})`);
        const [b, c, X] = n;
        const cs = { swap: [1, 1], swapx: [2, 3], pond: [1, 3] }[G.kind];
        if (!whole(b, 1, 7) || !whole(c, ...cs)) fail(`goal ${g}: a side ${cs[0]}x to ${cs[1]}x, b from 1 to 7 (${n})`);
        if (!whole(X, 2, 8) || c * X > 8 || c * X - b < 1) fail(`goal ${g}: a tape that leaves a plot (${n})`);
        return;
      }
      if (n.length !== 4 || !n.every(Number.isInteger)) fail(`goal ${g}: four whole numbers (${n})`);
      if (G.kind === 'check') {
        const [a, d, w1, w0] = n;
        if (!whole(a, 1, 5) || !whole(d, 1, 5))
          fail(`goal ${g}: a signboard about (x + a)(x + d), a and d from 1 to 5 (${n})`);
        if (!whole(w1, 0, 30) || !whole(w0, 0, 60)) fail(`goal ${g}: a claim x² + w1·x + w0 he can compute (${n})`);
        if (w1 === a + d && w0 === a * d)
          fail(`goal ${g}: the signboard is wrong — a right one cannot be refuted (${n})`);
        return;
      }
      const [a, c, d, X] = n;
      if (G.kind === 'signs') {
        if (c !== 1 || !whole(Math.abs(a), 1, 7) || !whole(Math.abs(d), 1, 7) || (a > 0 && d > 0))
          fail(`goal ${g}: (x + a)(x + d) with a minus (${n})`);
        if (a + d === 0) fail(`goal ${g}: a product whose x term stays (${n})`);
        if (!whole(X, 2, 8) || X + a < 1 || X + d < 1) fail(`goal ${g}: a tape that leaves a plot (${n})`);
        return;
      }
      if (!whole(a, 1, 5) || !whole(d, 1, 5) || !whole(c, 1, 2))
        fail(`goal ${g}: (x + a)(cx + d), all positive (${n})`);
      if (!whole(X, 2, c === 1 ? 6 : 4)) fail(`goal ${g}: a tape the plan can draw (${n})`);
    });
  });
  return S;
}
