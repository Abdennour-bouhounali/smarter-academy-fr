/**
 * KIT2D GESTURES — code/blocks.js: BLOCKS DRAWN AND CARRIED, like Scratch's (GESTURE_LIBRARY_DESIGN.md §6.9 « h.blocks »).
 * The drawing part is PURE (a tree of code/ast.js in, an svg string and the boxes of its slots and drop places out); the
 * hand part is `blocks(hand, o)`, the carry of code/carry.js preset for a script. It names no lesson and no world: the
 * palette, the colours of a world and what a drop means are the caller's.
 *
 * Look (the robot's, tennis's and the game jam's designs): Scratch 3's shapes — a stack block with its notch and bump, a
 * C-block's mouth (« répéter », « si »), a double mouth (« si … sinon »), a hat (« quand … », « définir »), a cap
 * (« stop »), round reporters and hexagonal booleans —, its family colours, numbers in white round slots; EVERY BLOCK
 * IS AT LEAST 44 px HIGH (BLOCK.H); text 16 px bold.
 *
 *   BLOCK                         the sizes (H 44, font 16, slot 30, indent 18, …)
 *   CAT                           { <cat>: { fill, edge, ink } } Scratch's families (« mouvement » is the brand blue)
 *   textWidth(s, font = 16)       the width of a French text in the kit's font, estimated (no DOM: the same on every
 *                                 screen and in tests)
 *   layout(block, specs, o)       → Node { block, shape, cat, w, h, headH, items, mouths, … } (o: { short, w, minW,
 *                                 font (≥ 13: a narrow ribbon) })
 *   layoutList(list, specs, o)    → { nodes, w, h } a script: blocks stacked with no gap (they snap)
 *   place(node | laid, x, y)      sets x, y on the node and everything inside it (returns it)
 *   svgOf(laid, o)                the svg of a placed node or script: o = { P (prefix), attrs(path, node) → string pasted
 *                                 on the block's <g>, cls(path, node) → class, slotAttrs(path, i, item) → string,
 *                                 slotText(path, i, value) → text (default ast.fmt), base: [] (the path of the list) }
 *   slotsOf(laid, base)           [{ path, i, kind, value, box: [x, y, w, h], centre }] every slot (where a number is
 *                                 typed, a hexagon or a reporter is dropped)
 *   dropsOf(laid, base)           [{ place: { list, index }, at: [x, y], box }] every place a block may be inserted in a
 *                                 script (before the first, after each, at the top of each mouth)
 *   boxOf(node)                   [x, y, w, h]
 *   blocks(hand, o)               THE VERB: code/carry.js with `targets` = the drop places, slots or anything the world
 *                                 lists (o.targets) — a palette block, a block of the script, a number: o.piece(arg)
 */
import { SPECS, fmt, specOf, wordsOf } from './ast';
import { carry } from './carry';

export const BLOCK = {
  H: 44,
  font: 16,
  pad: 12,
  gap: 6,
  slotH: 30,
  slotMin: 34,
  indent: 18,
  mouthMin: 30,
  arm: 22,
  hat: 18,
};

