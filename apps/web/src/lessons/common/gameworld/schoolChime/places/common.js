/**
 * « La nouvelle sonnerie » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `cr`, and the gestures of its own: a thing TAPPED (a bar, a bell, a cell, a stand, the wheel — each its own node, so a
 * replayed click finds it without coordinates), a handle SLID (the felt's corner), a STROKE of the brush along cells,
 * a FRACTION typed in two fields (numerator over denominator), the shared wrong-answer sentences on HIS numbers.
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W, sameFraction } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'cr',
  w: W,
  h: H,
});

/** A THING TAPPED: a click on `[data-cr-<name>="<value>"]` of the scene calls `fn(value)`. */
export function tap(ctx, sc, name, fn) {
  const key = `cr${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    if (sc.eatClick?.()) return;
    const g = e.target.closest?.(`[data-cr-${name}]`);
    if (g) fn(g.dataset[key]);
  });
}

/**
 * A HANDLE SLID: a pointer down on `[data-cr-handle="<id>"]`, then every move calls `o.move(id, at)` in the scene's
 * units; `o.end(id, at)` once released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d) return;
    const id = e.target.closest?.('[data-cr-handle]')?.dataset.crHandle ?? null;
    if (!id || !o.live(id)) return;
    d = id;
    last = sh.toSvg(e);
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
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
    sc.strokeEnded = true;
    o.end?.(id, last);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/**
 * A STROKE OF THE BRUSH: a pointer pressed inside `o.zone(at)` and moved more than 6 units draws a stroke; released, its
 * points go to `o.end(points)`. A press that does not move is a tap (the cell's own click does it). The click that a
 * browser sends after a stroke is eaten (`sc.eatClick`).
 */
export function brush(ctx, sc, o) {
  const { sh } = sc;
  let pts = null;
  let moved = false;
  sc.strokeEnded = false;
  sc.eatClick = () => {
    const was = sc.strokeEnded;
    sc.strokeEnded = false;
    return was;
  };
  ctx.on(sh.svg, 'pointerdown', (e) => {
    sc.strokeEnded = false;
    if (!o.live()) return;
    if (e.target.closest?.('[data-cr-piece],[data-cr-handle]')) return;
    const at = sh.toSvg(e);
    if (!o.zone(at)) return;
    pts = [at];
    moved = false;
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!pts) return;
    const at = sh.toSvg(e);
    if (!moved && Math.hypot(at[0] - pts[0][0], at[1] - pts[0][1]) < 6) return;
    // captured only once it is a stroke: a captured press would send its click to the drawing, not to the cell tapped
    if (!moved) sh.svg.setPointerCapture?.(e.pointerId);
    moved = true;
    pts.push(at);
    o.draw?.(pts);
  });
  const up = () => {
    if (!pts) return;
    const done = pts;
    pts = null;
    o.draw?.(null);
    if (!moved) return;
    sc.strokeEnded = true;
    ctx.touch?.();
    o.end(done);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/**
 * The shared judgement of a FRACTION (design « Any other wrong answer »): `right` [p, q] (an equal fraction is
 * accepted), `wrongs` [{ p, q, say, family }] (an equal fraction is the same wrong answer), `total` the table's cells;
 * else the sentence on HIS denominator, or on HIS numerator. PURE.
 */
export function judgeFraction(p, q, { right, wrongs = [], total, T }) {
  if (q === 0) return { say: T.denom(q) };
  if (sameFraction(p, q, right[0], right[1])) return true;
  const w = wrongs.find((x) => sameFraction(p, q, x.p, x.q));
  if (w) return { say: w.say, family: w.family };
  if (q !== total) return { say: T.denom(q) };
  return { say: T.numer(p) };
}
/** The shared judgement of a COUNT: `right`, `wrongs` { [n]: { say, family } }, else the sentence on HIS number. PURE. */
export function judgeCount(v, { right, wrongs = {}, T }) {
  if (v === right) return true;
  if (wrongs[v]) return wrongs[v];
  return { say: T.count(v) };
}

/**
 * A FRACTION typed in two fields, the numerator over the denominator, one button; judged by the place:
 * `o.judge(p, q, tries)` → true / { say, family } (HIS numbers stay) / { next: true, say } (a prediction).
 * `o.ev`: [key, expected] sent once, on the first try (the value sent: « p/q »). → done(p, q, first).
 */
export function askFraction(ctx, sh, o, done) {
  const T = ctx.story.talk.all;
  const a = ctx.field('', '', `${o.id}-p`, {});
  const b = ctx.field('', '', `${o.id}-q`, {});
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const q = ctx.el(
    `<div class="cr-q k2-q" data-cr-q><p>${ctx.tex(o.q)}</p><small>${ctx.tex(o.small ?? T.fracSmall)}</small></div>`,
  );
  const frac = ctx.el(`<div class="cr-frac" data-cr-frac="${o.id}"><span class="cr-frac__bar"></span></div>`);
  frac.prepend(a.node);
  frac.append(b.node);
  sh.setDock(q, ...(o.above ? [o.above] : []), frac, go);
  a.focus();
  let tries = 0;
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const [vp, vq] = [a.value(), b.value()];
    if (vp === null || vq === null) {
      ctx.sfx.bad();
      ctx.say(KIT_SAY.typeNumber, 'bad');
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    const verdict = o.judge(vp, vq, tries);
    if (tries === 1 && o.ev) ctx.evidence(true, o.ev[0], o.ev[1], `${vp}/${vq}`);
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
      done(vp, vq, tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    if (verdict?.next) {
      a.lock?.(true);
      b.lock?.(true);
      go.disabled = true;
    }
    ctx.say(verdict?.say ?? KIT_SAY.numberOff, 'bad');
  };
  go.onclick = check;
  ctx.on(a.input, 'keydown', (e) => {
    if (e.key === 'Enter' || e.key === '/') {
      e.preventDefault();
      b.focus();
    }
  });
  ctx.on(b.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { a, b, go };
}

/** Steps planned one after the other, `ms` apart (the tape numbers them): `step(i)` for i = 0 … n − 1, then done(). */
export function steps(ctx, n, ms, step, done) {
  if (!n) {
    done?.();
    return;
  }
  for (let i = 0; i < n; i += 1)
    ctx.later(
      () => {
        step(i);
        if (i === n - 1) done?.();
      },
      (i + 1) * ms,
    );
}
