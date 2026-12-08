/**
 * « Le stand du club sciences » — what the three places of THIS world share: the club's palette, the way a number is
 * written on a label, the console's question with its typed field, the beats run one after the other. No scene, no
 * gesture: each place draws its own objects and owns its own gesture (GAME_WORLD.md §0 A4).
 */
import { fr } from '../../kit2d/num';
import { setText } from '../../slabYard/engine/tex';
import { decText } from '../../tunable/root/root';

export const INK = '#16203d';
export const BLUE = '#3b6cf6';
export const TEAL = '#19a3a8';
export const RED = '#e0405e';
export const AMBER = '#f2b84b';
export const W = 960;
export const H = 712;

/** A whole number of 10⁻ᵖ as the screen writes it (« 4,4 », « 19,36 »); `trim` drops the final zeros. */
export const dec = (v, p, trim = false) => decText(v, p, trim);

/** √n on a label of the scene: the bar over the number, as on paper (an SVG `<text>`'s inner markup). */
export const rootSvg = (n) => `√<tspan text-decoration="overline">${n}</tspan>`;

/** The scene's `<text data-tex="…">` written in KaTeX's fonts (`$c^2$`, `$SA^2$`): call after each paint. */
export const typeset = (root) =>
  root.querySelectorAll('[data-tex]').forEach((n) => setText(n, n.getAttribute('data-tex')));

/** The beats of a place, one after the other: `run([a, b, c])` calls a(next) … — each beat calls `next()` once. */
export function beats(list) {
  let k = -1;
  const next = () => {
    k += 1;
    if (k < list.length) list[k](next);
  };
  return { start: next, at: () => k };
}

/** The question of the console, in the place's dark case (`.ss-q`); `small`: what it gives. */
export const question = (ctx, html, small = '') =>
  ctx.el(`<div class="ss-q" data-ss-q><p>${ctx.tex(html)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`);

/**
 * A NUMBER HE TYPES (CLAUDE.md: never press by press) in the console, checked by `right(v)`. A wrong one STAYS in the
 * field, marked, and Zéro says what is wrong with HIS number (`wrong(v)` → { say, family, nums }); the right value is
 * never written. Only his first try is evidence (`ev`: [key, expected, scale] — whole numbers, `scale` 10 or 100 for
 * a decimal). `done(v, first)`.
 */
export function askNumber(ctx, sh, o, done) {
  const { q, small = '', label = '', unit = '', id, right, wrong = () => null, key = null, form = null, ev = null } = o;
  // an exact value is typed as a writing: « SA = √☐ m » (o.root, o.before), never a bare field
  const f = ctx.field(label, unit, id, { before: o.before ?? '', root: Boolean(o.root) });
  const go = ctx.button('Valider ✓', `${id}-ok`, 'k2-btn--go');
  sh.setDock(question(ctx, q, small), f.node, go);
  f.focus();
  let tries = 0;
  const check = () => {
    const v = f.value();
    if (v === null) {
      ctx.sfx.bad();
      ctx.say('Tape un nombre : le clavier écrit dans la case.', 'bad');
      return;
    }
    tries += 1;
    const ok = right(v);
    if (tries === 1 && ev) {
      const s = ev[2] ?? 1;
      ctx.evidence(true, ev[0], Math.round(ev[1] * s), Math.round(v * s));
    }
    f.node.classList.toggle('is-no', !ok);
    f.node.classList.toggle('is-ok', ok);
    if (ok) {
      go.disabled = true;
      f.lock(true);
      ctx.sfx.good();
      if (tries === 1 && key && form) ctx.learn.ok(key, form);
      done(v, tries === 1);
      return;
    }
    ctx.sfx.bad();
    const w = wrong(v) ?? {};
    ctx.say(w.say ?? `${fr(v)} : la scène ne colle pas avec ce nombre. Regarde-la, puis corrige ta case.`, 'bad');
    if (w.family) ctx.learn.miss(w.family, w.nums ?? {});
    f.input.select();
  };
  go.onclick = check;
  ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { field: f, button: go };
}

/**
 * A CHOICE BETWEEN REASONS in the console (kit2d's `reasons`, dealt anew): a wrong one is refused with what is wrong
 * with IT and stays struck; the right one → `done(first)`; `key`/`form`: what a first try records.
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