const CAT = {
  motion: { fill: '#3b6cf6', edge: '#2649b8', ink: '#ffffff' },
  pen: { fill: '#0fa77a', edge: '#0b7c5a', ink: '#ffffff' },
  control: { fill: '#ffab19', edge: '#c98810', ink: '#3b2600' },
  custom: { fill: '#ff6680', edge: '#d94461', ink: '#ffffff' },
  variables: { fill: '#ff8c1a', edge: '#c96a0b', ink: '#3b2000' },
  events: { fill: '#ffc933', edge: '#cc9c1a', ink: '#3b2e00' },
  operators: { fill: '#4fb84f', edge: '#388a38', ink: '#ffffff' },
  sensing: { fill: '#5cb1d6', edge: '#3a8db1', ink: '#0d2a3a' },
  looks: { fill: '#9966ff', edge: '#7240e0', ink: '#ffffff' },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n1 = (x) => Math.round(x * 10) / 10;

/** The width of a text in the kit's bold font, estimated by character classes. PURE. */
export function textWidth(s, font = BLOCK.font) {
  let w = 0;
  for (const c of String(s)) {
    if (c === ' ') w += 0.28;
    else if ("il.,;:’'|!ı".includes(c)) w += 0.3;
    else if ('fjrt()[]°'.includes(c)) w += 0.38;
    else if ('mwMWœ…'.includes(c)) w += 0.88;
    else if (/[0-9]/.test(c)) w += 0.6;
    else if (/[A-ZÀ-Ý]/.test(c)) w += 0.7;
    else if ('↺↻'.includes(c)) w += 1;
    else if ('☐×÷−+=<>'.includes(c)) w += 0.7;
    else w += 0.62;
  }
  return w * font;
}

const isExpr = (v) => v !== null && typeof v === 'object' && typeof v.op === 'string';

/** A node of a block: its size and its items, not yet placed. */
export function layout(block, specs = SPECS, o = {}) {
  const sp = specOf(specs, block) ?? { cat: 'custom', shape: 'stack' };
  const shape = block.shape ?? sp.shape ?? 'stack';
  const cat = block.cat ?? sp.cat ?? 'custom';
  const font = Math.max(13, o.font ?? BLOCK.font);
  const items = wordsOf(block, specs, o).map((wd) => {
    if ('text' in wd) return { kind: 'text', text: wd.text, w: textWidth(wd.text, font), h: font };
    if (isExpr(wd.value)) {
      const child = layout(wd.value, specs, { ...o, w: undefined, minW: undefined });
      return { kind: 'expr', arg: wd.arg, slot: wd.kind, value: wd.value, child, w: child.w, h: child.h };
    }
    const empty = wd.value === null || wd.value === undefined;
    if (wd.kind === 'bool') return { kind: 'slot', arg: wd.arg, slot: 'bool', value: wd.value, w: 44, h: BLOCK.slotH };
    const t = empty ? '' : fmt(wd.value);
    return {
      kind: 'slot',
      arg: wd.arg,
      slot: wd.kind,
      value: wd.value,
      w: Math.max(BLOCK.slotMin, textWidth(t, font) + 20),
      h: BLOCK.slotH,
    };
  });
  const inner = items.reduce((s, it, i) => s + it.w + (i ? BLOCK.gap : 0), 0);
  const round = shape === 'reporter' || shape === 'boolean';
  const ends = round ? BLOCK.H / 2 : BLOCK.pad;
  const tallest = Math.max(0, ...items.map((it) => it.h));
  const headH = Math.max(round ? 36 : BLOCK.H, tallest + 12);
  let w = Math.max(o.minW ?? 0, inner + 2 * ends);
  if (o.w) w = o.w;
  const node = { block, shape, cat, w, h: headH, headH, items, mouths: [], ends, font, short: Boolean(o.short) };
  if (shape === 'hat') {
    node.cap = BLOCK.hat;
    node.h = headH + BLOCK.hat;
  }
  if (shape === 'c' || shape === 'cc') {
    const mo = { ...o, w: undefined, minW: undefined };
    const m1 = layoutList(block.body ?? [], specs, mo);
    node.mouths.push({ key: 'body', laid: m1, h: Math.max(BLOCK.mouthMin, m1.h) });
    if (shape === 'cc') {
      const m2 = layoutList(block.else ?? [], specs, mo);
      const elseWords = (sp.elseWords ?? ['sinon']).join(' ');
      node.elseBar = { text: elseWords, h: 36 };
      node.mouths.push({ key: 'else', laid: m2, h: Math.max(BLOCK.mouthMin, m2.h) });
    }
    node.h = headH + node.mouths.reduce((s, m) => s + m.h, 0) + (node.elseBar ? node.elseBar.h : 0) + BLOCK.arm;
  }
  return node;
}

/** A script: its nodes stacked. */
export function layoutList(list, specs = SPECS, o = {}) {
  const nodes = (list ?? []).map((b) => layout(b, specs, o));
  return {
    nodes,
    w: Math.max(0, ...nodes.map((n) => n.w)),
    h: nodes.reduce((s, n) => s + n.h, 0),
  };
}

/** Sets x, y on a node (or a laid list) and everything inside. */
export function place(laid, x, y) {
  if (laid.nodes) {
    let yy = y;
    laid.x = x;
    laid.y = y;
    for (const n of laid.nodes) {
      place(n, x, yy);
      yy += n.h;
    }
    return laid;
  }
  const n = laid;
  n.x = x;
  n.y = y;
  const top = y + (n.cap ?? 0);
  let xx = x + n.ends;
  for (const it of n.items) {
    it.x = xx;
    it.y = top + n.headH / 2;
    if (it.kind === 'expr') place(it.child, xx, it.y - it.child.h / 2);
    xx += it.w + BLOCK.gap;
  }
  let my = top + n.headH;
  n.mouths.forEach((m, i) => {
    if (i === 1) {
      n.elseBar.y = my;
      my += n.elseBar.h;
    }
    m.y = my;
    place(m.laid, x + BLOCK.indent, my);
    my += m.h;
  });
  return n;
}

const boxOf = (n) => [n.x, n.y, n.w, n.h];

// ───────────────────────── the shapes ─────────────────────────

/** A stack block's outline (notch on top, bump below), Scratch's. */
function stackPath(x, y, w, h, { top = true, bottom = true } = {}) {
  const notch = top ? `h8 l6 6 h10 l6 -6` : 'h30';
  const bump = bottom ? `H${n1(x + 30)} l-6 6 h-10 l-6 -6` : '';
  return `M${n1(x)} ${n1(y + 4)}a4 4 0 0 1 4 -4${notch}H${n1(x + w - 4)}a4 4 0 0 1 4 4V${n1(y + h - 4)}a4 4 0 0 1 -4 4${bump}H${n1(x + 4)}a4 4 0 0 1 -4 -4Z`;
}

/** A hat's outline (a round cap above, a bump below). */
function hatPath(x, y, w, h, cap) {
  return `M${n1(x)} ${n1(y + cap)}c22 ${-cap * 1.6} 72 ${-cap * 1.6} 94 0H${n1(x + w - 4)}a4 4 0 0 1 4 4V${n1(y + h - 4)}a4 4 0 0 1 -4 4H${n1(x + 30)}l-6 6h-10l-6 -6H${n1(x + 4)}a4 4 0 0 1 -4 -4Z`;
}

/** A C-block's outline: the head, the left arm, the mouths, the bottom arm. */
function cPath(n) {
  const { x, y, w } = n;
  const I = BLOCK.indent;
  let d = `M${n1(x)} ${n1(y + 4)}a4 4 0 0 1 4 -4h8l6 6h10l6 -6H${n1(x + w - 4)}a4 4 0 0 1 4 4V${n1(y + n.headH - 4)}a4 4 0 0 1 -4 4`;
  n.mouths.forEach((m, i) => {
    const y1 = m.y + m.h;
    d += `H${n1(x + I + 34)}l-6 6h-10l-6 -6H${n1(x + I + 4)}a4 4 0 0 0 -4 4V${n1(y1 - 4)}a4 4 0 0 0 4 4H${n1(x + w - 4)}a4 4 0 0 1 4 4`;
    const barEnd = i === 0 && n.elseBar ? y1 + n.elseBar.h : y1 + BLOCK.arm;
    d += `V${n1(barEnd - 4)}a4 4 0 0 1 -4 4`;
  });
  d += `H${n1(x + 30)}l-6 6h-10l-6 -6H${n1(x + 4)}a4 4 0 0 1 -4 -4Z`;
  return d;
}

function roundPath(x, y, w, h, shape) {
  if (shape === 'boolean') {
    const r = h / 2;
    return `M${n1(x)} ${n1(y + r)}L${n1(x + r)} ${n1(y)}H${n1(x + w - r)}L${n1(x + w)} ${n1(y + r)}L${n1(x + w - r)} ${n1(y + h)}H${n1(x + r)}Z`;
  }
  return `M${n1(x + h / 2)} ${n1(y)}H${n1(x + w - h / 2)}a${n1(h / 2)} ${n1(h / 2)} 0 0 1 0 ${n1(h)}H${n1(x + h / 2)}a${n1(h / 2)} ${n1(h / 2)} 0 0 1 0 ${n1(-h)}Z`;
}

function outline(n) {
  if (n.shape === 'c' || n.shape === 'cc') return cPath(n);
  if (n.shape === 'hat') return hatPath(n.x, n.y, n.w, n.h, n.cap);
  if (n.shape === 'reporter' || n.shape === 'boolean') return roundPath(n.x, n.y, n.w, n.h, n.shape);
  return stackPath(n.x, n.y, n.w, n.h, { bottom: n.shape !== 'cap' });
}

function itemSvg(n, it, path, o) {
  const c = CAT[n.cat] ?? CAT.custom;
  if (it.kind === 'text')
    return `<text x="${n1(it.x)}" y="${n1(it.y + 5.5)}" class="k2-blk__t" font-size="${n.font}" font-weight="700" fill="${c.ink}">${esc(it.text)}</text>`;
  if (it.kind === 'expr') return nodeSvg(it.child, [...path, 'arg', it.arg], o);
  const extra = o.slotAttrs?.(path, it.arg, it) ?? '';
  const x = it.x;
  const y = it.y - it.h / 2;
  if (it.slot === 'bool')
    return `<path d="${roundPath(x, y, it.w, it.h, 'boolean')}" class="k2-blk__hex" fill="${c.edge}" ${extra}/>`;
  const t = it.value === null || it.value === undefined ? '' : (o.slotText?.(path, it.arg, it.value) ?? fmt(it.value));
  return `<g class="k2-blk__slot${t ? '' : ' is-empty'}" ${extra}><rect x="${n1(x)}" y="${n1(y)}" width="${n1(it.w)}" height="${it.h}" rx="${it.h / 2}" fill="#fff" stroke="${c.edge}" stroke-width="1.5"/><text x="${n1(x + it.w / 2)}" y="${n1(it.y + 5.5)}" text-anchor="middle" class="k2-blk__v" font-size="${n.font}" font-weight="700" fill="#1f2a44">${esc(t)}</text></g>`;
}

function nodeSvg(n, path, o) {
  const c = CAT[n.cat] ?? CAT.custom;
  const cls = o.cls?.(path, n) ?? '';
  const attrs = o.attrs?.(path, n) ?? '';
  let s = `<g class="k2-blk k2-blk--${n.cat} k2-blk--${n.shape} ${cls}" ${attrs}><path d="${outline(n)}" fill="${c.fill}" stroke="${c.edge}" stroke-width="1.5"/>`;
  for (const it of n.items) s += itemSvg(n, it, path, o);
  if (n.elseBar)
    s += `<text x="${n1(n.x + BLOCK.pad)}" y="${n1(n.elseBar.y + n.elseBar.h / 2 + 5.5)}" class="k2-blk__t" font-size="16" font-weight="700" fill="${c.ink}">${esc(n.elseBar.text)}</text>`;
  s += '</g>';
  for (const m of n.mouths) s += listSvg(m.laid, [...path, m.key], o);
  return s;
}

function listSvg(laid, base, o) {
  return laid.nodes.map((n, i) => nodeSvg(n, [...base, i], o)).join('');
}

/** The svg of a placed node or script. */
export function svgOf(laid, o = {}) {
  const base = o.base ?? [];
  return laid.nodes ? listSvg(laid, base, o) : nodeSvg(laid, base, o);
}

/** Every slot of a placed node or script. */
export function slotsOf(laid, base = []) {
  const out = [];
  const visit = (n, path) => {
    for (const it of n.items) {
      if (it.kind === 'slot') {
        const box = [it.x, it.y - it.h / 2, it.w, it.h];
        out.push({ path, i: it.arg, kind: it.slot, value: it.value, box, centre: [it.x + it.w / 2, it.y] });
      } else if (it.kind === 'expr') {
        out.push({
          path,
          i: it.arg,
          kind: it.slot,
          value: it.value,
          box: boxOf(it.child),
          centre: [it.child.x + it.child.w / 2, it.y],
          filled: true,
        });
        visit(it.child, [...path, 'arg', it.arg]);
      }
    }
    for (const m of n.mouths) m.laid.nodes.forEach((c, i) => visit(c, [...path, m.key, i]));
  };
  if (laid.nodes) laid.nodes.forEach((n, i) => visit(n, [...base, i]));
  else visit(laid, base);
  return out;
}

/** Every place a block may be inserted (before the first block, after each, at the top of each mouth). */
export function dropsOf(laid, base = []) {
  const out = [];
  const list = (l, lp) => {
    const x = l.x;
    let y = l.y;
    out.push({ place: { list: lp, index: 0 }, at: [x + 20, y], box: [x, y - 14, Math.max(l.w, 120), 28] });
    l.nodes.forEach((n, i) => {
      for (const m of n.mouths) list(m.laid, [...lp, i, m.key]);
      y += n.h;
      out.push({ place: { list: lp, index: i + 1 }, at: [x + 20, y], box: [x, y - 14, Math.max(n.w, 120), 28] });
    });
  };
  list(laid.nodes ? laid : { nodes: [laid], x: laid.x, y: laid.y, w: laid.w }, base);
  return out;
}

/**
 * THE VERB `h.blocks`: a block of a palette or of a script carried onto a drop place, a slot or anything the world
 * lists. It is code/carry.js with the same options; `o.targets(arg)` usually maps `dropsOf` / `slotsOf` to
 * [{ id, region: rect(…box), place | slot }].
 */
export const blocks = (hand, o) => carry(hand, o);
