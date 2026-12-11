/**
 * KIT2D — NUMBERS, ORDERS AND STOPS, the pure helpers every flat world uses (GAME_WORLD.md « kit2d »). PURE.
 * Born in « Ligne Express » (`ligneExpress/rules.js` re-exports them); they name no lesson and no world.
 */

/** A number in French: a comma, a narrow space between thousands, at most `digits` decimals (trailing zeros dropped). */
export function fr(n, digits = 2) {
  if (!Number.isFinite(n)) return '—';
  const r = Math.round(n * 10 ** digits) / 10 ** digits;
  const [i, d] = Math.abs(r).toFixed(digits).split('.');
  const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const dec = (d ?? '').replace(/0+$/, '');
  return `${r < 0 ? '−' : ''}${int}${dec ? `,${dec}` : ''}`;
}

/** What he typed, as a number (« 12,5 », « 1 200 », « -3 », « −3 »), or null when it is not one. */
export function typed(s) {
  const t = String(s ?? '')
    .replace(/[\s  ]/g, '')
    .replace(/^[\u2212\u2013]/, '-') // the minus the platform writes (« −2 », `fr`) reads back as one
    .replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Number(t);
}

/** The same list in another order (`rand` in [0, 1)). Every choice list is dealt anew at display (§0 A8). */
export function shuffle(list, rand = Math.random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** « de Kenji », « d’Inès »: the elision before a name that starts with a vowel. */
export const de = (name) => (/^[aeiouyéèêîôh]/i.test(name) ? `d’${name}` : `de ${name}`);

/** One of the list, never `not` when there is another. */
export function pick(list, rand = Math.random, not = undefined) {
  const pool = list.length > 1 ? list.filter((v) => v !== not) : list;
  return pool[Math.floor(rand() * pool.length)];
}

/** A test's question → its answers, dealt anew: { right, wrong: [[text, why], …] } → [{ text, right, why }]. */
export function gatesOf(question, rand = Math.random) {
  return shuffle(
    [{ text: question.right, right: true }, ...question.wrong.map(([text, why]) => ({ text, right: false, why }))],
    rand,
  );
}

/** The end of the check-up: how many right, and the topics to revise (each once, in the order met). */
export function checkReport(questions, answers) {
  const right = answers.filter(Boolean).length;
  const missed = [];
  questions.forEach((q, i) => {
    if (!answers[i] && !missed.includes(q.topic)) missed.push(q.topic);
  });
  return { right, total: questions.length, missed };
}

/**
 * THE MAP'S RULE (owner, 2026-12-07): may the stop `i` be opened? A teacher's preview: every stop; a student: the stops
 * he reached (`stage`), and every stop once the lesson is finished. The save is never moved by it.
 */
export function reachable(i, stage, { preview = false, finished = false } = {}) {
  return preview || finished || i <= stage;
}
