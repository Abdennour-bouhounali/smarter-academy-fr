/**
 * The player of the site's scenes — Pythagoras, Thalès —, in the page or full screen (docs/architecture/VISITOR_SITE.md §3).
 * A scene gives its steps, its drawing and its hands; it is drawn again at every frame from its state; its handles are real buttons laid over the drawing, so a mouse, a finger and the keyboard
 * do the same things. Sound goes through `src/sound/service.js`. `play()` returns `stop()`, which takes everything down.
 */
import katex from 'katex';
import 'katex/dist/katex.min.css';
import {
  audioContext,
  bufferOf,
  fxBus,
  playSound,
  preload,
  say,
  setSoundPrefs,
  soundPrefs,
  soundUrl,
  stopVoice,
} from '../../../sound/service';

const { max, min, sin, cos, abs, exp, hypot: hyp, random } = Math;
const NAVY = '#0B2A6F';
const SUN = '#FFD25E';
const CONFETTI = ['#8BE9F7', '#A5B4FC', SUN, '#F0705F', '#12A57C'];
const clamp = (v, a, b) => max(a, min(b, v));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => {
  const u = clamp(t, 0, 1);
  return u * u * (3 - 2 * u);
};
const ft = (v, d = 1) => String(+v.toFixed(d)).replace('.', '{,}');

const cache = new Map();
const tex = (s) => {
  if (!cache.has(s)) {
    if (cache.size > 900) cache.clear();
    cache.set(s, katex.renderToString(s, { throwOnError: false }));
  }
  return cache.get(s);
};
/** A sentence of a scene's voice.js as HTML: French spaces, formulas in KaTeX, two groups that never break. */
const sentence = ({ say: spoken, screen = spoken }) =>
  screen
    .replace(/Est-ce que|va-t-il/g, '<span style="white-space:nowrap">$&</span>')
    .replace(/ :/g, ' :')
    .replace(/ ([?;!])/g, ' $1')
    .replace(/\$(.+?)\$/g, (_, t) => tex(t));

/** The platform's recordings (public/sounds, sources beside them). */
const FX = {
  snip: 'lab/snip',
  pencil: 'lab/pencil',
  paper: 'world/paper',
  card: 'fx/card',
  place: 'fx/place',
  press: 'fx/press',
  wrong: 'fx/wrong',
  medal: 'fx/medal',
  plank: 'world/plank',
  hit: 'world/hit',
  jump: 'world/jump',
  whoosh: 'ligne-express/whoosh',
  great: 'ligne-express/great',
  tap: 'ligne-express/tap',
  stomp: 'ligne-express/stomp',
  water: 'pythagore/water',
  note: 'pythagore/note',
};

function makeSound() {
  preload(Object.values(FX));
  const loops = {};
  const fx = (name, gain = 0.5, rate = 1, when = 0) => playSound(FX[name], { gain, rate, when });
  /** A sound that lasts as long as its cause: its level is given again at every frame. */
  const loop = (name, v) => {
    let l = loops[name];
    if (!l) {
      const buffer = v > 0 && bufferOf(FX[name]);
      const a = buffer && audioContext();
      if (!a) return;
      const source = a.createBufferSource();
      const gain = a.createGain();
      source.buffer = buffer;
      source.loop = true;
      gain.gain.value = 0;
      source.connect(gain).connect(fxBus());
      source.start();
      l = loops[name] = { source, gain: gain.gain, v: 0 };
    }
    if (abs(v - l.v) > 0.004) {
      l.v = v;
      l.gain.setTargetAtTime(v, audioContext().currentTime, v > 0 ? 0.12 : 0.2);
    }
  };
  return {
    fx,
    loop,
    ctx: () => (soundPrefs().fx ? audioContext() : null),
    note: (f, at = 0) => fx('note', 0.5, (f * 2) / 1046.7, at),
    tick: (p = 0) => fx('tap', 0.3, 0.85 + p * 0.4),
    pop: (n = 0) => fx('press', 0.5, 1 + n * 0.04),
    rip: () => fx('snip', 0.8),
    win: (at = 0) => fx('great', 0.5, 1, at),
    no: () => fx('wrong', 0.6),
    stop: () => Object.values(loops).forEach((l) => l.source.stop()),
  };
}

