/**
 * « La place aux jets d’eau » — what the three places share: kit2d's place kit (`kit2d/place.js`: the scene and its
 * layers, THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's
 * prefix `wj`, and the hands of this world: a PRESS on a control of the scene, a DRAG along the ruler (snapped to the
 * half metre), two numbers typed at once.
 */
import { placeKit } from '../../kit2d/place';
import { H, W } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, askEstimate } = placeKit({
  prefix: 'wj',
  w: W,
  h: H,
});

/** The console's question card, then the given nodes (buttons, fields). */
export function dock(ctx, sh, q, small = '', ...nodes) {
  const card = ctx.el(
    `<div class="wj-q k2-q" data-wj-q><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`,
  );
  sh.setDock(card, ...nodes);
}

/**
 * A PRESS on a control of the scene: `attr` the data attribute (`valve` → `[data-wj-valve]`), `fn(value)` what it
 * does. The scene's own pointer: recorded by the tape like every gesture.
 */
export function onPress(ctx, sh, attrs) {
  ctx.on(sh.svg, 'pointerdown', (e) => {
    for (const [attr, fn] of Object.entries(attrs)) {
      const n = e.target.closest?.(`[data-wj-${attr}]`);
      if (n) {
        e.preventDefault();
        ctx.touch?.();
        fn(n.getAttribute(`data-wj-${attr}`), e);
        return;
      }
    }
  });
}

/**
 * A DRAG with his hand: `grab(e)` → an id when the press takes something (else null); `move(id, [x, y])` while he
 * moves; `drop(id, [x, y], moved)` when he lets go. In the scene's units.
 */
export function onDrag(ctx, sh, { grab, move, drop }) {
  let held = null;
  ctx.on(sh.svg, 'pointerdown', (e) => {
    if (held) return;
    const id = grab(e);
    if (id === null || id === undefined) return;
    e.preventDefault();
    ctx.touch?.();
    held = { id, moved: false, at: sh.toSvg(e) };
    sh.svg.setPointerCapture?.(e.pointerId);
    move?.(id, held.at, false);
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!held) return;
    held.moved = true;
    held.at = sh.toSvg(e);
    move?.(held.id, held.at, true);
  });
  const up = () => {
    if (!held) return;
    const h = held;
    held = null;
    drop?.(h.id, h.at, h.moved);
  };
  ctx.on(sh.svg, 'pointerup', up);
  ctx.on(sh.svg, 'pointercancel', up);
  return { busy: () => Boolean(held) };
}

/**
 * TWO NUMBERS TYPED, one button: `o.fields` [{ label, before, unit }], `o.judge(values, tries)` → true or a verdict
 * { say, family?, next? } (as `askNumber`); → done(values, first). A field left empty is asked for, never judged.
 */
export function askNumbers(ctx, sh, o, done) {
  const fields = o.fields.map((f, i) =>
    ctx.field(f.label ?? '', f.unit ?? '', `${o.id}-${i}`, { before: f.before ?? '' }),
  );
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  const row = ctx.el('<div class="wj-fields" data-wj-fields></div>');
  row.append(...fields.map((f) => f.node));
  dock(ctx, sh, o.q, o.small ?? '', row, go);
  fields[0].focus();
  let tries = 0;
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const vs = fields.map((f) => f.value());
    if (vs.some((v) => v === null)) {
      ctx.sfx.bad();
      ctx.say(o.empty ?? 'Tape un nombre dans chaque case.', 'bad');
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    const verdict = o.judge(vs, tries);
    // evidence: each typed number against its expected one, in the order given (`o.ev`: [key, [expected…]])
    // (`o.ev[2]` 'set': two feet in any order, compared sorted)
    if (tries === 1 && o.ev) {
      const got = o.ev[2] === 'set' ? [...vs].sort((p, q) => p - q) : vs;
      o.ev[1].forEach((x, i) => ctx.evidence(true, o.ev[0], x, got[i]));
    }
    const ok = verdict === true;
    for (const f of fields) {
      f.node.classList.toggle('is-no', !ok);
      f.node.classList.toggle('is-ok', ok);
    }
    if (ok) {
      fields.forEach((f) => f.lock?.(true));
      go.disabled = true;
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(vs, tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    if (verdict?.next) {
      fields.forEach((f) => f.lock?.(true));
      go.disabled = true;
    }
    if (verdict?.say) ctx.say(verdict.say, 'bad');
  };
  go.onclick = check;
  for (const f of fields) ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { fields, go };
}
