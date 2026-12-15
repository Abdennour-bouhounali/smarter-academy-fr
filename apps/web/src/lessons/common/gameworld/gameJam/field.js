/**
 * « La game jam » — the world's SCRIPTS, what the sprites do with them, and the DRAWINGS (inline SVG strings, PURE: no
 * DOM, no clock, no chance). A script is the kit's tree of blocks (`kit2d/gestures/code/ast.js`), drawn by
 * `code/blocks.js`; it is RUN here as a TIMELINE — every position is computed from the time, never accumulated (the
 * design's frame-free model): a « glisser » is a segment from where the sprite was to its target, « attendre » a pause,
 * « répéter indéfiniment » its body again and again until the horizon, and nothing after it is ever reached. Several
 * scripts run IN PARALLEL: each starts at its event (the green flag at 0 s, a message when it is sent, a key when it is
 * pressed); a sensor « touche le … ? » is tested at the instant its block runs, from the other sprites' own timelines.
 * Design: docs/reports/DESIGN_2D_SCRIPTS_EN_PARALLELE.md. Scratch's coordinates: x to the right, y up, in « pas »;
 * two costumes at the same height touch when their centres are less than half the sum of their widths apart.
 */
import { SPECS } from '../kit2d/gestures/code/ast';
import { layout, layoutList, place, slotsOf, svgOf } from '../kit2d/gestures/code/blocks';
import { fr } from '../kit2d/num';

export const W = 960;
export const H = 712;
export const INK = '#16203d';
export const BLUE = '#3b6cf6';
const RED = '#e0405e';
const GREEN = '#1e9e5a';

const round9 = (x) => Math.round(x * 1e9) / 1e9 + 0; // + 0: never « −0 »
const n1 = (x) => Math.round(x * 10) / 10;
/** A number as a sentence writes it (« −2,8 »). */
export const his = (v) => fr(round9(v), 3);
/** A number in KaTeX (`-2{,}8`). */
export const texN = (v) => his(v).replace('−', '-').replace(',', '{,}');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// ─────────────────────────────── the costumes and the game's numbers ───────────────────────────────

/** The costumes: the keeper 46 pas wide, the ball 18; they touch under (46 + 18) ÷ 2 = 32 pas. */
export const SIZE = { keeper: 46, ball: 18, keeperH: 30 };
export const REACH = (SIZE.keeper + SIZE.ball) / 2;
/** The team's keeper: from −63 to 63 in 1,4 s, then back, for ever, on the line y = 86; the ball starts at (0 ; −86). */
export const KEEPER = { a: 63, T: 1.4, y: 86 };
export const BALL0 = { x: 0, y: -86 };
/** The ball's glide: 1 s. */
export const GLIDE = 1;
/** Place 3: a press on an arrow moves the aim by 17 pas. */
export const STEP = 17;

/** Where a keeper gliding from −a to a in T s and back, for ever, is at t s. PURE. */
export function keeperAt(t, { a = KEEPER.a, T = KEEPER.T } = {}) {
  const p = round9(t % (2 * T));
  return round9(p <= T ? -a + (2 * a * p) / T : a - (2 * a * (p - T)) / T);
}
/** Is the keeper going right at t (or standing at −a, about to)? */
export const goingRight = (t, { T = KEEPER.T } = {}) => round9(t % (2 * T)) < T;
/** Two centred costumes at the same height: do they touch? PURE. */
export const touching = (xa, xb, wa = SIZE.keeper, wb = SIZE.ball) => Math.abs(xa - xb) < (wa + wb) / 2 - 1e-9;

// ─────────────────────────────── the blocks ───────────────────────────────

