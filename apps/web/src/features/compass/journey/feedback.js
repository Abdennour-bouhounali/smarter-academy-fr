/**
 * « Ma boussole » — THE FEEDBACK AFTER EVERY ANSWER, its pure part (tested in feedback.test.js). Owner, 2026-12-13:
 * « always gives the feedback of the question, specially when it is wrong, giving the rule or something ». The server
 * answers `result.feedback = { text, rule }` (apps/api CompassService › feedbackOf): right → `text` is the bank's worked
 * correction; wrong or « Pas sûr » → `text` is the bank's remark on a wrong answer and `rule` the direction hint. It
 * NEVER holds the expected answer when he is wrong, and the card never says which choice was right.
 */

/** Spans of `$…$` in a text: a cut never falls inside a formula. */
const mathSpans = (t) => {
  const out = [];
  const re = /\$[^$]*\$/g;
  let m;
  while ((m = re.exec(t))) out.push([m.index, m.index + m[0].length]);
  return out;
};
const inMath = (spans, i) => spans.some(([a, b]) => i > a && i < b);

/**
 * A text cut to at most `max` characters AT A SENTENCE END, with « … ». No sentence end before `max`: the last word end.
 * Never inside a `$…$` formula. A short text is left whole.
 */
export function cutAtSentence(text, max) {
  const t = String(text ?? '').trim();
  if (t.length <= max) return t;
  const spans = mathSpans(t);
  let cut = -1;
  const re = /[.!?;](?=\s)/g;
  let m;
  while ((m = re.exec(t)) && m.index < max) if (!inMath(spans, m.index)) cut = m.index + 1;
  if (cut > 0) return `${t.slice(0, cut).trimEnd()} …`;
  for (let i = Math.min(max, t.length - 1); i > 0; i -= 1) {
    if (/\s/.test(t[i]) && !inMath(spans, i)) return `${t.slice(0, i).replace(/[,\s]+$/, '')} …`;
  }
  const first = spans.find(([, b]) => b >= max);
  return first ? `${t.slice(0, first[1])} …` : `${t.slice(0, max)} …`;
}

/** The font steps the feedback card tries before it cuts a text. */
export const FIT_SCALES = [1, 0.92, 0.85, 0.78, 0.72];
const MIN_CUT = 40;

const CUT_STEP = 0.85;
/** How many cuts bring a text of `len` characters down to the floor. */
const cutsToFloor = (len) => (len <= MIN_CUT ? 0 : Math.ceil(Math.log(MIN_CUT / len) / Math.log(CUT_STEP)));

/**
 * The n-th try at fitting the feedback card: the font shrinks by steps, then the bank's text is cut at a sentence end,
 * a little shorter each try (never under 40 characters) — the rule, short and the most useful, only once the text can be
 * cut no more. PURE: the card measures and asks for step + 1 while it overflows; `last` says no shorter try exists.
 */
export function fitPlan(step, { text = null, rule = null } = {}) {
  const scale = FIT_SCALES[Math.min(step, FIT_SCALES.length - 1)];
  const cuts = Math.max(0, step - (FIT_SCALES.length - 1));
  const textCuts = text ? Math.min(cuts, cutsToFloor(text.length)) : 0;
  const ruleCuts = rule ? Math.min(cuts - textCuts, cutsToFloor(rule.length)) : 0;
  const cut = (s, n) => (s && n ? cutAtSentence(s, Math.max(MIN_CUT, Math.floor(s.length * CUT_STEP ** n))) : s);
  const last = textCuts === (text ? cutsToFloor(text.length) : 0) && ruleCuts === (rule ? cutsToFloor(rule.length) : 0);
  return { scale, text: cut(text, textCuts), rule: cut(rule, ruleCuts), last };
}

/** His answer as he gave it, to show beside the remark (a choice: its text; a typed fraction: a fraction). */
export function answerText(value, question) {
  if (value === null || value === undefined) return null;
  if (value.choiceId) return question?.choices?.find((c) => c.id === value.choiceId)?.content ?? null;
  const raw = typeof value === 'object' ? (value.value ?? null) : value;
  if (raw === null || raw === undefined || raw === '') return null;
  const s = String(raw).trim();
  const f = s.match(/^(-?\d+(?:[.,]\d+)?)\s*\/\s*(\d+(?:[.,]\d+)?)$/);
  const dec = (x) => x.replace(/[.,]/, '{,}');
  if (f) return `$\\dfrac{${dec(f[1])}}{${dec(f[2])}}$`;
  return /^[-\d.,\s]+$/.test(s) ? `$${dec(s)}$` : s;
}

/**
 * WHAT THE CARD SHOWS: → { kind, yours (wrong only: his answer), method (right: the worked correction), text (wrong:
 * the bank's remark), rule (wrong or unsure), fallback (nothing from the server: the plain sentences) }.
 */
export function feedbackBlocks(kind, feedback, yours = null) {
  const text = feedback?.text || null;
  const rule = kind === 'right' ? null : feedback?.rule || null;
  return {
    kind,
    yours: kind === 'wrong' ? yours : null,
    method: kind === 'right' ? text : null,
    text: kind === 'wrong' ? text : null,
    rule,
    fallback: kind === 'right' ? !text : kind === 'wrong' ? !text && !rule : !rule,
  };
}
