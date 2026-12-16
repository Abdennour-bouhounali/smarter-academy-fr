/* Full-screen player. The scene is a canvas redrawn at every frame from the state; handles are real buttons laid over it (mouse, finger, keyboard). */
const $ = (s, r = document) => r.querySelector(s), R = String.raw, M = Math, PI = M.PI;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NA = '#0B2A6F', INK = '#0B1B3F', CY = '#8BE9F7', PE = '#A5B4FC', VI = '#5B6BE8', SUN = '#FFD25E', OR = '#F29F05', CO = '#F0705F', GR = '#12A57C', LI = '#DDD6FE';
const clamp = (v, a, b) => M.max(a, M.min(b, v)), mix = (a, b, t) => a + (b - a) * t, rad = (d) => d * PI / 180, hyp = M.hypot;
const smooth = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const fr = (v, d = 1) => String(+v.toFixed(d)).replace('.', ','), ft = (v, d = 1) => fr(v, d).replace(',', '{,}');
const cache = new Map(), tex = (s) => { s = String(s); if (!cache.has(s)) { if (cache.size > 900) cache.clear(); cache.set(s, katex.renderToString(s, { throwOnError: false })); } return cache.get(s); };
const nb = (s) => s.replace(/Est-ce que|va-t-il/g, '<span style="white-space:nowrap">$&</span>').replace(/ ([?:;!»])/g, ' $1').replace(/(\d) (m|cm|tours|carrés|carreaux|triangles)(?![a-zé])/g, '$1 $2').replace(/\$(.+?)\$/g, (_, t) => tex(t));

/* ── sound: real recordings (SOUNDS), with a small synthesiser behind them in case one cannot be read ── */
const snd = (() => { let a, out, on = true; const buf = {}, loops = {};
  const ready = async () => { for (const [n, b] of Object.entries(SOUNDS)) { try { buf[n] = await a.decodeAudioData(Uint8Array.from(atob(b), (q) => q.charCodeAt(0)).buffer); } catch { /* the synthesiser answers instead */ } } };
  const go = () => { if (!on) return null; if (!a) { a = new (window.AudioContext || window.webkitAudioContext)(); out = a.createDynamicsCompressor(); out.threshold.value = -14; out.connect(a.destination); ready(); } if (a.state === 'suspended') a.resume(); return a; };
  const fx = (n, v = .5, r = 1, at = 0) => { const x = go(); if (!x) return true; if (!buf[n]) return false; const s = x.createBufferSource(), g = x.createGain(); s.buffer = buf[n]; s.playbackRate.value = r; g.gain.value = v; s.connect(g).connect(out); s.start(x.currentTime + at); snd.log.push([n, +v.toFixed(2)]); return true; };
  /* a sound that lasts as long as its cause: the level is given again at every frame */
  const loop = (n, v) => { let l = loops[n]; if (!l) { if (!on || !a || v <= 0 || !buf[n]) return; const s = a.createBufferSource(), g = a.createGain(); s.buffer = buf[n]; s.loop = true; g.gain.value = 0; s.connect(g).connect(out); s.start(); l = loops[n] = { s, g, v: 0 }; } const to = on ? v : 0; if (M.abs(to - l.v) > .004) { l.v = to; l.g.gain.setTargetAtTime(to, a.currentTime, to > 0 ? .12 : .2); } };
  const tone = (f, d = .15, type = 'triangle', g = .12, at = 0, f2) => { const x = go(); if (!x) return; const o = x.createOscillator(), v = x.createGain(), t = x.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v).connect(out); o.start(t); o.stop(t + d); };
  const noise = (d, f, g, rough) => { const x = go(); if (!x) return; const b = x.createBuffer(1, x.sampleRate * d, x.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = (M.random() * 2 - 1) * (1 - i / q.length) * (rough ? (M.sin(i / 90) > -.3 ? 1 : .15) : 1); const s = x.createBufferSource(), l = x.createBiquadFilter(), v = x.createGain(); s.buffer = b; l.type = 'bandpass'; l.frequency.value = f; v.gain.value = g; s.connect(l).connect(v).connect(out); s.start(); };
  return { log: [], fx, loop, toggle: () => { on = !on; if (!on) Object.keys(loops).forEach((n) => loop(n, 0)); return on; }, ctx: go,
    note: (f, at = 0) => fx('note', .5, f * 2 / 1046.7, at) || tone(f, .35, 'triangle', .14, at), tick: (p = 0) => fx('tap', .3, .85 + p * .4) || tone(620 + p * 500, .04, 'sine', .07), pop: (n = 0) => fx('press', .5, 1 + n * .04) || tone(320 * 1.06 ** n, .12, 'sine', .14, 0, 640 * 1.06 ** n),
    rip: () => fx('snip', .8) || noise(.38, 2600, .9, true), chop: () => { fx('snip', .8, .8) || noise(.12, 900, .8); }, snap: () => fx('place', .8) || tone(540, .09, 'triangle', .16), thud: () => fx('hit', .8) || noise(.12, 300, .5),
    win: (at = 0) => fx('great', .5, 1, at) || [523, 659, 784, 1047].forEach((f, i) => tone(f, .5, 'triangle', .12, at + i * .085)), no: () => fx('wrong', .6) || tone(230, .28, 'triangle', .14, 0, 150) }; })();