const N = (arg, kind = 'num') => ({ arg, kind });
/** The palette: Scratch 3's French words. */
const TS = {
  ...SPECS,
  whenFlag: { cat: 'events', shape: 'hat', words: ['quand le drapeau vert est cliqué'] },
  whenClicked: { cat: 'events', shape: 'hat', words: ['quand ce lutin est cliqué'] },
  glide: { cat: 'motion', shape: 'stack', words: ['glisser en', N(0), 'secondes à x :', N(1), 'y :', N(2)] },
  glideTo: { cat: 'motion', shape: 'stack', words: ['glisser en', N(0), 'secondes à x :', N(1, 'menu'), 'y :', N(2)] },
  changeX: { cat: 'motion', shape: 'stack', words: ['ajouter', N(0), 'à x'] },
  addVar: { cat: 'variables', shape: 'stack', words: ['ajouter', N(1), 'à', N(0, 'menu')] },
  sound: { cat: 'custom', shape: 'stack', words: ['jouer le son', N(0, 'menu'), 'jusqu’au bout'] },
};
export const FLAG = { op: 'whenFlag' };
export const CLICKED = { op: 'whenClicked' };
const KEY = (k) => ({ op: 'whenKey', args: [k] });
export const RECEIVE = (m) => ({ op: 'whenReceive', args: [m] });
export const GOTO = (x, y) => ({ op: 'goto', args: [x, y] });
export const WAIT = (s) => ({ op: 'wait', args: [s] });
export const GLIDE_TO = (s, x, y) => ({ op: 'glide', args: [s, x, y] });
export const FOREVER = (body) => ({ op: 'forever', body });
export const IFE = (cond, body, other) => ({ op: 'ifElse', args: [cond], body, else: other });
export const IF = (cond, body) => ({ op: 'if', args: [cond], body });
export const TOUCH = (who) => ({ op: 'touching', args: [who] });
export const SAY = (s) => ({ op: 'say', args: [s] });
export const SEND = (m) => ({ op: 'broadcast', args: [m] });
const CHX = (d) => ({ op: 'changeX', args: [d] });
export const ADDV = (name, d) => ({ op: 'addVar', args: [name, d] });
export const STOP = (what) => ({ op: 'stop', args: [what] });
export const SOUND = (name) => ({ op: 'sound', args: [name] });
/** The shot's glide: « glisser en 1 secondes à x : (x) y : 86 » — the aim is the ball's own x. */
const SHOT_GLIDE = { op: 'glideTo', args: [GLIDE, 'x', KEEPER.y] };

/** The keeper's script (Rose's): to −63, then gliding from side to side for ever. */
export const keeperScript = ({ a = KEEPER.a, T = KEEPER.T, y = KEEPER.y } = {}) => [
  FLAG,
  GOTO(-a, y),
  FOREVER([GLIDE_TO(T, a, y), GLIDE_TO(T, -a, y)]),
];
/** The ball's blocks: to its start, a wait, a glide of 1 s up to the keeper's line at `aim`. */
export const ballBlocks = (wait, aim = 0, glide = GLIDE) => [
  GOTO(BALL0.x, BALL0.y),
  WAIT(wait),
  GLIDE_TO(glide, aim, KEEPER.y),
];
/** The ball's script under a hat (`null`: no hat at all). */
export const ballScript = (wait, aim = 0, hat = FLAG, extra = []) => [
  ...(hat ? [hat] : []),
  ...ballBlocks(wait, aim),
  ...extra,
];
/** Nathan's single script: the ball's blocks after the keeper's « répéter indéfiniment ». */
export const nathanScript = (wait = 1, aim = 40) => [...keeperScript(), ...ballBlocks(wait, aim)];
/** The ball's « si » of place 2, goal 2: send « arrêt » or « but ». */
export const sendIf = (who = 'Gardien') => IFE(TOUCH(who), [SEND('arrêt')], [SEND('but')]);

// ─────────────────────────────── the scripts as timelines ───────────────────────────────

const HATS = ['whenFlag', 'whenClicked', 'whenKey', 'whenReceive'];
const START = { Gardien: { x: -KEEPER.a, y: KEEPER.y }, Ballon: { ...BALL0 }, Tableau: { x: 190, y: 150 } };
const WIDTH = { Gardien: SIZE.keeper, Ballon: SIZE.ball, Tableau: 80 };

/**
 * THE WORLD RUNS THE SCRIPTS IN PARALLEL (PURE). `scripts`: [{ id, sprite, blocks }] — a script's first block is its hat
 * (none: it never starts). o: { horizon (s), start: { sprite: { x, y } }, presses: [{ t, key }], vars }.
 * The scripts are run in the order given: a sensor reads the sprites already run (the keeper first), a message starts
 * its receivers at the instant it is sent. → { segs: { id: [seg] }, says, sent, vars, stopAt, reached: { id: Set(path) } }
 * seg = { sprite, path, op, t0, t1, from: { x, y }, to: { x, y } } — a wait has from = to.
 */
