/**
 * « Le moulin à papier » — what the four rooms share: kit2d's place kit (`kit2d/place.js`: the scene and its layers, THE
 * CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix `pm`,
 * and the gestures of its own: a HANDLE HELD AND PULLED (a sheet's edge folded over, the comb's handle slid, the roll's
 * end unrolled), a thing TAPPED (a handle clicked does its gesture: the tape replays a click on its node, never on a
 * pointer's place), a NUMBER AND A SIDE asked together (« il reste … facteurs, en haut / en bas »), TWO NUMBERS judged
 * each alone (a length in decimal writing and as a fraction).
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'pm',
  w: W,
  h: H,
});

/**
 * A HANDLE HELD AND PULLED: a pointer down on `[data-pm-<name>="<id>"]`, then every move calls `o.move(id, at, start)`
 * in the scene's units; `o.end(id, at, start, moved)` once released (moved: false for a plain click). `o.live(id)`.
 */
export function pull(ctx, sc, name, o) {
  const { sh } = sc;
  const key = `pm${name[0].toUpperCase()}${name.slice(1)}`;
  let d = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d) return;
    const g = e.target.closest?.(`[data-pm-${name}]`);
    if (!g) return;
    const id = g.dataset[key];
    if (!o.live(id)) return;
    const at = sh.toSvg(e);
    d = { id, start: at, last: at, moved: false };
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
    ctx.touch?.();
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d) return;
    const at = sh.toSvg(e);
    if (!d.moved && Math.hypot(at[0] - d.start[0], at[1] - d.start[1]) < 6) return;
    d.moved = true;
    d.last = at;
    o.move?.(d.id, at, d.start);
  });
  const up = () => {
    if (!d) return;
    const done = d;
    d = null;
    o.end(done.id, done.last, done.start, done.moved);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
}

/** A THING TAPPED: a click on `[data-pm-<name>="<value>"]` of the scene calls `fn(value)` (never the pointer's place). */
export function tap(ctx, sc, name, fn) {
  const key = `pm${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-pm-${name}]`);
    if (g) fn(g.dataset[key]);
  });
}

const question = (ctx, q, small) =>
  ctx.el(
    `<div class="pm-q k2-q" data-pm-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );

/**
 * A NUMBER AND A SIDE: « Il reste [ ] facteurs, en [haut | bas] ». The two words are buttons of their own (dealt anew),
 * each a target of its own. `o.judge(n, side, tries)` → true / { say, family } (HIS answer stays) / { next, say }.
 * A count of 0 needs no side. → done(n, side, first).
 */
export function askCountSide(ctx, sh, o, done) {
  const f = ctx.field(o.label ?? '', o.unit ?? '', o.id, { before: o.before ?? '' });
  const row = ctx.el(`<div class="pm-sides" data-pm-sides="${o.id}"><span>${ctx.tex(o.sideWord ?? 'en')}</span></div>`);
  let side = null;
  const sides = ctx.shuffle(o.sides ?? ['haut', 'bas']).map((s) => {
    const b = ctx.button(s, `${o.id}-${s}`, 'pm-side');
    b.onclick = () => {
      if (go.disabled) return;
      ctx.touch?.();
      side = s;
      sides.forEach((x) => x.classList.toggle('is-on', x === b));
    };
    return b;
  });
  row.append(...sides);
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  sh.setDock(question(ctx, o.q, o.small), f.node, row, go);
  f.focus();
  let tries = 0;
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const n = f.value();
    if (n === null) {
      ctx.sfx.bad();
      ctx.say(KIT_SAY.typeNumber, 'bad');
      return;
    }
    if (n !== 0 && !side) {
      ctx.sfx.bad();
      ctx.say(o.pickSide ?? 'Choisis aussi le côté : en haut ou en bas.', 'bad');
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    const verdict = o.judge(n, n === 0 ? null : side, tries);
    if (tries === 1 && o.ev) ctx.evidence(true, o.ev[0], o.ev[1], n);
    const ok = verdict === true;
    f.node.classList.toggle('is-no', !ok);
    f.node.classList.toggle('is-ok', ok);
    if (ok) {
      f.lock(true);
      go.disabled = true;
      sides.forEach((b) => (b.disabled = true));
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(n, side, tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    if (verdict?.next) {
      f.lock(true);
      go.disabled = true;
      sides.forEach((b) => (b.disabled = true));
    }
    ctx.say(verdict?.say ?? KIT_SAY.numberOff, 'bad');
  };
  go.onclick = check;
  ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { field: f, go };
}

/**
 * TWO NUMBERS judged EACH ALONE (a length in decimal writing and the denominator of its fraction): a right one locks and
 * stays, a wrong one stays red with HIS number. `o.fields`: [{ id, label, before, unit, judge(v) → true | { say,
 * family } }]. → done(first) once both are right.
 */
export function askBoth(ctx, sh, o, done) {
  const fs = o.fields.map((d) => ({
    d,
    f: ctx.field(d.label ?? '', d.unit ?? '', d.id, { before: d.before ?? '' }),
    ok: false,
  }));
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const box = ctx.el(`<div class="pm-both" data-pm-both="${o.id}"></div>`);
  box.append(...fs.map((x) => x.f.node));
  sh.setDock(question(ctx, o.q, o.small), box, go);
  fs[0].f.focus();
  let tries = 0;
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const open = fs.filter((x) => !x.ok);
    if (open.some((x) => x.f.value() === null)) {
      ctx.sfx.bad();
      ctx.say(KIT_SAY.typeNumber, 'bad');
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    let say = null;
    for (const x of open) {
      const v = x.f.value();
      const verdict = x.d.judge(v);
      if (tries === 1 && x.d.ev) ctx.evidence(true, x.d.ev[0], x.d.ev[1], v);
      if (verdict === true) {
        x.ok = true;
        x.f.lock(true);
        x.f.node.classList.remove('is-no');
        x.f.node.classList.add('is-ok');
      } else {
        x.f.node.classList.add('is-no');
        if (verdict?.family) ctx.learn.miss(verdict.family, {});
        say = say ?? verdict?.say ?? KIT_SAY.numberOff;
      }
    }
    if (fs.every((x) => x.ok)) {
      go.disabled = true;
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(tries === 1);
      return;
    }
    ctx.sfx.bad();
    ctx.say(say, 'bad');
  };
  go.onclick = check;
  for (const x of fs) ctx.on(x.f.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { go };
}

/** Steps played one after the other every `ms` (`fns[i]()`), then `done()`. */
export function playSteps(ctx, fns, done, ms = 650) {
  fns.forEach((fn, i) => ctx.later(fn, (i + 1) * ms));
  ctx.later(() => done?.(), (fns.length + 1) * ms);
}
