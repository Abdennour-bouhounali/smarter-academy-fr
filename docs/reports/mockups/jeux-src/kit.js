/* ============================================================================================================
   THE KIT — what every chapter's game shares: Zéro's voice, the hanging sign, sound, the road's bookkeeping
   (stops and question stretches at FIXED places), sheets of paper, rewards, the map, « Démo ▸ », the checks.
   A chapter (the object CH, defined after this script) brings its world, its way of moving and its machines.
   ============================================================================================================ */
'use strict';
const $ = (id) => document.getElementById(id);
const el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
};
const plain = (s) =>
  s
    .replace(/\\q?quad/g, '  ')
    .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    .replace(/\\times/g, '×')
    .replace(/\\div/g, '÷')
    .replace(/\\mapsto/g, '↦')
    .replace(/\\approx/g, '≈')
    .replace(/\\neq/g, '≠')
    .replace(/\\leq?/g, '≤')
    .replace(/\\geq?/g, '≥')
    .replace(/\\text\{([^{}]*)\}/g, '$1')
    .replace(/\\%/g, '%')
    .replace(/\\[,;! ]/g, ' ')
    .replace(/\\[a-zA-Z]+/g, '')
    .replace(/[{}]/g, '');
const tex = (s) => (window.katex ? katex.renderToString(String(s), { throwOnError: false }) : plain(String(s)));
/** A sentence: `$…$` is typeset, `*…*` is the word to notice. */
const mt = (t) =>
  String(t)
    .replace(/\$([^$]+)\$/g, (_, m) => tex(m))
    .replace(/\*([^*]+)\*/g, '<em>$1</em>');
const rnd = (n, p = 3) => Math.round(n * 10 ** p) / 10 ** p;
/** A number for KaTeX, the French way: a comma, thin spaces by thousands. */
const plainNum = (n) => {
  const s = Math.abs(rnd(n, 12)).toFixed(12);
  return s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s;
};
const num = (n) => {
  const [a, b] = plainNum(n).split('.');
  return (
    (n < 0 ? '-' : '') + a.replace(/\B(?=(\d{3})+$)/g, '\\,') + (b ? '{,}' + b.replace(/(\d{3})(?=\d)/g, '$1\\,') : '')
  );
};
const numT = (n) => (n < 0 ? '-' : '') + plainNum(n).replace('.', ',');
const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const until = async (f, ms = 60000) => {
  const t = Date.now();
  while (!f() && Date.now() - t < ms) await wait(60);
};

const G = {
  s: 0,
  mode: 'move',
  stops: [],
  stretches: [],
  cur: null,
  live: null,
  keys: {},
  tap: {},
  lesson: -1,
  lkeys: [],
  lmiss: 0,
  stars: 0,
  gems: 0,
  miss: 0,
  sound: true,
  auto: false,
  demo: null,
  demoing: false,
  over: false,
  k: 1,
  W: 1366,
  camx: 0,
  camy: 0,
  pre: [],
  woke: false,
  onKey: null,
  onEnter: null,
};

/* —— sound: a small music engine (melody, pad, bass, soft drums, echo), effects with envelopes, and the sound of moving.
   Everything goes through OUT, so « Son : non » is one gain at zero. Awake at the first key or click. —— */