/* ── Zéro's voice: one recorded clip per sentence on screen (CLIPS: sentence → sound). Only the visitor's own gesture cuts it. ── */
const voice = (() => { let el = null, on = true, last = ''; const log = [];
  const stop = () => { if (el && !el.ended && !el.paused) { const o = el; let v = 1; const t = setInterval(() => { v -= .25; if (v <= 0) { clearInterval(t); o.pause(); } else o.volume = v; }, 18); } el = null; };
  return { log, stop, reset: () => { last = ''; }, busy: () => !!el && !el.ended && !el.paused, again: () => { const t = last; last = ''; voice.say(t); }, set: (v) => { on = v; if (!v) stop(); }, say: (t) => { if (!started || t === last) return; last = t; stop(); log.push([t, !!CLIPS[t]]); if (on && CLIPS[t]) { el = new Audio(CLIPS[t]); el.play().catch(() => {}); } } }; })();
let started = false;

/* ── stage ── */
const cv = $('canvas'), c = cv.getContext('2d'), hands = $('.hands'), labs = $('.labs');
let W, H, k, P, A, L, S, i = 0, done = false, idle = 0, clock = 0, held = null, shown = {}, parts = [], labels = [], answered = null;
function size() { const w = innerWidth, h = innerHeight, d = M.min(2, devicePixelRatio || 1); P = w / h < .85; k = P ? w / 520 : M.min(h / 700, w / 860); W = w / k; H = h / k; cv.width = w * d; cv.height = h * d; c.setTransform(d * k, 0, 0, d * k, 0, 0); const top = $('.top').getBoundingClientRect().bottom / k + 4, bot = $('.bot').getBoundingClientRect().top / k - 4; A = { x0: 20, x1: W - 20, y0: top, y1: bot, w: W - 40, h: bot - top, cx: W / 2, cy: (top + bot) / 2 }; shown.size = `${w}x${h}`; L?.resize?.(S); }
const path = (p, close) => { c.beginPath(); p.forEach((q, n) => (n ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); if (close) c.closePath(); };
const ink = (stroke, w = 3, dash) => { if (!stroke) return; c.strokeStyle = stroke; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
const poly = (p, fill, stroke = NA, w = 3, dash) => { path(p, true); if (fill) { c.fillStyle = fill; c.fill(); } ink(stroke, w, dash); };
const line = (x1, y1, x2, y2, col = NA, w = 3, dash) => { path([[x1, y1], [x2, y2]]); ink(col, w, dash); };
const circ = (x, y, r, fill, stroke = NA, w = 3, dash) => { c.beginPath(); c.arc(x, y, M.max(0, r), 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } ink(stroke, w, dash); };
const rect = (x, y, w, h, fill, stroke = NA, lw = 3, dash, r = 0) => { c.beginPath(); c.roundRect(x, y, w, h, r); if (fill) { c.fillStyle = fill; c.fill(); } ink(stroke, lw, dash); };
const at = (x, y, a, f, s = 1) => { c.save(); c.translate(x, y); c.rotate(a); if (s !== 1) c.scale(s, s); f(); c.restore(); };
const shade = (on) => { c.shadowColor = on ? 'rgba(11,27,63,.28)' : 'transparent'; c.shadowBlur = on ? 18 : 0; c.shadowOffsetY = on ? 10 : 0; };
const grad = (a, b, y0 = 0, y1 = H) => { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const back = (a, b) => { c.fillStyle = grad(a, b); c.fillRect(0, 0, W, H); };
const squares = (g = 34, col = 'rgba(91,107,232,.1)') => { c.beginPath(); for (let x = 0; x < W; x += g) { c.moveTo(x, 0); c.lineTo(x, H); } for (let y = 0; y < H; y += g) { c.moveTo(0, y); c.lineTo(W, y); } ink(col, 1.5); };
const lab = (x, y, t, o = {}) => labels.push([x, y, String(t), o.size || 25, o.col || NA, o.bg ? 'bg' : '']);
const ease = (o, key, to, rate, dt) => { if (calm) o[key] = to; else { o[key] += (to - o[key]) * (1 - M.exp(-rate * dt)); if (M.abs(to - o[key]) < .0008) o[key] = to; } return o[key]; };
const go = (o, key, to, sec, dt) => { o[key] = calm ? to : o[key] < to ? M.min(to, o[key] + dt / sec) : M.max(to, o[key] - dt / sec); return o[key]; };
const burst = (x, y, n = 26, cols = [CY, PE, SUN, CO, GR]) => { if (!calm) for (let j = 0; j < n; j++) { const a = M.random() * 7, v = 120 + M.random() * 360; parts.push({ x, y, vx: M.cos(a) * v, vy: M.sin(a) * v - 220, r: 4 + M.random() * 7, a, w: M.random() * 9 - 4, c: cols[j % cols.length], l: 1.3 }); } };
const ZI = Object.fromEntries(Object.entries(ZERO).map(([m, s]) => { const im = new Image(); im.src = 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', '<svg width="640" height="680" ')); return [m, im]; }));
/* Zéro standing at (x, ground), h = his real height on the scene */
const zero = (m, x, y, h, a = 0) => at(x, y, a, () => { const s = h / 155; if (ZI[m].complete && ZI[m].naturalWidth) c.drawImage(ZI[m], -80 * s, -163 * s, 160 * s, 170 * s); });

/* ── the words ── */
const val = (v) => (typeof v === 'function' ? v(S) : v), step = () => L.steps[i];
const put = (key, n, v) => { if (shown[key] !== v) { shown[key] = v; n.innerHTML = v; } };
const mark = (ok, say) => { answered = { ok, say }; ok ? snd.win() : snd.no(); if (ok) burst(A.cx, A.cy, 60); };
const clear = () => { answered = null; };
function words() {
  const st = step(), last = i === L.steps.length - 1;
  const line0 = answered ? answered.say : val(st.say); put('say', $('.say'), nb(line0)); voice.say(line0); $('.who').classList.toggle('talks', voice.busy());
  put('f', $('.f'), tex(val(st.f)));
  const mood = answered ? (answered.ok ? 'cheer' : 'think') : done ? 'cheer' : last ? 'think' : 'point'; if (shown.mood !== mood) { shown.mood = mood; $('.who').innerHTML = ZERO[mood]; }
  put('dots', $('.dots'), L.steps.map((_, n) => `<i class="${n <= i ? 'on' : ''}"></i>`).join(''));
  const ask = st.ask && !(answered?.ok);
  put('act', $('.act'), answered?.ok || (last && st.over?.(S)) ? '<button class="btn" data-do="again">Rejouer</button>' : ask ? `<span class="ask"><button data-do="less" aria-label="Moins">−</button><input inputmode="numeric" aria-label="Ta réponse" value="${S.v}"><button data-do="more" aria-label="Plus">+</button></span><button class="btn" data-do="check">${st.check}</button>` : st.check ? `<button class="btn" data-do="check">${st.check}</button>` : !last && done ? `<button class="btn pulse" data-do="next">${nb(val(st.go) || 'Suite')}</button>` : '');
}
function enter(n, focus) { i = n; done = false; idle = 0; answered = null; held = null; parts = []; shown.act = null; step().enter?.(S); words(); if (focus) $('.say').focus({ preventScroll: true }); }
function restart() { voice.reset?.(); S = L.start(); parts = []; size(); enter(0); }
const read = () => { const n = $('.ask input'); if (n) { const v = parseInt(n.value, 10); if (Number.isFinite(v)) S.v = clamp(v, step().ask.min, step().ask.max); n.value = S.v; } };
const bump = (d) => { read(); S.v = clamp(S.v + d, step().ask.min, step().ask.max); $('.ask input').value = S.v; clear(); S.shot = 0; snd.tick(d > 0 ? .4 : 0); };
let rep = null; const stop = () => { clearTimeout(rep); rep = null; };
$('.act').addEventListener('pointerdown', (e) => { const d = { less: -1, more: 1 }[e.target.dataset.do]; if (!d) return; bump(d); let w = 380; const f = () => { bump(d); w = M.max(35, w * .82); rep = setTimeout(f, w); }; rep = setTimeout(f, w); });
['pointerup', 'pointercancel', 'blur'].forEach((x) => addEventListener(x, stop));
$('.act').addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { read(); clear(); voice.stop(); step().run(S); } });
$('.act').addEventListener('input', () => { clear(); S.shot = 0; });
$('.act').addEventListener('click', (e) => { const d = e.target.dataset.do; if ((d === 'less' || d === 'more') && e.detail === 0) bump(d === 'more' ? 1 : -1); if (d === 'next') { snd.pop(4); enter(i + 1, true); } if (d === 'again') { snd.pop(); restart(); } if (d === 'check') { read(); clear(); voice.stop(); step().run(S); } });

/* ── the hands: each handle = { id, x, y, r, label, move(x, y, dx, dy), drop(), tap(), dot, hint: [dx, dy] } ── */
const dom = new Map(), list = () => (step().hands?.(S) || []).filter(Boolean);
const find = (id) => list().find((h) => h.id === id), world = (e) => [e.clientX / k, e.clientY / k];
function button(id) {
  const b = document.createElement('button'); b.className = 'h'; b.dataset.id = id; hands.append(b); dom.set(id, b);
  b.onpointerdown = (e) => { e.preventDefault(); b.focus({ preventScroll: true }); const h = find(id); if (!h) return; b.setPointerCapture(e.pointerId); const [x, y] = world(e); held = { id, ox: h.x - x, oy: h.y - y, x, y, far: 0 }; idle = 0; h.grab?.(x, y); };
  b.onpointermove = (e) => { if (held?.id !== id) return; const h = find(id); if (!h) { held = null; return; } const [x, y] = world(e), dx = x - held.x, dy = y - held.y; held.far += hyp(dx, dy); held.x = x; held.y = y; idle = 0; h.move?.(x + held.ox, y + held.oy, dx, dy, x, y); };
  b.onpointerup = b.onpointercancel = () => { if (held?.id !== id) return; const far = held.far; held = null; const h = find(id); if (!h) return; if (far < 8 && h.tap) h.tap(); else h.drop?.(far); };
  b.onkeydown = (e) => { const h = find(id); if (!h) return; const d = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (d && h.move) { e.preventDefault(); const q = h.by || 14; h.move(h.x + d[0] * q, h.y + d[1] * q, d[0] * q, d[1] * q, h.x, h.y); idle = 0; } if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); (h.tap || h.key || h.drop)?.(999); idle = 0; } };
  return b;
}
function sync() {
  const hs = list(), ids = new Set(hs.map((h) => h.id));
  for (const [id, b] of dom) if (!ids.has(id) && held?.id !== id) { b.remove(); dom.delete(id); }
  for (const h of hs) { const b = dom.get(h.id) || button(h.id), r = M.max(h.r || 26, 24 / k) * k; b.style.cssText = `left:${h.x * k - r}px;top:${h.y * k - r}px;width:${2 * r}px;height:${2 * r}px`; if (b.ariaLabel !== h.label) b.ariaLabel = h.label; b.classList.toggle('on', held?.id === h.id); if (h.dot) { const p = 1 + .18 * M.sin(clock * 4); if (held?.id !== h.id) circ(h.x, h.y, 27 * p, 'rgba(255,210,94,.45)', null); circ(h.x, h.y, held?.id === h.id ? 19 : 16, SUN, NA, 4); } }
  const g = !held && !done && idle > 1.6 && hs.find((h) => h.hint); if (g) { const u = (idle - 1.6) % 2.1 / 2.1, m = smooth(clamp(u * 1.5 - .2, 0, 1)), o = M.min(1, u * 6, (1 - u) * 5), x = g.x + g.hint[0] * m, y = g.y + g.hint[1] * m; c.globalAlpha = o * .9; at(x, y, 0, () => { circ(0, 0, 13, 'rgba(255,255,255,.9)', NA, 3); c.beginPath(); c.roundRect(-11, 0, 22, 46, 11); c.fillStyle = '#fff'; c.fill(); ink(NA, 3); c.beginPath(); c.roundRect(-7, 5, 14, 14, 7); c.fillStyle = LI; c.fill(); }); c.globalAlpha = 1; }
  labels.forEach(([x, y, t, s, col, bg], n) => { const e = labs.children[n] || labs.appendChild(document.createElement('span')); if (e.t !== t) { e.t = t; e.innerHTML = tex(t); } e.className = bg; e.style.cssText = `transform:translate(${(x * k).toFixed(1)}px,${(y * k).toFixed(1)}px) translate(-50%,-50%);font-size:${M.max(15, s * k).toFixed(1)}px;color:${col}`; });
  while (labs.children.length > labels.length) labs.lastChild.remove();
}
let before = 0;
function frame(t) {
  const dt = clamp((t - before) / 1000, 0, .04); before = t; clock += dt; idle += dt;
  if (shown.size !== `${innerWidth}x${innerHeight}`) size();
  labels = []; step().tick?.(S, dt); L.draw(S, dt);
  parts = parts.filter((p) => (p.l -= dt) > 0); for (const p of parts) { p.vy += 900 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; c.globalAlpha = M.min(1, p.l * 2); at(p.x, p.y, p.a, () => { c.fillStyle = p.c; c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); }); } c.globalAlpha = 1;
  if (!started) idle = 0; if (!done && step().done?.(S)) { done = true; idle = 0; }
  words(); sync(); requestAnimationFrame(frame);
}
function launch(all) {
  const open = () => { L?.leave?.(); const n = M.max(0, all.findIndex((l) => l.key === location.hash.slice(1))); L = all[n]; shown = {}; document.title = `${L.name} · Six règles au choix`; $('.pick').innerHTML = all.map((l, q) => `<a href="#${l.key}" ${q === n ? 'aria-current="page"' : ''} aria-label="${l.name}"><b>${q + 1}</b><span>${l.name}</span></a>`).join(''); restart(); };
  $('.mute').onclick = (e) => { const on = snd.toggle(); voice.set(on); e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? 'Son : oui' : 'Son : non'; };
  $('.start').onclick = () => { started = true; idle = 0; snd.pop(5); $('.cover').remove(); }; $('.who').onclick = () => voice.again(); $('.cover .z').innerHTML = ZERO.hello; addEventListener('hashchange', open); document.fonts.ready.then(() => { open(); requestAnimationFrame(frame); });
}
