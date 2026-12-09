/**
 * « Le food-truck de Léa » — what the three places share: the scene (kit2d's shell, the square, named layers, KaTeX
 * labels laid over the drawing), THE CARRY — the one hand gesture of this world: a piece (a step tile, a ticket, a
 * number chip, a word tag, a card) is picked up and carried onto a target, magnetic (kit2d/snap.js: a generous catch,
 * a wrong target or a miss glides back, a click does the gesture for a mouse-only student) —, and the console's
 * question, typed number and choice between reasons. What each place carries, and onto what, is its own.
 */
import { dropSnap, glide } from '../../kit2d/snap';
import { H, W } from '../truck';

/** The beats of a place, one after the other: each beat calls `next()` once. */
export function beats(list) {
  let k = -1;
  const next = () => {
    k += 1;
    if (k < list.length) list[k](next);
  };
  return { start: next, at: () => k };
}

/** A verdict about an answer he has since replaced leaves Zéro's card (never a cut of a sentence being said). */
export function clearVerdict(ctx) {
  const box = document.querySelector(`[data-${ctx.prefix ?? 'k2'}-say]`);
  if (box?.classList.contains('is-bad') && box.classList.contains('is-on')) ctx.say('');
}

/** The question of the console (a light card); `small`: what it gives. */
const question = (ctx, html, small = '') =>
  ctx.el(`<div class="ft-q" data-ft-q><p>${ctx.tex(html)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`);

/**
 * THE PLACE'S SCENE: kit2d's shell (scene left, console right), the decor `art`, then the layers a place paints, from
 * the back to the front: things (what the place shows), pieces (what he may carry), front, drag (the piece in hand).
 * `plate(key, html, x, y, cls)`: a KaTeX label over the scene at (x, y) of the viewBox (same `key`: replaced).
 */
export function scene(ctx, { id, art, ground = '#f3f6fc' }) {
  const sh = ctx.shell({
    id,
    ground,
    w: W,
    h: H,
    art: `${art}<g data-ft-layer="things"></g><g data-ft-layer="pieces"></g><g data-ft-layer="front"></g><g data-ft-layer="drag" class="ft-drag"></g>`,
  });
  ctx.stage.appendChild(sh.view);
  const $ = (s) => sh.svg.querySelector(s);
  const layers = Object.fromEntries(['things', 'pieces', 'front', 'drag'].map((n) => [n, $(`[data-ft-layer="${n}"]`)]));
  const set = (name, svg) => {
    layers[name].innerHTML = svg;
  };
  const plates = ctx.el('<div class="ft-plates" data-ft-plates></div>');
  sh.scene.appendChild(plates);
  const plate = (key, html, x, y, cls = '') => {
    plates.querySelector(`[data-ft-plate="${key}"]`)?.remove();
    if (!html) return null;
    const n = ctx.el(
      `<div class="ft-plate ${cls}" data-ft-plate="${key}" style="left:${(x / W) * 100}%;top:${(y / H) * 100}%">${ctx.tex(html)}</div>`,
    );
    plates.appendChild(n);
    return n;
  };
  return { sh, $, set, layers, plate };
}

/**
 * THE CARRY: a piece of the `pieces` layer (`data-ft-piece="<id>"`) picked up and carried. `o.piece(id)` → { at:
 * [x, y], svg(x, y) } (null: it does not move now); `o.targets(id)` → [{ c: [x, y], ... }]; `o.drop(id, slot, i)` →
 * true when it stays (the place paints it there), false (it glides back: a wrong target); a drop near no target glides
 * back too (`o.miss?.(id)`); `o.click(id)`: a click without a move (the gesture for a mouse-only student). While the
 * piece is in hand its original is dimmed, unless `o.copy(id)`: a COPY is in hand and the original stays bright.
 */
