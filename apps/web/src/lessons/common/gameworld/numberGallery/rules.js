/**
 * « LA GALERIE DES NOMBRES » — THE RULES of the flat world `number-gallery` (GAME_WORLD.md « The gallery »). PURE
 * (tested by `rules.test.js`). This file holds « layout and gates »: where everything stands on the road, the four
 * operations a gate or a kiosk module applies, and the numbers as the student reads them. The machines' mathematics
 * (fnOf, ticketOf, orderOf, curveOf, productOf, checkOf) live in `functions.js`, which imports from here.
 *
 * The world is a shopping mall seen from the side: the road is x (px), three floors (0 bottom, 1 middle, 2 top), Zéro
 * rolls forward on a scooter. NOTHING MOVES BUT ZÉRO: every place below is computed once, from the lesson's steps.
 */

// ───────────────────────── the four operations ─────────────────────────

const round = (n, p = 9) => Math.round(n * 10 ** p) / 10 ** p;

/** The operations a gate or a module may apply: ['times' | 'plus' | 'minus' | 'div', n]. */
const OPS = ['times', 'plus', 'minus', 'div'];

/** Applies an operation to a number: applyOp(['times', 4], 3) → 12. Throws on an unknown operation. */
export function applyOp(op, x) {
  const [kind, n] = op;
  if (kind === 'times') return round(x * n);
  if (kind === 'plus') return round(x + n);
  if (kind === 'minus') return round(x - n);
  if (kind === 'div') {
    if (n === 0) throw new Error('number-gallery: a division by 0');
    return round(x / n);
  }
  throw new Error(`number-gallery: unknown operation ${JSON.stringify(op)}`);
}

/** An operation as TeX, as written on a gate or a module: '\\times 4', '+ 3', '- 3', '\\div 4'. */
export function opTex(op) {
  const [kind, n] = op;
  const v = frTex(n);
  if (kind === 'times') return `\\times ${v}`;
  if (kind === 'plus') return `+ ${v}`;
  if (kind === 'minus') return `- ${v}`;
  if (kind === 'div') return `\\div ${v}`;
  throw new Error(`number-gallery: unknown operation ${JSON.stringify(op)}`);
}

// ───────────────────────── numbers as the student reads them ─────────────────────────

const plainNum = (n) => {
  const s = Math.abs(round(n, 12)).toFixed(12);
  return s.replace(/0+$/, '').replace(/\.$/, '');
};
/** A number in TeX, the French way: a comma, thin spaces by groups of three. */
export function frTex(n) {
  const [a, b] = plainNum(n).split('.');
  const whole = a.replace(/\B(?=(\d{3})+$)/g, '\\,');
  return `${n < 0 ? '-' : ''}${whole}${b ? `{,}${b.replace(/(\d{3})(?=\d)/g, '$1\\,')}` : ''}`;
}
/** The same in plain text (a chest screen, an aria label). */
export const frText = (n) => `${n < 0 ? '−' : ''}${plainNum(n).replace('.', ',')}`;

// ───────────────────────── the road ─────────────────────────

export const NOSE = 70; // the front of the scooter is this far ahead of Zéro's x: it is what crosses a portal first
const LEAD = 360; // the road before a warm-up's first stretch
const QSEG = 900; // one stretch of the warm-up (one try at one question)…
const QGATE = 680; // …and where its three portals stand in it
const STOP = 420; // the road from a step's start to where Zéro is held
const AFTER = 240; // the road after a stop before anything else
const GLEAD = 700; // « Les portiques »: road before the first bank (their operations are read on the way)…
const GBANK = 520; // …between two banks…
const GDOOR = 460; // …from the last bank to the exit door…
const GTAIL = 300; // …and after the door

/** The stars of a step from its misses: none → 3, one or two → 2, more → 1. */
export const starsFor = (miss) => (miss === 0 ? 3 : miss <= 2 ? 2 : 1);

