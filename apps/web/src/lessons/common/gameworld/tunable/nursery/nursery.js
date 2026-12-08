/**
 * THE SCENE KIND `nursery` — PURE (no React, no DOM): the greenhouse of a shared garden, where an expression is what
 * stands on a bench. A TRAY holds x seedlings (the same number in every tray, never said); a POT holds one. A SLIP
 * (« fiche de mouvement ») says what comes in (+) and what goes out (−): « + 2 barquettes, − 3 pots » is 2x − 3.
 * Cancelling a slip is doing its OPPOSITE; the proof is on the bench — after the cancelling, the slip is done again,
 * and the bench must be exactly as it was.
 *
 * A question is `[p, q, a, b, m]`: the bench holds p trays and q pots (px + q), the slip is ax + b, and it is applied
 * m times more (m = −1: cancelled; m = −3: three slips cancelled; m = 1: done once more). Three kinds of goal:
 *   `undo`   m = −1: the slip was done BY MISTAKE, under his eyes — the bench was `beforeOf` (px + q − (ax + b)), the
 *            slip made it px + q. He puts the bench back as it was, by making trays and pots come in or go out, ONE
 *            at a time, on the bench itself (owner, 2026-12-05: one gesture, nothing else to read): his movement,
 *            signed, is −(ax + b). A goal with `marks` draws what the mistake did on the bench — what went out is a
 *            dashed outline, what came in is ringed — so the first questions are seen before they are computed.
 *   `times`  m ≤ −2: the same slip was done several times, under his eyes — he WRITES the slip that cancels them all,
 *            −k(ax + b) term by term (owner's rule « one unknown per place », 2026-12-06: the greenhouse MOVES trays
 *            and pots, this place WRITES): on a blank slip, for each sort a SIGN he chooses (+ entrer / − sortir) and
 *            a NUMBER he types. Nothing moves while he writes; a launch carries HIS slip out on the bench.
 *   `after`  m = ±1: he announces what the BENCH will hold: px + q − (ax + b), reduced (or + (ax + b), the contrast).
 *            A launch lays the bench he announced, then the check (the slip done again — or cancelled, when m = 1).
 * `back` is what the bench holds after the check; he is right exactly when `back` is px + q — for a movement, exactly
 * when the bench is again as it was before the mistake.
 * `checkNursery(spec)` THROWS on data the scene cannot play.
 */
const NB = ' ';

export const HANDLES = {
  undo: ['mx', 'm1'],
  times: ['sx', 'nx', 's1', 'n1'],
  after: ['cx', 'c1'],
};
/** The most trays and pots the bench can show. */
export const MOST = { trays: 18, pots: 32 };
/** What he can set. A movement (`mx` trays, `m1` pots) is signed: what comes in is +, what goes out is −. */
export const RANGE = {
  mx: [-MOST.trays, MOST.trays],
  m1: [-MOST.pots, MOST.pots],
  cx: [0, 30],
  c1: [0, 40],
  // a written slip: the number of each line (its sign apart)
  nx: [0, MOST.trays],
  n1: [0, MOST.pots],
};
/** The most trays and pots the bench of a question holds. */
const BENCH = { trays: 12, pots: 16 };
export const isMove = (G) => G.kind === 'undo' || G.kind === 'times';
/** A `times` goal: the cancelling slip is WRITTEN (a sign and a number for each sort), not made on the bench. */
export const isWritten = (G) => G.kind === 'times';
/** A line of a written slip: its sign and its number, each the other's partner. */
export const PARTNER = { sx: 'nx', nx: 'sx', s1: 'n1', n1: 's1' };
export const isSign = (name) => name === 'sx' || name === 's1';

const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const plural = (n, word) => `${n}${NB}${word}${Math.abs(n) > 1 ? 's' : ''}`;
export const traysWord = (n) => plural(n, 'barquette');
export const potsWord = (n) => plural(n, 'pot');

/** c1·x + c0 as TeX: a term that is 0 is not written. */
export function linT(c1, c0) {
  const parts = [];
  if (c1) parts.push(`${c1 < 0 ? '-' : ''}${Math.abs(c1) === 1 ? '' : Math.abs(c1)}x`);
  if (c0) parts.push(parts.length ? `${c0 < 0 ? '-' : '+'} ${Math.abs(c0)}` : String(c0));
  return parts.length ? parts.join(' ') : '0';
}

export const stockOf = ([p, q]) => [p, q];
/** What the bench must hold after the m slips. */
export const targetOf = ([p, q, a, b, m]) => [p + m * a, q + m * b];
/** A movement's bench BEFORE the mistake — the bench he must find again. */
export const beforeOf = targetOf;
/** The mistake, slip after slip: the benches from the one before it to the one of the question. */
export function mistakeOf(nums) {
  const [, , a, b, m] = nums;
  const [t, u] = beforeOf(nums);
  return Array.from({ length: -m + 1 }, (_, i) => [t + i * a, u + i * b]);
}
/** The expression of the question, for a claim `poly`: Σ k·(a·x + b). */
export function termsOf(G, [p, q, a, b, m]) {
  const slip = { k: m, f: [[a, b]] };
  return isMove(G) ? [slip] : [{ k: 1, f: [[p, q]] }, slip];
}