export function runScripts(scripts, o = {}) {
  const horizon = o.horizon ?? 8;
  const segs = Object.fromEntries(scripts.map((s) => [s.id, []]));
  const reached = Object.fromEntries(scripts.map((s) => [s.id, new Set()]));
  const says = [];
  const sent = [];
  const tests = [];
  const vars = { ...(o.vars ?? {}) };
  let stopAt = Infinity;
  const start = { ...START, ...(o.start ?? {}) };
  const own = (sprite) => scripts.filter((s) => s.sprite === sprite).flatMap((s) => segs[s.id]);
  /** Where a sprite is at t: its last segment begun by then (the sprites run so far). */
  const posOf = (sprite, t) => {
    let at = { ...(start[sprite] ?? { x: 0, y: 0 }) };
    let best = -1;
    for (const s of own(sprite)) {
      if (s.t0 > t + 1e-9 || s.t0 < best - 1e-9) continue;
      best = s.t0;
      if (t >= s.t1 - 1e-9 || s.t1 === s.t0) at = { ...s.to };
      else {
        const k = (t - s.t0) / (s.t1 - s.t0);
        at = { x: round9(s.from.x + (s.to.x - s.from.x) * k), y: round9(s.from.y + (s.to.y - s.from.y) * k) };
      }
    }
    return at;
  };
  const cond = (c, sprite, t) => {
    if (!c) return false;
    if (c.op !== 'touching') return false;
    const other = c.args?.[0];
    const me = posOf(sprite, t);
    let yes;
    if (other === sprite || other === null || other === undefined) yes = false;
    else if (other === 'bord') yes = Math.abs(me.x) + WIDTH[sprite] / 2 >= 240 || Math.abs(me.y) >= 180;
    else {
      const it = posOf(other, t);
      yes = Math.abs(me.y - it.y) < 1e-6 && touching(me.x, it.x, WIDTH[sprite], WIDTH[other] ?? 0);
    }
    tests.push({ sprite, t, who: other, yes, me, it: other && START[other] ? posOf(other, t) : null });
    return yes;
  };
  /** Runs a list from t → its end time (Infinity: a « répéter indéfiniment » never ends). */
  const exec = (list, t, s, base) => {
    let now = t;
    for (let i = 0; i < list.length; i += 1) {
      if (now >= horizon || now >= stopAt) return now;
      const b = list[i];
      const path = [...base, i];
      reached[s.id].add(path.join('.'));
      const here = posOf(s.sprite, now);
      const seg = (dt, to) => {
        segs[s.id].push({ sprite: s.sprite, path, op: b.op, t0: round9(now), t1: round9(now + dt), from: here, to });
        now = round9(now + dt);
      };
      const [a0, a1, a2] = b.args ?? [];
      if (b.op === 'goto') seg(0, { x: a0, y: a1 });
      else if (b.op === 'wait') seg(Math.max(0, a0 ?? 0), here);
      else if (b.op === 'glide') seg(Math.max(0, a0 ?? 0), { x: a1, y: a2 });
      else if (b.op === 'glideTo') seg(Math.max(0, a0 ?? 0), { x: a1 === 'x' ? here.x : a1, y: a2 });
      else if (b.op === 'changeX') seg(0, { x: round9(here.x + (a0 ?? 0)), y: here.y });
      else if (b.op === 'say') says.push({ sprite: s.sprite, t: now, text: a0 });
      else if (b.op === 'broadcast') sent.push({ t: now, msg: a0, from: s.sprite });
      else if (b.op === 'addVar') vars[a0] = round9((vars[a0] ?? 0) + (a1 ?? 0));
      else if (b.op === 'sound') seg(0, here);
      else if (b.op === 'stop') {
        if (a0 === 'tout') stopAt = Math.min(stopAt, now);
        return Infinity;
      } else if (b.op === 'forever') {
        let turns = 0;
        while (now < horizon && now < stopAt && turns < 400) {
          const end = exec(b.body ?? [], now, s, [...path, 'body']);
          if (end === Infinity) return Infinity;
          now = end > now ? end : round9(now + 1 / 30);
          turns += 1;
        }
        return Infinity;
      } else if (b.op === 'if' || b.op === 'ifElse') {
        const yes = cond(a0, s.sprite, now);
        const end = exec(yes ? (b.body ?? []) : (b.else ?? []), now, s, [...path, yes ? 'body' : 'else']);
        if (end === Infinity) return Infinity;
        now = end;
      }
    }
    return now;
  };
  const go = (s, t) => exec(s.blocks.slice(1), t, s, []);
  for (const s of scripts) {
    const hat = s.blocks[0];
    if (!HATS.includes(hat?.op)) continue;
    if (hat.op === 'whenFlag') go(s, 0);
    else if (hat.op === 'whenKey') for (const p of o.presses ?? []) if (p.key === hat.args?.[0]) go(s, p.t);
  }
  // the messages start their receivers at the instant they are sent (in order: a receiver may send in turn)
  for (let k = 0; k < sent.length; k += 1) {
    const m = sent[k];
    if (m.t >= stopAt) continue;
    for (const s of scripts) if (s.blocks[0]?.op === 'whenReceive' && s.blocks[0].args?.[0] === m.msg) go(s, m.t);
  }
  // « stop tout »: every script stops there
  if (stopAt < Infinity)
    for (const id of Object.keys(segs))
      segs[id] = segs[id]
        .filter((g) => g.t0 <= stopAt + 1e-9)
        .map((g) => {
          if (g.t1 <= stopAt) return g;
          const k = (stopAt - g.t0) / (g.t1 - g.t0);
          return {
            ...g,
            t1: stopAt,
            to: { x: round9(g.from.x + (g.to.x - g.from.x) * k), y: round9(g.from.y + (g.to.y - g.from.y) * k) },
          };
        });
  return {
    segs,
    says,
    sent: sent.filter((m) => m.t < stopAt),
    tests,
    vars,
    stopAt,
    reached,
    posOf: (sprite, t) => posOf(sprite, Math.min(t, stopAt)),
  };
}