let AC = null, OUT = null, MUS = null, ECHO = null, NOISE = null, MOVE = null, beat = 0, nextT = 0;
function wake() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)(); G.woke = true;
    OUT = AC.createGain(); OUT.gain.value = G.sound ? 1 : 0;
    const comp = AC.createDynamicsCompressor(); OUT.connect(comp); comp.connect(AC.destination);
    ECHO = AC.createDelay(1); ECHO.delayTime.value = 0.27;
    const fb = AC.createGain(), wet = AC.createGain(); fb.gain.value = 0.34; wet.gain.value = 0.4; ECHO.connect(fb); fb.connect(ECHO); ECHO.connect(wet); wet.connect(OUT);
    MUS = AC.createGain(); MUS.gain.value = 0.55;
    const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2800; MUS.connect(lp); lp.connect(OUT); lp.connect(ECHO);
    const len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    NOISE = buf;
    // the sound of moving: filtered noise whose level follows Zéro (a jet, a scooter, the wind, steps)
    const M = CH.moveSound || { type: 'lowpass', f: 400, v: 0.05 }, src = AC.createBufferSource(), f = AC.createBiquadFilter();
    src.buffer = buf; src.loop = true; f.type = M.type; f.frequency.value = M.f; f.Q.value = M.q || 0.8;
    MOVE = AC.createGain(); MOVE.gain.value = 0; MOVE.max = M.v; src.connect(f); f.connect(MOVE); MOVE.connect(OUT); src.start();
    nextT = AC.currentTime + 0.12; setInterval(sched, 60);
  } catch { /* no sound here */ }
}
window.addEventListener('keydown', wake, true); window.addEventListener('pointerdown', wake, true);
/** One note: { f, f2 (glide to), d, type, v, a (attack), delay, at, pan, echo, bus }. */
function tone(o) {
  if (!AC || !o.f) return;
  try {
    const t = (o.at || AC.currentTime) + (o.delay || 0), d = o.d || 0.15, osc = AC.createOscillator(), g = AC.createGain();
    osc.type = o.type || 'sine'; osc.frequency.setValueAtTime(o.f, t); if (o.f2) osc.frequency.exponentialRampToValueAtTime(o.f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.06, t + (o.a || 0.008)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    let out = g; if (o.pan && AC.createStereoPanner) { const p = AC.createStereoPanner(); p.pan.value = o.pan; g.connect(p); out = p; }
    osc.connect(g); out.connect(o.bus || OUT); if (o.echo) out.connect(ECHO); osc.start(t); osc.stop(t + d + 0.05);
  } catch { /* nothing */ }
}
/** A breath of filtered noise: { f, f2, q, type, d, v, a, delay, at, bus }. */
function noise(o) {
  if (!AC) return;
  try {
    const t = (o.at || AC.currentTime) + (o.delay || 0), d = o.d || 0.1, src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    src.buffer = NOISE; f.type = o.type || 'bandpass'; f.frequency.setValueAtTime(o.f || 2000, t); if (o.f2) f.frequency.exponentialRampToValueAtTime(o.f2, t + d); f.Q.value = o.q || 1;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.v || 0.05, t + (o.a || 0.005)); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(f); f.connect(g); g.connect(o.bus || OUT); src.start(t, Math.random()); src.stop(t + d + 0.05);
  } catch { /* nothing */ }
}
const beep = (f, d = 0.09, type = 'sine', v = 0.05) => tone({ f, d, type, v });
/** The tune, scheduled a little ahead: the chapter's melody, a pad and a bass on its bar notes, soft drums on the road (none at a machine). */
function sched() {
  if (!AC || document.body.classList.contains('doc')) return;
  const spb = (CH.tempo || 440) / 2000, m = CH.music;
  while (nextT < AC.currentTime + 0.2) {
    const i = beat++, n = m[Math.floor(i / 2) % m.length], root = m[(Math.floor(i / 8) * 4) % m.length] / 2, road = G.mode === 'move' && !G.over;
    if (i % 2 === 0 && i % 16 !== 14) tone({ f: n, d: spb * 1.9, type: CH.lead || 'triangle', v: 0.034, a: 0.012, at: nextT, bus: MUS });
    if (i % 16 === 7 || i % 16 === 13) tone({ f: n * 2, d: spb * 0.9, type: 'sine', v: 0.014, at: nextT, bus: MUS });
    if (i % 8 === 0) { [1, 1.5, 2].forEach((k) => tone({ f: root * k, d: spb * 7.7, type: 'sine', v: 0.02, a: 0.3, at: nextT, bus: MUS })); tone({ f: root / 2, d: spb * 3, type: 'triangle', v: 0.05, at: nextT, bus: MUS }); }
    if (i % 8 === 4 || i % 8 === 6) tone({ f: (root / 2) * (i % 8 === 4 ? 1.5 : 1), d: spb * 1.6, type: 'triangle', v: 0.032, at: nextT, bus: MUS });
    if (road) {
      if (i % 4 === 0) tone({ f: 120, f2: 46, d: 0.16, v: 0.075, at: nextT, bus: MUS });
      if (i % 2 === 1) noise({ f: 7500, q: 2, d: 0.04, v: 0.011, at: nextT, bus: MUS });
      if (i % 8 === 4) noise({ f: 1900, q: 0.8, d: 0.12, v: 0.022, at: nextT, bus: MUS });
    }
    nextT += spb;
  }
}
const SFX = {
  good: () => { tone({ f: 784, d: 0.26, type: 'triangle', v: 0.075, echo: 1 }); tone({ f: 1175, d: 0.36, v: 0.06, delay: 0.09, echo: 1 }); tone({ f: 1568, d: 0.42, v: 0.03, delay: 0.18, echo: 1 }); },
  bad: () => { tone({ f: 233, f2: 139, d: 0.34, v: 0.09 }); tone({ f: 117, f2: 70, d: 0.34, type: 'triangle', v: 0.06 }); noise({ f: 300, type: 'lowpass', d: 0.14, v: 0.035 }); },
  gem: () => [1, 1.26, 1.5].forEach((k, i) => tone({ f: 1568 * k, d: 0.24, v: 0.04, delay: i * 0.05, pan: (i - 1) * 0.6, echo: 1 })),
  key: () => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ f, d: 0.32, type: 'triangle', v: 0.06, delay: i * 0.08, echo: 1 })); noise({ f: 6000, f2: 9500, d: 0.5, v: 0.02, delay: 0.3 }); },
  win: () => { [523, 659, 784, 1047].forEach((f, i) => tone({ f, d: 0.22, type: 'triangle', v: 0.07, delay: i * 0.11 })); [523, 659, 784, 1047].forEach((f) => tone({ f, d: 1.5, v: 0.035, a: 0.05, delay: 0.5, echo: 1 })); },
  step: () => { noise({ f: 1500, d: 0.05, v: 0.03 }); tone({ f: 420, f2: 540, d: 0.06, v: 0.03 }); },
  tick: () => { tone({ f: 1250, d: 0.035, type: 'square', v: 0.014 }); tone({ f: 830, d: 0.05, v: 0.03 }); },
  whoosh: () => noise({ f: 380, f2: 2600, d: 0.36, v: 0.045, q: 0.7 }),
  pop: () => tone({ f: 300, f2: 920, d: 0.09, v: 0.04 }),
};