/** Zéro's voice: one recorded sentence at a time, cut only by the visitor's own gesture. */
function makeVoice(folder) {
  let last = '';
  let turn = 0;
  let busy = false;
  let awake = false;
  const stop = () => {
    turn++;
    busy = false;
    stopVoice();
  };
  const speak = (id) => {
    if (id === last) return;
    last = id;
    stop();
    if (!awake) return;
    const mine = turn;
    busy = true;
    say(soundUrl(`${folder}/${id}`)).then(() => {
      if (mine === turn) busy = false;
    });
  };
  return {
    say: speak,
    stop,
    busy: () => busy,
    forget: () => (last = ''),
    /** Nobody is spoken to before touching the scene: then Zéro says what his card shows. */
    wake: () => {
      if (awake) return;
      awake = true;
      const id = last;
      last = '';
      speak(id);
    },
    again: () => {
      const id = last;
      last = '';
      speak(id);
    },
  };
}

export const soundOn = () => soundPrefs().fx || soundPrefs().voice;
export const setSound = (on) => setSoundPrefs({ fx: on, voice: on });

/**
 * @param {HTMLElement} root  the overlay of SceneFrame.jsx
 * @param {{ scene: Function, lines: object, folder: string, call: string, onEnd: () => void, onRestart: () => void }} o
 *   `scene` builds the scene from the tools below; `lines` are its sentences (voice.js), recorded in `folder` of public/sounds
 */