/** The block a script is running at t: its segment containing t (or the last one begun), null before or after. */
export function runningAt(segs, t) {
  let best = null;
  for (const s of segs) if (s.t0 <= t + 1e-9 && (t < s.t1 - 1e-9 || (s.t1 === s.t0 && s.t0 <= t))) best = s;
  return best;
}

/** The team's game as two scripts (the keeper's and the ball's, under `hat`), with Nathan's single script as `one`. */
export function teamScripts({ wait = 1.8, aim = 0, hat = FLAG, one = false, extra = [] } = {}) {
  if (one) return [{ id: 'k', sprite: 'Gardien', blocks: nathanScript(wait, aim) }];
  return [
    { id: 'k', sprite: 'Gardien', blocks: keeperScript() },
    { id: 'b', sprite: 'Ballon', blocks: ballScript(wait, aim, hat, extra) },
  ];
}
/** When the ball arrives (wait + glide), and where the keeper is then. PURE. */
const arrivalOf = (wait, glide = GLIDE) => round9(wait + glide);

// ─────────────────────────────── place 3: the game played with the keys ───────────────────────────────

/** A shot: the aim from the presses, espace at t0 → the arrival, the keeper there, the distance, a save? PURE. */
export function shotOf(presses, t0, { keeper = KEEPER, step = STEP } = {}) {
  const right = presses.filter((k) => k === '→').length;
  const left = presses.filter((k) => k === '←').length;
  const x = round9((right - left) * step);
  const at = arrivalOf(t0);
  const kx = keeperAt(at, keeper);
  const d = round9(Math.abs(x - kx));
  return { x, at, kx, d, save: touching(kx, x) };
}
/** The game's key scripts: which body each key cap was plugged on (`caps`: { right, left, shoot } → '→' | '←' | 'espace'). */
const ARROW_BODIES = { right: [CHX(STEP)], left: [CHX(-STEP)] };
const shotBody = () => [SHOT_GLIDE, sendIf(), GOTO(BALL0.x, BALL0.y)];
export function gameScripts(caps, { stop = null } = {}) {
  const hat = (k) => KEY(caps?.[k] ?? null);
  return [
    { id: 'kr', sprite: 'Ballon', blocks: [hat('right'), ...ARROW_BODIES.right] },
    { id: 'kl', sprite: 'Ballon', blocks: [hat('left'), ...ARROW_BODIES.left] },
    { id: 'ks', sprite: 'Ballon', blocks: [hat('shoot'), ...shotBody()] },
    { id: 'tb', sprite: 'Tableau', blocks: [RECEIVE('but'), ADDV('buts', 1), ...(stop ? [STOP(stop)] : [])] },
  ];
}
/** What a key does with these caps: the x it adds (an arrow), or 'shoot'. */
export function keyEffect(caps, key) {
  if (caps.right === key) return STEP;
  if (caps.left === key) return -STEP;
  if (caps.shoot === key) return 'shoot';
  return null;
}

// ─────────────────────────────── drawing the blocks ───────────────────────────────

/** A script drawn at (x, y): `o.attrs(path, node)` marks what the hand takes. → { svg, laid }. */
export function scriptSvg(list, x, y, o = {}) {
  const laid = place(layoutList(list, TS, { font: o.font ?? 15 }), x, y);
  return { svg: svgOf(laid, { ...o }), laid };
}
/** ONE block drawn with its CENTRE at (cx, cy). → { svg, laid, w, h }. */
export function blockAt(block, cx, cy, o = {}) {
  const l = layout(block, TS, { font: o.font ?? 15 });
  const laid = place(l, n1(cx - l.w / 2), n1(cy - l.h / 2));
  return { svg: svgOf(laid, { ...o }), laid, w: l.w, h: l.h };
}
/** Every slot of a laid script (where a hexagon, a menu or a key cap goes). */
export const slotsIn = (laid) => slotsOf(laid);

/** A label at (x, y). */
export const text = (x, y, s, cls = 'gj-caption', anchor = 'middle') =>
  `<text class="${cls}" x="${n1(x)}" y="${n1(y)}" text-anchor="${anchor}">${esc(s)}</text>`;