/* —— small joys: sparks where something good happened, a bump on the counter that changed —— */
function burst(at, n = 12, cols = ['#f2b84b', '#2fae6b', '#5fd3f3', '#ffffff', '#e0524f']) {
  if (!at) return; const st = $('stage').getBoundingClientRect(), r = at.getBoundingClientRect(); if (!r.width && !r.height) return;
  const x = (r.left + r.width / 2 - st.left) / G.k, y = (r.top + r.height / 2 - st.top) / G.k;
  for (let i = 0; i < n; i++) {
    const p = el('i', 'spark'), a = Math.random() * 6.283, d = 46 + Math.random() * 90;
    p.style.cssText = `left:${x}px;top:${y}px;--dx:${(Math.cos(a) * d).toFixed(0)}px;--dy:${(Math.sin(a) * d - 34).toFixed(0)}px;background:${cols[i % cols.length]};animation-delay:${(Math.random() * 0.08).toFixed(2)}s`;
    $('stage').appendChild(p); setTimeout(() => p.remove(), 1000);
  }
}
function bump(id) { const c = $(id).parentNode; c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }

/* —— Zéro speaks, his chest shows the number in play, the sign carries the formula —— */
function say(t, mood) {
  const T = $('sayT');
  T.innerHTML = mt(t);
  T.classList.remove('in');
  void T.offsetWidth;
  T.classList.add('in');
  $('face').setAttribute('class', mood || '');
  const z = $('zeroB');
  if (z) z.setAttribute('class', mood || '');
  if (mood)
    setTimeout(() => {
      $('face').setAttribute('class', '');
      if (z) z.setAttribute('class', '');
    }, 900);
}
function chest(t) {
  t = String(t);
  for (const id of ['chest', 'chestW']) {
    const e = $(id);
    if (e) {
      e.textContent = t;
      e.setAttribute('font-size', t.length > 3 ? 12 : t.length > 2 ? 13 : 16);
    }
  }
}
function sign(cap, eq) {
  const b = $('signBox');
  if ($('signCap').textContent === cap && b.dataset.eq === eq) return;
  $('signCap').textContent = cap;
  $('signEq').innerHTML = eq;
  b.dataset.eq = eq;
  b.classList.remove('chg');
  void b.offsetWidth;
  b.classList.add('chg');
}
const signDefault = () => sign(CH.title, G.lesson >= 0 ? CH.lessons[G.lesson].title : CH.motto);
function hud() {
  $('hKeys').textContent = G.lesson >= 0 ? G.lkeys[G.lesson] || 0 : 0;
  $('hStars').textContent = G.stars;
  $('hGems').textContent = G.gems;
  $('hLesson').textContent = G.lesson >= 0 ? `Leçon ${G.lesson + 1} · ${CH.lessons[G.lesson].short}` : CH.title;
}
function miss(msg) {
  G.miss++;
  hud();
  SFX.bad();
  say(msg, 'sad');
  const s = $('say');
  s.classList.remove('shake');
  void s.offsetWidth;
  s.classList.add('shake');
}
function floatUp(txt) {
  const f = el('div', 'float', txt);
  $('stage').appendChild(f);
  setTimeout(() => f.remove(), 1150);
}
function key() {
  G.lkeys[G.lesson] = (G.lkeys[G.lesson] || 0) + 1;
  hud();
  SFX.key();
  floatUp('🗝 une clé !');
  bump('hKeys');
  burst($('hKeys').parentNode, 18);
}
function gem(n = 1) {
  G.gems += n;
  hud();
  SFX.gem();
  floatUp(`+${n} 💎`);
  bump('hGems');
}