/**
 * Where everything stands, from the lesson's steps — EVERY place is fixed here.
 *   steps[i] = { wall, quiz?: { from, gates: [x…] }, portiques?: { from, banks: [x, x], door } }
 * `wall`: where Zéro is held while the step is not done (a warm-up's road ends there). `quiz.gates`: TWO stretches per
 * question (first try, second try), the portals' x of each stretch in order — question k uses gates[2k] and
 * gates[2k + 1]. `portiques` (only with `{ gates: true }`, after a MACHINE that is not the last step — or after any
 * step that asks for them, `gatesAfter: true`, an OPT-IN of the lesson's content): the two banks of three gates and the
 * exit door. `end`: the end of the road.
 */
export function layout(steps, { gates = false } = {}) {
  const out = [];
  let c = 0;
  steps.forEach((s, i) => {
    if (s.quiz) {
      const from = c + LEAD;
      const n = s.quiz.items.length * 2;
      out.push({
        wall: from + n * QSEG,
        quiz: { from, gates: Array.from({ length: n }, (_, k) => from + k * QSEG + QGATE) },
      });
      c = from + n * QSEG + AFTER;
      return;
    }
    const place = { wall: c + STOP };
    out.push(place);
    c += STOP + AFTER;
    if ((s.machine || s.gatesAfter) && gates && i < steps.length - 1) {
      const from = c;
      const b1 = from + GLEAD;
      const b2 = b1 + GBANK;
      const door = b2 + GDOOR;
      place.portiques = { from, banks: [b1, b2], door };
      c = door + GTAIL;
    }
  });
  return { steps: out, end: c + 520 };
}

// ───────────────────────── going back: the road replayed ─────────────────────────

/**
 * Going back to a place on the plan REPLAYS THE ROAD FROM THERE (owner, 2026-12-03: « it must show up »): every stop
 * from `replay` onward holds him again, as do the stops not done; `replay` is null on a plain ride.
 */
export const replays = (i, replay) => replay !== null && replay !== undefined && i >= replay;
/** Whether stop i holds him (opens) as he reaches it. */
export const holds = (i, done, replay) => !done || replays(i, replay);
/**
 * Whether the gates after step i open as he reaches them: on a plain ride, between a step done and the next not done
 * (as always); on a replay, before every stop replayed (the engine moves `replay` to i + 1 once stop i is replayed).
 * `passed`: the gaps already played in this run (or this replay).
 */
export const gatesOpen = (i, { done, nextDone, replay, passed }) =>
  !passed && done && (replays(i + 1, replay) || ((replay === null || replay === undefined) && !nextDone));

// ───────────────────────── « Les portiques » ─────────────────────────

const isOp = (op) =>
  Array.isArray(op) && OPS.includes(op[0]) && Number.isInteger(op[1]) && op[1] > 0 && op.length === 2;

/**
 * A puzzle of the gates: `{ start, target, banks: [[OP, OP, OP], [OP, OP, OP]] }`. Returns it with `path` (the index of
 * the gate to take in each bank), `ends` (the number he leaves with for every pair of choices, ends[i][j]) and `outOf(i,
 * j)`. THROWS unless there is EXACTLY ONE pair of gates that reaches the target, and every number met is finite.
 */
export function gateOf(puzzle) {
  const { start, target, banks } = puzzle || {};
  const ok =
    Number.isFinite(start) &&
    Number.isFinite(target) &&
    Array.isArray(banks) &&
    banks.length === 2 &&
    banks.every((b) => Array.isArray(b) && b.length === 3 && b.every(isOp));
  if (!ok) throw new Error(`number-gallery: the gates cannot play ${JSON.stringify(puzzle)}`);
  const outOf = (i, j) => applyOp(banks[1][j], applyOp(banks[0][i], start));
  const ends = [0, 1, 2].map((i) => [0, 1, 2].map((j) => outOf(i, j)));
  const paths = [];
  ends.forEach((row, i) => row.forEach((v, j) => v === target && paths.push([i, j])));
  if (paths.length !== 1)
    throw new Error(
      `number-gallery: the gates ${JSON.stringify(puzzle)} have ${paths.length} paths to ${target}, not exactly one`,
    );
  return { ...puzzle, path: paths[0], ends, outOf };
}
