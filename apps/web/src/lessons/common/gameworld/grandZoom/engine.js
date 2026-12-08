/**
 * « LE GRAND ZOOM » — the engine of the flat world `grand-zoom` (GAME_WORLD.md « The great zoom »), unit « Puissances et
 * racine carrée » of 3e. The world is a tall column of scales: Zéro CLIMBS on a jetpack (↑, ← →) from a grain of pollen
 * upward; the ruler on the left is graduated in powers of ten — one notch up is « × 10 ». His head leads: it is what
 * reaches an answer first (owner, 2026-12-02). NOTHING MOVES BUT ZÉRO: every portal, lantern and stop has its place in
 * `rules.js › layout`.
 *
 * A step of `yard.steps` is one of three things (`index.js`):
 *   a warm-up ROAD (`step.quiz`): per question, three portals side by side at a fixed altitude; he flies under one;
 *   a MACHINE (`step.machine`: `machines.js`): laid in the world, between the sign and his bubble;
 *   an ARCH of rounds (`step.rounds`): the slab yard's own rounds (written answers, exam sheet, fiche) over the world.
 * After a machine, on a fresh path: LANTERNS (`yard.volley.gen`) — touch the right one, pass beside the others.
 *
 * Imperative SVG and DOM, on the slab yard's shell (`slabYard/SlabYard.jsx`, prop `mount`), with the options of
 * `mountYard`; the save is the yard's (`toSave` / `fromSave`). The chrome (sign, HUD, bubble, pad, cards, the round
 * overlay) is the island's own look (`riddleIsle.css`, classes `il-…`); what is this world's is `grandZoom.css` (`gz-…`).
 * What counts as evidence: the written answers of the rounds only — never a gesture of a machine.
 */
import { tex as typeset } from '../slabYard/engine/tex';
import { spaced } from '../riddleIsle/rules';
import { toSave, fromSave, keysEverOf } from '../slabYard/engine/rules';
import { mountRound } from '../slabYard/engine/core';
import { GameAudio } from '../engine/audio';
import { DEC, E0, LANES, HEAD, layout, starsFor, exponentAt } from './rules';
import { MACHINES } from './machines';

/** What this world writes: French spacing first (`riddleIsle/rules.js › spaced`), then its formulas drawn. */
const tex = (t) => typeset(spaced(t));

const W0 = 1366;
const H = 768;
const ZY = 620; // where Zéro's feet are on the screen
const PARK = -468; // where he waits beside a machine

/** What stands beside the ruler at a power of ten: [exponent, caption, drawing]. */
const SCALE = [
  [-4, 'un grain de pollen', '<circle r="34" fill="#f2c94b" stroke="#16203d" stroke-width="3"/>'],
  [
    -3,
    'un grain de sable',
    '<path d="M-30 14l10-34 30-8 22 22-8 28-34 8z" fill="#e3c58c" stroke="#16203d" stroke-width="3"/>',
  ],
  [
    -2,
    'une coccinelle',
    '<ellipse rx="34" ry="28" fill="#e0524f" stroke="#16203d" stroke-width="3"/><path d="M0 -28v56" stroke="#16203d" stroke-width="3"/><circle cx="-14" cy="-6" r="6"/><circle cx="14" cy="8" r="6"/><circle cx="34" cy="0" r="12"/>',
  ],
  [
    -1,
    'une main',
    '<path d="M-22 34v-40l-12-20 8-6 14 16v-30h10v28-34h10v34-28h10v30-18h9v44q0 24-22 24z" fill="#f3cfa6" stroke="#16203d" stroke-width="3"/>',
  ],
  [
    0,
    'un grand pas',
    '<path d="M-40 30h34l-8-60M40 30H10l8-60" fill="none" stroke="#16203d" stroke-width="8" stroke-linecap="round"/>',
  ],
  [
    1,
    'une maison',
    '<path d="M-36 40v-44h72v44z" fill="#fff" stroke="#16203d" stroke-width="3"/><path d="M-46 -4L0 -44l46 40z" fill="#e0524f" stroke="#16203d" stroke-width="3"/>',
  ],
  [
    2,
    'un stade',
    '<ellipse rx="52" ry="26" fill="#7cc257" stroke="#16203d" stroke-width="3"/><ellipse rx="34" ry="14" fill="none" stroke="#fff" stroke-width="3"/>',
  ],
  [
    3,
    'une montagne',
    '<path d="M-56 36L-8 -44l24 36 14-18 30 62z" fill="#9aa4b4" stroke="#16203d" stroke-width="3"/><path d="M-8 -44l-12 20 12 6 12-8z" fill="#fff"/>',
  ],
  [
    4,
    'un avion de ligne',
    '<path d="M-50 6h70l26-10-26-10h-30l-16-22h-10l8 22h-22z" fill="#fff" stroke="#16203d" stroke-width="3"/>',
  ],
  [5, 'le bord de l’espace', '<path d="M-56 30q56-60 112 0" fill="none" stroke="#5fd3f3" stroke-width="8"/>'],
  [
    6,
    'la France vue d’en haut',
    '<path d="M-30 -30l34-10 26 16 8 30-20 30-34 4-24-26z" fill="#7cc257" stroke="#16203d" stroke-width="3"/>',
  ],
  [
    7,
    'la Terre',
    '<circle r="40" fill="#4fb3df" stroke="#16203d" stroke-width="3"/><path d="M-22 -18q16-14 26 2t-10 22-22-6z" fill="#7cc257"/>',
  ],
  [
    8,
    'de la Terre à la Lune',
    '<circle cx="-40" cy="14" r="18" fill="#4fb3df" stroke="#16203d" stroke-width="3"/><circle cx="44" cy="-18" r="9" fill="#e8e8f0" stroke="#16203d" stroke-width="3"/>',
  ],
  [9, 'le Soleil', '<circle r="40" fill="#ffd34d" stroke="#16203d" stroke-width="3"/>'],
  [
    11,
    'de la Terre au Soleil',
    '<circle cx="-44" cy="0" r="8" fill="#4fb3df" stroke="#16203d" stroke-width="2"/><circle cx="40" cy="0" r="22" fill="#ffd34d" stroke="#16203d" stroke-width="3"/>',
  ],
  [
    13,
    'le système solaire',
    '<circle r="8" fill="#ffd34d"/><ellipse rx="30" ry="12" fill="none" stroke="#fff" stroke-width="2"/><ellipse rx="54" ry="22" fill="none" stroke="#fff" stroke-width="2"/>',
  ],
  [
    16,
    'une année-lumière',
    '<path d="M-50 0h100" stroke="#ffe08a" stroke-width="6" stroke-linecap="round"/><circle cx="-50" r="7" fill="#fff"/><circle cx="50" r="7" fill="#fff"/>',
  ],
  [21, 'notre galaxie', '<ellipse rx="56" ry="18" fill="#c9b8ff" opacity=".8"/><circle r="12" fill="#fff"/>'],
];

