/**
 * A WRITTEN ANSWER, AS DATA — PURE. A `written` round and each part of a `brevet` round give a TEMPLATE: strings and
 * holes. `{ a: 7 }` is a number the student types; `{ a: '−', o: ['+', '−'] }` is a sign he chooses.
 * The engine reads the boxes into VALUES (one per hole, in order): a number (or null when the box is empty or is not a
 * number), a sign (« + », « − », or '' when not chosen). The round ACCEPTS the values exactly when every hole holds its
 * `a`. A lesson's `evidence(values)` reads the same values: its claim must be true exactly when `acceptHoles` is
 * (the lesson's tests enumerate both).
 */
import { tx, plain } from './poly';

/**
 * The TEXT BETWEEN THE HOLES is mathematics: a piece with no `$` and no word (no run of two letters: « A + B = »,
 * « x + », « )² ») is typeset whole — `$…$` added here, so a template is never written in TeX by hand. A piece that
 * holds a word (« A donne ») is a sentence: it marks its own formulas with `$…$` and is shown as written.
 */
const isMathPiece = (s) =>
  !s.includes('$') && !/[A-Za-zÀ-ÿ]{2,}/.test(s.replace(/\\[a-zA-Z]+/g, '')) && s.trim() !== '';
export const pieceTex = (s) => (isMathPiece(s) ? `$${tx(s)}$` : s);
/**
 * A template is a SENTENCE when one of its pieces holds a word outside its formulas (« 25 est l’image de », « ou »):
 * `written` then lays it as running text that wraps between words, never as one row of blocks (owner's report,
 * 2026-12-03: a two-box sentence ran out of its card, « 25est », « parp »).
 */
export const isProseTemplate = (template) =>
  template.some(
    (p) => typeof p === 'string' && /[A-Za-zÀ-ÿ]{2,}/.test(p.replace(/\$[^$]*\$/g, '').replace(/\\[a-zA-Z]+/g, '')),
  );
/**
 * The pieces of a sentence template with the spaces AROUND them made explicit (a formula typeset whole keeps none of
 * its own): `lead` / `trail` are '' or one space; the space before a box is a no-break space, so a box never starts a
 * line away from its word (« de 9 », « de 25 »). Holes are `{ hole: n }`, numbered in order.
 */
export function proseParts(template) {
  let n = 0;
  return template
    .map((p, k) => {
      if (typeof p !== 'string') return { hole: n++ };
      const body = p.trim();
      if (!body)
        return /\s/.test(p)
          ? { lead: '', body: '', trail: typeof template[k + 1] === 'object' ? '\u00a0' : ' ' }
          : null;
      const lead = /^\s/.test(p) ? ' ' : '';
      const trail = /\s$/.test(p) ? (typeof template[k + 1] === 'object' ? '\u00a0' : ' ') : '';
      return { lead, body, trail };
    })
    .filter(Boolean);
}
/** The template as one line of plain text, the holes shown as « … » or by their values (an aria label, a test). */
export const templatePlain = (template, values = null) => {
  let n = 0;
  return template
    .map((p) => {
      if (typeof p === 'string') return p.match(/^\s*/)[0] + plain(pieceTex(p)) + p.match(/\s*$/)[0];
      const v = values?.[n++];
      return v === null || v === undefined || v === '' ? '…' : String(v).replace('-', '−');
    })
    .join('')
    .replace(/ {2,}/g, ' ');
};

/** What the student typed, as a number: « −5 », « 2,5 », « 7 » → −5, 2.5, 7; empty or not a number → null. */
export function readNumber(raw) {
  const s = String(raw ?? '')
    .trim()
    .replace(/−/g, '-')
    .replace(/\s+/g, '')
    .replace(',', '.');
  if (s === '') return null;
  const v = Number(s);
  return Number.isFinite(v) ? v : null;
}

export const holesOf = (template) => template.filter((p) => typeof p !== 'string');

/** raw: what each box holds (a string typed, a sign chosen) → the values. */
export const holeValues = (template, raw) =>
  holesOf(template).map((p, i) => (p.o ? (raw[i] ?? '') : readNumber(raw[i])));

/** Is this hole right? */
export const holeRight = (p, v) => (p.o ? v === p.a : v !== null && v === p.a);

/** Does the round accept these values? */
export const acceptHoles = (template, values) => holesOf(template).every((p, i) => holeRight(p, values[i]));

/** The values of the right answer (what the solver types). */
export const answerOf = (template) => holesOf(template).map((p) => p.a);

/**
 * A number written AFTER a sign the student chose (« − [5] »), as a signed integer — or null when it is not written in
 * its shape: no sign chosen, an empty box, a negative or a decimal number after the sign. A lesson builds its claims
 * with it, so that « + [−5] » never claims what « − [5] » claims (the round accepts only the second).
 */
export function signedTerm(sign, n) {
  if ((sign !== '+' && sign !== '−') || !Number.isInteger(n) || n < 0) return null;
  return sign === '−' ? -n : n;
}