/** A readout « x du gardien : −36 ». */
export const readout = (x, y, label, v, w = 200, color = BLUE) =>
  `<g class="gj-readout" data-gj-readout="${esc(label)}"><rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="#fff" stroke="${color}" stroke-width="2"/>${text(x + w / 2, y + 23, `${label} : ${v === null || v === undefined ? '—' : his(v)}`, 'gj-readtxt')}</g>`;

// ─────────────────────────────── the stage (Scratch's) ───────────────────────────────

/**
 * THE STAGE: a pale green pitch of 480 × 360 pas, its origin in the middle, drawn from (x0, y0) at k px a pas.
 * o: { keepers: [{ x, y?, w?, lit? }], ball: { x, y } | null, boxes: 'touch' | 'apart' | 'edge' | null, says: { sprite: text },
 *      board: { buts, arrets } | null, label }
 */
export function stageSvg(x0, y0, kk, o = {}) {
  const k = kk;
  const w = 480 * k;
  const h = 360 * k;
  const X = (x) => n1(x0 + w / 2 + x * k);
  const Y = (y) => n1(y0 + h / 2 - y * k);
  let s = `<g class="gj-stage" data-gj-stage><rect x="${x0}" y="${y0}" width="${n1(w)}" height="${n1(h)}" rx="8" fill="#e9f5e4" stroke="#b9d3b0" stroke-width="2"/>`;
  // the goal line and the goal behind the keeper's line, the penalty spot
  s += `<rect x="${X(-110)}" y="${Y(KEEPER.y + 48)}" width="${n1(220 * k)}" height="${n1(30 * k)}" fill="#ffffff" stroke="#b9d3b0" stroke-width="2"/>`;
  s += `<line x1="${x0 + 6}" y1="${Y(KEEPER.y + 18)}" x2="${n1(x0 + w - 6)}" y2="${Y(KEEPER.y + 18)}" stroke="#ffffff" stroke-width="3"/>`;
  s += `<circle cx="${X(0)}" cy="${Y(BALL0.y)}" r="3" fill="#ffffff"/>`;
  // the axes, faint: x to the right, y up
  s += `<line x1="${x0 + 4}" y1="${Y(0)}" x2="${n1(x0 + w - 4)}" y2="${Y(0)}" stroke="#cfe3c7" stroke-width="1" stroke-dasharray="4 4"/>`;
  s += `<line x1="${X(0)}" y1="${y0 + 4}" x2="${X(0)}" y2="${n1(y0 + h - 4)}" stroke="#cfe3c7" stroke-width="1" stroke-dasharray="4 4"/>`;
  // the ruler « 50 pas »
  s += `<g class="gj-ruler"><line x1="${x0 + 12}" y1="${n1(y0 + h - 14)}" x2="${n1(x0 + 12 + 50 * k)}" y2="${n1(y0 + h - 14)}" stroke="${INK}" stroke-width="2"/><line x1="${x0 + 12}" y1="${n1(y0 + h - 19)}" x2="${x0 + 12}" y2="${n1(y0 + h - 9)}" stroke="${INK}" stroke-width="2"/><line x1="${n1(x0 + 12 + 50 * k)}" y1="${n1(y0 + h - 19)}" x2="${n1(x0 + 12 + 50 * k)}" y2="${n1(y0 + h - 9)}" stroke="${INK}" stroke-width="2"/>${text(x0 + 12 + 25 * k, y0 + h - 22, '50 pas', 'gj-caption gj-caption--small')}</g>`;
  if (o.label) s += text(x0 + w - 10, y0 + 22, o.label, 'gj-caption gj-caption--small', 'end');
  for (const kp of o.keepers ?? []) s += keeperSvg(X(kp.x), Y(kp.y ?? KEEPER.y), k * (kp.w ?? SIZE.keeper), k, kp);
  if (o.ball) s += ballSvg(X(o.ball.x), Y(o.ball.y), k * SIZE.ball, o.ball.grey);
  // the boxes of the two costumes when a touch is tested: dashed, green when they overlap
  if (o.boxes && o.ball && o.keepers?.[0]) {
    const kp = o.keepers[0];
    const col = o.boxes === 'touch' ? GREEN : o.boxes === 'edge' ? '#ffab19' : RED;
    const box = (cx, cy, bw, bh) =>
      `<rect x="${n1(cx - bw / 2)}" y="${n1(cy - bh / 2)}" width="${n1(bw)}" height="${n1(bh)}" fill="none" stroke="${col}" stroke-width="2.5" stroke-dasharray="6 4"/>`;
    s += `<g data-gj-boxes="${o.boxes}">${box(X(kp.x), Y(kp.y ?? KEEPER.y), (kp.w ?? SIZE.keeper) * k, SIZE.keeperH * k)}${box(X(o.ball.x), Y(o.ball.y), SIZE.ball * k, SIZE.ball * k)}</g>`;
  }
  for (const [who, said] of Object.entries(o.says ?? {})) {
    if (!said) continue;
    const at = who === 'Ballon' ? o.ball : o.keepers?.[0];
    if (!at) continue;
    const bx = X(at.x);
    const by = Y(at.y ?? KEEPER.y) - (who === 'Ballon' ? 22 : 30) * k;
    const bw = 16 + [...said].length * 9;
    const left = Math.max(x0 + 4, Math.min(n1(bx - bw / 2), n1(x0 + w - bw - 4)));
    s += `<g class="gj-bubble" data-gj-say="${esc(who)}"><rect x="${left}" y="${n1(by - 30)}" width="${bw}" height="28" rx="14" fill="#ffffff" stroke="${INK}" stroke-width="1.5"/>${text(left + bw / 2, by - 10, said, 'gj-bubbletxt')}</g>`;
  }
  if (o.board) {
    // the board keeps a size its words fit in, even on a small stage
    const k = Math.max(kk, 0.8);
    const bx = n1(x0 + w - 118 * k);
    const by = y0 + 10;
    s += `<g class="gj-board" data-gj-board="${o.board.buts}"><rect x="${bx}" y="${by}" width="${n1(108 * k)}" height="${n1(46 * k)}" rx="8" fill="#ffffff" stroke="${INK}" stroke-width="2"/>${text(bx + 54 * k, by + 19 * k, `buts : ${o.board.buts}`, 'gj-boardtxt')}${o.board.arrets === undefined ? '' : text(bx + 54 * k, by + 38 * k, `arrêts : ${o.board.arrets}`, 'gj-boardtxt')}</g>`;
  }
  return `${s}</g>`;
}

