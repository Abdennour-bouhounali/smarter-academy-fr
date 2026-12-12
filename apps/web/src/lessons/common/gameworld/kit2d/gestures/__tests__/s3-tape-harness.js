/**
 * KIT2D GESTURES S3 — THE TAPE-EQUIVALENCE HARNESS (GESTURE_LIBRARY_DESIGN.md §10.1 « tapeEquivalence », the key
 * property test), for this step's tests and for every later step's verbs. Not a test file: tests import it.
 *
 * The repository has no jsdom, so this file carries a SMALL FAKE DOM — enough for kit2d's real tape (`resume.js`
 * `createTape`: record AND replay) and for the session: elements with attributes, classes, children, `closest` /
 * `matches` / `querySelector` on simple selectors (tag, .class, [attr], [attr="v"], lists with « , »), events that
 * go window → target → window (capture, then bubble), `getBoundingClientRect` from a rect the test gives.
 *
 *   installDom() → uninstall()      sets window / document / Node / Element / Event / MouseEvent / KeyboardEvent
 *   el(tag, attrs, ...children)     a fake element
 *   pointerEvent(type, init)        a fake pointer event (pointerId 1, primary, button 0 by default)
 *   stageRun({ rect, prefix, view, build, tape, opts, ctx })
 *        a world2d-like stage on the REAL tape: root > stage > place > [data-<P>-scene-box] (rect) > svg (viewBox) with
 *        the place layers things / pieces / front / drag; ctx = { prefix, later: rec.later, rand: rec.rand,
 *        replaying: rec.replaying, sfx (counting spies), touch, announce, on }; env = envForPlace(ctx, sc);
 *        hand = createHand(env, opts); probe = build({ hand, ctx, sc, dom, env }) → { state() }
 *        → { dom, rec, tape, ctx, env, hand, probe, queue, drain(), replay(), point(type, u, target?), drive(path) }
 *        A path is [{ t: 'd' | 'm' | 'r' | 'x', u: [ux, uy] (box units, fractional), target?(dom) → node }]: each
 *        point is sent at clientX = left + u·width / 3840 (the tape's own measure).
 *   densePath(rand, { from, moves, stepMax, end }) → a dense fractional path (many moves closer than 24 units)
 *   tapeEquivalence({ build, path, rectLive, rectReplay, prefix, view, opts })
 *        runs `path` live and records it on the real tape; then plays the saved tape back in a FRESH stage (another
 *        screen size when rectReplay differs) → { live, replay, tape, runs }: `live` / `replay` are probe.state() —
 *        the test asserts they are deep-equal.
 *   tokens(tape) → [{ t, n: [x, y] }]   the pointer tokens of a tape, decoded
 */
import { createTape } from '../../resume';
import { envForPlace } from '../core/env';
import { TAPE_UNITS } from '../core/quant';
import { createHand } from '../core/session';

// ───────────────────────── the fake DOM ─────────────────────────

class FakeTarget {
  constructor() {
    this.listeners = [];
  }

  addEventListener(type, fn, opts) {
    const capture = opts === true || Boolean(opts?.capture);
    if (this.listeners.some((l) => l.type === type && l.fn === fn && l.capture === capture)) return;
    this.listeners.push({ type, fn, capture });
  }

  removeEventListener(type, fn, opts) {
    const capture = opts === true || Boolean(opts?.capture);
    this.listeners = this.listeners.filter((l) => !(l.type === type && l.fn === fn && l.capture === capture));
  }

  dispatchEvent(ev) {
    dispatch(this, ev);
    return !ev.defaultPrevented;
  }
}

class FakeClassList {
  constructor(owner) {
    this.owner = owner;
    this.set = new Set();
  }

  add(...c) {
    c.forEach((x) => this.set.add(x));
    this.sync();
  }

  remove(...c) {
    c.forEach((x) => this.set.delete(x));
    this.sync();
  }

  contains(c) {
    return this.set.has(c);
  }

  toggle(c, on) {
    const want = on === undefined ? !this.set.has(c) : Boolean(on);
    if (want) this.set.add(c);
    else this.set.delete(c);
    this.sync();
    return want;
  }

  sync() {
    this.owner.attrs.set('class', [...this.set].join(' '));
  }
}

