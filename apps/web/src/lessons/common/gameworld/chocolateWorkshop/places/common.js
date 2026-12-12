/**
 * « La chocolaterie » — what the four places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers, THE
 * CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix `cw`,
 * and the gestures of its own: a handle SLID (the clip along the tube, the wire along the piece, the top of a tower), a
 * thing TAPPED (the loupe's inset), a FRACTION typed (numerator over denominator), a value that glides (a pour).
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'cw',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-cw-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so a click sets
 * it for a mouse-only student — then every move calls `o.move(id, at)` with the pointer in the scene's units;
 * `o.end(id, at)` once released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-cw-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-cw-handle]')?.dataset.cwHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) return;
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

/** A THING TAPPED: a click on `[data-cw-<name>="<value>"]` of the scene calls `fn(value)`. */
export function tap(ctx, sc, name, fn) {
  const key = `cw${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-cw-${name}]`);
    if (g) fn(g.dataset[key]);
  });
}

/**
 * A FRACTION TYPED: the numerator above, the denominator below, judged by the place: `o.judge(a, b, tries)` → true /
 * { say, family } (HIS fraction stays). → done(a, b, first).
 */
export function askFraction(ctx, sh, o, done) {
  const a = ctx.field('', '', `${o.id}-n`);
  const b = ctx.field('', '', `${o.id}-d`);
  const go = ctx.button('Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const q = ctx.el(
    `<div class="cw-q k2-q" data-cw-q><p>${ctx.tex(o.q)}</p>${o.small ? `<small>${ctx.tex(o.small)}</small>` : ''}</div>`,
  );
  const frac = ctx.el(`<div class="cw-frac" data-cw-frac="${o.id}"><span class="cw-frac__bar"></span></div>`);
  frac.prepend(a.node);
  frac.append(b.node);
  sh.setDock(q, frac, go);
  a.focus();
  let tries = 0;
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const [va, vb] = [a.value(), b.value()];
    if (va === null || vb === null) {
      ctx.sfx.bad();
      ctx.say(KIT_SAY.typeNumber, 'bad');
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    const verdict = vb === 0 ? { say: 'Le dénominateur d’une fraction n’est jamais 0.' } : o.judge(va, vb, tries);
    if (tries === 1 && o.ev) ctx.evidence(true, o.ev[0], o.ev[1], va / (vb || 1));
    const ok = verdict === true;
    for (const f of [a, b]) {
      f.node.classList.toggle('is-no', !ok);
      f.node.classList.toggle('is-ok', ok);
    }
    if (ok) {
      a.lock?.(true);
      b.lock?.(true);
      go.disabled = true;
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(va, vb, tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    ctx.say(verdict?.say ?? KIT_SAY.numberOff, 'bad');
  };
  go.onclick = check;
  for (const f of [a, b]) ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { a, b, go };
}

/** A gliding number: `from` to `to` in `n` steps of `ms`, each painted by `step(v)`, then `done()`. */
export function glideValue(ctx, from, to, step, done, { n = 12, ms = 40 } = {}) {
  for (let i = 1; i <= n; i += 1)
    ctx.later(() => {
      step(from + ((to - from) * i) / n);
      if (i === n) done?.();
    }, i * ms);
}

/** A button in the console under a gesture's question (« Couper », « Presser »): `fn` on its click. */
export function gestureWithButton(ctx, sh, q, small, text, id, fn) {
  const btn = ctx.button(text, id, 'k2-btn--go');
  const box = ctx.el(
    `<div class="cw-q k2-q" data-cw-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );
  sh.setDock(box, btn);
  btn.onclick = () => {
    if (btn.disabled) return;
    ctx.touch?.();
    fn(btn);
  };
  return btn;
}
