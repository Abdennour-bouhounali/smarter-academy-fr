/**
 * « Le chantier des dalles » — the small engine of the 2D game-lessons of the unit « Développer et factoriser ».
 * A PROTOTYPE outside the app: one lesson = a list of steps; one step = a list of rounds; one round = a function that
 * draws on the board and calls `done()` when the student has solved it. This file holds what every lesson shares:
 * the screen, Zéro, the sound, the stars / keys / gems, the map, the saving (localStorage), and the drawing helpers.
 * The hand gestures are in `gestures.js`, the panels (quiz, forge, written answers, exam sheet, revision) in `panels.js`.
 */
export const NS = 'http://www.w3.org/2000/svg';
export const U = 44; // one metre, in pixels
export const X = 150; // the length x, in pixels — NOT a whole number of metres, on purpose
export const FILL = { sq: 'var(--sq)', strip: 'var(--strip)', unit: 'var(--unit)' };
export const NEG = 'url(#neg)';
export const fillOf = (k, neg) => (neg ? NEG : FILL[k]);
export const $ = (id) => document.getElementById(id);
export const G = {
  lesson: null,
  view: 'map',
  step: 0,
  round: 0,
  moves: 0,
  miss: 0,
  combo: 0,
  busy: false,
  bet: null,
  sound: true,
  tk: 0,
  solver: null,
  starOverride: null,
  save: { stars: {}, gems: {} },
};
let svg, stage, fx, hintG, htmlL;

// —— drawing ——
export const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  (parent || stage).appendChild(e);
  return e;
};
export const text = (t, x, y, size = 20, cls = '', parent) => {
  const e = el('text', { x, y, 'font-size': size, 'text-anchor': 'middle', class: cls }, parent);
  e.textContent = t;
  return e;
};
/** Puts HTML over the board (quiz, inputs, sheets) and returns its layer. */
export const html = (markup) => {
  htmlL.innerHTML = markup;
  return htmlL;
};
export const clearStage = () => (stage.innerHTML = '');
export const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// —— writing mathematics ——
export const sgn = (n) => (n < 0 ? '−' : '+');
export const num = (n) => String(n).replace('-', '−').replace('.', ',');
export const term = (c, s, first) => {
  if (c === 0) return '';
  const n = Math.abs(c);
  const b = s === '' ? String(n) : (n === 1 ? '' : n) + s;
  return first ? (c < 0 ? '−' : '') + b : ` ${sgn(c)} ${b}`;
};
/** Writes a sum from [coefficient, letters] pairs, in the order given, without reducing. */
export const sum = (parts) => {
  let o = '';
  parts.forEach(([c, s]) => (o += term(c, s, o === '')));
  return o || '0';
};
export const poly = (c2, c1, c0) =>
  sum([
    [c2, 'x²'],
    [c1, 'x'],
    [c0, ''],
  ]);
export const side = (n) => (n < 0 ? `x − ${-n}` : `x + ${n}`);
export const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
export const pt = (e) => {
  const p = svg.createSVGPoint();
  p.x = e.clientX;
  p.y = e.clientY;
  return p.matrixTransform(svg.getScreenCTM().inverse());
};
export function line(t) {
  const l = $('line');
  if (l.textContent === t) return;
  l.textContent = t;
  l.classList.remove('flash');
  void l.offsetWidth;
  l.classList.add('flash');
}

// —— sound: a few notes made in the browser, no file; the pitch climbs with the combo ——
let ac = null;
function tone(freqs, dur = 0.09, type = 'triangle') {
  if (!G.sound) return;
  try {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    const up = 1 + Math.min(G.combo, 10) * 0.04;
    freqs.forEach((f, i) => {
      const o = ac.createOscillator(),
        g = ac.createGain();
      o.type = type;
      o.frequency.value = f * up;
      o.connect(g);
      g.connect(ac.destination);
      const t = ac.currentTime + i * dur;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.15, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur * 1.6);
      o.start(t);
      o.stop(t + dur * 1.7);
    });
  } catch {
    /* no audio: the game plays without it */
  }
}
export const SFX = {
  snap: () => tone([520]),
  pop: () => tone([660, 880], 0.06),
  bad: () => tone([170, 130], 0.11, 'sawtooth'),
  cut: () => tone([900, 500], 0.05, 'square'),
  flip: () => tone([440, 620], 0.05),
  tick: () => tone([760], 0.04),
  wave: () => tone([523, 784], 0.1),
  win: () => tone([523, 659, 784, 1047], 0.12),
};