const parseOne = (sel) => {
  const out = { tag: null, classes: [], attrs: [] };
  const re = /^([a-zA-Z][\w-]*)|\.([\w-]+)|\[([\w-]+)(?:="([^"]*)")?\]/g;
  let m;
  let used = 0;
  while ((m = re.exec(sel))) {
    if (m.index !== used) break;
    used = re.lastIndex;
    if (m[1]) out.tag = m[1].toUpperCase();
    else if (m[2]) out.classes.push(m[2]);
    else out.attrs.push([m[3], m[4]]);
  }
  if (used !== sel.length) throw new Error(`fake DOM: sélecteur non pris en charge « ${sel} »`);
  return out;
};

export class FakeElement extends FakeTarget {
  constructor(tag, doc) {
    super();
    this.tagName = tag.toUpperCase();
    this.ownerDocument = doc;
    this.attrs = new Map();
    this.children = [];
    this.parentElement = null;
    this.classList = new FakeClassList(this);
    this.textContent = '';
    this.rect = null;
    this.html = '';
    this.captured = null;
  }

  get isConnected() {
    let n = this;
    while (n.parentElement) n = n.parentElement;
    return Boolean(n.connectedRoot);
  }

  setAttribute(k, v) {
    if (k === 'class') {
      this.classList.set = new Set(String(v).split(/\s+/).filter(Boolean));
    }
    this.attrs.set(k, String(v));
  }

  getAttribute(k) {
    return this.attrs.has(k) ? this.attrs.get(k) : null;
  }

  hasAttribute(k) {
    return this.attrs.has(k);
  }

  appendChild(c) {
    c.remove();
    c.parentElement = this;
    this.children.push(c);
    return c;
  }

  append(...cs) {
    cs.forEach((c) => this.appendChild(c));
  }

  remove() {
    const p = this.parentElement;
    if (!p) return;
    p.children = p.children.filter((c) => c !== this);
    this.parentElement = null;
  }

  set innerHTML(s) {
    for (const c of this.children) c.parentElement = null;
    this.children = [];
    this.html = s;
  }

  get innerHTML() {
    return this.html;
  }

  matches(sel) {
    return sel.split(',').some((part) => {
      const { tag, classes, attrs } = parseOne(part.trim());
      if (tag && this.tagName !== tag) return false;
      if (!classes.every((c) => this.classList.contains(c))) return false;
      return attrs.every(([k, v]) => this.attrs.has(k) && (v === undefined || this.attrs.get(k) === v));
    });
  }

  closest(sel) {
    for (let n = this; n; n = n.parentElement) if (n.matches(sel)) return n;
    return null;
  }

  querySelector(sel) {
    for (const c of this.children) {
      if (c.matches(sel)) return c;
      const d = c.querySelector(sel);
      if (d) return d;
    }
    return null;
  }

  contains(n) {
    for (let x = n; x; x = x.parentElement) if (x === this) return true;
    return false;
  }

  getBoundingClientRect() {
    const r = this.rect ?? { left: 0, top: 0, width: 0, height: 0 };
    return { ...r, x: r.left, y: r.top, right: r.left + r.width, bottom: r.top + r.height };
  }

  setPointerCapture(id) {
    this.captured = id;
  }

  releasePointerCapture() {
    this.captured = null;
  }
}

class FakeEvent {
  constructor(type, init = {}) {
    Object.assign(this, { bubbles: false, cancelable: true, isTrusted: false }, init);
    this.type = type;
    this.defaultPrevented = false;
    this.stopped = false;
  }

  preventDefault() {
    if (this.cancelable) this.defaultPrevented = true;
  }

  stopPropagation() {
    this.stopped = true;
  }
}

let fakeWindow = null;

function dispatch(target, ev) {
  ev.target = target;
  const path = [];
  for (let n = target; n; n = n.parentElement ?? null) path.push(n);
  if (target !== fakeWindow && target.isConnected !== false && fakeWindow) path.push(fakeWindow);
  const call = (node, capturePhase, atTarget) => {
    ev.currentTarget = node;
    for (const l of [...node.listeners]) {
      if (l.type !== ev.type) continue;
      if (!atTarget && l.capture !== capturePhase) continue;
      l.fn.call(node, ev);
    }
  };
  for (let i = path.length - 1; i > 0 && !ev.stopped; i -= 1) call(path[i], true, false);
  if (!ev.stopped) call(path[0], true, true);
  if (ev.bubbles) for (let i = 1; i < path.length && !ev.stopped; i += 1) call(path[i], false, false);
}

