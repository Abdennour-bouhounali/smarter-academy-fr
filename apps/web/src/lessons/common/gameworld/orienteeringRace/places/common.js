/**
 * « La course d'orientation » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's typed number and choice between reasons) with this world's prefix `co`,
 * and the gestures of its own:
 *   askRatio      a RATIO typed in one box, as a decimal (« 0,4 ») or a fraction (« 2/5 »), judged EXACTLY
 *   ratioOf       what he typed → [p, q] (a fraction of whole numbers), null when it is not a number (PURE)
 *   tap           a thing of the scene TAPPED (a balise, a side of the tracing paper)
 *   dragAlong     a handle dragged along a line of the map (the wheel, the start tape): `o.move(t)`, `o.end(t)`
 *   turnAbout     a piece turned about a centre (the tracing paper about its pin): `o.move(deg)`, `o.end(deg)`
 *   play          steps one after the other, through `ctx.later` (the resume tape replays them)
 *   mapSvg        a crossing drawn: its two alleys, its balises, the parallel paths and their arrows, its lengths
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W, add, alleySvg, arrowsSvg, deg, dotSvg, flagSvg, lenSvg, segSvg, sub } from '../field';

const K = placeKit({ prefix: 'co', w: W, h: H });
export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = K;

/** « 0,4 », « 0.4 », « 2/5 », « 2 / 5 » → [p, q] in lowest terms; null for anything else. PURE. */
export function ratioOf(text) {
  const t = String(text ?? '')
    .trim()
    .replace(/\s+/g, '')
    .replace(',', '.');
  const g = (a, b) => (b ? g(b, a % b) : a);
  const frac = /^(\d+)\/(\d+)$/.exec(t);
  if (frac) {
    const [p, q] = [Number(frac[1]), Number(frac[2])];
    if (!q) return null;
    const d = g(p, q) || 1;
    return [p / d, q / d];
  }
  const dec = /^(\d+)(?:\.(\d+))?$/.exec(t);
  if (!dec) return null;
  const digits = dec[2] ?? '';
  const q = 10 ** digits.length;
  const p = Number(dec[1]) * q + Number(digits || 0);
  const d = g(p, q) || 1;
  return [p / d, q / d];
}
/** Is the typed ratio [p, q] exactly a / b? PURE. */
export const sameRatio = ([p, q], a, b) => p * b === q * a;
/** A typed ratio as the card writes it back (his own writing, cleaned). PURE. */
const ratioText = (text) => String(text).trim().replace(/\s+/g, '').replace('.', ',');

/**
 * A RATIO TYPED in one box and judged by the place: `o.judge([p, q], text, tries)` → true / { say, family } (his value
 * stays) / { next: true, say } (a prediction: a new case is dealt). The box takes digits, a comma and a slash.
 */
