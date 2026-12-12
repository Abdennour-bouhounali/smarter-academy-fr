/**
 * « Une journée sur l’île » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question and choice between reasons, the estimate) with this world's
 * prefix `iy`, and the gestures of its own:
 *   askFrac    a FRACTION typed in two boxes, top (with its sign) then bottom; Tab or « / » jumps to the bottom, « −1/2 »
 *              pasted whole is split; an integer is typed in the top box alone; « 1/−2 » is refused (the sign goes on
 *              top). A right value not yet irreducible gets « Plus simple ? » — it is not a wrong value.
 *   askNumber  kit2d's typed number, for an AREA (m²)
 *   tap        a thing of the scene TAPPED (a lane, a row, a sign of the tide card, the slip)
 *   slide      a handle SLID along a line (a reel, the end of the cross lines, the sea's surface)
 *   nextCase   the button of the next case after a missed prediction
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W, fracOf } from '../field';

const K = placeKit({ prefix: 'iy', w: W, h: H });
export const { beats, clearVerdict, scene, carry, askChoice, askEstimate, showGesture } = K;

/** The console's question card (the kit's look): `q`, and `small` under it. */
export const ask = (ctx, q, small = '') =>
  ctx.el(
    `<div class="iy-q k2-q" data-iy-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );

/** A whole number typed (an area in m²): kit2d's `askNumber`. */
export const askNumber = (...a) => K.askNumber(...a);

/**
 * A FRACTION typed in two boxes and judged: `o.judge([n, d], tries)` → true / { say, family } (HIS value stays) /
 * { next: true, say } (a prediction: it waits for the next case) / { simpler: true } (right, not irreducible).
 * `o.above`: a node shown above the boxes (the lines of a calculation). `o.onEdit`: he changes a box.
 */
export function askFrac(ctx, sh, o, done) {
  const T = ctx.story.typing;
  const top = ctx.field('', '', `${o.id}-n`);
  const low = ctx.field('', '', `${o.id}-d`);
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const box = ctx.el(`<div class="iy-fin" data-iy-frac="${o.id}"></div>`);
  box.append(top.node, ctx.el('<span class="iy-fin__bar"></span>'), low.node);
  const hint = ctx.el(`<span class="iy-fin__hint">⌨ tape la fraction</span>`);
  const unit = o.unit ? ctx.el(`<span class="iy-fin__unit">${ctx.tex(o.unit)}</span>`) : null;
  const row = ctx.el('<div class="iy-fin-row"></div>');
  row.append(box, ...(unit ? [unit] : []), go);
  sh.setDock(ask(ctx, o.q, o.small ?? ''), ...(o.above ? [o.above] : []), row, hint);
  top.focus();
  let tries = 0;
  let over = false;
  const bad = (say, field) => {
    ctx.sfx.bad();
    ctx.say(say, 'bad');
    field.input.select();
  };
  const check = () => {
    if (go.disabled || over) return;
    ctx.touch?.();
    const [tv, lv] = [top.value(), low.value()];
    const lowText = low.input.value.trim();
    if (tv === null) return bad(lowText ? T.top : T.empty, top);
    if (!Number.isInteger(tv)) return bad(T.comma, top);
    if (lowText && lv === null) return bad(T.empty, low);
    if (lv !== null && !Number.isInteger(lv)) return bad(T.comma, low);
    if (lv !== null && lv < 0) return bad(T.sign, low);
    if (lv === 0) return bad(T.zero, low);
    const v = fracOf(tv, lv);
    tries += 1;
    clearVerdict(ctx);
    const verdict = o.judge(v, tries);
    const ok = verdict === true;
    box.classList.toggle('is-no', !ok && !verdict?.simpler);
    box.classList.toggle('is-ok', ok);
    box.classList.toggle('is-near', Boolean(verdict?.simpler));
    if (ok || verdict?.next) {
      over = true;
      top.lock(true);
      low.lock(true);
      go.disabled = true;
    }
    if (ok) {
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(v, tries === 1);
      return;
    }
    if (verdict?.simpler) {
      ctx.sfx.tap?.();
      ctx.learn.miss('irreductible', {});
      ctx.say(verdict.say ?? T.simpler, 'bad');
      top.input.select();
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    ctx.say(verdict?.say ?? KIT_SAY.numberOff, 'bad');
    if (!verdict?.next) top.input.select();
  };
  go.onclick = check;
  // « / » or Tab in the top box: to the bottom one; « −1/2 » pasted whole: split into its two boxes
  ctx.on(top.input, 'keydown', (e) => {
    if (e.key === '/' || (e.key === 'Tab' && !e.shiftKey)) {
      e.preventDefault();
      low.input.focus();
      low.input.select();
    } else if (e.key === 'Enter') {
      if (low.input.value.trim() || o.whole) check();
      else low.input.select();
    }
  });
  ctx.on(top.input, 'paste', (e) => {
    const text = e.clipboardData?.getData('text') ?? '';
    const m = text.trim().match(/^([−–-]?\d+)\s*\/\s*([−–-]?\d+)$/);
    if (!m) return;
    e.preventDefault();
    top.input.value = m[1].replace(/[−–]/, '-');
    low.input.value = m[2].replace(/[−–]/, '-');
    top.node.classList.add('has-value');
    low.node.classList.add('has-value');
  });
  ctx.on(low.input, 'keydown', (e) => e.key === 'Enter' && check());
  for (const f of [top, low])
    ctx.on(f.input, 'input', () => {
      box.classList.remove('is-no', 'is-near');
      o.onEdit?.();
    });
  return { top, low, go, box, row };
}

/** A missed prediction has been played: it stays on the scene until HE asks for the next case. */
export function nextCase(ctx, q, label, id, deal) {
  const b = ctx.button(label, `${id}-next`, 'k2-btn--go');
  b.onclick = () => {
    ctx.touch?.();
    deal();
  };
  (q.row ?? q.go).replaceWith(b);
}

/**
 * A THING TAPPED: a press on `[data-iy-<name>="<value>"]` of the scene calls `fn(value, at)` — on the PRESS, the scene
 * is drawn again under the hand. `zone(at)`: a value for a press that falls on no such thing (or null).
 */
export function tap(ctx, sc, name, fn, zone = null) {
  const key = `iy${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'pointerdown', (e) => {
    if (e.button) return;
    const at = sc.sh.toSvg(e);
    const g = e.target.closest?.(`[data-iy-${name}]`);
    const v = g ? g.dataset[key] : zone?.(at);
    if (v !== null && v !== undefined) fn(v, at);
  });
}

/**
 * A HANDLE SLID ALONG A LINE: a press on `[data-iy-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so a
 * click sets it — then every move calls `o.move(id, at)`; `o.end(id, at)` once released. `o.live(id)`.
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-iy-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-iy-handle]')?.dataset.iyHandle ?? o.zone?.(at) ?? null;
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