let doc = null;

/** A fake element (attrs: { name: value }). */
export function el(tag, attrs = {}, ...children) {
  const n = new FakeElement(tag, doc);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v);
  children.forEach((c) => n.appendChild(c));
  return n;
}

/** Sets the fake globals; returns the function that puts the old ones back. */
export function installDom() {
  const keys = ['window', 'document', 'Node', 'Element', 'Event', 'MouseEvent', 'KeyboardEvent', 'PointerEvent'];
  const old = Object.fromEntries(keys.map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  fakeWindow = new FakeTarget();
  fakeWindow.MouseEvent = FakeEvent;
  fakeWindow.PointerEvent = undefined;
  doc = {
    body: null,
    createElementNS: (ns, tag) => new FakeElement(tag, doc),
    createElement: (tag) => new FakeElement(tag, doc),
  };
  doc.body = new FakeElement('body', doc);
  doc.body.connectedRoot = true;
  const set = (k, v) => Object.defineProperty(globalThis, k, { value: v, configurable: true, writable: true });
  set('window', fakeWindow);
  set('document', doc);
  set('Node', FakeElement);
  set('Element', FakeElement);
  set('Event', FakeEvent);
  set('MouseEvent', FakeEvent);
  set('KeyboardEvent', FakeEvent);
  set('PointerEvent', undefined);
  return () => {
    for (const k of keys) {
      if (old[k]) Object.defineProperty(globalThis, k, old[k]);
      else delete globalThis[k];
    }
    fakeWindow = null;
    doc = null;
  };
}

/** A fake pointer event. */
export function pointerEvent(type, init = {}) {
  return new FakeEvent(type, {
    bubbles: true,
    cancelable: true,
    pointerId: 1,
    isPrimary: true,
    pointerType: 'mouse',
    button: type === 'pointermove' ? -1 : 0,
    buttons: type === 'pointerup' || type === 'pointercancel' ? 0 : 1,
    ...init,
  });
}

const TYPE = { d: 'pointerdown', m: 'pointermove', r: 'pointerup', x: 'pointercancel' };

// ───────────────────────── a stage on the real tape ─────────────────────────

/** The DOM of a stage with one place (kit2d's shell, simplified). */
export function makeScene({ prefix = 'tq', view = [960, 712], rect = { left: 0, top: 0, width: 960 } } = {}) {
  const P = prefix;
  const height = rect.height ?? (rect.width * 712) / 960;
  const layer = (n, cls = '') => el('g', { [`data-${P}-layer`]: n, ...(cls ? { class: cls } : {}) });
  const things = layer('things');
  const pieces = layer('pieces', 'k2-pieces');
  const front = layer('front');
  const drag = layer('drag', `${P}-drag k2-drag`);
  const svg = el('svg', { viewBox: view.join(' '), [`data-${P}-svg`]: '' }, things, pieces, front, drag);
  const box = el('div', { [`data-${P}-scene-box`]: '' }, svg);
  box.rect = { left: rect.left, top: rect.top, width: rect.width, height };
  const place = el('div', { [`data-${P}-place`]: 'p' }, el('div', { class: `${P}-scenebox` }, box));
  const stage = el('div', { [`data-${P}-stage`]: '' }, place);
  const modal = el('div', { [`data-${P}-modal`]: '' });
  const root = el('div', { [`data-${P}-root`]: '' }, stage, modal);
  root.connectedRoot = true;
  const layers = { things, pieces, front, drag };
  const sc = {
    sh: { svg, scene: box },
    layers,
    set: (name, markup) => {
      layers[name].innerHTML = markup;
    },
  };
  return { root, stage, modal, box, svg, layers, sc, prefix: P };
}

/** Counting spies for world2d's sounds. */
export function sfxSpies() {
  const played = [];
  const names = ['tap', 'good', 'great', 'bad', 'bump', 'bonus', 'up', 'down', 'whoosh', 'page'];
  const sfx = Object.fromEntries(names.map((n) => [n, () => played.push(n)]));
  return { sfx, played };
}

/** A stage on the real tape (see the head comment). */
export function stageRun({ rect, prefix = 'tq', view = [960, 712], build, tape = null, opts = {}, ctx: extra = {} }) {
  const dom = makeScene({ prefix, view, rect });
  const queue = [];
  const raw = (fn) => queue.push(fn);
  const on = (t, ev, fn, cap) => t.addEventListener(ev, fn, cap);
  const rec = createTape({
    root: dom.root,
    stage: dom.stage,
    modal: dom.modal,
    prefix,
    on,
    later: raw,
    afterVoice: raw,
  });
  const saved = rec.begin(tape, {});
  const { sfx, played } = sfxSpies();
  const ctx = {
    prefix,
    later: rec.later,
    afterVoice: rec.afterVoice,
    rand: rec.rand,
    replaying: rec.replaying,
    sfx,
    touch: () => {},
    announce: () => {},
    on,
    ...extra,
  };
  const env = envForPlace(ctx, dom.sc);
  const hand = createHand(env, opts);
  const probe = build({ hand, ctx, sc: dom.sc, dom, env });
  const drain = () => {
    for (let n = 0; queue.length && n < 100000; n += 1) queue.shift()();
  };
  const clientOf = (u) => {
    const r = dom.box.rect;
    return [r.left + (u[0] * r.width) / TAPE_UNITS, r.top + (u[1] * r.width) / TAPE_UNITS];
  };
  const point = (t, u, target = dom.svg, init = {}) => {
    const [clientX, clientY] = clientOf(u);
    target.dispatchEvent(pointerEvent(TYPE[t] ?? t, { clientX, clientY, ...init }));
  };
  return {
    dom,
    rec,
    tape: saved,
    ctx,
    env,
    hand,
    probe,
    queue,
    played,
    drain,
    clientOf,
    point,
    drive(path) {
      for (const s of path) {
        point(s.t, s.u, s.target ? s.target(dom) : dom.svg, s.init);
        if (s.drain !== false) drain();
      }
    },
    replay() {
      const r = rec.replay(() => hand.update(0.05));
      drain();
      return r;
    },
  };
}

/** A dense path in box units: a press, `moves` small fractional steps (most < 24 units), a release. */
export function densePath(rand, { from = [1200, 1000], moves = 120, stepMax = 9, end = 'r', target } = {}) {
  const path = [{ t: 'd', u: from, target }];
  let [x, y] = from;
  let heading = rand() * Math.PI * 2;
  for (let i = 0; i < moves; i += 1) {
    heading += (rand() - 0.5) * 0.9;
    const s = rand() * stepMax + 0.05;
    x += Math.cos(heading) * s;
    y += Math.sin(heading) * s;
    path.push({ t: 'm', u: [x, y] });
  }
  path.push({ t: end, u: [x + rand() * 3, y + rand() * 3] });
  return path;
}

/** The pointer tokens of a tape, decoded. */
export function tokens(tape) {
  return tape.l
    .filter((k) => 'dmrx'.includes(k[0]))
    .map((k) => {
      const [, x, y] = k.slice(1).split(',');
      return { t: k[0], n: [Number.parseInt(x, 36), Number.parseInt(y, 36)] };
    });
}

/** Live on the real tape, then the saved tape played back in a fresh stage. */
export function tapeEquivalence({
  build,
  path,
  rectLive = { left: 13.37, top: 41.2, width: 937.3 },
  rectReplay = rectLive,
  prefix = 'tq',
  view = [960, 712],
  opts = {},
}) {
  const live = stageRun({ rect: rectLive, prefix, view, build, opts });
  live.drive(path);
  live.drain();
  const saved = JSON.parse(JSON.stringify(live.tape));
  const liveState = live.probe.state();
  live.rec.stop();
  live.hand.dispose();
  const again = stageRun({ rect: rectReplay, prefix, view, build, opts, tape: saved });
  const ran = again.replay();
  return { live: liveState, replay: again.probe.state(), tape: saved, ran, runs: { live, again } };
}