/* —— coordinates and dragging —— */
const spt = (e, box = $('stage')) => {
  const r = box.getBoundingClientRect();
  return { x: (e.clientX - r.left) / G.k, y: (e.clientY - r.top) / G.k };
};
/** A ghost follows the pointer; `drop(el, elementUnderThePointer)` decides. */
function drag(node, drop) {
  node.style.touchAction = 'none';
  node.style.cursor = 'grab';
  node.onpointerdown = (e) => {
    if (node.classList.contains('used') || G.demoing) return;
    e.preventDefault();
    const g = node.cloneNode(true);
    g.classList.add('ghost');
    g.classList.remove('pop');
    g.style.left = g.style.top = '';
    $('stage').appendChild(g);
    const at = (ev) => {
      const p = spt(ev);
      g.style.left = p.x + 'px';
      g.style.top = p.y + 'px';
    };
    const under = (ev) => {
      g.style.display = 'none';
      const t = document.elementFromPoint(ev.clientX, ev.clientY);
      g.style.display = '';
      return t;
    };
    at(e);
    node.style.opacity = 0.3;
    const move = (ev) => {
      at(ev);
      document.querySelectorAll('.hot').forEach((z) => z.classList.remove('hot'));
      under(ev)?.closest?.('[data-drop]')?.classList.add('hot');
    };
    const up = (ev) => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      const t = under(ev);
      g.remove();
      node.style.opacity = '';
      document.querySelectorAll('.hot').forEach((z) => z.classList.remove('hot'));
      drop(node, t);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
}
/** A handle that slides: `on(point in the machine's box)` while the pointer is down. */
function slide(node, on, end) {
  node.style.touchAction = 'none';
  node.onpointerdown = (e) => {
    if (G.demoing) return;
    e.preventDefault();
    on(spt(e, $('mach')));
    const move = (ev) => on(spt(ev, $('mach')));
    const up = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      end?.();
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
  };
}

/* —— the machine layer and the sheets —— */
let machTok = 0;
function machOn(html) {
  machTok++;
  SFX.whoosh();
  const m = $('mach');
  m.innerHTML = html;
  requestAnimationFrame(() => m.classList.add('on'));
  return m;
}
function machOff() {
  const t = ++machTok,
    m = $('mach');
  m.classList.remove('on');
  setTimeout(() => {
    if (t === machTok) m.innerHTML = '';
  }, 520);
}
function openSheet(html) {
  const s = $('sheet');
  if (!s.classList.contains('on')) SFX.whoosh();
  s.innerHTML = html;
  s.classList.add('on');
  return s;
}
function closeSheet() {
  $('sheet').classList.remove('on');
  G.onEnter = null;
}

/** The written moment: the answer that counts, in paper format, on a sheet laid over the world. */
function written(o, done) {
  openSheet(`<h3>Sur ta copie — la réponse qui compte</h3><p>${mt(o.statement)}</p>
    <div class="wline box">${tex(o.pre)} <input id="wIn" inputmode="decimal" maxlength="9" autocomplete="off"> ${o.unit ? mt(o.unit) : ''}</div>
    <button class="btn go" id="wGo">Je rends ma copie</button>`);
  say(o.ask || 'Ici, tu écris. C’est cette réponse qui compte pour tes savoir-faire.');
  let tries = 0,
    over = false;
  const go = () => {
    if (over) return;
    const v = $('wIn').value.trim().replace(',', '.').replace(/\s/g, '');
    if (v === '') return;
    if (Number(v) === o.answer) {
      over = true;
      $('wIn').className = 'ok';
      SFX.win();
      G.stars += tries ? 1 : 2;
      hud();
      say(o.good, 'happy');
      setTimeout(() => {
        closeSheet();
        done();
      }, 1500);
    } else {
      tries++;
      $('wIn').className = 'ko';
      miss(o.hint);
    }
  };
  $('wGo').onclick = go;
  G.onEnter = go;
  setTimeout(() => $('wIn')?.focus(), 120);
  G.demo = async () => {
    $('wIn').value = numT(o.answer);
    await wait(450);
    go();
    await wait(1700);
  };
}

/* —— the road: stops (a machine, a card) and question stretches, every one at a FIXED place —— */
function addStop(at, name, enter) {
  G.stops.push({ at, name, enter, done: false });
}
const nextStop = () => G.stops.find((x) => !x.done);
function advance(ds) {
  if (G.mode !== 'move' || G.over) return;
  const n = nextStop(),
    s = G.s + ds;
  if (n && s >= n.at) {
    G.s = n.at;
    stretchTick();
    openStop(n);
    return;
  }
  G.s = s;
  stretchTick();
}
function openStop(n) {
  G.mode = 'busy';
  G.cur = n;
  G.keys = {};
  G.tap = {};
  G.auto = false;
  n.enter(() => {
    n.done = true;
    G.cur = null;
    G.mode = 'move';
    G.demo = null;
    G.onKey = null;
    signDefault();
    hud();
  });
}
/** A stretch: { kind:'pre'|'vol', cap, at0, end, q:{ t, a:[tex…], ok, skill, no } } + what the chapter needs to place its choices. */
function addStretch(o) {
  G.stretches.push(Object.assign({ shown: false, closed: false, answered: false, els: [] }, o));
}
function stretchTick() {
  for (const st of G.stretches) {
    if (!st.shown && G.s >= st.at0) {
      st.shown = true;
      st.order = shuffle(st.q.a.map((_, i) => i));
      G.live = st; // dealt anew at every showing
      sign(st.cap, mt(st.q.t));
      CH.showChoices(st);
      SFX.pop();
      if (st.q.chest != null) chest(st.q.chest);
    } else if (st.shown && !st.closed && G.s >= st.end) {
      if (!st.answered) answer(st, null);
      st.closed = true;
      const els = st.els.concat(st.extra || []);
      els.forEach((e) => e && e.classList.add('out'));
      setTimeout(() => els.forEach((e) => e && e.remove()), 900);
      if (G.live === st) {
        G.live = null;
        signDefault();
      }
    }
  }
}
const rightSlot = (st) => st.order.indexOf(st.q.ok);
function answer(st, slot, force) {
  if (st.answered || st.closed) return;
  st.answered = true;
  const r = rightSlot(st),
    ok = force != null ? force : slot === r;
  if (slot != null) st.els[slot]?.classList.add(ok ? 'good' : 'bad');
  if (ok) {
    st.ok = true;
    gem();
    SFX.good();
    burst((slot != null && st.els[slot]) || $('zeroG'), 14);
    say(st.q.yes || 'Oui, c’est ça !', 'happy');
  } else {
    if (force == null) st.els[r]?.classList.add('right');
    G.miss++;
    SFX.bad();
    say(
      (slot == null && force == null ? 'Tu es passé à côté. ' : '') +
        (st.q.no || 'Regarde la bonne réponse : elle est entourée.'),
      'sad',
    );
  }
  if (st.kind === 'pre') G.pre.push({ skill: st.q.skill, ok });
  hud();
  CH.onAnswer?.(st, slot, ok, r);
}
/** A thing of the world written in HTML (so that KaTeX fits its own box), at a fixed world place. */
function thing(x, y, html, cls = '') {
  const t = el('div', 'thing ' + cls, html);
  t.style.left = x + 'px';
  t.style.top = y + 'px';
  $('things').appendChild(t);
  return t;
}
function cam(x, y) {
  G.camx = x;
  G.camy = y;
  $('cam').setAttribute('transform', `translate(${(-x).toFixed(1)} ${(-y).toFixed(1)})`);
  $('things').style.transform = `translate(${(-x).toFixed(1)}px,${(-y).toFixed(1)}px)`;
}

/* —— the cards of the road —— */
function preResult(done) {
  const n = G.pre.filter((p) => p.ok).length,
    weak = [...new Set(G.pre.filter((p) => !p.ok).map((p) => p.skill))];
  openSheet(`<h3>L’échauffement est derrière toi</h3><h2>${n} sur ${G.pre.length}</h2>
    ${
      weak.length
        ? `<p>À revoir avant la leçon :</p><ul>${weak.map((w) => `<li>${mt(w)}</li>`).join('')}</ul><p class="land">20 secondes de rappel (à construire) · 3 questions de plus (à construire)</p>`
        : '<p>Tout y est : tu as ce qu’il faut pour ce chapitre.</p>'
    }
    <div class="row"><button class="btn go arrow">En route →</button></div>`);
  say('Voilà ce que la route a montré. Rien ne compte encore : c’était pour te mettre en jambes.');
  document.querySelector('#sheet .go').onclick = () => {
    closeSheet();
    done();
  };
  G.demo = async () => {
    await wait(500);
    document.querySelector('#sheet.on .go')?.click();
  };
}
function lessonStart(i) {
  G.lesson = i;
  G.lmiss = G.miss;
  hud();
}
function lessonEnd(i, done) {
  const L = CH.lessons[i],
    m = G.miss - G.lmiss,
    st = m === 0 ? 3 : m <= 2 ? 2 : 1,
    k = G.lkeys[i] || 0;
  G.stars += st;
  hud();
  SFX.win();
  bump('hStars');
  setTimeout(() => burst(document.querySelector('#sheet .stars'), 22), 350);
  openSheet(`<h3>Leçon ${i + 1} — terminée</h3><h2>${L.title}</h2><div class="stars">${'★'.repeat(st)}${'☆'.repeat(3 - st)}</div>
    <ul>${L.learnt.map((t) => `<li>${mt(t)}</li>`).join('')}</ul>
    <p>🗝 ${k} clé${k > 1 ? 's' : ''} sur 3${k < 3 ? ' — les autres niveaux de cette machine restent à construire' : ''}.</p>
    <p><span class="land">📄 Défi brevet — ${CH.places.brevet}</span> <span class="land">📘 Fiche de révision — ${CH.places.revision}</span></p>
    <div class="row"><button class="btn go arrow">En route →</button></div>`);
  say(L.bye || 'Une leçon de plus. La route continue.', 'happy');
  document.querySelector('#sheet .go').onclick = () => {
    closeSheet();
    done();
  };
  G.demo = async () => {
    await wait(500);
    document.querySelector('#sheet.on .go')?.click();
  };
}
/** A lesson's stop: its machine, then its written moment, then its card. */
function lessonStop(at, i, run) {
  addStop(at, 'L' + i, (done) => {
    lessonStart(i);
    run(() => {
      machOff();
      const L = CH.lessons[i],
        fin = () => lessonEnd(i, done);
      setTimeout(() => (L.written ? written(L.written, fin) : fin()), 700);
    });
  });
}
function mapSvg() {
  const P = CH.plan,
    n = P.length,
    pt = CH.mapPt || ((i) => [50 + i * (620 / (n - 1)), 150 + (i % 2 ? -46 : 46)]);
  const pts = P.map((_, i) => pt(i, n)),
    cur = P.findIndex((p) => !G.stops.find((s) => s.name === p.stop)?.done);
  let s = `<path d="M${pts.map((p) => p.join(' ')).join('L')}" fill="none" stroke="#8d6a22" stroke-width="4" stroke-dasharray="3 11" stroke-linecap="round"/>`;
  P.forEach((p, i) => {
    const [x, y] = pts[i],
      done = cur < 0 || i < cur,
      big = p.k === 'les' || p.k === 'end';
    s += `<circle cx="${x}" cy="${y}" r="${big ? 17 : 9}" fill="${done ? '#f2b84b' : '#fff'}" stroke="#8d6a22" stroke-width="3"/>`;
    if (big)
      s += `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="16" font-weight="900" fill="#16203d">${p.k === 'end' ? '★' : p.i + 1}</text>`;
    if (p.n)
      s += `<text x="${x}" y="${y + (pt === CH.mapPt ? 0 : i % 2 ? -26 : 40)}" ${pt === CH.mapPt ? `dx="${p.dx || 28}" dy="${p.dy || 5}"` : 'text-anchor="middle"'} font-size="13" font-weight="700" fill="#16203d">${p.n}</text>`;
    if (i === cur) s += `<use href="#zero" x="${x - 16}" y="${y - 62}" width="32" height="44"/>`;
  });
  return `<svg viewBox="0 0 720 ${CH.mapH || 300}" style="width:100%;display:block">${CH.mapBack || ''}${s}</svg>`;
}
function showMap() {
  if (G.mode !== 'move') return say('La carte s’ouvre sur la route, entre deux étapes.');
  G.mode = 'busy';
  const k = G.lkeys.reduce((a, b) => a + (b || 0), 0);
  openSheet(`<h3>La carte du chapitre</h3><h2>${CH.title}</h2>${mapSvg()}
    <div class="row"><span class="land">🗝 ${k} / ${CH.lessons.length * 3}</span><span class="land">★ ${G.stars}</span><span class="land">💎 ${G.gems}</span>
    <span class="grow"></span><button class="btn go arrow">Fermer →</button></div>`);
  const close = () => {
    closeSheet();
    G.mode = 'move';
    G.demo = null;
  };
  document.querySelector('#sheet .go').onclick = close;
  G.demo = async () => {
    await wait(400);
    close();
  };
}
function finish() {
  G.over = true;
  SFX.win();
  const k = G.lkeys.reduce((a, b) => a + (b || 0), 0);
  openSheet(`<h3>Le chapitre est traversé</h3><h2>${CH.title}</h2>${mapSvg()}
    <p>🗝 ${k} clé${k > 1 ? 's' : ''} · ★ ${G.stars} · 💎 ${G.gems} · ${G.miss} raté${G.miss > 1 ? 's' : ''}.</p>
    <div class="row"><button class="btn" onclick="location.reload()">Rejouer</button><button class="btn quiet" onclick="$('hDoc').click()">Comment ça marche</button></div>`);
  say(CH.bye, 'happy');
}
/** « Vers le brevet » in this world: the rapid revision of the chapter, on one sheet, then two quick questions. */
function versLeBrevet(done) {
  G.lesson = -1;
  hud();
  sign('Vers le brevet', 'La révision rapide du chapitre');
  const V = CH.vlb;
  let i = -1;
  const tiles = () =>
    `<div class="row">${V.tiles.map((t) => `<div class="tile"><b>${t.n}</b>${mt(t.rule)}<br><span class="trap">Piège : ${mt(t.trap)}</span></div>`).join('')}</div>`;
  const ask = () => {
    i++;
    if (i >= V.quiz.length) {
      openSheet(`<h3>Vers le brevet</h3><h2>Révision faite</h2>${tiles()}<p><span class="land">Puis : deux exercices résolus pas à pas, format brevet (à construire)</span></p>
        <div class="row"><button class="btn go arrow">Terminer →</button></div>`);
      document.querySelector('#sheet .go').onclick = () => {
        closeSheet();
        done();
      };
      G.demo = async () => {
        await wait(400);
        document.querySelector('#sheet.on .go')?.click();
      };
      return;
    }
    const q = V.quiz[i],
      ord = shuffle(q.a.map((_, j) => j));
    openSheet(`<h3>Vers le brevet — ${CH.places.vlb}</h3>${i === 0 ? tiles() : ''}<p>Question flash ${i + 1} / ${V.quiz.length} : ${mt(q.t)}</p>
      <div class="row">${ord.map((j) => `<button class="btn quiet opt box" data-j="${j}">${tex(q.a[j])}</button>`).join('')}</div>`);
    document.querySelectorAll('#sheet .opt').forEach(
      (b) =>
        (b.onclick = () => {
          if (+b.dataset.j === q.ok) {
            b.classList.add('ok');
            gem();
            say('Oui !', 'happy');
            setTimeout(ask, 800);
          } else {
            b.classList.add('ko');
            b.disabled = true;
            miss(q.no);
          }
        }),
    );
    G.demo = async () => {
      await wait(400);
      document.querySelector(`#sheet .opt[data-j="${q.ok}"]`)?.click();
      await wait(900);
    };
  };
  say('Tout en haut de la route : on ne réapprend pas, on *revoit vite*. Une règle, un piège, par leçon.');
  ask();
}

/* —— keys, pad, switches —— */
const KEY = { ArrowRight: 'right', ArrowLeft: 'left', ArrowUp: 'up', ArrowDown: 'down', ' ': 'up' };
const press = (k) => {
  if (!G.keys[k]) {
    G.keys[k] = true;
    G.tap[k] = true;
    G.onKey?.(k);
    if (k === 'right' && G.mode === 'busy') document.querySelector('#sheet.on .go.arrow')?.click();
  }
};
const tap = (k) => {
  const t = G.tap[k];
  G.tap[k] = false;
  return t;
};
window.addEventListener('keydown', (e) => {
  if (document.body.classList.contains('doc')) return;
  if (e.key === 'Enter') {
    if (G.onEnter) G.onEnter();
    else document.querySelector('#sheet.on .go')?.click();
    return;
  }
  if (e.target.tagName === 'INPUT') return;
  const k = KEY[e.key];
  if (!k) return;
  e.preventDefault();
  press(k);
});
window.addEventListener('keyup', (e) => {
  const k = KEY[e.key];
  if (k) G.keys[k] = false;
});
function setPad(list) {
  $('pad').innerHTML = list
    .map((k) => `<button data-k="${k}" aria-label="${k}">${{ left: '←', right: '→', up: '↑', down: '↓' }[k]}</button>`)
    .join('');
  $('say').style.right = 26 + list.length * 72 + 'px';
  document.querySelectorAll('#pad button').forEach((b) => {
    b.onpointerdown = () => press(b.dataset.k);
    b.onpointerup = b.onpointerleave = () => {
      G.keys[b.dataset.k] = false;
    };
  });
}
function fit() {
  const k = innerWidth / innerHeight >= 1366 / 768 ? innerHeight / 768 : innerWidth / 1366;
  G.k = k;
  G.W = Math.max(1366, Math.round(innerWidth / k));
  const st = $('stage');
  st.style.width = G.W + 'px';
  st.style.transform = `scale(${k})`;
  st.style.top = Math.max(0, (innerHeight - 768 * k) / 2) + 'px';
  $('world').setAttribute('viewBox', `0 0 ${G.W} 768`);
  CH.onFit?.();
}
function loop(step) {
  let last = performance.now(),
    s0 = G.s;
  const f = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    step(dt);
    // the sound of moving follows him
    if (MOVE) MOVE.gain.setTargetAtTime(G.mode === 'move' && Math.abs(G.s - s0) > 0.01 ? MOVE.max : 0, AC.currentTime, 0.09);
    s0 = G.s;
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
}

function renderFigs() {
  document.querySelectorAll('#doc figure[data-fig]').forEach((f) => {
    const F = CH.figs[f.dataset.fig];
    if (!F) return;
    const dots = (F.notes || [])
      .map(
        ([x, y], i) =>
          `<circle cx="${x}" cy="${y}" r="12" fill="#16203d"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="14" font-weight="900" fill="#fff">${i + 1}</text>`,
      )
      .join('');
    f.innerHTML = `<figcaption>${F.t}</figcaption><svg viewBox="0 0 ${F.w || 720} ${F.h}">${F.svg}${dots}</svg>${F.notes ? `<ol>${F.notes.map((n) => `<li>${mt(n[2])}</li>`).join('')}</ol>` : ''}`;
  });
  document.querySelectorAll('#doc [data-tex]').forEach((e) => {
    e.innerHTML = tex(e.dataset.tex);
  });
  document.querySelectorAll('#doc .m').forEach((e) => {
    e.innerHTML = mt(e.innerHTML);
  });
}

function boot() {
  $('hSound').onclick = () => {
    G.sound = !G.sound;
    $('hSound').textContent = `Son : ${G.sound ? 'oui' : 'non'}`;
    if (OUT) OUT.gain.setTargetAtTime(G.sound ? 1 : 0, AC.currentTime, 0.05);
  };
  $('hNight').onclick = () => {
    const n = $('stage').classList.toggle('night');
    $('hNight').textContent = n ? 'Jour' : 'Nuit';
  };
  $('hDoc').onclick = () => {
    document.body.classList.add('doc');
    scrollTo(0, 0);
  };
  document.querySelectorAll('#doc .back').forEach(
    (b) =>
      (b.onclick = () => {
        document.body.classList.remove('doc');
        fit();
      }),
  );
  $('hMap').onclick = showMap;
  $('hLab').onclick = () => {
    if (G.mode !== 'move') return say('Le labo s’ouvre sur la route, entre deux étapes.');
    G.mode = 'busy';
    CH.lab(() => {
      machOff();
      G.mode = 'move';
      G.demo = null;
      G.onKey = null;
      signDefault();
      say('Le labo ne garde rien : c’est ton atelier. La route t’attend.');
    });
  };
  $('hDemo').onclick = async () => {
    if (G.demoing || G.over) return;
    G.demoing = true;
    try {
      if (G.demo) await G.demo();
      else if (G.mode === 'move') {
        G.auto = true;
        await until(() => G.mode !== 'move' || G.over);
        G.auto = false;
      }
    } finally {
      G.demoing = false;
    }
  };
  window.addEventListener('resize', fit);
  setPad(CH.pad);
  CH.build();
  fit();
  hud();
  signDefault();
  renderFigs();
  say(CH.hello);
  loop(CH.frame);
}

/* —— what the walk measures (Playwright reads these) —— */
window.__game = {
  G,
  /** Every fixed thing of the road, by id → its place in the WORLD (the camera taken out). It must never change. */
  fixed() {
    const r0 = $('stage').getBoundingClientRect(),
      out = {};
    document.querySelectorAll('#things .thing, #cam [data-fixed]').forEach((e) => {
      if (!e.dataset.fid) e.dataset.fid = 'f' + (window.__fid = (window.__fid || 0) + 1);
      const r = e.getBoundingClientRect();
      if (!r.width) return;
      out[e.dataset.fid] = [
        Math.round((r.left + r.width / 2 - r0.left) / G.k + G.camx),
        Math.round((r.top + r.height / 2 - r0.top) / G.k + G.camy),
      ];
    });
    return out;
  },
  /** Formulas that leave their box. */
  overflow() {
    const bad = [];
    document.querySelectorAll('.box').forEach((b) => {
      const B = b.getBoundingClientRect();
      if (!B.width || getComputedStyle(b).opacity === '0') return;
      b.querySelectorAll('.katex, input, em').forEach((c) => {
        const r = c.getBoundingClientRect();
        if (r.width && (r.left < B.left - 1 || r.right > B.right + 1 || r.top < B.top - 1 || r.bottom > B.bottom + 1))
          bad.push((b.id || b.className) + ': ' + c.textContent.slice(0, 30));
      });
    });
    return bad;
  },
  /** Panels that lie over one another. */
  overlaps() {
    const ps = [...document.querySelectorAll('.panel')].filter((p) => {
      const r = p.getBoundingClientRect(),
        c = getComputedStyle(p);
      return (
        r.width > 2 &&
        r.height > 2 &&
        c.opacity !== '0' &&
        c.visibility !== 'hidden' &&
        (p.id !== 'sheet' || p.classList.contains('on')) &&
        (!p.closest('#mach') || $('mach').classList.contains('on'))
      );
    });
    const bad = [];
    for (let i = 0; i < ps.length; i++)
      for (let j = i + 1; j < ps.length; j++) {
        if (ps[i].contains(ps[j]) || ps[j].contains(ps[i])) continue;
        const a = ps[i].getBoundingClientRect(),
          b = ps[j].getBoundingClientRect();
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left),
          h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 3 && h > 3) bad.push(`${ps[i].id || ps[i].className} × ${ps[j].id || ps[j].className}`);
      }
    return bad;
  },
  /** Text under 12 px, anywhere on the stage. */
  small() {
    return [...document.querySelectorAll('#stage *')]
      .filter(
        (e) =>
          e.children.length === 0 &&
          e.textContent.trim() &&
          !e.closest('.katex') &&
          e.getBoundingClientRect().width &&
          parseFloat(getComputedStyle(e).fontSize) < 12,
      )
      .map((e) => e.textContent.trim().slice(0, 20));
  },
};
