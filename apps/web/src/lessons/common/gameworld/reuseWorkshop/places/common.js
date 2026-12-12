/**
 * « La recyclerie du quartier » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's
 * prefix `rw`, and three pieces of its own: a HANDLE slid along a line (the cordeau, the racks' rows), the FORMULA LINE
 * on top (what his hands did, one step per line, the last two shown), and an EXPRESSION typed in two small fields
 * `□x + □` (an empty field counts as 0; a minus typed in front of the second makes it negative).
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W, linTex } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'rw',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID ALONG A LINE: a pointer down on `[data-rw-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so
 * a click sets it for a mouse-only student — then every move calls `o.move(id, at)` with the pointer in the scene's
 * units; `o.end(id, at)` once released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-rw-handle]')?.dataset.rwHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) return;
    if (e.target.closest?.('[data-rw-piece]') && !e.target.closest?.('[data-rw-handle]')) return;
    d = id;
    last = at;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.move(id, at);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d) return;
    last = sh.toSvg(e);
    o.move(d, last);
  });
  const up = () => {
    if (!d) return;
    const id = d;
    d = null;
    o.end?.(id, last);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** THE FORMULA LINE on top, centred: the last two steps of `list` (KaTeX strings without `$`), the newest below. */
export function formulaLines(sc, list) {
  const shown = list.slice(-2);
  sc.plate('f0', shown.length === 2 ? `$${shown[0]}$` : '', 480, 20, 'rw-formula is-old');
  sc.plate('f1', shown.length ? `$${shown.at(-1)}$` : '', 480, shown.length === 2 ? 50 : 34, 'rw-formula');
}

/**
 * AN EXPRESSION a·x + b TYPED in two small fields `□x + □` and judged by `o.judge([a, b], tries)`: true / { say, family }
 * (HIS writing stays, the right one is never written) / { next: true } (a prediction: a new case is dealt).
 * `o.v`: the letter (default x). → `done([a, b], firstTry)`.
 */
export function askExpr(ctx, sh, o, done) {
  const v = o.v ?? 'x';
  const fa = ctx.field('', `$${v}\\;+$`, `${o.id}-a`, { before: o.before ?? '' });
  const fb = ctx.field('', o.unit ?? '', `${o.id}-b`);
  fa.node.classList.add('rw-field--a');
  fb.node.classList.add('rw-field--b');
  const row = ctx.el(`<div class="rw-expr" data-rw-expr="${o.id}"></div>`);
  row.append(fa.node, fb.node);
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const q = ctx.el(
    `<div class="rw-q k2-q" data-rw-q><p>${ctx.tex(o.q)}</p>${o.small ? `<small>${ctx.tex(o.small)}</small>` : ''}</div>`,
  );
  sh.setDock(q, ...(o.above ? [o.above] : []), row, go);
  fa.focus();
  let tries = 0;
  const read = (f) => (f.input.value.trim() === '' ? 0 : f.value());
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const a = read(fa);
    const b = read(fb);
    if (a === null || b === null || (fa.input.value.trim() === '' && fb.input.value.trim() === '')) {
      ctx.sfx.bad();
      ctx.say(KIT_SAY.typeNumber, 'bad');
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    const verdict = o.judge([a, b], tries);
    if (tries === 1 && o.ev) ctx.evidence(true, o.ev[0], o.ev[1], linTex(a, b, v));
    const ok = verdict === true;
    for (const f of [fa, fb]) {
      f.node.classList.toggle('is-no', !ok);
      f.node.classList.toggle('is-ok', ok);
    }
    if (ok) {
      fa.lock(true);
      fb.lock(true);
      go.disabled = true;
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done([a, b], tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    if (verdict?.next) {
      fa.lock(true);
      fb.lock(true);
      go.disabled = true;
      if (verdict.say) ctx.say(verdict.say, 'bad');
      return;
    }
    ctx.say(verdict?.say ?? KIT_SAY.numberOff, 'bad');
  };
  go.onclick = check;
  ctx.on(fa.input, 'keydown', (e) => e.key === 'Enter' && check());
  ctx.on(fb.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { fa, fb, go };
}

/** A button in the console under a question (« C’est fini ✓ »): `fn()` on its press. */
export function askButton(ctx, sh, { q, small = '', id, label }, fn) {
  const b = ctx.button(label, id, 'k2-btn--go');
  b.onclick = () => {
    ctx.touch?.();
    ctx.sfx.tap?.();
    fn();
  };
  sh.setDock(
    ctx.el(
      `<div class="rw-q k2-q" data-rw-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
    ),
    b,
  );
  return b;
}