const markup = ({ demo, title }) => `<div class="il-stage gz-stage" id="il-stage">
  <svg class="il-world" id="il-world" viewBox="0 0 ${W0} ${H}" preserveAspectRatio="xMinYMin slice" aria-hidden="true"><defs>
    <linearGradient id="gz-sky" gradientUnits="userSpaceOnUse" x1="0" y1="400" x2="0" y2="-9000"><stop offset="0" class="gz-z0"/><stop offset=".18" class="gz-z1"/><stop offset=".4" class="gz-z2"/><stop offset=".62" class="gz-z3"/><stop offset=".82" class="gz-z4"/><stop offset="1" class="gz-z5"/></linearGradient>
    <symbol id="gz-zero" viewBox="0 0 80 110">
      <circle cx="40" cy="6" r="5" fill="#f2b84b"/><rect x="38" y="8" width="4" height="10" fill="#16203d"/>
      <rect x="12" y="16" width="56" height="36" rx="14" fill="#fff" stroke="#16203d" stroke-width="4"/>
      <rect x="20" y="24" width="40" height="20" rx="9" fill="#16203d"/><rect class="gz-eye" x="27" y="29" width="8" height="10" rx="4" fill="#6ff0ff"/><rect class="gz-eye" x="45" y="29" width="8" height="10" rx="4" fill="#6ff0ff"/>
      <ellipse cx="40" cy="78" rx="28" ry="26" fill="#fff" stroke="#16203d" stroke-width="4"/>
      <rect x="22" y="64" width="36" height="24" rx="6" fill="#0d2233"/><rect x="10" y="90" width="60" height="6" rx="3" fill="#19b6c9"/></symbol></defs>
    <g id="il-cam"></g>
  </svg>
  <div class="gz-things" id="il-things"></div>
  <div class="gz-mach" id="il-mach"></div>
  <div class="il-sign"><i></i><div class="il-signbox"><small id="il-signcap"></small><span id="il-signeq"></span></div></div>
  <div class="il-hud">
    <button class="il-chip" id="il-quit" data-il-quit>✕ Quitter</button>
    <button class="il-chip" id="il-map" data-il-map>☰ Carte</button>
    <span class="il-grow"></span>
    <span class="il-chip" title="clés">🗝 <span id="il-keys"></span></span>
    <span class="il-chip" title="étoiles">★ <span id="il-stars"></span></span>
    <span class="il-chip" title="gemmes">💎 <span id="il-gems"></span></span>
    <span class="il-chip il-small">ratés <span id="il-miss">0</span></span>
    <button class="il-chip" id="il-sound" data-il-sound></button>
    <button class="il-chip" id="il-theme"></button>
    <button class="il-chip" id="il-full" title="Plein écran" aria-label="Plein écran">⛶</button>
    ${demo ? '<button class="il-chip il-demo" id="il-demo" data-il-demo>Démo ▸</button>' : ''}
  </div>
  <svg class="il-face" id="il-face" viewBox="0 0 80 110" aria-hidden="true"><use href="#gz-zero"/><text id="il-chest" x="40" y="81" text-anchor="middle" font-size="15" font-weight="900" fill="#6ff0ff"></text></svg>
  <div class="il-say" id="il-say"><b>ZÉRO</b><span id="il-sayt"></span></div>
  <div class="il-pad"><button data-il-k="left" aria-label="gauche">←</button><button data-il-k="up" aria-label="monter">↑</button><button data-il-k="right" aria-label="droite">→</button></div>
  <div class="il-card" id="il-card"></div>
  <div class="il-title" hidden>${title}</div>
</div>
<div class="il-round" id="il-round">
  <div class="il-roundbar"><button class="il-chip" id="il-back" data-il-back>← Revenir dans le ciel</button>
    <div class="il-roundsay"><b>ZÉRO</b><span id="il-roundsayt"></span></div></div>
  <div class="il-roundwrap"><div id="il-roundhost"></div></div></div>`;