// —— Zéro, the messages, the effects ——
export function zero(msg, chestText = null, mood = '') {
  $('say').textContent = msg;
  if (chestText !== null) $('zchest').textContent = chestText;
  $('zchest').style.fill = mood === 'sad' ? '#ff7a7a' : mood === 'ok' ? '#8dffb0' : '#7dfcff';
  $('zscreen').setAttribute('fill', mood === 'sad' ? '#2b0b10' : mood === 'ok' ? '#06261a' : '#06202b');
  document.querySelectorAll('.eye').forEach((e) => {
    e.setAttribute('height', mood === 'sad' ? 5 : 10);
    e.setAttribute('y', mood === 'sad' ? 31 : 27);
  });
  $('zhead').setAttribute('transform', mood === 'sad' ? 'rotate(8 42 32)' : '');
  const z = $('zero');
  z.classList.remove('cheer', 'sad');
  void z.offsetWidth;
  if (mood === 'ok') z.classList.add('cheer');
  if (mood === 'sad') z.classList.add('sad');
}
export const chest = (v) => ($('zchest').textContent = v);
let toastT = 0;
export function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('show'), 2100);
}
export function burst(x, y, color = 'var(--unit)', n = 10) {
  for (let i = 0; i < n; i++) {
    const c = el('circle', { cx: x, cy: y, r: 3 + Math.random() * 4, fill: color }, fx),
      a = Math.random() * 6.28,
      d = 30 + Math.random() * 60;
    c.animate(
      [
        { transform: 'translate(0,0)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`, opacity: 0 },
      ],
      { duration: 560, easing: 'ease-out' },
    ).onfinish = () => c.remove();
  }
}
export function floatText(t, x, y, color = 'var(--ok)') {
  const e = text(t, x, y, 22, '', fx);
  e.style.fill = color;
  e.animate(
    [
      { transform: 'translateY(0)', opacity: 1 },
      { transform: 'translateY(-44px)', opacity: 0 },
    ],
    { duration: 1100 },
  ).onfinish = () => e.remove();
}
function stats() {
  $('mmoves').textContent = `gestes : ${G.moves}`;
  $('mmiss').textContent = `ratés : ${G.miss}`;
  $('hcombo').textContent = `×${G.combo}`;
  $('hcombo').style.visibility = G.combo >= 3 ? 'visible' : 'hidden';
}
/** A right gesture. */
export const good = () => {
  G.moves++;
  G.combo++;
  stats();
};
/** A wrong gesture: the message says what the board shows, never « faux ». */
export function bad(msg, quiet = false) {
  G.miss++;
  G.combo = 0;
  stats();
  toast(msg);
  zero(msg, null, 'sad');
  if (!quiet) SFX.bad();
  const b = $('board');
  b.classList.remove('shake');
  void b.offsetWidth;
  b.classList.add('shake');
}
/** Adds misses without a message (a cut too many, a slow answer). */
export const penalty = (n) => {
  G.miss += n;
  stats();
};

// —— the hint hand: after six seconds without a gesture it shows the move once ——
let hintT = 0;
const clearHint = () => {
  clearTimeout(hintT);
  if (hintG) hintG.innerHTML = '';
};
export function hint(from, to = null) {
  clearHint();
  hintT = setTimeout(() => {
    if (G.busy) return;
    const g = el('g', {}, hintG);
    el('circle', { r: 17, fill: 'none', stroke: '#fff', 'stroke-width': 4 }, g);
    text('☝', 0, 9, 26, '', g).style.fill = '#fff';
    const at = (p, s = 1) => ({ transform: `translate(${p[0]}px,${p[1]}px) scale(${s})` });
    g.animate(to ? [at(from), at(to)] : [at(from), at(from, 1.5), at(from)], {
      duration: 1300,
      iterations: 3,
      easing: 'ease-in-out',
    }).onfinish = () => (hintG.innerHTML = '');
  }, 6000);
}

// —— pieces and gestures ——
/** Makes a node follow the pointer. `end(point, moved)` decides what the drop does; a press without a move is a click. */
export function drag(node, { start, move, end }) {
  node.addEventListener('pointerdown', (e) => {
    if (G.busy) return;
    e.preventDefault();
    const s = pt(e);
    let moved = false;
    start?.(s);
    const mv = (ev) => {
      const q = pt(ev);
      if (Math.hypot(q.x - s.x, q.y - s.y) > 5) moved = true;
      move?.(q, q.x - s.x, q.y - s.y);
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', mv);
      window.removeEventListener('pointerup', up);
      end?.(pt(ev), moved);
    };
    window.addEventListener('pointermove', mv);
    window.addEventListener('pointerup', up);
  });
}
export const piece = (x, y, w, h, fill, cls = 'pc', parent) => {
  const g = el('g', { class: cls, transform: `translate(${x},${y})` }, parent);
  g.r = el('rect', { x: 2, y: 2, width: w - 4, height: h - 4, rx: 7, fill }, g);
  Object.assign(g, { px: x, py: y, pw: w, ph: h });
  return g;
};
export const KIND_NAME = { sq: 'x²', strip: 'x', unit: '1' };
/** The name a slab carries: + x (to lay, plain) or − x (to remove, hatched). */
export const nameOf = (p) => `${p.neg ? '−' : '+'} ${KIND_NAME[p.k]}`;
export const tagPiece = (p) => {
  if (!p.t) {
    p.t = text('', p.pw / 2, p.ph / 2 + 6, p.k === 'unit' ? 14 : 17, '', p);
    p.t.style.fill = '#fff';
  }
  p.t.textContent = nameOf(p);
  return p;
};
export const moveTo = (g, x, y) => {
  g.px = x;
  g.py = y;
  g.setAttribute('transform', `translate(${x},${y})`);
};
export const inside = (p, r, pad = 0) =>
  p.x > r.px - pad && p.x < r.px + r.pw + pad && p.y > r.py - pad && p.y < r.py + r.ph + pad;
export const dropIn = (g) =>
  g.r.animate(
    [
      { transform: 'translateY(-22px)', opacity: 0 },
      { transform: 'translateY(0)', opacity: 1 },
    ],
    { duration: 260, easing: 'ease-out' },
  );
export function popOut(g) {
  g.style.pointerEvents = 'none';
  g.gone = true;
  g.r.animate(
    [
      { transform: 'scale(1)', opacity: 1 },
      { transform: 'scale(1.25)', opacity: 1 },
      { transform: 'scale(.1)', opacity: 0 },
    ],
    { duration: 380 },
  ).onfinish = () => g.remove();
}
export function flipAnim(p, after) {
  p.r.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: 340 });
  setTimeout(after, 170);
}
export function button(label, x, y, w, onClick, fill = 'var(--ok)') {
  const g = el('g', { class: 'btn', transform: `translate(${x},${y})` });
  el('rect', { width: w, height: 52, rx: 16, fill }, g);
  text(label, w / 2, 33, 19, '', g).style.fill = '#06261a';
  g.addEventListener('click', () => !G.busy && onClick());
  return g;
}
/** The four side labels of a terrace x + a by x + b. */
export function sides(parent, ox, oy, a, b, x = X) {
  text('x', ox + x / 2, oy - 20, 22, '', parent);
  text(`+ ${a}`, ox + x + (a * U) / 2, oy - 20, 22, '', parent);
  text('x', ox - 28, oy + x / 2 + 8, 22, '', parent);
  text(`+ ${b}`, ox - 34, oy + x + (b * U) / 2 + 8, 22, '', parent);
  el(
    'path',
    {
      d: `M${ox} ${oy - 10}h${x}M${ox + x + 4} ${oy - 10}h${a * U - 4}M${ox - 10} ${oy}v${x}M${ox - 10} ${oy + x + 4}v${b * U - 4}`,
      stroke: 'var(--soft)',
      'stroke-width': 3,
      'stroke-linecap': 'round',
      fill: 'none',
    },
    parent,
  );
}
/** Where each slab of the finished terrace (x + a)(x + b) lies. */
export const terraceSlots = (ox, oy, a, b, x = X) => {
  const s = [{ k: 'sq', x: ox, y: oy, w: x, h: x }];
  for (let i = 0; i < a; i++) s.push({ k: 'strip', x: ox + x + i * U, y: oy, w: U, h: x });
  for (let j = 0; j < b; j++) s.push({ k: 'strip', x: ox, y: oy + x + j * U, w: x, h: U });
  for (let j = 0; j < b; j++)
    for (let i = 0; i < a; i++) s.push({ k: 'unit', x: ox + x + i * U, y: oy + x + j * U, w: U, h: U });
  return s;
};

