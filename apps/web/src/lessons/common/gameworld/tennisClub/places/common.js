/**
 * « Le club de tennis » — what the four places share: kit2d's place kit (`kit2d/place.js`: the scene and its layers,
 * THE CARRY — magnetic —, the console's question, typed number and choice between reasons) with this world's prefix
 * `tc`, and the gestures of its own: a thing TAPPED (a block of the programme, a line of the trace, a runner's key, a
 * batch button drawn in the scene), a number TYPED THEN RUN (`askRun`: the verdict is the machine's run, said only once
 * the run is over), the run PLAYED shot by shot (`play`: through `ctx.later`, so the resume tape replays it), and the
 * drop places of a script drawn as faint marks (`dropMarks`: where a carried block may land).
 */
import { insertAt, removeAt, walk } from '../../kit2d/gestures/code/ast';
import { dropsOf } from '../../kit2d/gestures/code/blocks';
import { KIT_SAY } from '../../kit2d/feedback';
import { placeKit } from '../../kit2d/place';
import { H, W, blockAt, scriptSvg, widthOf } from '../field';

export const { beats, clearVerdict, scene, carry, askNumber, askChoice, showGesture } = placeKit({
  prefix: 'tc',
  w: W,
  h: H,
});

/** A THING TAPPED: a click on `[data-tc-<name>="<value>"]` of the scene calls `fn(value)`. */
export function tap(ctx, sc, name, fn) {
  const key = `tc${name[0].toUpperCase()}${name.slice(1)}`;
  ctx.on(sc.sh.svg, 'click', (e) => {
    const g = e.target.closest?.(`[data-tc-${name}]`);
    if (g) {
      ctx.touch?.();
      fn(g.dataset[key]);
    }
  });
}

/** The question card of the console. */
export const questionCard = (ctx, q, small = '') =>
  ctx.el(`<div class="tc-q k2-q"><p>${ctx.tex(q)}</p>${small ? `<small>${ctx.tex(small)}</small>` : ''}</div>`);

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

/** A RUN PLAYED: `frame(k)` for k = 1 … n, one every `ms`, then `done()` (nothing to play: done at once). */
export function play(ctx, n, frame, done, ms = 160) {
  let k = 0;
  const step = () => {
    k += 1;
    frame(k);
    if (k % 2 === 1) ctx.sfx.tap?.();
    if (k < n) ctx.later(step, ms);
    else ctx.later(() => done?.(), 380);
  };
  if (n <= 0) ctx.later(() => done?.(), 300);
  else step();
}

/**
 * A NUMBER TYPED, THEN RUN: his number goes into the programme, `o.run(v, then)` plays the machine, and only then
 * `o.judge(v, tries)` → true | { say, family } (HIS programme stays, the field opens again) | { say, next: true }.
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

/** Every place a block may be dropped in a laid script → carry targets { c, id, place } (id: its index). */
const dropTargets = (laid, keep = () => true) =>
  dropsOf(laid)
    .filter((d) => keep(d.place))
    .map((d, i) => ({ c: [d.at[0] + 40, d.at[1]], id: i, place: d.place }));
/** Every drop place of a script laid at (x, y), named « path:index » (the place's state for a walk: where to carry). */
export const dropsNow = (list, x, y, font) =>
  dropTargets(scriptSvg(list, x, y, { font }).laid).map((t) => ({
    place: `${t.place.list.join('.')}:${t.place.index}`,
    c: t.c,
  }));
/** The drop places drawn as faint marks (each its own hit target for a walk and a tap). */
const dropMarks = (targets, live = true) =>
  live
    ? targets
        .map(
          (t) =>
            `<g class="tc-drop" data-tc-drop="${t.id}"><rect x="${t.c[0] - 58}" y="${t.c[1] - 7}" width="116" height="14" rx="7"/></g>`,
        )
        .join('')
    : '';

/**
 * A BENCH OF BLOCKS: a programme `B.list` drawn at (x, y) and a palette of blocks (each `{ id, block }`, the block
 * carrying its `tid`). A palette block CARRIED onto a drop place of the programme is inserted there (`o.allow(place,
 * block)` says which places take it); a block of the programme that carries a `tid` is TAPPED back to the palette. A
 * click on a palette block then on a drop mark does the same as the carry. `o.changed()` after each move; `o.live()`:
 * does the bench answer the hand now?
 *   const B = blockBench(ctx, sc, { x, y, palXY(i, n) → [cx, cy], allow, changed, live, font })
 *   B.list, B.palette (set them freely), B.svg() → { things, pieces, laid }
 */
export function blockBench(ctx, sc, o) {
  const B = { list: [], palette: [], sel: null };
  const attrs = (path, node) => (node.block.tid ? `data-tc-placed="${node.block.tid}"` : '');
  const laidNow = () => scriptSvg(B.list, o.x, o.y, { attrs, font: o.font });
  const live = () => (o.live ? o.live() : true);
  const targetsOf = (block) => (block ? dropTargets(laidNow().laid, (p) => o.allow(p, block)) : []);
  const blockOf = (id) => B.palette.find((p) => p.id === id);
  const put = (id, t) => {
    const p = blockOf(id);
    if (!p || !t) return false;
    B.list = insertAt(B.list, t.place, { ...p.block, tid: p.id });
    B.palette = B.palette.filter((q) => q.id !== id);
    B.sel = null;
    ctx.sfx.tap?.();
    o.changed?.();
    return true;
  };
  carry(ctx, sc, {
    radius: 60,
    piece: (id) => {
      const p = blockOf(id);
      if (!p || !live()) return null;
      const i = B.palette.indexOf(p);
      return { at: o.palXY(i, B.palette.length), svg: (x, y) => blockAt(p.block, x, y, { font: o.font }).svg };
    },
    targets: (id) => targetsOf(blockOf(id)?.block),
    drop: (id, slot) => put(id, slot),
    click: (id) => {
      if (!live()) return;
      B.sel = B.sel === id ? null : id;
      o.changed?.();
    },
  });
  tap(ctx, sc, 'drop', (k) => {
    if (!live() || !B.sel) return;
    const t = targetsOf(blockOf(B.sel)?.block).find((x) => String(x.id) === k);
    put(B.sel, t);
  });
  tap(ctx, sc, 'placed', (tid) => {
    if (!live()) return;
    let at = null;
    walk(B.list, (b, path) => {
      if (b.tid === tid && !at) at = path;
    });
    if (!at) return;
    const { list, block } = removeAt(B.list, at);
    B.list = list;
    const { tid: _t, ...plain } = block;
    B.palette = [...B.palette, { id: tid, block: plain }];
    B.sel = null;
    ctx.sfx.tap?.();
    o.changed?.();
  });
  B.svg = () => {
    const { svg, laid } = laidNow();
    let things = `<rect x="${o.x - 14}" y="${o.y - 14}" width="${Math.max(o.w ?? 380, widthOf(laid) + 28)}" height="${laid.h + 28}" rx="12" class="tc-code"/>${svg}`;
    const carried = B.sel ? blockOf(B.sel)?.block : B.palette[0]?.block;
    if (live() && B.palette.length) things += dropMarks(targetsOf(carried));
    const pieces = B.palette
      .map((p, i) => {
        const [cx, cy] = o.palXY(i, B.palette.length);
        return `<g data-tc-piece="${p.id}" class="${B.sel === p.id ? 'is-sel' : ''}">${blockAt(p.block, cx, cy, { font: o.font }).svg}</g>`;
      })
      .join('');
    return { things, pieces, laid };
  };
  return B;
}
