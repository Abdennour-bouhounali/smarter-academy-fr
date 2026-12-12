/**
 * « Le samedi des jeux » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `sj`, and the gestures of its own: a handle SLID (the block tipped, the pin on the rack's edge, the arc's end round the
 * ring), a thing TAPPED (a token flipped, a tile, a gem), a FRACTION typed as two fields stacked over a bar.
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'sj',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-sj-handle="<id>"]` — or anywhere `o.zone(at)` names a handle, so a click sets
 * it for a mouse-only student — then every move calls `o.move(id, at)` in the scene's units; `o.end(id, at)` once
 * released. `o.live(id)`: does that handle answer now?
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-sj-piece]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-sj-handle]')?.dataset.sjHandle ?? o.zone?.(at) ?? null;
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

/** A THING TAPPED: a click on `[data-sj-<name>="<value>"]` of the scene calls `fn(value)`. */
export function tap(ctx, sc, name, fn) {
  const key = `sj${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-sj-${name}]`);
    if (g) fn(g.dataset[key]);
  });
}

/**
 * A FRACTION TYPED: two fields stacked over a bar (numerator, denominator — « ⌨ tape le nombre »), judged by the place:
 * `o.judge(a, b, tries)` → true / { say, family } (HIS numbers stay, the right ones are never written) / { next: true,
 * say } (a prediction: a new case is dealt). `o.before`: what stands before it (« $p(\text{tomber}) =$ »). `o.ev`:
 * [key, expected] sent once, on the first try. → done(a, b, first).
 */
export function askFrac(ctx, sh, o, done) {
  const top = ctx.field('', '', `${o.id}-a`);
  const bot = ctx.field('', '', `${o.id}-b`);
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const q = ctx.el(
    `<div class="sj-q k2-q" data-sj-q><p>${ctx.tex(o.q)}</p>${o.small ? `<small>${ctx.tex(o.small)}</small>` : ''}</div>`,
  );
  const frac = ctx.el(
    `<div class="sj-frac" data-sj-frac="${o.id}">${o.before ? `<span class="sj-frac__before">${ctx.tex(o.before)}</span>` : ''}<span class="sj-frac__stack"></span></div>`,
  );
  const stack = frac.querySelector('.sj-frac__stack');
  stack.append(top.node, ctx.el('<i class="sj-frac__bar"></i>'), bot.node);
  sh.setDock(q, frac, go);
  top.focus();
  ctx.on(top.input, 'keydown', (e) => {
    if (e.key === 'Enter' || e.key === '/') {
      e.preventDefault();
      bot.input.focus();
    }
  });
  let tries = 0;
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const [a, b] = [top.value(), bot.value()];
    if (a === null || b === null) {
      ctx.sfx.bad();
      ctx.say(KIT_SAY.typeNumber, 'bad');
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    const verdict = o.judge(a, b, tries);
    if (tries === 1 && o.ev) ctx.evidence(true, o.ev[0], o.ev[1], a);
    const ok = verdict === true;
    for (const f of [top, bot]) {
      f.node.classList.toggle('is-no', !ok);
      f.node.classList.toggle('is-ok', ok);
    }
    if (ok) {
      top.lock?.(true);
      bot.lock?.(true);
      go.disabled = true;
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(a, b, tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    if (verdict?.next) {
      top.lock?.(true);
      bot.lock?.(true);
      go.disabled = true;
      if (verdict.say) ctx.say(verdict.say, 'bad');
      return;
    }
    ctx.say(verdict?.say ?? KIT_SAY.numberOff, 'bad');
  };
  go.onclick = check;
  ctx.on(bot.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { top, bot, go };
}

/**
 * A CHOICE whose wrong picks the SCENE answers too: kit2d's reasons (dealt anew, the wrong one says what is wrong with
 * IT), and `onWrong(item)` once a wrong one is pressed (the ring shows his contrary, the columns show his die…).
 */
export function askChoiceShown(ctx, sh, o, onWrong, done) {
  const box = askChoice(ctx, sh, o, done);
  const reasons = box.querySelector?.('[data-k2-reasons], [data-sj-reasons]') ?? box;
  ctx.on(reasons, 'click', (e) => {
    const b = e.target.closest?.('button');
    if (!b || b.classList.contains('is-right') || !b.classList.contains('is-wrong')) return;
    const item = o.list.find((it) => !it.right && ctx.tex(it.text) === b.innerHTML);
    if (item) onWrong(item);
  });
  return box;
}

/** Steps of a motion: `n` steps of `ms`, each painted by `step(t)` (t from 1/n to 1), then `done()`. Through the tape. */
export function steps(ctx, n, ms, step, done) {
  for (let i = 1; i <= n; i += 1)
    ctx.later(() => {
      step(i / n);
      if (i === n) done?.();
    }, i * ms);
}