/** The keeper's costume: a rectangle in the brand blue, Zéro's visor drawn on it (the team's joke). */
const keeperSvg = (cx, cy, w, k, o = {}) => {
  const h = SIZE.keeperH * k;
  return `<g class="gj-keeper${o.lit ? ' is-lit' : ''}" data-gj-keeper="${his(o.x ?? 0)}"><rect x="${n1(cx - w / 2)}" y="${n1(cy - h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="${n1(6 * k)}" fill="${o.ghost ? '#a9bdf5' : BLUE}" stroke="#2649b8" stroke-width="2"/>
    <rect x="${n1(cx - 13 * k)}" y="${n1(cy - 8 * k)}" width="${n1(26 * k)}" height="${n1(12 * k)}" rx="${n1(6 * k)}" fill="${INK}"/>
    <rect x="${n1(cx - 9 * k)}" y="${n1(cy - 6 * k)}" width="${n1(5 * k)}" height="${n1(8 * k)}" rx="${n1(2 * k)}" fill="#6ff0ff"/><rect x="${n1(cx + 4 * k)}" y="${n1(cy - 6 * k)}" width="${n1(5 * k)}" height="${n1(8 * k)}" rx="${n1(2 * k)}" fill="#6ff0ff"/>
    <path d="M${n1(cx - w / 2)} ${n1(cy - 2 * k)}h${n1(-7 * k)}M${n1(cx + w / 2)} ${n1(cy - 2 * k)}h${n1(7 * k)}" stroke="#2649b8" stroke-width="${n1(4 * k)}" stroke-linecap="round"/></g>`;
};
/** The ball's costume: a square of 18 pas, a ball drawn in it. */
const ballSvg = (cx, cy, w, grey = false) =>
  `<g class="gj-ball${grey ? ' is-grey' : ''}" data-gj-ball><rect x="${n1(cx - w / 2)}" y="${n1(cy - w / 2)}" width="${n1(w)}" height="${n1(w)}" rx="${n1(w / 2.4)}" fill="#ffffff" stroke="${grey ? '#9aa5bf' : INK}" stroke-width="2"/><path d="M${n1(cx)} ${n1(cy - w / 4)}l${n1(w / 4)} ${n1(w / 6)}l${n1(-w / 10)} ${n1(w / 4)}h${n1(-w / 3)}l${n1(-w / 10)} ${n1(-w / 4)}z" fill="${grey ? '#9aa5bf' : INK}"/></g>`;

// ─────────────────────────────── the time bar ───────────────────────────────

