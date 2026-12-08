/**
 * « Les affiches du vernissage » — what the three places of THIS world share: the club's palette, the console's
 * question with its typed field, a choice between reasons, the beats run one after the other, a small drag helper with
 * a generous catch (kit2d/snap.js: no fine motor skill is ever the obstacle). No scene, no gesture of a place: each
 * place draws its own objects and owns its own gesture (GAME_WORLD.md §0 A4).
 */
import { fr } from '../../kit2d/num';
import { setText } from '../../slabYard/engine/tex';

export const INK = '#16203d';
export const BLUE = '#3b6cf6';
export const GREEN = '#1f9a59';
export const RED = '#e0405e';
export const AMBER = '#f2b84b';
export const THIN = '#b9c3d6';
export const W = 960;
export const H = 712;

/** A number of the screen inside a formula: 1.2 → « 1{,}2 ». */
export const tx = (v) => fr(v, 4).replace(',', '{,}').replace('−', '-');

/** The scene's `<text data-tex="…">` written in KaTeX's fonts: call after each paint. */
export const typeset = (root) =>
  root.querySelectorAll('[data-tex]').forEach((n) => setText(n, n.getAttribute('data-tex')));

/** The beats of a place, one after the other: each beat calls `next()` once. */
export function beats(list) {
  let k = -1;
  const next = () => {
    k += 1;
    if (k < list.length) list[k](next);
  };
  return { start: next, at: () => k };
}

/** The question of the console, in the place's light case; `small`: what it gives. */
export const question = (ctx, html, small = '') =>
  ctx.el(`<div class="av-q" data-av-q><p>${ctx.tex(html)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`);

/**
 * A NUMBER HE TYPES in the console, checked by `right(v)`. A wrong one STAYS in the field, marked, and the world says
 * what is wrong with HIS number (`wrong(v)` → { say, family } — it may also run the place's machine at his value); the
 * right value is never written. Only his first try is evidence (`ev`: [key, expected, scale]). `done(v, first)`.
 */
export function askNumber(ctx, sh, o, done) {
  const { q, small = '', label = '', unit = '', id, right, wrong = () => null, key = null, form = null, ev = null } = o;
  const f = ctx.field(label, unit, id, { before: o.before ?? '' });
  const go = ctx.button(o.go ?? 'Valider ✓', `${id}-ok`, 'k2-btn--go');
  const nodes = [question(ctx, q, small), ...(o.above ? [o.above] : []), f.node, go];
  sh.setDock(...nodes);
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
    ctx.say(w.say ?? `${fr(v, 4)} : regarde la scène, puis corrige ta case.`, 'bad');
    if (w.family) ctx.learn.miss(w.family, {});
    if (w.reset) {
      // a prediction: the machine ran at HIS value; a new question is dealt, his field emptied for it
      tries = 0;
      f.clear();
      f.node.classList.remove('is-no');
      const p = sh.view.querySelector('[data-av-q] p');
      if (p) p.innerHTML = ctx.tex(w.reset);
      f.focus();
    } else f.input.select();
  };
  go.onclick = check;
  ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { field: f, button: go };
}

/** A CHOICE BETWEEN REASONS in the console (kit2d's `reasons`, dealt anew); the right one → `done(first)`. */
export function askChoice(ctx, sh, { q, small = '', id, list, key = null, form = null }, done) {
  const box = sh.reasons(list, id, (first) => {
    if (first && key && form) ctx.learn.ok(key, form);
    done(first);
  });
  sh.setDock(question(ctx, q, small), box);
  return box;
}

/**
 * A DRAG of a place's piece on its SVG, with a ghost that follows the hand: `pick(x, y)` → a piece or null;
 * `ghost(piece, x, y)` paints it; `drop(piece, x, y, moved)` — `moved` false for a plain click (the click does the
 * gesture for a mouse-only student). Returns nothing; the listeners die with the world (`ctx.on`).
 */
export function dragOn(ctx, sh, { live, pick, ghost, drop }) {
  let held = null;
  let from = null;
  let moved = false;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (!live()) return;
    const [x, y] = sh.toSvg(e);
    const p = pick(x, y);
    if (!p) return;
    held = p;
    from = [x, y];
    moved = false;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!held) return;
    const [x, y] = sh.toSvg(e);
    if (Math.hypot(x - from[0], y - from[1]) > 6) moved = true;
    if (moved) ghost(held, x, y);
  });
  const up = (e) => {
    if (!held) return;
    const [x, y] = sh.toSvg(e);
    const p = held;
    held = null;
    ghost(null);
    drop(p, x, y, moved);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', () => {
    held = null;
    ghost(null);
  });
}

/** A horizontal ruler of percent: ticks every 10 % (thin every 5 %), bold at 100 %; `cm(p)` → a cm label under it. */
export function percentRuler({ x0, y, px, max, cm = null, title = '% de la photo' }) {
  let g = `<line x1="${x0}" y1="${y}" x2="${x0 + max * px}" y2="${y}" stroke="${INK}" stroke-width="2.5"/>`;
  for (let p = 0; p <= max; p += 5) {
    const x = x0 + p * px;
    const big = p % 10 === 0;
    g += `<line x1="${x}" y1="${y}" x2="${x}" y2="${y + (big ? 12 : 7)}" stroke="${INK}" stroke-width="${p === 100 ? 4 : big ? 2 : 1}"/>`;
    if (p % 20 === 0)
      g += `<text x="${x}" y="${y + 28}" text-anchor="middle" class="av-tick${p === 100 ? ' av-tick--full' : ''}">${p} %</text>`;
    if (cm && p % 20 === 0)
      g += `<text x="${x}" y="${y + 46}" text-anchor="middle" class="av-tick av-tick--cm">${cm(p)}</text>`;
  }
  g += `<text x="${x0 + max * px}" y="${y - 8}" text-anchor="end" class="av-small">${title}</text>`;
  return g;
}

/** A pale picture of the club's exhibition « Notre quartier », stretched to its box (an enlargement is SEEN). */
export const photoSvg = (x, y, w, h, tint = '#dbe8fb') =>
  `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="0 0 100 60" preserveAspectRatio="none">
    <rect width="100" height="60" fill="${tint}"/><circle cx="80" cy="14" r="7" fill="#fbe3a2"/>
    <path d="M0 60V38h10V26h12v12h8V18h14v20h8V30h12v8h10V22h12v16h14v22z" fill="#b8c8ea"/>
    <path d="M0 60V48q25 -8 50 0t50 0v12z" fill="#cfe3c8"/>
    <path d="M14 30h4v4h-4zM33 22h4v4h-4zM33 30h4v4h-4zM58 34h4v4h-4zM78 26h4v4h-4zM78 34h4v4h-4z" fill="#f4f7ff"/>
  </svg>`;