export function play(root, { scene: make, lines, folder, call, onEnd, onRestart }) {
  const $ = (s) => root.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canvas = $('canvas');
  const c = canvas.getContext('2d');
  const hands = $('.py-hands');
  const labs = $('.py-labs');
  const over = new AbortController();
  const snd = makeSound();
  const voice = makeVoice(folder);
  const CALL = 1.6; // seconds without a gesture before the hand shows what to do
  let fresh = true; // nobody has touched the scene yet
  const st = { root, i: 0, A: null, k: 1, P: false, clock: 0, held: null, answered: null };
  let S;
  let done = false;
  let ended = false;
  let idle = 0;
  let raf = 0;
  let before = 0;
  let shown = {};
  let parts = [];
  let labels = [];

  // ── what the scene draws with ──
  const lab = (x, y, t, o = {}) => labels.push([x, y, t, o.size || 25, o.col || NAVY, o.bg ? 'py-bg' : '']);
  const ease = (o, key, to, rate, dt) => {
    o[key] = calm || abs(to - o[key]) < 0.0008 ? to : o[key] + (to - o[key]) * (1 - exp(-rate * dt));
    return o[key];
  };
  const go = (o, key, to, sec, dt) => {
    o[key] = calm ? to : o[key] < to ? min(to, o[key] + dt / sec) : max(to, o[key] - dt / sec);
    return o[key];
  };
  const burst = (x, y, n) => {
    if (calm) return;
    for (let j = 0; j < n; j++) {
      const a = random() * 7;
      const v = 120 + random() * 360;
      parts.push({
        x,
        y,
        vx: cos(a) * v,
        vy: sin(a) * v - 220,
        r: 4 + random() * 7,
        a,
        w: random() * 9 - 4,
        c: CONFETTI[j % 5],
        l: 1.3,
      });
    }
  };
  const mark = (ok, line) => {
    st.answered = { ok, line };
    if (ok) {
      snd.win();
      burst(st.A.cx, st.A.cy, 60);
    } else snd.no();
  };
  const clear = () => {
    st.answered = null;
  };
  const scene = make({ st, c, $, snd, voice, calm, clamp, mix, hyp, ft, lab, ease, go, burst, mark, clear });
  const step = () => scene.steps[st.i];

  const size = () => {
    const { width: w, height: h, top: y } = root.getBoundingClientRect();
    const d = min(2, devicePixelRatio || 1);
    st.P = w / h < 0.85;
    const k = (st.k = st.P ? w / 520 : min(h / 700, w / 860));
    canvas.width = w * d;
    canvas.height = h * d;
    c.setTransform(d * k, 0, 0, d * k, 0, 0);
    const top = ($('.py-top').getBoundingClientRect().bottom - y) / k + 4;
    const bot = ($('.py-bot').getBoundingClientRect().top - y) / k - 4;
    const W = w / k;
    st.W = W;
    st.H = h / k;
    st.A = { x0: 20, x1: W - 20, y0: top, y1: bot, w: W - 40, h: bot - top, cx: W / 2, cy: (top + bot) / 2 };
    shown.size = `${w}x${h}`;
  };

  // ── the words ──
  const put = (key, node, html) => {
    if (shown[key] === html) return;
    shown[key] = html;
    node.innerHTML = html;
  };
  const words = () => {
    const s = step();
    const last = st.i === scene.steps.length - 1;
    const line = st.answered ? st.answered.line : s.say(S);
    put('say', $('.py-say'), sentence(lines[line]));
    voice.say(line);
    $('.py-who').classList.toggle('py-talks', voice.busy());
    put('f', $('.py-f'), tex(s.f(S)));
    const mood = st.answered ? (st.answered.ok ? 'cheer' : 'think') : done ? 'cheer' : last ? 'think' : 'point';
    put(
      'who',
      $('.py-who'),
      `<img src="${import.meta.env.BASE_URL}brand/zero-${mood}.svg" alt="" width="160" height="170">`,
    );
    put('dots', $('.py-dots'), scene.steps.map((_, n) => `<i class="${n <= st.i ? 'py-on' : ''}"></i>`).join(''));
    const act = st.answered?.ok
      ? ''
      : s.check
        ? `<button type="button" class="py-b" data-do="check">${s.check}</button>`
        : !last && done
          ? `<button type="button" class="py-b py-pulse" data-do="next">${s.go.replace(' ?', ' ?')}</button>`
          : '';
    put('act', $('.py-act'), act);
    // a scene that closes on a film ends with it (`film`); the others, on the last right answer
    const end = Boolean(st.answered?.ok) && (!scene.film || root.classList.contains('py-ends'));
    if (end && !ended) onEnd();
    ended = end;
  };
  const enter = (n, focus) => {
    st.i = n;
    done = false;
    idle = 0;
    st.answered = null;
    st.held = null;
    parts = [];
    shown.act = null;
    step().enter?.(S);
    words();
    if (focus) $('.py-say').focus({ preventScroll: true });
  };
  const restart = () => {
    voice.forget();
    S = scene.start();
    size();
    onRestart();
    enter(0);
  };

  // ── the hands: { id, x, y, r, label, move(x, y, dx, dy), grab, drop, key, dot, hint: [dx, dy] } ──
  const dom = new Map();
  const handles = () => (step().hands(S) || []).filter(Boolean);
  const find = (id) => handles().find((h) => h.id === id);
  const world = (e) => {
    const r = root.getBoundingClientRect();
    return [(e.clientX - r.left) / st.k, (e.clientY - r.top) / st.k];
  };
  const ARROWS = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
  const button = (id) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'py-h';
    b.dataset.id = id;
    hands.append(b);
    dom.set(id, b);
    b.onpointerdown = (e) => {
      e.preventDefault();
      b.focus({ preventScroll: true });
      const h = find(id);
      if (!h) return;
      b.setPointerCapture(e.pointerId);
      const [x, y] = world(e);
      st.held = { id, ox: h.x - x, oy: h.y - y, x, y, far: 0 };
      idle = 0;
      h.grab?.();
    };
    b.onpointermove = (e) => {
      const held = st.held;
      if (held?.id !== id) return;
      const h = find(id);
      if (!h) {
        st.held = null;
        return;
      }
      const [x, y] = world(e);
      const dx = x - held.x;
      const dy = y - held.y;
      held.far += hyp(dx, dy);
      held.x = x;
      held.y = y;
      idle = 0;
      h.move(x + held.ox, y + held.oy, dx, dy);
    };
    b.onpointerup = b.onpointercancel = () => {
      if (st.held?.id !== id) return;
      const { far } = st.held;
      st.held = null;
      find(id)?.drop?.(far);
    };
    b.onkeydown = (e) => {
      const h = find(id);
      if (!h) return;
      const d = ARROWS[e.key];
      if (d) {
        e.preventDefault();
        const q = h.by || 14;
        h.move(h.x + d[0] * q, h.y + d[1] * q, d[0] * q, d[1] * q);
        idle = 0;
      }
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        (h.key || h.drop)?.(999);
        idle = 0;
      }
    };
    return b;
  };
  const disc = (x, y, r, fill, stroke) => {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fillStyle = fill;
    c.fill();
    if (!stroke) return;
    c.strokeStyle = NAVY;
    c.lineWidth = stroke;
    c.stroke();
  };
  /**
   * A hand shows the gesture when nothing has moved for a while. Until the first touch it is there at once, bigger, and
   * says it: it takes the handle and draws its path, so that the picture is seen to be one to play with.
   */
  const hint = (h) => {
    const u = ((idle - CALL) % 2.4) / 2.4;
    const m = smooth(u * 1.5 - 0.2);
    const x = h.x + h.hint[0] * m;
    const y = h.y + h.hint[1] * m;
    const big = fresh ? 1.7 : 1;
    c.save();
    c.globalAlpha = min(1, u * 6, (1 - u) * 5);
    c.lineCap = 'round';
    if (fresh) {
      c.beginPath();
      c.moveTo(h.x, h.y);
      c.lineTo(x, y);
      c.strokeStyle = SUN;
      c.lineWidth = 9;
      c.stroke();
      disc(h.x, h.y, 20 + 26 * ((idle * 0.9) % 1), `rgba(255,210,94,${0.6 * (1 - ((idle * 0.9) % 1))})`);
    }
    c.translate(x, y);
    c.scale(big, big);
    disc(0, 0, 13, fresh ? SUN : 'rgba(255,255,255,.9)', 3);
    const pill = (px, py, w, hh, r, fill) => {
      c.beginPath();
      c.roundRect(px, py, w, hh, r);
      c.fillStyle = fill;
      c.fill();
    };
    pill(-11, 0, 22, 46, 11, '#fff');
    c.strokeStyle = NAVY;
    c.lineWidth = 3;
    c.stroke();
    pill(-7, 5, 14, 14, 7, '#DDD6FE');
    if (fresh) {
      c.font = '800 13px Manrope, Inter, sans-serif';
      const w = c.measureText(call).width + 22;
      // above the finger — under it when the formula is there —, and never out of the picture
      const top = y - 56 * big > st.A.y0 ? -56 : 54;
      const left = clamp(x - (w / 2) * big, 8, st.A.x1 - w * big) - x;
      pill(left / big, top, w, 28, 14, SUN);
      c.lineWidth = 2;
      c.stroke();
      c.fillStyle = NAVY;
      c.textBaseline = 'middle';
      c.fillText(call, left / big + 11, top + 14.5);
    }
    c.restore();
  };
  const sync = () => {
    const { k, held } = st;
    const hs = handles();
    const ids = new Set(hs.map((h) => h.id));
    for (const [id, b] of dom)
      if (!ids.has(id) && held?.id !== id) {
        b.remove();
        dom.delete(id);
      }
    for (const h of hs) {
      const b = dom.get(h.id) || button(h.id);
      const r = max(h.r || 26, 24 / k) * k;
      const mine = held?.id === h.id;
      b.style.cssText = `left:${h.x * k - r}px;top:${h.y * k - r}px;width:${2 * r}px;height:${2 * r}px`;
      if (b.getAttribute('aria-label') !== h.label) b.setAttribute('aria-label', h.label);
      b.classList.toggle('py-on', mine);
      if (h.dot) {
        if (!mine) disc(h.x, h.y, 27 * (1 + (calm ? 0 : 0.18 * sin(st.clock * 4))), 'rgba(255,210,94,.45)');
        disc(h.x, h.y, mine ? 19 : 16, SUN, 4);
      }
    }
    const shy = !held && !done && idle > CALL && hs.find((h) => h.hint);
    if (shy) hint(shy);
    labels.forEach(([x, y, t, s, col, bg], n) => {
      const e = labs.children[n] || labs.appendChild(document.createElement('span'));
      if (e.dataset.t !== t) {
        e.dataset.t = t;
        e.innerHTML = tex(t);
      }
      e.className = bg;
      e.style.cssText = `transform:translate(${(x * k).toFixed(1)}px,${(y * k).toFixed(1)}px) translate(-50%,-50%);font-size:${max(15, s * k).toFixed(1)}px;color:${col}`;
    });
    while (labs.children.length > labels.length) labs.lastChild.remove();
  };
  const confetti = (dt) => {
    parts = parts.filter((p) => (p.l -= dt) > 0);
    for (const p of parts) {
      p.vy += 900 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.a += p.w * dt;
      c.save();
      c.globalAlpha = min(1, p.l * 2);
      c.translate(p.x, p.y);
      c.rotate(p.a);
      c.fillStyle = p.c;
      c.fillRect(-p.r, -p.r / 2, p.r * 2, p.r);
      c.restore();
    }
  };
  let seen = false;
  const frame = (t) => {
    raf = 0;
    if (!seen) return;
    const dt = clamp((t - before) / 1000, 0, 0.04);
    before = t;
    st.clock += dt;
    idle += dt;
    const r = root.getBoundingClientRect();
    // no room yet (the page is still being laid out): nothing can be placed, look again at the next frame
    if (!r.width || !r.height) {
      raf = requestAnimationFrame(frame);
      return;
    }
    if (shown.size !== `${r.width}x${r.height}`) size();
    labels = [];
    c.clearRect(0, 0, r.width / st.k, r.height / st.k);
    scene.draw(S, dt);
    confetti(dt);
    if (!done && step().done?.(S)) {
      done = true;
      idle = 0;
    }
    words();
    sync();
    raf = requestAnimationFrame(frame);
  };

  $('.py-act').addEventListener(
    'click',
    (e) => {
      const what = e.target.closest('button')?.dataset.do;
      if (what === 'next') {
        snd.pop(4);
        enter(st.i + 1, true);
      }
      if (what === 'check') {
        clear();
        voice.stop();
        step().run(S);
      }
    },
    { signal: over.signal },
  );
  $('.py-who').addEventListener(
    'click',
    () => {
      voice.wake();
      voice.again();
    },
    { signal: over.signal },
  );

  const touch = () => {
    fresh = false;
    voice.wake();
  };
  hands.addEventListener('pointerdown', touch, { capture: true, signal: over.signal });
  hands.addEventListener('keydown', (e) => e.key !== 'Tab' && touch(), { capture: true, signal: over.signal });

  restart();
  idle = CALL;
  // drawn only while it is on the screen; off it, nothing moves and nothing sounds
  const eye = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    if (seen && !raf) raf = requestAnimationFrame(frame);
    if (!seen) {
      snd.loop('water', 0);
      snd.loop('pencil', 0);
      voice.stop();
    }
  });
  eye.observe(root);
  return {
    restart: () => {
      snd.pop();
      restart();
      $('.py-say').focus({ preventScroll: true });
    },
    stop: () => {
      over.abort();
      eye.disconnect();
      cancelAnimationFrame(raf);
      scene.leave?.();
      snd.stop();
      voice.stop();
    },
  };
}