export function askRatio(ctx, sh, o, done) {
  const node = ctx.el(
    `<label class="co-field k2-field co-field--ratio" data-k2-field="${o.id}"><span class="co-field__label k2-field__label">${ctx.tex(o.label ?? '')}</span><span class="co-field__row k2-field__row">${o.before ? `<span class="co-field__before k2-field__before">${ctx.tex(o.before)}</span>` : ''}<input inputmode="decimal" autocomplete="off" spellcheck="false" maxlength="7" data-k2-input="${o.id}"/></span><span class="co-field__hint k2-field__hint">⌨ tape un nombre ou une fraction</span></label>`,
  );
  const input = node.querySelector('input');
  ctx.on(input, 'input', () => {
    input.value = input.value.replace(/[^\d,./\s]/g, '');
    node.classList.toggle('has-value', input.value.trim() !== '');
  });
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const q = ctx.el(
    `<div class="co-q k2-q" data-co-q><p>${ctx.tex(o.q)}</p>${o.small ? `<small>${ctx.tex(o.small)}</small>` : ''}</div>`,
  );
  sh.setDock(q, node, go);
  ctx.later(() => input.focus(), 60);
  let tries = 0;
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const v = ratioOf(input.value);
    if (!v) {
      ctx.sfx.bad();
      ctx.say(o.typeSay ?? KIT_SAY.typeNumber, 'bad');
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    const verdict = o.judge(v, ratioText(input.value), tries);
    const ok = verdict === true;
    node.classList.toggle('is-no', !ok);
    node.classList.toggle('is-ok', ok);
    if (ok || verdict?.next) {
      input.disabled = true;
      go.disabled = true;
    }
    if (ok) {
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(v, tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    if (verdict?.say) ctx.say(verdict.say, 'bad');
    if (!verdict?.next) input.select();
  };
  go.onclick = check;
  ctx.on(input, 'keydown', (e) => e.key === 'Enter' && check());
  return { input, go };
}

/**
 * A THING TAPPED: a press on `[data-co-<name>="<value>"]` of the scene calls `fn(value, at)` (on the PRESS: the scene
 * may be drawn again before a click would come).
 */
export function tap(ctx, sc, name, fn) {
  const key = `co${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'pointerdown', (e) => {
    if (e.button) return;
    const g = e.target.closest?.(`[data-co-${name}]`);
    if (g) fn(g.dataset[key], sc.sh.toSvg(e));
  });
}

/** Where a point falls on the line p → q: t = 0 at p, 1 at q (NOT clamped). PURE. */
export const tOn = (pt, p, q) => {
  const v = sub(q, p);
  return ((pt[0] - p[0]) * v[0] + (pt[1] - p[1]) * v[1]) / (v[0] * v[0] + v[1] * v[1] || 1);
};

/**
 * A HANDLE DRAGGED ALONG THE LINE p → q (`[data-co-piece="<id>"]`): `o.line()` → [p, q]; `o.move(t)` while it moves,
 * `o.end(t)` when he lets go; `o.click()` a press without a move (a mouse-only student); `o.from()`: the handle's value
 * now (it is not on the line: it moves by what the hand moves).
 */
export function dragAlong(ctx, sc, o) {
  const { sh } = sc;
  let on = null;
  // where the hand is, on the line: absolute, or — with `o.from()` — the value at the press moved by what the hand moved
  const tAt = (d, at) => {
    const [p, q] = o.line();
    const t = tOn(at, p, q);
    return d.from === null ? t : d.from + t - d.t0;
  };
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (on || !o.live()) return;
    if (!e.target.closest?.(`[data-co-piece="${o.id}"]`)) return;
    const at = sh.toSvg(e);
    const [p, q] = o.line();
    on = { start: at, moved: false, t0: tOn(at, p, q), from: o.from?.() ?? null };
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!on) return;
    const at = sh.toSvg(e);
    if (!on.moved && Math.hypot(at[0] - on.start[0], at[1] - on.start[1]) < 6) return;
    on.moved = true;
    o.move(tAt(on, at));
  });
  const up = (e) => {
    if (!on) return;
    const was = on;
    on = null;
    if (!was.moved) {
      o.click?.();
      return;
    }
    o.end(tAt(was, sh.toSvg(e)));
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/**
 * A PIECE TURNED ABOUT `o.centre()` (`[data-co-piece="<id>"]`, grabbed anywhere on it): `o.move(a)` with the angle turned
 * since the press, in degrees (clockwise on the screen, from −180 to 180 added up), `o.end(a)` when he lets go.
 */
export function turnAbout(ctx, sc, o) {
  const { sh } = sc;
  let on = null;
  const angle = (at) => {
    const c = o.centre();
    return deg(Math.atan2(at[1] - c[1], at[0] - c[0]));
  };
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (on || !o.live()) return;
    if (!e.target.closest?.(`[data-co-piece="${o.id}"]`)) return;
    const at = sh.toSvg(e);
    on = { last: angle(at), turned: o.from?.() ?? 0, moved: false };
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!on) return;
    const a = angle(sh.toSvg(e));
    let d = a - on.last;
    if (d > 180) d -= 360;
    if (d < -180) d += 360;
    on.last = a;
    on.turned += d;
    if (Math.abs(d) > 0.2) on.moved = true;
    o.move(on.turned);
  });
  const up = () => {
    if (!on) return;
    const was = on;
    on = null;
    if (was.moved) o.end(was.turned);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** Play `steps` one after the other, `gap` ms apart (through `ctx.later`); → the time they take. */
export const play = (ctx, steps, gap = 900) => {
  steps.forEach((fn, i) => ctx.later(fn, i * gap));
  return steps.length * gap;
};

/** The point of the line through p and q at `k` times its length beyond q (an alley drawn past its balises). PURE. */
const past = (p, q, k) => add(q, sub(q, p), k);

/**
 * A CROSSING DRAWN (`map` from `field.js › crossing`): the two alleys long past their balises, the parallel paths [AB]
 * and [EF] with their arrows (`parallel`: false draws them plain), the balises with their letters (`names`), the
 * crossing's landmark (`mark`), the lengths written (`lens`: [[p, q, text, side]]), `hide`: the letters not drawn.
 */
export function mapSvg(
  map,
  { mark = '', names = {}, lens = [], hide = [], parallel = true, paths = true, flags = true } = {},
) {
  const N = { O: 'O', A: 'A', B: 'B', E: 'E', F: 'F', ...names };
  const pts = ['A', 'B', 'E', 'F'].filter((k) => map[k]);
  const ends = (k1, k2) => {
    const [p, q] = [map[k1] ?? map.O, map[k2] ?? map.O];
    return [past(q, p, 0.18), past(p, q, 0.18)];
  };
  let out = '';
  out += alleySvg(...ends('A', 'E'));
  out += alleySvg(...ends('B', 'F'));
  out += mark;
  if (paths && map.A && map.B) out += segSvg(map.A, map.B) + (parallel ? arrowsSvg(map.A, map.B) : '');
  if (paths && map.E && map.F) out += segSvg(map.E, map.F) + (parallel ? arrowsSvg(map.E, map.F) : '');
  out += dotSvg(map.O, N.O, { dx: 14, dy: 22 });
  if (flags)
    for (const k of pts) {
      const v = sub(map[k], map.O);
      const n = Math.hypot(...v) || 1;
      out += flagSvg(map[k], hide.includes(k) ? '' : N[k], { dx: (v[0] / n) * 22 - 6, dy: (v[1] / n) * 22 - 4 });
    }
  for (const [p, q, text, side = 1] of lens) out += lenSvg(p, q, text, { side });
  return out;
}
