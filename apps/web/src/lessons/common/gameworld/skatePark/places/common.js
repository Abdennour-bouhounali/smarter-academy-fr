/**
 * « L’ouverture du skatepark » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's
 * prefix `sp`, and the gestures of its own: a handle SLID (the laser along its post, the saw along its rail, the tape's
 * end, the stick swung about O), a thing TAPPED (the floor's axis, a frame), two numbers TYPED together (an interval, two
 * solutions).
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'sp',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-sp-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so a click sets
 * it for a mouse-only student — then every move calls `o.move(id, at)` with the pointer in the scene's units;
 * `o.end(id, at, start)` once released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  let start = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-sp-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-sp-handle]')?.dataset.spHandle ?? o.zone?.(at) ?? null;
    if (!id || !o.live(id)) return;
    d = id;
    last = at;
    start = at;
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
    o.move(id, at, start);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d) return;
    last = sh.toSvg(e);
    o.move(d, last, start);
  });
  const up = () => {
    if (!d) return;
    const id = d;
    d = null;
    o.end?.(id, last, start);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** A THING TAPPED: a click on `[data-sp-<name>="<value>"]` of the scene calls `fn(value, at)`. */
export function tap(ctx, sc, name, fn) {
  const key = `sp${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-sp-${name}]`);
    if (g) fn(g.dataset[key], sc.sh.toSvg(e));
  });
}

/**
 * TWO NUMBERS typed together (an interval « entre … et … », two solutions « x = … ou x = … »), judged by the place:
 * `o.judge(a, b, tries)` → true / { say, family } (HIS numbers stay) / { next: true, say } (a prediction: a new case
 * is dealt). `o.ev`: [key, expected] sent once, on the first try. → done(a, b, first).
 */
export function askPair(ctx, sh, o, done) {
  const P = 'sp';
  const a = ctx.field(o.labels?.[0] ?? '', o.unit ?? '', `${o.id}-a`, { before: o.before?.[0] ?? '' });
  const b = ctx.field(o.labels?.[1] ?? '', o.unit ?? '', `${o.id}-b`, { before: o.before?.[1] ?? '' });
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const q = ctx.el(
    `<div class="${P}-q k2-q" data-${P}-q><p>${ctx.tex(o.q)}</p>${o.small ? `<small>${ctx.tex(o.small)}</small>` : ''}</div>`,
  );
  const row = ctx.el(`<div class="sp-pair" data-sp-pair="${o.id}"></div>`);
  row.append(a.node, b.node);
  sh.setDock(q, row, go);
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
    const verdict = o.judge(va, vb, tries);
    if (tries === 1 && o.ev) ctx.evidence(true, o.ev[0], o.ev[1], va);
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
    if (verdict?.next) {
      a.lock?.(true);
      b.lock?.(true);
      go.disabled = true;
    }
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