export function carry(ctx, sc, o) {
  const { sh } = sc;
  let d = null;
  const node = (id) => sc.layers.pieces.querySelector(`[data-ft-piece="${id}"]`);
  const back = () => {
    const done = d;
    d = null;
    glide(
      ctx.later,
      done.pos,
      done.p.at,
      (pos) => sc.set('drag', done.p.svg(pos[0], pos[1])),
      () => {
        sc.set('drag', '');
        node(done.id)?.classList.remove('is-lifted');
      },
    );
  };
  ctx.on(sh.svg, 'pointerdown', (e) => {
    const g = e.target.closest?.('[data-ft-piece]');
    if (!g || d || g.closest('[data-ft-layer="drag"]')) return;
    const id = g.dataset.ftPiece;
    const p = o.piece(id);
    if (!p) return;
    const at = sh.toSvg(e);
    d = { id, p, off: [p.at[0] - at[0], p.at[1] - at[1]], start: at, moved: false, pos: p.at };
    sh.svg.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  ctx.on(sh.svg, 'pointermove', (e) => {
    if (!d) return;
    const at = sh.toSvg(e);
    if (!d.moved && Math.hypot(at[0] - d.start[0], at[1] - d.start[1]) < 6) return;
    if (!d.moved && !o.copy?.(d.id)) node(d.id)?.classList.add('is-lifted');
    d.moved = true;
    d.pos = [at[0] + d.off[0], at[1] + d.off[1]];
    sc.set('drag', d.p.svg(d.pos[0], d.pos[1]));
  });
  const up = (cancel) => {
    if (!d) return;
    if (!d.moved) {
      const id = d.id;
      d = null;
      if (!cancel) o.click?.(id);
      return;
    }
    const slots = o.targets(d.id);
    const { slot } = dropSnap(d.pos, slots, { radius: o.radius ?? 90 });
    if (cancel || slot === null) {
      o.miss?.(d.id);
      back();
      return;
    }
    const id = d.id;
    if (o.drop(id, slots[slot], slot)) {
      d = null;
      sc.set('drag', '');
      node(id)?.classList.remove('is-lifted');
      return;
    }
    back();
  };
  ctx.on(sh.svg, 'pointerup', () => up(false));
  ctx.on(sh.svg, 'pointercancel', () => up(true));
  return { busy: () => Boolean(d) };
}

/**
 * A NUMBER typed in the console and judged by the place: `judge(value, tries)` → true (right: the field locks,
 * `done(value, first)`), or { say, family } (wrong: HIS value stays, marked, Zéro says what is wrong with IT — the right
 * value is never written), or { next: true, say?, family? } (a prediction: the world has shown its own result and the
 * place deals a new case: `done` is NOT called). `ev`: [key, expected] — his first try is evidence.
 */
export function askNumber(ctx, sh, o, done) {
  const f = ctx.field(o.label ?? '', o.unit ?? '', o.id, { before: o.before ?? '' });
  const go = ctx.button(o.go ?? 'Valider ✓', `${o.id}-ok`, 'k2-btn--go');
  sh.setDock(question(ctx, o.q, o.small ?? ''), ...(o.above ? [o.above] : []), f.node, go);
  f.focus();
  let tries = 0;
  const check = () => {
    if (go.disabled) return;
    ctx.touch?.();
    const v = f.value();
    if (v === null) {
      ctx.sfx.bad();
      ctx.say('Tape un nombre : le clavier écrit dans la case.', 'bad');
      return;
    }
    tries += 1;
    clearVerdict(ctx);
    const verdict = o.judge(v, tries);
    if (tries === 1 && o.ev) ctx.evidence(true, o.ev[0], o.ev[1], v);
    const ok = verdict === true;
    f.node.classList.toggle('is-no', !ok);
    f.node.classList.toggle('is-ok', ok);
    if (ok) {
      f.lock?.(true);
      go.disabled = true;
      ctx.sfx.good();
      if (tries === 1 && o.key && o.form) ctx.learn.ok(o.key, o.form);
      done(v, tries === 1);
      return;
    }
    ctx.sfx.bad();
    if (verdict?.family) ctx.learn.miss(verdict.family, {});
    if (verdict?.next) {
      f.lock?.(true);
      go.disabled = true;
      if (verdict.say) ctx.say(verdict.say, 'bad');
      return;
    }
    ctx.say(verdict?.say ?? 'Ce nombre ne colle pas. Regarde la scène, puis corrige ta case.', 'bad');
    f.input.select();
  };
  go.onclick = check;
  ctx.on(f.input, 'keydown', (e) => e.key === 'Enter' && check());
  return { field: f, go };
}

/** A CHOICE BETWEEN REASONS in the console (kit2d's `reasons`, dealt anew) → `done(first)`. */
export function askChoice(ctx, sh, { q, small = '', id, list, key = null, form = null }, done) {
  const box = ctx.reasons(list, id, (first) => {
    if (first && key && form) ctx.learn.ok(key, form);
    done(first);
  });
  sh.setDock(question(ctx, q, small), box);
  return box;
}

/** An estimate by eye before a calculation: nothing is judged; → `done(id)`. */
export function askEstimate(ctx, sh, { q, choices, id }, done) {
  sh.setDock(ctx.estimate(q, choices, id, (pick) => done(pick)));
}

/** « Glisse … »: the console only shows what to do with the hand (no field). */
export const showGesture = (ctx, sh, q, small = '') => sh.setDock(question(ctx, q, small));