/** The time bar's track (where t runs) for a bar drawn at x, w px wide. */
export const trackOf = (x, w) => ({ x: x + 84, w: w - 84 });
/** Where the time bar puts t (0 … horizon over `w` px from x). */
const barX = (x, w, horizon, t) => n1(x + (Math.max(0, Math.min(horizon, t)) / horizon) * w);
/** A block's short name on the time bar. */
export const shortOf = (seg) =>
  !seg
    ? '—'
    : seg.op === 'wait'
      ? `attendre ${his(seg.t1 - seg.t0)} s`
      : seg.op === 'glide' || seg.op === 'glideTo'
        ? `glisser → x ${his(seg.to.x)}${seg.to.y !== seg.from.y ? ` y ${his(seg.to.y)}` : ''}`
        : seg.op === 'goto'
          ? 'aller à'
          : seg.op;

/**
 * THE TIME BAR: one lane per script (its sprite's colour), its blocks as segments, ONE playhead at t, the block each
 * script runs written at the playhead; the scrub handle `data-gj-scrub`. lanes: [{ name, color, segs, grey }].
 */
export function timeBarSvg(x, y, w, horizon, lanes, t, { marks = [], scrub = true } = {}) {
  const laneH = 34;
  const left = 84;
  const bx = x + left;
  const bw = w - left;
  let s = `<g class="gj-timebar" data-gj-timebar="${his(t)}"><rect x="${x}" y="${y}" width="${w}" height="${lanes.length * laneH + 44}" rx="10" fill="#ffffff" stroke="#d8deeb" stroke-width="2"/>`;
  lanes.forEach((l, i) => {
    const ly = y + 8 + i * laneH;
    s += text(x + 10, ly + 21, l.name, 'gj-lane', 'start');
    s += `<rect x="${bx}" y="${ly + 4}" width="${bw}" height="${laneH - 8}" rx="6" fill="#f3f5fa"${scrub ? ' data-gj-track style="cursor:pointer"' : ''}/>`;
    for (const g of l.segs) {
      if (g.t1 <= g.t0 || g.t0 >= horizon) continue;
      const a = barX(bx, bw, horizon, g.t0);
      const b = barX(bx, bw, horizon, g.t1);
      s += `<rect x="${a}" y="${ly + 6}" width="${n1(Math.max(1, b - a - 1))}" height="${laneH - 12}" rx="5" fill="${l.grey ? '#dfe3ec' : g.op === 'wait' ? '#ffe1a6' : l.color}" opacity="${g.op === 'wait' ? 1 : 0.55}"/>`;
    }
    if (l.grey) s += text(bx + bw / 2, ly + 21, 'blocs jamais atteints', 'gj-caption gj-caption--small');
  });
  // the seconds
  const ty = y + 8 + lanes.length * laneH;
  for (let k = 0; k <= horizon; k += 1)
    s += `<line x1="${barX(bx, bw, horizon, k)}" y1="${ty}" x2="${barX(bx, bw, horizon, k)}" y2="${ty + 6}" stroke="#8fa3cf" stroke-width="1.5"/>${text(barX(bx, bw, horizon, k), ty + 22, `${k} s`, 'gj-caption gj-caption--small')}`;
  for (const m of marks)
    s += `<line x1="${barX(bx, bw, horizon, m.t)}" y1="${y + 4}" x2="${barX(bx, bw, horizon, m.t)}" y2="${ty + 2}" stroke="${m.color ?? RED}" stroke-width="2" stroke-dasharray="3 3"/>`;
  // the playhead: one for every script, the block each one runs written beside it
  const px = barX(bx, bw, horizon, t);
  s += `<line x1="${px}" y1="${y + 4}" x2="${px}" y2="${ty + 2}" stroke="${INK}" stroke-width="2.5"/>`;
  lanes.forEach((l, i) => {
    if (l.grey) return;
    const ly = y + 8 + i * laneH;
    const now = runningAt(l.segs, t);
    const label = shortOf(now);
    const lw = 12 + [...label].length * 7.4;
    const lx = px + 8 + lw > bx + bw ? px - 8 - lw : px + 8;
    s += `<rect x="${n1(lx)}" y="${ly + 8}" width="${n1(lw)}" height="${laneH - 16}" rx="9" fill="#ffffff" stroke="${l.color}" stroke-width="1.5"/>${text(lx + lw / 2, ly + 22, label, 'gj-playtxt')}`;
  });
  if (scrub)
    s += `<g data-gj-scrub style="cursor:grab"><rect x="${n1(px - 22)}" y="${ty - 4}" width="44" height="30" fill="transparent"/><circle cx="${px}" cy="${ty + 2}" r="11" fill="#ffffff" stroke="${INK}" stroke-width="2.5"/></g>`;
  return `${s}</g>`;
}

// ─────────────────────────────── the people ───────────────────────────────