export function mountZoom(host, lesson, opts = {}) {
  const NOOP = () => {};
  const plugs = Object.fromEntries(
    ['onSave', 'onModule', 'onEvidence', 'onSound', 'onTheme', 'onExit', 'onNext'].map((k) => [k, opts[k] ?? NOOP]),
  );
  const yard = lesson.yard;
  const steps = yard.steps;
  const preview = Boolean(opts.preview);
  const L = layout(steps, { volley: Boolean(yard.volley) });
  const G = {
    s: 0, // the altitude: the road
    x: 0,
    keys: {},
    W: W0,
    mode: 'walk', // 'walk' | 'quiz' | 'volley' | 'machine' | 'round' | 'card'
    qz: null,
    vl: null,
    vlDone: new Set(),
    mc: null,
    streak: 0,
    save: fromSave(opts.save, steps),
    keysEver: opts.save?.v === 1 ? keysEverOf(opts.save, steps) : [],
    replay: null,
    miss: 0,
    sound: opts.sound !== false,
    theme: opts.theme === 'dark' ? 'dark' : 'light',
    demo: false,
    dead: false,
    tried: new Set(),
    round: null,
    last: performance.now(),
  };
  const timers = new Set();
  const later = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      if (!G.dead) fn();
    }, ms);
    timers.add(id);
  };
  const wait = (ms) => new Promise((r) => later(r, ms));

  host.classList.add('il-root', 'gz-root');
  host.dataset.theme = G.theme;
  host.innerHTML = markup({ demo: Boolean(opts.demo), title: tex(yard.title) });
  const $ = (id) => host.querySelector(`#il-${id}`);
  const qa = (sel) => [...host.querySelectorAll(sel)];
  const starsOf = (s) => G.save.stars[s.id] || 0;
  const isDone = (i) => starsOf(steps[i]) > 0;
  const rich = (t) => tex(String(t)).replace(/\*([^*<>]+)\*/g, '<em>$1</em>');
  const say = (t, mood) => {
    $('sayt').innerHTML = rich(t);
    $('face').style.transform = mood === 'sad' ? 'rotate(6deg)' : '';
    const z = $('zerob');
    if (z) z.setAttribute('class', mood === 'happy' ? 'gz-hop' : '');
  };
  const chest = (t) => {
    for (const id of ['chest', 'chestw']) {
      const e = $(id);
      if (!e) continue;
      e.textContent = t;
      e.setAttribute('font-size', String(t).length > 3 ? 12 : String(t).length > 2 ? 13 : 15);
    }
  };
  const sign = (cap, eq) => {
    $('signcap').textContent = spaced(cap);
    $('signeq').innerHTML = eq;
  };

  // —— sound: the worlds' own (`engine/audio.js`), unlocked by the first press or key ——
  const audio = new GameAudio();
  audio.enabled = G.sound;
  const startAudio = () => {
    window.removeEventListener('pointerdown', startAudio, true);
    window.removeEventListener('keydown', startAudio, true);
    if (G.dead) return;
    audio.unlock();
    audio.startMusic();
  };
  window.addEventListener('pointerdown', startAudio, true);
  window.addEventListener('keydown', startAudio, true);
  const SFX = {
    good: () => audio.play('pick'),
    bad: () => audio.play('fail'),
    gem: () => audio.play('crystal'),
    win: () => audio.play('success'),
    end: () => audio.play('finale'),
    key: () => audio.play('key'),
    ui: () => audio.play('ui'),
  };

  function hud() {
    $('keys').textContent =
      `${steps.filter((s, i) => s.key && isDone(i)).length} / ${steps.filter((s) => s.key).length}`;
    $('stars').textContent = `${steps.reduce((t, s) => t + starsOf(s), 0)} / ${steps.length * 3}`;
    $('gems').textContent = G.save.wallet ?? 0;
    $('miss').textContent = G.miss;
    $('sound').textContent = `Son : ${G.sound ? 'oui' : 'non'}`;
    $('theme').textContent = G.theme === 'dark' ? 'Clair' : 'Sombre';
  }
  function miss(msg) {
    G.miss++;
    if (G.mc) G.mc.miss++;
    hud();
    SFX.bad();
    say(msg, 'sad');
    const b = $('say');
    b.classList.remove('il-shake');
    void b.offsetWidth;
    b.classList.add('il-shake');
  }
  function floatUp(txt) {
    const f = document.createElement('div');
    f.className = 'il-float';
    f.textContent = txt;
    f.style.left = `${G.W / 2 + G.x - 30}px`;
    f.style.top = `${ZY - 190}px`;
    $('stage').appendChild(f);
    later(() => f.remove(), 1000);
  }
  function store() {
    const save = toSave(G.save, steps, G.keysEver);
    G.keysEver = save.keysEver;
    plugs.onSave(save);
  }
  /** A thing of the world written in HTML (KaTeX fits its own box), at a fixed place: x from the middle, altitude h. */
  function thing(x, h, html, cls) {
    const t = document.createElement('div');
    t.className = `gz-thing ${cls}`;
    t.innerHTML = html;
    t.style.left = `${x}px`;
    t.style.top = `${-h}px`;
    $('things').appendChild(t);
    return t;
  }
  const fade = (els) => {
    els.forEach((e) => e.classList.add('gz-out'));
    later(() => els.forEach((e) => e.remove()), 800);
  };

  // ————————————————————————— the column, drawn once —————————————————————————
  /** The labels « 10ⁿ m » of the ruler: they ride with the camera, and are hidden while they pass behind the top bar or
   * behind Zéro's face and bubble (walk of 2026-12-03: « 10¹⁵ m » and « 10 » peeked out beside them). */
  const ticks = [];
  function clearTicks(cy) {
    // in the stage's own pixels (the stage is scaled to the window; the face is an <svg>: no offsetTop)
    const S = $('stage').getBoundingClientRect();
    const k = S.width / parseFloat($('stage').style.width || G.W) || 1;
    const y = (el, edge) => (el.getBoundingClientRect()[edge] - S.top) / k;
    const top = y(host.querySelector('.il-hud'), 'bottom') + 6;
    const bottom = Math.min(y($('face'), 'top'), y($('say'), 'top')) - 6;
    for (const t of ticks) {
      const mid = cy + parseFloat(t.style.top);
      const half = (t.offsetHeight || 26) / 2;
      const hide = mid - half < top || mid + half > bottom;
      if (t.gzHid !== hide) {
        t.gzHid = hide;
        t.classList.toggle('gz-hid', hide);
      }
    }
  }
  function buildWorld() {
    const top = L.end + 900;
    let s = `<rect x="-3000" y="${-top - 400}" width="6000" height="${top + 1200}" fill="url(#gz-sky)"/>`;
    for (let i = 0; i < 16; i++)
      s += `<path class="gz-grass" d="M${-900 + i * 120} 300q${20 + (i % 3) * 14} -${500 + (i % 4) * 160} ${50 - (i % 2) * 90} -${900 + (i % 5) * 120}q-10 500 ${-20 + (i % 2) * 10} 900z"/>`;
    for (let i = 0; i < 12; i++)
      s += `<g class="gz-cloud" transform="translate(${-820 + ((i * 397) % 1640)} ${-(3900 + i * 160)})"><ellipse rx="70" ry="20"/><ellipse cx="34" cy="-14" rx="40" ry="18"/><ellipse cx="-30" cy="-9" rx="32" ry="14"/></g>`;
    for (let i = 0; i < Math.round(top / 60); i++)
      s += `<circle class="gz-star" cx="${-900 + ((i * 733) % 1800)}" cy="${-(6000 + ((i * 211) % Math.max(600, top - 6000)))}" r="${1.5 + (i % 3)}" style="animation-delay:${(i % 7) * 0.3}s"/>`;
    s += `<rect class="gz-ruler" x="-664" y="${-top}" width="8" height="${top + 400}" rx="4"/>`;
    let decor = '';
    for (let e = E0; e <= exponentAt(top); e++) {
      const y = -(e - E0) * DEC;
      s += `<rect class="gz-ruler" x="-664" y="${y - 3}" width="46" height="6" rx="3"/>`;
      for (let k = 1; k < 5; k++)
        s += `<rect class="gz-ruler" x="-664" y="${y - (k * DEC) / 5 - 2}" width="22" height="4" rx="2" opacity=".5"/>`;
      ticks.push(thing(-588, -y + 22, tex(`$10^{${e}}\\ \\text{m}$`), 'gz-tick'));
      const sc = SCALE.find((q) => q[0] === e);
      if (sc) {
        decor += `<g transform="translate(520 ${y - 10})">${sc[2]}</g>`;
        thing(520, -y - 62, sc[1], 'gz-cap gz-deco');
      }
    }
    s += `<g id="il-decor" class="gz-decor">${decor}</g>`;
    L.steps.forEach((p, i) => {
      const st = steps[i];
      if (p.quiz) {
        p.quiz.gates.forEach((h) => {
          LANES.forEach((x) => {
            s += `<g transform="translate(${x} ${-h})"><path d="M-112 0v-96M112 0v-96" stroke="#8d6a22" stroke-width="10" stroke-linecap="round"/><rect x="-118" y="-8" width="236" height="12" rx="6" fill="#f2b84b" stroke="#8d6a22" stroke-width="3"/></g>`;
          });
        });
      } else {
        // a stop: a platform with the step's sign; its door (a bar) goes away once the step has a star
        const h = p.wall + HEAD + 30;
        s += `<g transform="translate(${PARK} ${-h})"><rect x="-110" y="-10" width="220" height="14" rx="7" fill="#8d6a22"/><rect x="-46" y="-66" width="92" height="50" rx="12" fill="#fff" stroke="#b98a2f" stroke-width="4"/><text y="-30" text-anchor="middle" font-size="26">${st.icon ?? '★'}</text>
          <g id="il-gate${i}"><rect x="-110" y="6" width="220" height="10" rx="5" fill="#e0524f"/></g></g>`;
      }
      (p.volley ?? []).flat().forEach((o) => {
        s += `<path d="M${o.x} ${-o.h - 66}v34" stroke="#8d6a22" stroke-width="5"/><circle cx="${o.x}" cy="${-o.h - 70}" r="7" fill="#8d6a22"/>`;
      });
    });
    s += `<g transform="translate(0 ${-L.end - 200})"><path d="M-90 60v-70q0-70 90-70t90 70v70z" fill="#fff" stroke="#16203d" stroke-width="4"/><path d="M-10 -80L70 -150" stroke="#16203d" stroke-width="14" stroke-linecap="round"/></g>`;
    s += `<g id="il-zerog"><g id="il-zerob"><rect x="-44" y="-74" width="16" height="50" rx="7" fill="#9aa4b4" stroke="#16203d" stroke-width="3"/><rect x="28" y="-74" width="16" height="50" rx="7" fill="#9aa4b4" stroke="#16203d" stroke-width="3"/>
      <path class="gz-flame" id="il-flame1" d="M-44 -24h16l-8 40z"/><path class="gz-flame" id="il-flame2" d="M28 -24h16l-8 40z"/>
      <use href="#gz-zero" x="-36" y="-104" width="72" height="100"/><text id="il-chestw" x="0" y="-29" text-anchor="middle" font-size="15" font-weight="900" fill="#6ff0ff"></text></g></g>`;
    $('cam').innerHTML = s;
    steps.forEach((_, i) => isDone(i) && openWay(i));
  }
  function openWay(i) {
    const gate = $(`gate${i}`);
    if (gate) gate.style.display = 'none';
  }

  // ————————————————————————— the warm-up road: three portals per question —————————————————————————
  function openQuiz(i) {
    G.mode = 'quiz';
    G.replay = null;
    host.dataset.ilPhase = 'quiz';
    // `saved`: missed, then its second question (same idea) right; `again`: that second question, while it is asked
    G.qz = { i, k: 0, first: [], saved: [], again: null, boards: [] };
    ask();
    say(
      steps[i].quiz.intro ??
        'Trois portiques t’attendent plus haut. Monte avec *↑*, dirige-toi avec *←* *→*, et passe *sous la bonne réponse*.',
    );
  }
  /** The question he answers now: the place's own, or its second one on the same idea. */
  const itemOf = (z) => z.again ?? steps[z.i].quiz.items[z.k];
  /** ONE other question on the same idea, after a miss: from the skill's `more`, never the question just asked. */
  function secondOf(z) {
    const st = steps[z.i];
    const it = st.quiz.items[z.k];
    const pool = (st.quiz.skills?.[it.skill]?.more ?? []).filter((m) => m.q !== it.q);
    return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
  }
  function ask() {
    const z = G.qz;
    const items = steps[z.i].quiz.items;
    const it = itemOf(z);
    const order = it.o
      .map((_, n) => [Math.random(), n])
      .sort((u, v) => u[0] - v[0])
      .map((p) => p[1]);
    // a second question hangs ABOVE the portals just crossed: he never goes back
    const h = z.again ? L.steps[z.i].quiz.second[z.k] : L.steps[z.i].quiz.gates[z.k];
    fade(z.boards.map((b) => b.el));
    z.boards = LANES.map((x, j) => {
      const el = thing(x, h + 52, tex(it.o[order[j]]), 'gz-choice');
      el.dataset.ok = order[j] === it.a ? 1 : 0;
      return { x, el, ok: order[j] === it.a, n: order[j] };
    });
    z.h = h;
    sign(
      z.again ? `Question ${z.k + 1} sur ${items.length} · la même idée` : `Question ${z.k + 1} sur ${items.length}`,
      tex(it.q),
    );
    chest('?');
  }
  /** His head reaches the portals' altitude: the one he is under is his answer. He never goes back. */
  function crossGate() {
    const z = G.qz;
    const it = itemOf(z);
    const second = z.again;
    const b = z.boards.find((p) => Math.abs(p.x - G.x) < 112);
    if (second) z.saved[z.k] = Boolean(b?.ok);
    else z.first[z.k] = Boolean(b?.ok);
    z.again = null;
    if (b?.ok) {
      b.el.classList.add('gz-good');
      SFX.good();
      say(`${it.why ?? 'Oui !'} Continue avec *↑*.`, 'happy');
    } else {
      // THE RIGHT ANSWER IS NEVER SHOWN (owner, 2026-12-02): the world says what is wrong with HIS portal (`no`, one
      // sentence per answer), else it recalls the idea; then ONE other question on the same idea hangs higher
      b?.el.classList.add('gz-bad');
      const recall = steps[z.i].quiz.skills?.[it.skill]?.recall;
      const next = second ? null : secondOf(z);
      miss(
        `${
          b
            ? (it.no?.[b.n] ?? (recall ? `Pas ce portique. Rappel : ${recall}` : 'Pas ce portique.'))
            : 'Tu es passé entre deux portiques : aucune réponse choisie.'
        } ${next ? 'Une autre question sur la même idée t’attend plus haut.' : 'Cette idée sera *à revoir* dans ton bilan.'}`,
      );
      if (next) {
        // dealt at once: he is flying, and its portals hang only half a stretch higher
        z.again = next;
        return later(() => G.qz === z && ask(), 250);
      }
    }
    z.k++;
    // after a second question the next portals are half a stretch away: they are dealt sooner
    if (z.k < steps[z.i].quiz.items.length) return later(() => G.qz === z && ask(), second ? 400 : 900);
    later(closeQuiz, 1300);
  }
  function closeQuiz() {
    const z = G.qz;
    if (!z) return;
    const st = steps[z.i];
    const items = st.quiz.items;
    const right = z.first.filter(Boolean).length;
    // an idea is « à revoir » when one of its questions was missed and its second question did not save it
    const weak = [...new Set(items.filter((_, k) => !z.first[k] && !z.saved[k]).map((q) => q.skill))]
      .map((id) => st.quiz.skills?.[id])
      .filter(Boolean);
    const saved = items.filter((_, k) => !z.first[k] && z.saved[k]).length;
    fade(z.boards.map((b) => b.el));
    G.qz = null;
    delete host.dataset.ilPhase;
    const report = `<p data-il-score><b>${right} sur ${items.length}</b> du premier coup${
      saved ? `, ${saved} rattrapée${saved > 1 ? 's' : ''} à la deuxième question` : ''
    }.</p>${weak
      .map(
        (s) =>
          `<div class="il-rule il-revise" data-il-weak><p>À revoir : ${tex(s.name)}</p><p class="il-recall">${tex(s.recall ?? '')}</p>${
            s.ex ? `<p class="il-recall">${tex(s.ex)}</p>` : ''
          }${
            s.lesson
              ? `<button class="il-link" data-il-revise="${s.lesson.path}">Revoir la leçon : ${tex(s.lesson.title)} ▸</button>`
              : ''
          }</div>`,
      )
      .join('')}`;
    stepDone(z.i, right >= items.length ? 3 : right >= items.length - 2 ? 2 : 1, report);
  }

  // ————————————————————————— between two steps: the lanterns —————————————————————————
  function openVolley(i) {
    G.mode = 'volley';
    host.dataset.ilPhase = 'volley';
    G.vl = { i, k: 0, right: 0, q: null, first: !G.vlDone.size };
    say(
      G.vl.first
        ? 'Des lanternes ! *Touche celle qui porte la bonne réponse*, et passe de l’autre côté des autres.'
        : 'Encore des lanternes : touche la bonne, évite les autres.',
    );
    volleyAsk();
  }
  function volleyAsk() {
    const v = G.vl;
    if (!v) return;
    const it = yard.volley.gen();
    const at = L.steps[v.i].volley[v.k];
    const order = it.o
      .map((_, n) => [Math.random(), n])
      .sort((a, b) => a[0] - b[0])
      .map((p) => p[1]);
    v.q = {
      it,
      over: false,
      end: at.at(-1).h + 40,
      objs: order.map((n, j) => ({
        n,
        ok: n === it.a,
        x: at[j].x,
        h: at[j].h,
        gone: false,
        el: Object.assign(thing(at[j].x, at[j].h, tex(it.o[n]), 'gz-choice gz-lantern'), {}),
      })),
    };
    v.q.objs.forEach((o) => (o.el.dataset.gzLantern = o.ok ? 'ok' : 'no'));
    sign(`Les lanternes — ${v.k + 1} / ${L.steps[v.i].volley.length}`, tex(it.q));
    chest('?');
  }
  function volleyStep() {
    const q = G.vl?.q;
    if (!q || q.over) return;
    for (const o of q.objs) {
      if (o.gone) continue;
      const d = o.h - G.s;
      if (d > 0 && d < HEAD + 30 && Math.abs(o.x - G.x) < 92) return o.ok ? caught(o) : bonk(o);
    }
    if (G.s + HEAD > q.end + HEAD) escaped();
  }
  function endQuestion() {
    const v = G.vl;
    v.q.over = true;
    fade(v.q.objs.filter((o) => !o.gone).map((o) => o.el));
    v.k++;
    if (v.k < L.steps[v.i].volley.length) later(() => G.vl === v && volleyAsk(), 500);
    else later(closeVolley, 700);
  }
  function caught(o) {
    const v = G.vl;
    o.gone = true;
    o.el.classList.add('gz-good');
    fade([o.el]);
    v.right++;
    G.streak++;
    G.save.wallet = Math.min(999, (G.save.wallet ?? 0) + 1);
    hud();
    SFX.gem();
    floatUp(G.streak >= 3 ? `💎 série ×${G.streak} !` : '+💎');
    say(`Attrapé : ${tex(v.q.it.o[o.n])}, c’est ça ! Continue avec *↑*.`, 'happy');
    endQuestion();
  }
  function bonk(o) {
    o.gone = true;
    o.el.classList.add('gz-bad');
    fade([o.el]);
    G.streak = 0;
    miss(
      `${G.vl.q.it.why?.[o.n] ?? `${tex(G.vl.q.it.o[o.n])} ne convient pas.`} La bonne lanterne est encore plus haut.`,
    );
  }
  function escaped() {
    G.streak = 0;
    // the right answer is never shown (owner, 2026-12-02)
    miss('Tu es passé sans toucher la bonne lanterne : pas de gemme pour cette question.');
    endQuestion();
  }
  function closeVolley() {
    const v = G.vl;
    if (!v) return;
    const n = L.steps[v.i].volley.length;
    const perfect = v.right === n;
    if (perfect) G.save.wallet = Math.min(999, (G.save.wallet ?? 0) + 2);
    G.vlDone.add(v.i);
    G.vl = null;
    store();
    hud();
    delete host.dataset.ilPhase;
    G.mode = 'walk';
    if (perfect) SFX.win();
    sign(yard.world, tex(yard.title));
    say(perfect ? `${n} sur ${n} : 2 💎 de plus ! Continue avec *↑*.` : `${v.right} sur ${n}. Continue avec *↑*.`);
  }

  // ————————————————————————— a machine, laid in the world —————————————————————————
  /** A ghost follows the pointer; `drop(el, target)` decides. The stage is scaled: the ghost lives in its own pixels. */
  function drag(el, drop) {
    el.style.touchAction = 'none';
    el.onpointerdown = (e) => {
      if (el.classList.contains('gz-gone') || G.demo) return;
      e.preventDefault();
      const g = el.cloneNode(true);
      g.classList.add('gz-ghost');
      $('stage').appendChild(g);
      const R = $('stage').getBoundingClientRect();
      const k = R.width / G.W;
      const at = (ev) => {
        g.style.left = `${(ev.clientX - R.left) / k}px`;
        g.style.top = `${(ev.clientY - R.top) / k}px`;
      };
      const under = (ev) => {
        g.style.display = 'none';
        const t = document.elementFromPoint(ev.clientX, ev.clientY);
        g.style.display = '';
        return t;
      };
      const cool = () => qa('.gz-hot').forEach((z) => z.classList.remove('gz-hot'));
      at(e);
      el.style.opacity = 0.3;
      const move = (ev) => {
        at(ev);
        cool();
        under(ev)?.closest?.('[data-gz-drop]')?.classList.add('gz-hot');
      };
      const up = (ev) => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        const t = under(ev);
        g.remove();
        el.style.opacity = '';
        cool();
        if (!G.dead) drop(el, t);
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', up);
    };
  }
  function openMachine(i) {
    const st = steps[i];
    G.mode = 'machine';
    G.replay = null;
    host.dataset.ilPhase = 'machine';
    const box = $('mach');
    box.classList.add('gz-on');
    const mc = { i, miss: 0, api: null };
    G.mc = mc;
    mc.api = MACHINES[st.machine.kind](
      {
        box,
        m: (s) => tex(`$${s}$`),
        tex: rich,
        say,
        sign,
        chest,
        miss,
        good: SFX.good,
        tick: SFX.ui,
        later,
        wait,
        drag,
      },
      st.machine,
      () => {
        if (G.mc !== mc) return;
        box.classList.remove('gz-on');
        later(() => G.mc !== mc && (box.innerHTML = ''), 450);
        G.mc = null;
        delete host.dataset.ilPhase;
        stepDone(i, starsFor(mc.miss));
      },
    );
  }

  // ————————————————————————— a step of rounds, played over the world —————————————————————————
  function openRounds(i, k = 0, missed = 0, given = null) {
    const st = steps[i];
    G.mode = 'round';
    G.roundAt = [i, k];
    audio.setMusic(false);
    $('round').style.display = 'block';
    host.dataset.ilPhase = 'round';
    G.round = mountRound($('roundhost'), st.rounds[k], {
      sound: G.sound,
      theme: G.theme,
      preview,
      replay: isDone(i),
      tried: G.tried,
      evidenceKey: `${st.id}:${k}`,
      onSay: (t) => ($('roundsayt').innerHTML = tex(String(t ?? ''))),
      onEvidence: (context, ev) => plugs.onEvidence(context, ev),
      onDone: (r) => {
        G.round?.dispose();
        G.round = null;
        const m = missed + (r.miss ?? 0);
        const stars = r.stars ?? given;
        if (k + 1 < st.rounds.length) return openRounds(i, k + 1, m, stars);
        closeRounds();
        stepDone(i, Number.isInteger(stars) ? Math.max(1, Math.min(3, stars)) : starsFor(m));
      },
    });
  }
  function closeRounds() {
    G.round?.dispose();
    G.round = null;
    G.roundAt = null;
    audio.setMusic(true);
    $('round').style.display = 'none';
    delete host.dataset.ilPhase;
    G.mode = 'walk';
  }

  // ————————————————————————— a step is done: stars, the key, the way opens —————————————————————————
  function stepDone(i, stars, extra = '') {
    const st = steps[i];
    const first = !isDone(i);
    G.save.stars[st.id] = Math.max(starsOf(st), stars);
    G.replay = null;
    store();
    if (Number.isInteger(st.module)) plugs.onModule(st.module);
    openWay(i);
    hud();
    if (st.key && first) SFX.key();
    else SFX.win();
    const all = steps.every((_, k) => isDone(k));
    const rule = st.key
      ? `<div class="il-rule">${st.key.rule
          .split('\n')
          .map((l) => `<p>${tex(l)}</p>`)
          .join('')}</div>`
      : '';
    const onward = () => (all && first ? finish() : walkOn());
    const c = card(
      `<div class="il-cardstars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
       <h2>${st.key && first ? `Clé gagnée : ${tex(st.key.name)}` : `${tex(st.name)} : réussi`}</h2>${rule}
       ${extra}<p>${tex(st.bravo ?? '')}</p>
       <div class="il-cardrow"><button class="il-go" data-il-continue>${
         st.lesson ? 'Voir la leçon ▸' : all && first ? 'Voir le bilan' : 'Continuer ▸'
       }</button></div>`,
      // what he has just lived is then STATED, in the lesson window (owner, 2026-12-03: experience, then the window)
      () => (st.lesson ? lessonCard(st, all && first, onward) : onward()),
    );
    // the warm-up's report: each idea to revise opens its lesson
    c.querySelectorAll('[data-il-revise]').forEach((b) => (b.onclick = () => plugs.onNext(b.dataset.ilRevise)));
  }
  /**
   * THE LESSON WINDOW of a step (`step.lesson = { blocks: [[label, text], …], example }`): after the machine and its
   * key, what he has just lived, stated in a big window, with an example in the step's own numbers — the island's
   * window (`riddleIsle.css`, GAME_WORLD.md « The island » › lesson window).
   */
  const TONE = {
    Définition: 'def',
    Propriété: 'def',
    Vocabulaire: 'voc',
    Notation: 'not',
    Méthode: 'met',
    Attention: 'warn',
  };
  function lessonCard(st, last, onGo) {
    const c = card(
      `<header class="il-lhead"><span>${st.icon ?? '🗝'}</span><div><small>La leçon</small>
       <h2>Ce que tu viens de vivre : ${tex(st.name)}</h2></div></header>
       <div class="il-lblocks">${st.lesson.blocks
         .map(
           ([label, text]) =>
             `<section class="il-lblock is-${TONE[label] ?? 'note'}" data-il-block="${label}"><b>${label}</b><p>${rich(text)}</p></section>`,
         )
         .join('')}
       <section class="il-lblock is-ex" data-il-block="Exemple"><b>Exemple</b><p>${rich(st.lesson.example)}</p></section></div>
       <div class="il-cardrow"><button class="il-go" data-il-continue>${last ? 'Voir le bilan' : 'En route ▸'}</button></div>`,
      onGo,
    );
    c.firstElementChild.classList.add('il-lesson');
    c.dataset.ilLesson = st.id;
  }
  function walkOn() {
    G.mode = 'walk';
    sign(yard.world, tex(yard.title));
    say('La voie est libre : monte avec *↑*.');
  }
  function card(html, onGo) {
    G.mode = 'card';
    G.keys = {};
    const c = $('card');
    delete c.dataset.ilLesson;
    c.innerHTML = `<div>${spaced(html)}</div>`;
    c.style.display = 'grid';
    const go = c.querySelector('[data-il-continue]');
    if (go)
      go.onclick = () => {
        c.style.display = 'none';
        onGo();
      };
    return c;
  }
  function finish() {
    const total = steps.reduce((t, s) => t + starsOf(s), 0);
    const c = card(
      `<h2>Tu es tout en haut !</h2><div class="il-cardstars">★ ${total} / ${steps.length * 3}</div>
       <p>${tex(yard.method ?? '')}</p>
       <div class="il-cardrow">${yard.next ? `<button class="il-go" data-il-next>${tex(yard.next.title)} ▸</button>` : ''}
       <button data-il-continue>Rester ici</button><button data-il-leave>Quitter</button></div>`,
      walkOn,
    );
    SFX.end();
    const next = c.querySelector('[data-il-next]');
    if (next) next.onclick = () => plugs.onNext(yard.next.path);
    c.querySelector('[data-il-leave]').onclick = () => plugs.onExit();
  }

  // ————————————————————————— the map —————————————————————————
  function openMap() {
    if (G.mode !== 'walk') return;
    const firstOpen = steps.findIndex((_, i) => !isDone(i));
    const rows = steps
      .map((s, i) => {
        const open = preview || isDone(i) || i === firstOpen;
        return `<button class="il-maprow" data-il-go="${i}" ${open ? '' : 'disabled'}><span>${s.icon ?? '•'}</span><b>${tex(s.name)}</b><i>${'★'.repeat(starsOf(s))}${'☆'.repeat(3 - starsOf(s))}</i></button>`;
      })
      .reverse() // the top of the climb on top of the list
      .join('');
    const c = card(
      `<h2>La carte de la montée</h2><div class="il-maplist">${rows}</div><div class="il-cardrow"><button data-il-continue>Fermer</button></div>`,
      () => (G.mode = 'walk'),
    );
    c.querySelectorAll('[data-il-go]').forEach(
      (b) =>
        (b.onclick = () => {
          c.style.display = 'none';
          goTo(+b.dataset.ilGo);
        }),
    );
  }
  /** Zéro is put just under the step, which opens again when he climbs into it. */
  function goTo(i) {
    G.mode = 'walk';
    G.replay = i;
    G.s = Math.max(0, (steps[i].quiz ? L.steps[i].quiz.from : L.steps[i].wall) - 160);
    G.x = 0;
    say(`${steps[i].name} : monte avec *↑*.`);
  }

  // ————————————————————————— the climb —————————————————————————
  const KEYS = { ArrowRight: 'right', ArrowLeft: 'left', ArrowUp: 'up', ArrowDown: 'down', ' ': 'up' };
  const onKey = (v) => (e) => {
    if (e.target?.tagName === 'INPUT' || !KEYS[e.key]) return;
    if (G.mode === 'machine') {
      if (v && G.mc?.api?.onKey) {
        G.mc.api.onKey(KEYS[e.key]);
        e.preventDefault();
      }
      return;
    }
    if (!['walk', 'quiz', 'volley'].includes(G.mode)) return;
    hold(KEYS[e.key], v);
    e.preventDefault();
  };
  /** A key or a pad button goes down or up. Of ← and →, the LAST one pressed steers (never « both, so nothing »). */
  const hold = (k, v) => {
    G.keys[k] = v;
    if (v && (k === 'left' || k === 'right')) G.keys.dir = k;
  };
  // a key RELEASED is always released, whatever is on screen — and nothing stays pressed when the window loses the keys
  const release = (e) => KEYS[e.key] && (G.keys[KEYS[e.key]] = false);
  const dropKeys = () => (G.keys = {});
  window.addEventListener('keyup', release, true);
  window.addEventListener('blur', dropKeys);
  const kd = onKey(true);
  const ku = onKey(false);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);
  qa('[data-il-k]').forEach((b) => {
    b.onpointerdown = () => hold(b.dataset.ilK, true);
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => hold(b.dataset.ilK, false);
  });

  let raf = 0;
  function frame(now) {
    if (G.dead) return;
    const dt = Math.min(0.05, (now - G.last) / 1000);
    G.last = now;
    const flying = G.mode === 'walk' || G.mode === 'quiz' || G.mode === 'volley';
    let rising = false;
    if (flying) {
      const steer =
        G.keys.left && G.keys.right ? (G.keys.dir === 'left' ? -1 : 1) : (G.keys.right ? 1 : 0) - (G.keys.left ? 1 : 0);
      G.x = Math.max(-480, Math.min(480, G.x + steer * 430 * dt));
      if (G.keys.up) {
        const s0 = G.s;
        let ns = Math.min(L.end, G.s + 300 * dt);
        // a step not done yet (or asked again) stops him under its platform, and opens
        for (let i = 0; i < steps.length; i++) {
          if (steps[i].quiz || !(!isDone(i) || G.replay === i) || G.s > L.steps[i].wall + 4) continue;
          if (ns >= L.steps[i].wall) {
            ns = L.steps[i].wall;
            G.keys = {};
            G.s = ns;
            if (steps[i].machine) openMachine(i);
            else openRounds(i);
          }
          break;
        }
        G.s = ns;
        rising = G.s > s0;
        if (G.mode === 'walk') {
          const q = steps.findIndex(
            (st, i) =>
              st.quiz &&
              (!isDone(i) || G.replay === i) &&
              G.s >= L.steps[i].quiz.from &&
              G.s + HEAD < L.steps[i].quiz.gates[0],
          );
          if (q >= 0) openQuiz(q);
        }
        if (G.mode === 'walk' && yard.volley && G.replay === null) {
          const k = L.steps.findIndex(
            (p, i) => p.volley && !G.vlDone.has(i) && !isDone(i + 1) && s0 < p.after && G.s >= p.after,
          );
          if (k >= 0) openVolley(k);
        }
        if (G.mode === 'quiz' && G.qz.h != null && s0 + HEAD < G.qz.h && G.s + HEAD >= G.qz.h) {
          G.qz.h = null;
          crossGate();
        }
        if (G.mode === 'volley') volleyStep();
      }
      if (G.mode === 'walk') chest(String(exponentAt(G.s)));
    } else if (G.mode === 'machine') G.x += (PARK - G.x) * Math.min(1, 5 * dt);
    const cx = G.W / 2;
    const cy = ZY + G.s;
    $('cam').setAttribute('transform', `translate(${cx.toFixed(1)} ${cy.toFixed(1)})`);
    $('things').style.transform = `translate(${cx.toFixed(1)}px,${cy.toFixed(1)}px)`;
    clearTicks(cy);
    $('zerog').setAttribute('transform', `translate(${G.x.toFixed(1)} ${(-G.s + Math.sin(now / 500) * 3).toFixed(1)})`);
    const f = rising ? 1 + Math.sin(now / 40) * 0.25 : 0.45;
    $('flame1').setAttribute('transform', `translate(-36 -24) scale(1 ${f.toFixed(2)}) translate(36 24)`);
    $('flame2').setAttribute('transform', `translate(36 -24) scale(1 ${f.toFixed(2)}) translate(-36 24)`);
    raf = requestAnimationFrame(frame);
  }

  // ————————————————————————— « Démo ▸ »: plays what is in front of Zéro —————————————————————————
  async function demo() {
    if (G.demo || G.dead) return;
    G.demo = true;
    try {
      if (G.mode === 'card') return void host.querySelector('#il-card [data-il-continue]')?.click();
      if (G.mode === 'walk') {
        const i = G.replay ?? steps.findIndex((_, k) => !isDone(k));
        if (i < 0) return;
        G.s = steps[i].quiz ? L.steps[i].quiz.from - 4 : L.steps[i].wall - 12;
        G.x = 0;
        G.keys = { up: true };
        return;
      }
      if (G.mode === 'round') return void (await G.round?.solve());
      if (G.mode === 'quiz') {
        const z = G.qz;
        if (z.h == null) return;
        G.x = z.boards.find((b) => b.ok).x;
        G.s = z.h - HEAD - 2;
        G.keys = { up: true };
        return;
      }
      if (G.mode === 'volley') {
        const o = G.vl.q && !G.vl.q.over ? G.vl.q.objs.find((x) => x.ok && !x.gone) : null;
        if (!o) return;
        G.x = o.x;
        G.s = o.h - 40;
        G.keys = {};
        return void caught(o);
      }
      if (G.mode === 'machine') await G.mc?.api?.solve();
    } finally {
      G.demo = false;
    }
  }

  // ————————————————————————— buttons, the window, the first words —————————————————————————
  $('quit').onclick = () => plugs.onExit();
  $('map').onclick = openMap;
  $('back').onclick = () => {
    closeRounds();
    G.s = Math.max(0, G.s - 40);
    say('Le passage reste fermé : reviens quand tu veux.');
  };
  $('sound').onclick = () => {
    G.sound = !G.sound;
    audio.setEnabled(G.sound);
    plugs.onSound(G.sound);
    hud();
  };
  $('theme').onclick = () => {
    G.theme = G.theme === 'dark' ? 'light' : 'dark';
    host.dataset.theme = G.theme;
    plugs.onTheme(G.theme);
    hud();
  };
  $('full').onclick = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else host.requestFullscreen?.().catch(() => {});
  };
  if ($('demo')) $('demo').onclick = demo;
  const fit = () => {
    const r = host.getBoundingClientRect();
    if (!r.width || !r.height) return;
    let k = r.height / H;
    let wide = r.width / k;
    if (wide < W0) {
      k = r.width / W0;
      wide = W0;
    }
    G.W = Math.round(wide);
    $('stage').style.width = `${G.W}px`;
    $('stage').style.transform = `translateX(-50%) scale(${k})`;
    $('world').setAttribute('viewBox', `0 0 ${G.W} ${H}`);
  };
  window.addEventListener('resize', fit);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
  ro?.observe(host);

  buildWorld();
  fit();
  hud();
  const firstOpen = steps.findIndex((_, i) => !isDone(i));
  if (firstOpen > 0)
    G.s = Math.max(0, (steps[firstOpen].quiz ? L.steps[firstOpen].quiz.from : L.steps[firstOpen].wall) - 260);
  if (firstOpen < 0) G.s = L.end - 200;
  sign(yard.world, tex(yard.title));
  say(firstOpen === 0 ? yard.hello : 'Te revoilà. Monte avec *↑*, dirige-toi avec *←* *→*.');
  raf = requestAnimationFrame(frame);
  if (opts.demo)
    window.__zoom = {
      state: () => ({
        mode: G.mode,
        at: G.mc
          ? steps[G.mc.i].id
          : G.qz
            ? `${steps[G.qz.i].id}:q${G.qz.k}`
            : G.roundAt
              ? `${steps[G.roundAt[0]].id}:${G.roundAt[1]}`
              : null,
        stars: { ...G.save.stars },
        miss: G.miss,
        wallet: G.save.wallet ?? 0,
        s: Math.round(G.s),
        x: Math.round(G.x),
        gate: G.qz?.h ?? null,
        // the second question on the same idea is the one asked now
        again: Boolean(G.qz?.again),
        lesson: $('card').dataset.ilLesson ?? null,
        boards: G.qz ? G.qz.boards.map((b) => ({ x: b.x, ok: b.ok })) : null,
        volley: G.vl
          ? {
              at: G.vl.i,
              k: G.vl.k,
              right: G.vl.right,
              objs: G.vl.q?.objs.map((o) => ({ x: o.x, h: o.h, ok: o.ok, gone: o.gone })) ?? [],
            }
          : null,
        finished: steps.every((_, k) => isDone(k)),
        audio: { on: G.sound, ctx: audio.ctx?.state ?? null },
      }),
      steps: steps.map((s) => ({
        id: s.id,
        machine: s.machine?.kind ?? null,
        quiz: Boolean(s.quiz),
        rounds: s.rounds?.length ?? 0,
        key: Boolean(s.key),
      })),
      layout: L,
      demo,
      goTo,
    };

  return {
    dispose() {
      G.dead = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('keyup', release, true);
      window.removeEventListener('blur', dropKeys);
      window.removeEventListener('resize', fit);
      ro?.disconnect();
      G.round?.dispose();
      window.removeEventListener('pointerdown', startAudio, true);
      window.removeEventListener('keydown', startAudio, true);
      audio.dispose();
      if (window.__zoom) delete window.__zoom;
      host.innerHTML = '';
      host.classList.remove('il-root', 'gz-root');
      delete host.dataset.theme;
      delete host.dataset.ilPhase;
    },
  };
}
