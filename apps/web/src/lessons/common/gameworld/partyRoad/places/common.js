/**
 * « En route pour la fête » — what the places of THIS world share: the party's palette, the way a price or a decimal
 * is written, the console's question with its typed field, the beats run one after the other. No scene, no gesture:
 * each place draws its own objects and owns its own gesture (GAME_WORLD.md §0 A4).
 */
import { fr } from '../../kit2d/num';
import { setText } from '../../slabYard/engine/tex';

export const INK = '#16203d';
export const BLUE = '#3d5afe';
export const RED = '#e5484d';
export const GREEN = '#1f9d63';
export const YELLOW = '#f2b84b';
export const THIN = '#b9c3d6';
export const W = 960;
export const H = 712;

/** A decimal as the screen writes it (« 6,25 », « 9 »). */
export const num = (v) => fr(Math.round(v * 100) / 100, 2);
/** The same inside a formula (« 6{,}25 »). */
export const tnum = (v) => num(v).replace(',', '{,}');

/** The scene's `<text data-tex="…">` written in KaTeX's fonts: call after each paint. */
export const typeset = (root) =>
  root.querySelectorAll('[data-tex]').forEach((n) => setText(n, n.getAttribute('data-tex')));

/**
 * A VERDICT on what he just did — and it LEAVES as soon as he acts again (owner, 2026-12-08: « La règle est vide »
 * still stood beside two pieces laid). `verdict` says it and remembers its card; `acted` — called where a gesture
 * starts, a key moves an object or a field is typed in — takes that card away if it is still the one on screen (a
 * later sentence is never touched). His gesture is what ends the sentence, never the lesson (`ctx.touch`).
 */
const VERDICTS = new WeakMap();
const cardOf = (ctx) => ctx.stage.getRootNode().querySelector('[data-k2-say]');
const textOf = (card) => card?.querySelector('p')?.textContent.replace(/\s+/g, ' ').trim() ?? null;
export function verdict(ctx, text, mood = 'bad') {
  ctx.say(text, mood);
  // its TEXT, not its html: the voice's highlight wraps the words being read in spans while it speaks
  VERDICTS.set(ctx.stage, textOf(cardOf(ctx)));
}
export function acted(ctx) {
  const was = VERDICTS.get(ctx.stage);
  if (was == null) return;
  VERDICTS.delete(ctx.stage);
  const card = cardOf(ctx);
  if (!card?.classList.contains('is-on') || textOf(card) !== was) return;
  ctx.touch?.();
  ctx.say('');
}

/** The beats of a place, one after the other: each beat calls `next()` once. */
export function beats(list) {
  let k = -1;
  const next = () => {
    k += 1;
    if (k < list.length) list[k](next);
  };
  return { start: next, at: () => k };
}

/** The question of the console, in the place's light case; `small`: how to answer. */
export const question = (ctx, html, small = '') =>
  ctx.el(`<div class="pr-q" data-pr-q><p>${ctx.tex(html)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`);

/**
 * NUMBERS HE TYPES (never press by press) in the console: `fields` [{ label, unit, id, before }], checked together by
 * `right(values)`. A wrong answer STAYS in its field, marked, and Zéro says what is wrong with HIS numbers
 * (`wrong(values)` → { say, family, nums }); the right value is never written. Only the first try is evidence
 * (`ev(values)` → [key, expected, value]). `done(values, first)`.
 */
export function askNumbers(ctx, sh, o, done) {
  const { q, small = '', id, fields, right, wrong = () => null, key = null, form = null, ev = null } = o;
  const fs = fields.map((f) => ctx.field(f.label ?? '', f.unit ?? '', f.id, { before: f.before ?? '' }));
  const go = ctx.button(o.go ?? 'Valider ✓', `${id}-ok`, 'k2-btn--go');
  const row = ctx.el(`<div class="pr-fields pr-fields--${fs.length}"></div>`);
  row.append(...fs.map((f) => f.node));
  sh.setDock(question(ctx, q, small), row, go);
  fs[0].focus();
  let tries = 0;
  const check = () => {
    const vs = fs.map((f) => f.value());
    if (vs.some((v) => v === null)) {
      ctx.sfx.bad();
      verdict(
        ctx,
        fs.length > 1
          ? 'Remplis chaque case : le clavier écrit dedans.'
          : 'Tape un nombre : le clavier écrit dans la case.',
        'bad',
      );
      return;
    }
    tries += 1;
    const ok = right(vs);
    if (tries === 1 && ev) ctx.evidence(true, ...ev(vs));
    fs.forEach((f) => {
      f.node.classList.toggle('is-no', !ok);
      f.node.classList.toggle('is-ok', ok);
    });
    if (ok) {
      go.disabled = true;
      fs.forEach((f) => f.lock(true));
      ctx.sfx.good();
      if (tries === 1 && key && form) ctx.learn.ok(key, form);
      done(vs, tries === 1);
      return;
    }
    ctx.sfx.bad();
    const w = wrong(vs, tries) ?? {};
    verdict(ctx, w.say ?? 'La scène ne colle pas avec ce nombre. Regarde-la, puis corrige ta case.');
    if (w.family) ctx.learn.miss(w.family, w.nums ?? {});
    o.onWrong?.(vs, tries, fs);
    fs[0].input.select();
  };
  go.onclick = check;
  fs.forEach((f) => {
    ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check());
    ctx.on(f.input, 'input', () => acted(ctx));
  });
  return { fields: fs, button: go };
}

/**
 * A CHOICE BETWEEN REASONS in the console (kit2d's `reasons`, dealt anew): a wrong one is refused with what is wrong
 * with IT and stays struck; the right one → `done(first)`; `key` / `form`: what a first try records.
 */
export function askChoice(ctx, sh, { q, small = '', id, list, key = null, form = null, nums }, done) {
  const box = sh.reasons(
    list,
    id,
    (first) => {
      if (first && key && form) ctx.learn.ok(key, form);
      done(first);
    },
    nums,
  );
  sh.setDock(question(ctx, q, small), box);
  return box;
}

/** An estimate by eye in the console (nothing judged): `options` [[id, label]] → `pick(id)`. */
export function askEstimate(ctx, sh, text, options, id, pick) {
  sh.setDock(sh.estimate(text, options, id, pick));
}
