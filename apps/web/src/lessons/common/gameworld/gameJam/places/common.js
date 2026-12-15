/**
 * « La game jam » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers, THE
 * CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix `gj`,
 * and the gestures of its own: a thing TAPPED in the scene (a menu of a block, a button drawn on the stage), a number
 * TYPED THEN RUN (`askRun`: the verdict is the game's run, said only once the run is over), a run PLAYED in time
 * (`clock`: through `ctx.later`, so the resume tape replays it), the time bar's playhead DRAGGED (`scrubber`), and a
 * prediction between two buttons (`askTwo`: a miss deals a new case).
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

const { beats, clearVerdict, scene, carry, askNumber, askChoice, showGesture } = placeKit({
  prefix: 'gj',
  w: W,
  h: H,
});
export { beats, clearVerdict, scene, carry, askNumber, askChoice, showGesture };

/** A THING TAPPED: a click on `[data-gj-<name>="<value>"]` of the scene calls `fn(value)`. */
export function tap(ctx, sc, name, fn) {
  const key = `gj${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-gj-${name}]`);
    if (g) {
      ctx.touch?.();
      fn(g.dataset[key]);
    }
  });
}

/** The question card of the console. */
export const questionCard = (ctx, q, small = '') =>
  ctx.el(`<div class="gj-q k2-q"><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`);

/** ONE button in the console under its question; `fn` once. */
export function goButton(ctx, sh, label, id, q, fn) {
  const b = ctx.button(label, id, 'k2-btn--go');
  sh.setDock(questionCard(ctx, q), b);
  b.onclick = () => {
    if (b.disabled) return;
    ctx.touch?.();
    b.disabled = true;
    sh.setDock();
    fn();
  };
  return b;
}

/**
 * A RUN IN TIME: the game's clock from `t0` to `t1` by `dt` seconds of the game, one step every `ms` of the screen;
 * `frame(t)` at each step, then `done()`. Through `ctx.later` only (the resume tape replays it).
 */
export function clock(ctx, t0, t1, frame, done, { dt = 0.1, ms = 90 } = {}) {
  const steps = Math.max(0, Math.round((t1 - t0) / dt));
  let k = 0;
  const step = () => {
    const t = Math.round((t0 + k * dt) * 1000) / 1000;
    frame(t);
    if (k < steps) {
      k += 1;
      ctx.later(step, ms);
    } else ctx.later(() => done?.(), 260);
  };
  step();
}

/**
 * A NUMBER TYPED, THEN RUN: his number goes into the script, `o.run(v, then)` plays the game, and only then
 * `o.judge(v, tries)` → true | { say, family } (HIS script stays, the field opens again) | { say, next: true }.
 * `o.ev`: [key, expected] (his first try is evidence).
 */
export function askRun(ctx, sh, o, done) {
  const f = ctx.field(o.label ?? '', o.unit ?? '', o.id, { before: o.before ?? '' });
  const go = ctx.button(o.go ?? 'Lancer ▶', `${o.id}-ok`, 'k2-btn--go');
  sh.setDock(questionCard(ctx, o.q, o.small ?? ''), ...(o.above ? [o.above] : []), f.node, go);
  f.focus();
  let tries = 0;
  let busy = false;
  const check = () => {
    if (busy || go.disabled) return;
    ctx.touch?.();
    const v = f.value();
    if (v === null) {
      ctx.sfx.bad();
      ctx.say(KIT_SAY.typeNumber, 'bad');
      return;
    }
    const refused = o.refuse?.(v);
    if (refused) {
      ctx.sfx.bad();
      ctx.say(refused, 'bad');
      f.input.select();
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    busy = true;
    go.disabled = true;
    f.lock?.(true);
    f.node.classList.remove('is-no', 'is-ok');
    if (tries === 1 && o.ev) ctx.evidence(true, o.ev[0], o.ev[1], v);
    o.run(v, () => {
      busy = false;
      const verdict = o.judge(v, tries);
      if (verdict === true) {
        f.node.classList.add('is-ok');
        ctx.sfx.good();
        if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
        done(v, tries === 1);
        return;
      }
      ctx.sfx.bad();
      f.node.classList.add('is-no');
      if (verdict?.family) ctx.learn.miss(verdict.family, {});
      if (verdict?.next) {
        if (verdict.say) ctx.say(verdict.say, 'bad');
        return;
      }
      ctx.say(verdict?.say ?? KIT_SAY.numberOff, 'bad');
      go.disabled = false;
      f.lock?.(false);
      f.input.select();
    });
  };
  go.onclick = check;
  ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { field: f, go };
}

/**
 * A PREDICTION BETWEEN TWO BUTTONS (« Arrêt » / « But »), dealt in a new order each time: `o.judge(pick)` → true, or
 * { say, next: true } (a new case will be dealt by the place). `o.ev`: [key, expected] and `o.value(pick)` his answer as
 * that number (his first try is evidence).
 */
export function askTwo(ctx, sh, o, done) {
  const picks = ctx.shuffle([...o.picks]);
  const buttons = picks.map(([id, label]) => {
    const b = ctx.button(label, `${o.id}-${id}`, 'k2-btn--go');
    b.onclick = () => {
      if (buttons.some((x) => x.disabled)) return;
      ctx.touch?.();
      buttons.forEach((x) => {
        x.disabled = true;
      });
      b.classList.add('is-picked');
      if (o.ev) ctx.evidence(true, o.ev[0], o.ev[1], o.value(id));
      const verdict = o.judge(id);
      if (verdict === true) {
        ctx.sfx.good();
        if (o.key && o.form) ctx.learn.ok(o.key, o.form);
        done(id);
        return;
      }
      ctx.sfx.bad();
      if (verdict?.family) ctx.learn.miss(verdict.family, {});
      if (verdict?.say) ctx.say(verdict.say, 'bad');
    };
    return b;
  });
  const row = ctx.el('<div class="gj-two"></div>');
  buttons.forEach((b) => row.appendChild(b));
  sh.setDock(questionCard(ctx, o.q, o.small ?? ''), row);
  return buttons;
}

/**
 * THE PLAYHEAD DRAGGED along the time bar: a pointer pressed on `[data-gj-scrub]` (or on the bar's lanes) moves the
 * time; `o.bar()` → { x, w } of the bar's track in the viewBox, `o.horizon`, `o.onT(t)` (t to the tenth of a second),
 * `o.live()`. Replayed by the resume tape with the pointer's position.
 */
export function scrubber(ctx, sc, o) {
  const { sh } = sc;
  let on = false;
  const tAt = (e) => {
    const [x] = sh.toSvg(e);
    const { x: bx, w } = o.bar();
    const hz = typeof o.horizon === 'function' ? o.horizon() : o.horizon;
    const t = ((x - bx) / w) * hz;
    return Math.round(Math.max(0, Math.min(hz, t)) * 10) / 10;
  };
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (!o.live()) return;
    const g = e.target.closest?.('[data-gj-scrub], [data-gj-track]');
    if (!g) return;
    on = true;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.onT(tAt(e));
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (on && o.live()) o.onT(tAt(e));
  });
  const up = () => {
    if (!on) return;
    on = false;
    o.end?.();
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}
