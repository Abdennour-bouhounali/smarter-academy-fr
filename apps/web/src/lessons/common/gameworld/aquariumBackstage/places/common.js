/**
 * « Les coulisses de l’aquarium » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's
 * prefix `aq`, and the gestures of its own: a handle SLID (the comma clip between the digit tiles), a thing TAPPED (a
 * tile split, « Afficher ▸ », the frame turned), a SCIENTIFIC WRITING typed (its front and its exponent, with a ± key).
 */
import { KIT_SAY } from '../../kit2d/feedback';
import { typed } from '../../kit2d/num';
import { placeKit } from '../../kit2d/place';
import { H, W, dec } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate, showGesture } = placeKit({
  prefix: 'aq',
  w: W,
  h: H,
});

/**
 * A HANDLE SLID: a pointer down on `[data-aq-handle="<id>"]` — or anywhere `o.zone(at)` names a handle — then every
 * move calls `o.move(id, at)` with the pointer in the scene's units; `o.end(id, at)` once released. `o.live(id)`.
 */
export function slide(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  let last = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (d || e.target.closest?.('[data-aq-piece], [data-aq-act]')) return;
    const at = sh.toSvg(e);
    const id = e.target.closest?.('[data-aq-handle]')?.dataset.aqHandle ?? o.zone?.(at) ?? null;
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

/**
 * A THING TAPPED: a click on `[data-aq-<name>="<value>"]` of the scene calls `fn(value)` — the value is read from the
 * node, never from the pointer (a replayed click carries no position: kit2d/resume.js).
 */
export function tap(ctx, sc, name, fn) {
  const key = `aq${name[0].toUpperCase()}${name.slice(1).replace(/-([a-z])/g, (_, c) => c.toUpperCase())}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-aq-${name}]`);
    if (g) fn(g.dataset[key]);
  });
}

/**
 * A SCIENTIFIC WRITING typed: its front (« 2,4 ») and its exponent (« −3 », a ± key beside it), judged by the place:
 * `o.judge(a, n, tries)` with a an exact decimal (`field.js › dec`) and n a whole number → true / { say, family } (HIS
 * writing stays) / { next: true, say } (a prediction: a new case is dealt). `o.ev`: [key, expected] (the exponent is
 * the evidence). → done(a, n, first).
 */
export function askSci(ctx, sh, o, done) {
  const P = 'aq';
  const a = ctx.field('nombre de devant', '', `${o.id}-a`);
  const n = ctx.field('exposant', o.unit ?? '', `${o.id}-n`, { before: '$\\times\\,10$' });
  const pm = ctx.button('±', `${o.id}-pm`, 'aq-pm');
  pm.onclick = () => {
    const v = n.input.value.trim();
    n.input.value = v.startsWith('-') ? v.slice(1) : `-${v}`;
    n.node.classList.toggle('has-value', n.input.value.trim() !== '');
    // on the tape as a typed value (kit2d/resume.js): the blur's « change » of the old value is recorded after this click
    n.input.dispatchEvent(new Event('input', { bubbles: true }));
    n.input.focus();
  };
  n.node.querySelector(`.${ctx.prefix ?? 'k2'}-field__row`)?.appendChild(pm);
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const q = ctx.el(
    `<div class="${P}-q k2-q" data-${P}-q><p>${ctx.tex(o.q)}</p>${o.small ? `<small>${ctx.tex(o.small)}</small>` : ''}</div>`,
  );
  const row = ctx.el(`<div class="aq-sci" data-aq-sci="${o.id}"></div>`);
  row.append(a.node, n.node);
  sh.setDock(q, ...(o.above ? [o.above] : []), row, go);
  a.focus();
  let tries = 0;
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const [ta, tn] = [a.value(), n.value()];
    if (ta === null || tn === null || ta <= 0 || !Number.isInteger(tn) || typed(a.input.value) === null) {
      ctx.sfx.bad();
      ctx.say(tn !== null && !Number.isInteger(tn) ? 'Un exposant est un nombre entier.' : KIT_SAY.typeNumber, 'bad');
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    const front = dec(a.input.value);
    const verdict = o.judge(front, tn, tries);
    if (tries === 1 && o.ev) ctx.evidence(true, o.ev[0], o.ev[1], tn);
    const ok = verdict === true;
    for (const f of [a, n]) {
      f.node.classList.toggle('is-no', !ok);
      f.node.classList.toggle('is-ok', ok);
    }
    if (ok) {
      a.lock?.(true);
      n.lock?.(true);
      go.disabled = true;
      pm.disabled = true;
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(front, tn, tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    if (verdict?.next) {
      a.lock?.(true);
      n.lock?.(true);
      go.disabled = true;
      pm.disabled = true;
    }
    ctx.say(verdict?.say ?? KIT_SAY.numberOff, 'bad');
  };
  go.onclick = check;
  for (const f of [a, n]) ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { a, n, go };
}

/**
 * TWO NUMBERS typed together (the two trays' results: the numbers' product, the power's exponent), judged by the place:
 * `o.judge(va, vb, tries)` with va an exact decimal and vb as typed → true / { say, family }. → done(va, vb, first).
 */
export function askTwo(ctx, sh, o, done) {
  const a = ctx.field(o.labels[0], '', `${o.id}-a`, { before: o.before[0] });
  const b = ctx.field(o.labels[1], '', `${o.id}-b`, { before: o.before[1] });
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const q = ctx.el(
    `<div class="aq-q k2-q" data-aq-q><p>${ctx.tex(o.q)}</p>${o.small ? `<small>${ctx.tex(o.small)}</small>` : ''}</div>`,
  );
  const row = ctx.el(`<div class="aq-sci aq-sci--two" data-aq-two="${o.id}"></div>`);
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
    const verdict = o.judge(dec(a.input.value), vb, tries);
    if (tries === 1 && o.ev) ctx.evidence(true, o.ev[0], o.ev[1], vb);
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
      done(dec(a.input.value), vb, tries === 1);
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