export function startHis(G) {
  if (isWritten(G)) return { sx: null, nx: null, s1: null, n1: null };
  return isMove(G) ? { mx: 0, m1: 0 } : { cx: 0, c1: 0 };
}
/** A written slip is ready when each line has its sign and its number. */
export const slipReady = (his) => [his.sx, his.nx, his.s1, his.n1].every((v) => v !== null && v !== undefined);
/** A tap on a sign of the slip: nothing → + entrer → − sortir → + entrer … */
export const flipSign = (s) => (s === 1 ? -1 : 1);
/** A sign or a number of the written slip set: a sign is +1, −1 or nothing; a number stays in its range. */
export function writeSlip(his, name, v) {
  let next;
  if (isSign(name)) next = v === 1 || v === -1 ? v : null;
  else next = v === null ? null : Math.max(RANGE[name][0], Math.min(RANGE[name][1], Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}
/** A handle stays in its range; a movement (given the question's `nums`) never empties the bench under nothing nor
 *  fills it over what it can show. */
export function setHandle(his, name, v, nums) {
  let [lo, hi] = RANGE[name];
  if (nums && (name === 'mx' || name === 'm1')) {
    const on = name === 'mx' ? nums[0] : nums[1];
    lo = -on;
    hi = (name === 'mx' ? MOST.trays : MOST.pots) - on;
  }
  const next = Math.max(lo, Math.min(hi, Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}
/** His movement, signed: what comes in is +, what goes out is −. A written slip: each line's sign times its number. */
const signed = (s, n) => (n === 0 ? 0 : s * n);
export const moveOf = (his) => ('sx' in his ? [signed(his.sx, his.nx), signed(his.s1, his.n1)] : [his.mx, his.m1]);

/** What a launch plays: HIS bench (`mine`), then the check (`back`), against the bench of the start (`stock`). */
export function outcomeOf(G, nums, his) {
  const [p, q, a, b, m] = nums;
  const move = isMove(G) ? moveOf(his) : null;
  const mine = move ? [p + move[0], q + move[1]] : [his.cx, his.c1];
  const back = [mine[0] - m * a, mine[1] - m * b];
  const fits = [back[0] === p, back[1] === q];
  return {
    ok: fits[0] && fits[1],
    fits,
    move,
    mine,
    back,
    stock: [p, q],
    short: mine[0] < 0 || mine[1] < 0,
    values: move ?? mine,
  };
}

/** « Démo ▸ »: the handles that win the question. */
export function winOf(G, nums) {
  const [, , a, b, m] = nums;
  if (!isMove(G)) {
    const [cx, c1] = targetOf(nums);
    return { cx, c1 };
  }
  if (isWritten(G)) return { sx: Math.sign(m * a), nx: Math.abs(m * a), s1: Math.sign(m * b), n1: Math.abs(m * b) };
  return { mx: m * a, m1: m * b };
}

/** The left side of the question: « −(2x − 3) », « −3(x − 2) », « 7x + 2 − (2x − 3) ». */
export function leftTex(G, [p, q, a, b, m]) {
  if (isMove(G)) return `${m === -1 ? '-' : m}(${linT(a, b)})`;
  return `${linT(p, q)} ${m < 0 ? '-' : '+'} (${linT(a, b)})`;
}
/** His answer as he is making it: both terms are always written, a 0 included. */
function hisTex(G, his) {
  if (!isMove(G)) return `${his.cx}x + ${his.c1}`;
  if (isWritten(G)) {
    // what he has written so far: a sign not chosen is « ? », a number not typed is ☐
    const n = (v) => (v === null ? '{\\square}' : String(v));
    const head = his.sx === null ? '{?}' : his.sx < 0 ? '-' : '';
    const nx = his.nx === 1 ? '' : n(his.nx);
    return `${head}${nx}x ${his.s1 === null ? '\\mathbin{?}' : his.s1 < 0 ? '-' : '+'} ${n(his.n1)}`;
  }
  const first = Math.abs(his.mx) === 1 ? (his.mx < 0 ? '-' : '') : String(his.mx);
  return `${first}x ${his.m1 < 0 ? '-' : '+'} ${Math.abs(his.m1)}`;
}
/** The formula line, on top, with HIS numbers. */
export const askTex = (G, nums, his) => `${leftTex(G, nums)} = ${hisTex(G, his)}\\;?`;
/** A row of his table: the question and what he answered — equal, or not. */
export const rowTex = (G, nums, o) => `${leftTex(G, nums)} ${o.ok ? '=' : '\\neq'} ${linT(...o.values)}`;
/** The formula line once the launch is played: the equality he has proved — or what the check found (for a movement:
 *  that HIS is not the one — the bench of before is never written). */
export function holdTex(G, nums, o) {
  if (o.ok) return `${leftTex(G, nums)} = ${linT(...o.values)}`;
  if (isMove(G)) return `${leftTex(G, nums)} \\neq ${linT(...o.values)}`;
  return `\\text{après vérification${NB}: } ${linT(...o.back)} \\neq ${linT(...o.stock)}`;
}

/** What a written slip does, in words: « ta fiche fait sortir 3 barquettes et fait entrer 6 pots ». */
export function slipWords([dx, d1]) {
  const line = (n, word, all) =>
    n === 0 ? `laisse ${all}` : `fait ${n > 0 ? 'entrer' : 'sortir'} ${word(Math.abs(n))}`;
  return `ta fiche ${line(dx, traysWord, 'les barquettes')} et ${line(d1, potsWord, 'les pots')}`;
}
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** A written slip that is not finished: nothing is launched. */
export const unfinishedWords = `Écris d’abord ta fiche${NB}: le signe et le nombre de chaque ligne.`;

/** What Zéro says of a launch. A miss says what the bench shows, never the answer. */
export function runWords(G, nums, o) {
  const m = nums[4];
  if (o.ok) {
    if (G.kind === 'undo')
      return `L’établi est exactement comme avant l’erreur${NB}: ton mouvement annule la fiche. Chaque terme a changé de signe.`;
    if (G.kind === 'times')
      return `Les $${-m}$ fiches sont annulées${NB}: l’établi est comme avant l’erreur. Le facteur $${m}$ a multiplié chaque terme, signe compris.`;
    return m < 0
      ? `En refaisant la fiche, on retrouve l’établi du départ${NB}: ton annonce est la bonne. Le moins a changé chaque signe de la parenthèse.`
      : `En annulant cette deuxième fiche, on retrouve l’établi du départ. Un plus devant la parenthèse ne change aucun signe.`;
  }
  if (o.short && isWritten(G)) {
    const lack = o.mine[0] < 0 ? traysWord(-o.mine[0]) : potsWord(-o.mine[1]);
    return `${cap(slipWords(o.move))}${NB}: impossible, il manquerait ${lack} sur l’établi.`;
  }
  if (o.short) {
    const lack = o.mine[0] < 0 ? traysWord(-o.mine[0]) : potsWord(-o.mine[1]);
    return `Impossible${NB}: il manquerait ${lack} sur l’établi. Regarde le signe de chaque terme de la fiche.`;
  }
  if (isMove(G)) {
    const which = !o.fits[0] && !o.fits[1] ? 'les barquettes et les pots' : o.fits[0] ? 'les pots' : 'les barquettes';
    if (isWritten(G))
      return `${cap(slipWords(o.move))}${NB}: l’établi n’est pas comme avant l’erreur. Regarde ${which}.`;
    return `L’établi n’est pas comme avant l’erreur${NB}: regarde ${which}. Relis le signe de chaque terme de la fiche.`;
  }
  const check = m < 0 ? 'En refaisant la fiche' : 'En annulant cette deuxième fiche';
  const what =
    !o.fits[0] && !o.fits[1]
      ? 'ni les barquettes ni les pots ne retombent juste'
      : o.fits[0]
        ? 'les pots ne retombent pas juste'
        : 'les barquettes ne retombent pas juste';
  return `${check}, on devrait retrouver l’établi du départ${NB}: ${what}.`;
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 7 ? next.slice(next.length - 7) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`nursery: ${why}`);
};
export function checkNursery(spec) {
  if (!spec?.goals?.length) fail('a greenhouse has goals');
  const S = { host: 'Malo, au jardin', ...spec };
  S.goals.forEach((G, g) => {
    if (!HANDLES[G.kind]) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    // the marks of a mistake belong to a movement made ON the bench: on a written slip they would tell the answer
    if (G.marks !== undefined && (typeof G.marks !== 'boolean' || !isMove(G) || isWritten(G)))
      fail(`goal ${g}: « marks » is a yes or a no, on a movement made on the bench`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    G.pool.forEach((n) => {
      const [p, q, a, b, m] = n;
      if (n.length !== 5 || !n.every(Number.isInteger)) fail(`goal ${g}: [p, q, a, b, m] (${n})`);
      if (!whole(Math.abs(a), 1, 6) || !whole(Math.abs(b), 1, 9)) fail(`goal ${g}: a slip with two terms (${n})`);
      const okM = G.kind === 'undo' ? m === -1 : G.kind === 'times' ? whole(-m, 2, 5) : Math.abs(m) === 1;
      if (!okM) fail(`goal ${g}: the slip is applied ${m} times — not a « ${G.kind} » (${n})`);
      if (isWritten(G) && (Math.abs(m * a) > RANGE.nx[1] || Math.abs(m * b) > RANGE.n1[1]))
        fail(`goal ${g}: a written slip holds at most ${RANGE.nx[1]} trays and ${RANGE.n1[1]} pots (${n})`);
      const [t, u] = targetOf(n);
      if (
        !whole(p, 0, BENCH.trays) ||
        !whole(q, 0, BENCH.pots) ||
        !whole(t, 0, BENCH.trays) ||
        !whole(u, 0, BENCH.pots)
      )
        fail(`goal ${g}: a bench of at most ${BENCH.trays} trays and ${BENCH.pots} pots, before and after (${n})`);
    });
    if (new Set(G.pool.map(String)).size !== G.pool.length) fail(`goal ${g}: a question is dealt once`);
  });
  return S;
}