// —— small drawings for the stories ——
/** The building site at the end of the day: sky, sun, a hut, a fence, the ground. Characters stand on y = 400. */
export function backdrop(parent) {
  const g = el('g', {}, parent);
  const d = el('defs', {}, g),
    lg = el('linearGradient', { id: 'sky', x1: 0, y1: 0, x2: 0, y2: 1 }, d);
  el('stop', { offset: 0, 'stop-color': '#1b2a5c' }, lg);
  el('stop', { offset: 0.7, 'stop-color': '#5a4a8a' }, lg);
  el('stop', { offset: 1, 'stop-color': '#e58a5a' }, lg);
  el('rect', { width: 960, height: 400, fill: 'url(#sky)' }, g);
  el('circle', { cx: 790, cy: 300, r: 60, fill: '#ffd27a', opacity: 0.9 }, g);
  [
    [60, 250, 150, 150],
    [230, 290, 90, 110],
    [620, 270, 120, 130],
  ].forEach(([x, y, w, h]) => el('rect', { x, y, width: w, height: h, fill: '#232c55', opacity: 0.75 }, g));
  el('path', { d: 'M40 250l95-60 95 60z', fill: '#1b2347', opacity: 0.8 }, g);
  for (let x = 0; x < 960; x += 48) el('rect', { x, y: 352, width: 8, height: 48, fill: '#3a4474' }, g);
  el('rect', { x: 0, y: 366, width: 960, height: 8, fill: '#3a4474' }, g);
  el('rect', { x: 0, y: 400, width: 960, height: 160, fill: '#2a3355' }, g);
  for (let x = -20; x < 960; x += 120) el('rect', { x, y: 430, width: 80, height: 6, rx: 3, fill: '#343f6b' }, g);
  return g;
}
export function person(parent, x, y, { shirt = '#e07a3f', hair = '#3b2a1a', skin = '#f1c9a5', s = 1 } = {}) {
  const g = el('g', { transform: `translate(${x},${y}) scale(${s})` }, parent);
  el('rect', { x: -34, y: 40, width: 68, height: 90, rx: 26, fill: shirt }, g);
  el('circle', { cx: 0, cy: 8, r: 30, fill: skin }, g);
  el('path', { d: 'M-31 4a31 31 0 0 1 62 0c-10-16-22-20-31-20s-21 4-31 20z', fill: hair }, g);
  el('circle', { cx: -10, cy: 10, r: 3.5, fill: '#1c2540' }, g);
  el('circle', { cx: 10, cy: 10, r: 3.5, fill: '#1c2540' }, g);
  el(
    'path',
    { d: 'M-8 22q8 7 16 0', stroke: '#1c2540', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round' },
    g,
  );
  return g;
}
export function zeroArt(parent, x, y, s = 1, chestText = '?') {
  const g = el('g', { transform: `translate(${x},${y}) scale(${s})` }, parent);
  el('line', { x1: 0, y1: -62, x2: 0, y2: -48, stroke: '#1c2540', 'stroke-width': 3 }, g);
  el('circle', { cx: 0, cy: -62, r: 5, fill: '#ffd34d' }, g);
  el(
    'rect',
    { x: -26, y: -50, width: 52, height: 32, rx: 14, fill: '#f3f6fb', stroke: '#1c2540', 'stroke-width': 3 },
    g,
  );
  el('rect', { x: -20, y: -44, width: 40, height: 20, rx: 8, fill: '#1c2540' }, g);
  el('rect', { x: -13, y: -39, width: 8, height: 10, rx: 4, fill: '#7dfcff' }, g);
  el('rect', { x: 5, y: -39, width: 8, height: 10, rx: 4, fill: '#7dfcff' }, g);
  el('ellipse', { cx: 0, cy: 6, rx: 28, ry: 25, fill: '#f3f6fb', stroke: '#1c2540', 'stroke-width': 3 }, g);
  el('path', { d: 'M-27 16h54', stroke: '#19b6c9', 'stroke-width': 6, 'stroke-linecap': 'round' }, g);
  el('rect', { x: -17, y: -10, width: 34, height: 24, rx: 5, fill: '#06202b' }, g);
  text(chestText, 0, 8, 18, '', g).style.fill = '#7dfcff';
  el('ellipse', { cx: 0, cy: 36, rx: 12, ry: 3, fill: '#19b6c9', opacity: 0.7 }, g);
  g.animate(
    [
      { transform: `translate(${x}px,${y}px) scale(${s})` },
      { transform: `translate(${x}px,${y - 8}px) scale(${s})` },
      { transform: `translate(${x}px,${y}px) scale(${s})` },
    ],
    { duration: 1800, iterations: Infinity, easing: 'ease-in-out' },
  );
  return g;
}

// ————————————————————————— the flow: map → step → rounds → reward —————————————————————————
const cur = () => G.lesson.steps[G.step];
const key = () => `chantier:${G.lesson.id}`;
function load() {
  try {
    Object.assign(G.save, JSON.parse(localStorage.getItem(key()) || '{}'));
  } catch {
    /* private mode: nothing is kept */
  }
  G.save.stars ||= {};
  G.save.gems ||= {};
}
function store() {
  try {
    localStorage.setItem(key(), JSON.stringify(G.save));
  } catch {
    /* nothing is kept */
  }
}
const starsOf = (s) => G.save.stars[s.id] || 0;
/** A round gives its own stars (a sprint's score) instead of the count of misses. */
export const setStars = (n) => (G.starOverride = n);
/** The « Démo » button and the automatic walk play the round's solution through the same handlers as the hand. */
export const setSolver = (fn) => (G.solver = fn);

function hud() {
  const steps = G.lesson.steps,
    keys = steps.filter((s) => s.key),
    gems = steps.filter((s) => s.bet);
  $('hstars').textContent = `★ ${steps.reduce((t, s) => t + starsOf(s), 0)} / ${steps.length * 3}`;
  $('hkeys').textContent = `🗝 ${keys.filter(starsOf).length} / ${keys.length}`;
  $('hgems').textContent = `💎 ${gems.filter((s) => G.save.gems[s.id]).length} / ${gems.length}`;
  $('keys').innerHTML = keys
    .map(
      (s) =>
        `<div class="key${starsOf(s) ? ' won' : ''}"><span>🗝</span><span>${starsOf(s) ? s.key.rule.replace(/\n/g, ' · ') : '???'}</span></div>`,
    )
    .join('');
  const play = G.view === 'play',
    s = cur();
  $('ltitle').textContent = play ? `${s.icon} ${s.name}` : `Leçon ${G.lesson.n} · ${G.lesson.title}`;
  $('pips').innerHTML =
    play && s.rounds.length > 1
      ? s.rounds.map((_, i) => `<i class="${i < G.round ? 'done' : i === G.round ? 'on' : ''}"></i>`).join('')
      : '';
  $('again').disabled = !play;
  $('demo').disabled = !play;
  $('next').disabled = !play || G.step === steps.length - 1 || !starsOf(s);
  stats();
}
function reset() {
  G.tk++;
  G.onLeave?.();
  G.onLeave = null;
  stage.innerHTML = '';
  fx.innerHTML = '';
  htmlL.innerHTML = '';
  clearHint();
  $('win').classList.remove('show');
  $('bet').classList.remove('show');
}

export function showMap() {
  G.view = 'map';
  G.busy = false;
  G.solver = null;
  reset();
  const L = G.lesson,
    n = L.steps.length;
  const P = L.steps.map((_, i) => [100 + (i * 760) / (n - 1), 320 + (i % 2 ? -62 : 46)]);
  el('path', {
    d: 'M' + P.map((p) => p.join(' ')).join(' L'),
    fill: 'none',
    stroke: 'var(--line)',
    'stroke-width': 10,
    'stroke-linecap': 'round',
    'stroke-dasharray': '2 22',
  });
  text(L.title, 480, 84, 32);
  text(L.tagline, 480, 120, 18, 'soft');
  L.steps.forEach((s, i) => {
    const g = el('g', { class: 'node', transform: `translate(${P[i][0]},${P[i][1]})` });
    el(
      'circle',
      {
        r: s.key ? 40 : 33,
        fill: starsOf(s) ? 'var(--strip)' : s.key ? 'var(--sq)' : 'var(--panel2)',
        stroke: 'var(--line)',
        'stroke-width': 5,
      },
      g,
    );
    text(s.icon, 0, 10, 28, '', g);
    text(s.name, 0, s.key ? 68 : 60, 16, '', g);
    text('★'.repeat(starsOf(s)) + '☆'.repeat(3 - starsOf(s)), 0, s.key ? 88 : 80, 15, '', g).style.fill = 'var(--unit)';
    g.addEventListener('click', () => startStep(i));
  });
  const all = L.steps.every(starsOf);
  if (all) text('Leçon terminée : toutes les étapes sont réussies ✔', 480, 478, 19).style.fill = 'var(--ok)';
  if (L.next) {
    const t = button(
      `Leçon suivante → ${L.next.title}`,
      160,
      500,
      640,
      () => (location.href = L.next.href),
      all ? 'var(--ok)' : 'var(--panel2)',
    ).querySelector('text');
    t.style.fill = all ? '#06261a' : 'var(--soft)';
    t.setAttribute('font-size', 17);
  }
  $('mtitle').textContent = 'Ce que tu sauras faire';
  $('mtext').innerHTML = `<ul>${L.goals.map((g) => `<li>${g}</li>`).join('')}</ul>`;
  $('mchips').innerHTML = '';
  line(L.world);
  zero(L.hello, '?');
  hud();
}

export function startStep(i) {
  Object.assign(G, {
    view: 'play',
    step: i,
    round: 0,
    moves: 0,
    miss: 0,
    combo: 0,
    bet: null,
    busy: true,
    starOverride: null,
  });
  const s = cur();
  reset();
  $('mtitle').textContent = s.key ? 'Une clé à forger' : s.name;
  $('mtext').textContent = s.text || '';
  $('mchips').innerHTML = (s.gesture || '')
    .split(' · ')
    .filter(Boolean)
    .map((g) => `<span>🖱 ${g}</span>`)
    .join('');
  hud();
  line('…');
  if (!s.bet) return startRound(0);
  zero('Avant de toucher au plateau : ton pari ?', '?');
  $('bq').textContent = s.bet.q;
  $('bopts').innerHTML = s.bet.o.map((o, k) => `<button class="big" data-bet="${k}">${o}</button>`).join('');
  document.querySelectorAll('[data-bet]').forEach(
    (b) =>
      (b.onclick = () => {
        G.bet = +b.dataset.bet;
        SFX.flip();
        startRound(0);
      }),
  );
  $('bet').classList.add('show');
}
export function startRound(r) {
  reset();
  G.round = r;
  G.busy = false;
  G.combo = 0;
  G.solver = null;
  G.starOverride = null;
  cur().rounds[r]();
  hud();
}

/** A round is solved. `quiet` rounds (a story, a page to read) go on without fireworks. */
export function done(msg, { quiet = false, chestText = '0' } = {}) {
  if (G.busy) return;
  G.busy = true;
  clearHint();
  if (msg) zero(msg, chestText, 'ok');
  if (!quiet) burst(480, 260, 'var(--ok)', 22);
  const s = cur(),
    last = G.round === s.rounds.length - 1,
    tk = G.tk;
  if (!last) {
    if (!quiet) {
      SFX.wave();
      toast(`Manche ${G.round + 1} sur ${s.rounds.length} réussie`);
    }
    return setTimeout(() => G.tk === tk && startRound(G.round + 1), quiet ? 250 : 1900);
  }
  const stars = G.starOverride ?? (G.miss === 0 ? 3 : G.miss <= 2 ? 2 : 1);
  G.save.stars[s.id] = Math.max(starsOf(s), stars);
  const betOk = s.bet && G.bet === s.bet.a;
  if (betOk) G.save.gems[s.id] = 1;
  store();
  hud();
  const lastStep = G.step === G.lesson.steps.length - 1;
  if (s.auto)
    return setTimeout(() => G.tk === tk && (lastStep ? showMap() : startStep(G.step + 1)), quiet ? 300 : 1500);
  $('wstars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
  $('wtitle').textContent = s.key ? `Clé gagnée : ${s.key.name}` : `${s.name} : réussi`;
  $('wkey').style.display = s.key ? '' : 'none';
  if (s.key) $('wrule').textContent = s.key.rule;
  $('wbet').textContent = !s.bet
    ? s.bravo || ''
    : betOk
      ? `Ton pari « ${s.bet.o[G.bet]} » était le bon : 💎 gemme gagnée.`
      : `Ton pari : « ${s.bet.o[G.bet]} ». Le plateau a montré « ${s.bet.o[s.bet.a]} ».`;
  $('wnext').style.display = lastStep ? 'none' : '';
  SFX.win();
  setTimeout(() => G.tk === tk && $('win').classList.add('show'), quiet ? 200 : 1400);
}

const ZERO_SVG = `<svg viewBox="0 0 84 104" width="76" height="94" aria-hidden="true">
  <line x1="42" y1="5" x2="42" y2="18" stroke="#1c2540" stroke-width="3"/><circle cx="42" cy="6" r="5" fill="#ffd34d"/>
  <g id="zhead"><rect x="16" y="16" width="52" height="32" rx="14" fill="#f3f6fb" stroke="#1c2540" stroke-width="3"/>
  <rect x="22" y="22" width="40" height="20" rx="8" fill="#1c2540"/>
  <rect class="eye" x="29" y="27" width="8" height="10" rx="4" fill="#7dfcff"/><rect class="eye" x="47" y="27" width="8" height="10" rx="4" fill="#7dfcff"/></g>
  <ellipse cx="42" cy="72" rx="28" ry="25" fill="#f3f6fb" stroke="#1c2540" stroke-width="3"/>
  <path d="M15 82h54" stroke="#19b6c9" stroke-width="6" stroke-linecap="round"/>
  <rect id="zscreen" x="25" y="56" width="34" height="24" rx="5" fill="#06202b"/>
  <text id="zchest" x="42" y="74" font-size="18" text-anchor="middle" style="fill:#7dfcff">?</text>
  <ellipse cx="42" cy="101" rx="12" ry="3" fill="#19b6c9" opacity=".7"/></svg>`;

/** Builds the screen and opens the lesson's map. */
export function mount(lesson) {
  G.lesson = lesson;
  document.title = `Leçon ${lesson.n} · ${lesson.title} — Le chantier des dalles`;
  document.body.innerHTML = `<div class="app">
  <div class="top">
    <a class="ghost" href="chantier.html">⌂ Unité</a><button class="ghost" id="map">☰ Carte</button>
    <h1 id="ltitle"></h1><div class="pips" id="pips"></div>
    <div class="hud"><span id="hcombo">×3</span><span id="hstars"></span><span id="hkeys"></span><span id="hgems"></span></div>
    <button class="ghost" id="snd">Son : oui</button><button class="ghost" id="theme">Clair / Sombre</button>
  </div>
  <div class="mid">
    <div class="board" id="board">
      <svg id="svg" viewBox="0 0 960 560" role="img" aria-label="Le plateau">
        <defs><pattern id="neg" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="12" height="12" fill="#e0524f"/><rect width="5" height="12" fill="#a82c2a"/></pattern></defs>
        <g id="stage"></g><g id="fx"></g><g id="hint" pointer-events="none"></g>
      </svg>
      <div id="html"></div>
      <div class="toast" id="toast"></div>
      <div class="over" id="bet"><div><h3 id="bq"></h3><p>Parie avant de jouer : un bon pari gagne une gemme 💎.</p><div id="bopts"></div></div></div>
      <div class="over" id="win"><div>
        <div class="stars" id="wstars"></div><h3 id="wtitle"></h3>
        <div id="wkey"><p>Nouvelle règle dans ton trousseau :</p><div class="rule" id="wrule"></div></div><p id="wbet"></p>
        <button class="big alt" id="wmap">☰ Carte</button><button class="big" id="wnext">Étape suivante →</button>
      </div></div>
    </div>
    <div class="side">
      <div class="zero" id="zero">${ZERO_SVG}<div><b>ZÉRO</b><span id="say"></span></div></div>
      <div class="card"><h2 id="mtitle"></h2><div id="mtext" class="mt"></div><div class="chips" id="mchips"></div>
        <div class="chips"><span id="mmoves"></span><span id="mmiss"></span></div><div class="keys" id="keys"></div></div>
    </div>
  </div>
  <div class="bottom">
    <button class="nav" id="again">↺ Recommencer la manche</button><div id="line"></div>
    <button class="nav demo" id="demo" title="Pour la relecture : joue la solution de la manche">Démo ▸</button>
    <button class="nav next" id="next">Étape suivante →</button>
  </div></div>`;
  svg = $('svg');
  stage = $('stage');
  fx = $('fx');
  hintG = $('hint');
  htmlL = $('html');
  $('board').addEventListener('pointerdown', clearHint, true);
  $('again').onclick = () => G.view === 'play' && startRound(G.round);
  $('next').onclick = $('wnext').onclick = () => startStep(G.step + 1);
  $('wmap').onclick = $('map').onclick = showMap;
  $('demo').onclick = async () => {
    if (G.busy || G.view !== 'play') return;
    if (G.solver) await G.solver();
    else done('Manche passée.', { quiet: true });
  };
  $('snd').onclick = () => {
    G.sound = !G.sound;
    $('snd').textContent = `Son : ${G.sound ? 'oui' : 'non'}`;
  };
  $('theme').onclick = () => {
    const r = document.documentElement;
    r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark';
  };
  document.documentElement.dataset.theme ||= 'dark';
  load();
  showMap();
  window.__chantier = {
    G,
    startStep,
    startRound,
    showMap,
    solve: async () => G.solver && G.solver(),
    reset: () => {
      localStorage.removeItem(key());
      G.save = { stars: {}, gems: {} };
      showMap();
    },
  };
}