const leg = (x) => `<path d="M${x} -40v34" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>`;
/** Zéro on foot, feet on (x, y), 150 px at scale 1, the team's laptop under his arm. */
export const zeroSvg = (x, y, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})" data-gj-zero><g class="gj-zero">${leg(-9)}${leg(9)}
    <g transform="translate(-30 -132)">
      <rect x="6" y="18" width="48" height="34" rx="14" fill="#fff" stroke="${INK}" stroke-width="3.5"/>
      <rect x="12" y="31" width="36" height="17" rx="8" fill="${INK}"/>
      <rect x="18" y="34" width="7" height="10" rx="3.5" fill="#6ff0ff"/><rect x="35" y="34" width="7" height="10" rx="3.5" fill="#6ff0ff"/>
      <path d="M30 18v-9" stroke="${INK}" stroke-width="3"/><circle cx="30" cy="7" r="5" fill="${BLUE}"/>
      <ellipse cx="30" cy="78" rx="25" ry="24" fill="#e9edf7" stroke="${INK}" stroke-width="3.5"/>
      <rect x="40" y="66" width="30" height="21" rx="3" fill="#2b2f3a" stroke="${INK}" stroke-width="2"/><rect x="43" y="69" width="24" height="15" rx="2" fill="#bfe3b4"/>
      <path d="M6 74q-2 10 8 4" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>
    </g></g></g>`;

/** The people's look, by name: the same person keeps the same clothes in every place. */
const LOOK = {
  'Mme Lemoine': { top: '#2f8f6b', hair: '#6b4a2e', skin: '#e2a98a' },
  Rose: { top: '#d94461', hair: '#c79a4a', skin: '#f0c6a4' },
  Nathan: { top: '#d9a21b', hair: '#3a2418', skin: '#d9a07c' },
  Sami: { top: '#7a5bb5', hair: '#1f1a1a', skin: '#a8714f' },
};
export const who = (name, x, y, s = 0.6) => {
  const { top, hair, skin } = LOOK[name] ?? LOOK.Rose;
  return `<g transform="translate(${x} ${y})" data-gj-person="${esc(name)}"><g transform="scale(${s})">
    <path d="M-11 -52v46M11 -52v46" stroke="${INK}" stroke-width="15" stroke-linecap="round"/>
    <path d="M-11 -52v46M11 -52v46" stroke="#3d4a6b" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="-12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/><ellipse cx="12" cy="-3" rx="11" ry="5" fill="#2b2f3a"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${INK}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-27 -104q-13 24 -8 46M27 -104q13 24 8 46" fill="none" stroke="${top}" stroke-width="9" stroke-linecap="round"/>
    <path d="M-27 -108q27 -12 54 0l-3 62h-48z" fill="${top}" stroke="${INK}" stroke-width="3"/>
    <circle cx="0" cy="-128" r="20" fill="${skin}" stroke="${INK}" stroke-width="3"/>
    <path d="M-21 -130q2 -26 22 -24q22 0 20 26q-6 -14 -22 -14q-14 0 -20 12z" fill="${hair}"/>
    <circle cx="-7" cy="-127" r="2.5" fill="${INK}"/><circle cx="7" cy="-127" r="2.5" fill="${INK}"/>
    <path d="M-6 -116q6 5 12 0" fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></g>
    ${text(0, Math.round(-172 * s - 6), name, 'gj-name')}</g>`;
};

// ─────────────────────────────── the opening question ───────────────────────────────

/** The opening question: another team's game — keeper ±78 in 2 s, the ball waits 4,5 s and glides in 1 s to x = 49. */
export const HOOK = { a: 78, T: 2, wait: 4.5, aim: 49 };
export function hookSvg() {
  const k = 0.62;
  let s = `<rect x="0" y="0" width="440" height="280" rx="12" fill="#f4f6fb"/>`;
  s += stageSvg(14, 26, k, {
    keepers: [{ x: -HOOK.a }],
    ball: { ...BALL0 },
    boxes: null,
  });
  s += text(14 + 240 * k, 18, 'Le jeu d’une autre équipe, à l’instant 0', 'gj-caption gj-caption--small');
  s += text(330, 62, 'Gardien :', 'gj-caption gj-caption--small', 'start');
  s += text(330, 82, '−78 ↔ 78 en 2 s', 'gj-caption gj-caption--small', 'start');
  s += text(330, 102, '46 pas de large', 'gj-caption gj-caption--small', 'start');
  s += text(330, 142, 'Ballon :', 'gj-caption gj-caption--small', 'start');
  s += text(330, 162, 'attend 4,5 s', 'gj-caption gj-caption--small', 'start');
  s += text(330, 182, 'glisse en 1 s', 'gj-caption gj-caption--small', 'start');
  s += text(330, 202, 'jusqu’à x = 49', 'gj-caption gj-caption--small', 'start');
  s += text(330, 222, '18 pas de large', 'gj-caption gj-caption--small', 'start');
  return s;
}
