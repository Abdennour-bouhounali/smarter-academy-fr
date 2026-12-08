/**
 * « L'ÎLE AUX ÉNIGMES » — the engine of the flat world `riddle-isle` (GAME_WORLD.md « The island »), unit 4 of 3e
 * « Résoudre des équations ». The owner's mix (2026-12-02): the ground and the sea, the detective who pulls the equation
 * out of the statement's data, the balance to solve it. NO road of steps, no bet, no forge: Zéro WALKS an island
 * (← → ↑); the sea cuts the path, and each arm of sea is a STATION where a villager's problem is pinned:
 *   who is x (a click in the statement) → each useful datum dragged onto a pan of the BRIDGE, which is the balance (one
 *   datum of the statement is useless) → the pans emptied, the same gesture on both sides → the check in the statement →
 *   the bridge is solid and Zéro crosses.
 * A step that is not a station (`step.rounds`: the warm-up run, the written answers, the exam sheet, the revision page) is
 * an ARCH on the path: its rounds are the slab yard's own (`slabYard/engine` — `mountRound`), opened over the island.
 *
 * Imperative SVG and DOM, like the slab yard; ONE island per mount, all state in the closure of `mountIsle`.
 * Mounted by `slabYard/SlabYard.jsx` (prop `mount`), with the options of `mountYard`:
 *   save, preview, demo, sound, theme, onSave, onModule, onEvidence, onSound, onTheme, onExit, onNext → { dispose }.
 * The save is the slab yard's (`slabYard/engine/rules.js › toSave`): stars per step id, keys, `finished`.
 * What counts as evidence: the written answers of the rounds only (paper format) — never a gesture of a station.
 */
import { tex as typeset } from '../slabYard/engine/tex';
import { toSave, fromSave, keysEverOf } from '../slabYard/engine/rules';
import { mountRound } from '../slabYard/engine/core';
import { GameAudio } from '../engine/audio';
import { GROUND as GY, layout, stationOf, member, starsFor, spaced } from './rules';

/** What the island writes: French spacing first (`rules.js › spaced`), then its formulas drawn. */
const tex = (t) => typeset(spaced(t));

const W0 = 1366; // the narrowest stage: a wider window shows more of the island, never a band beside it
const H = 768;

const DEFS = `<defs>
  <linearGradient id="il-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="il-sky1"/><stop offset="1" class="il-sky2"/></linearGradient>
  <linearGradient id="il-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="il-sea1"/><stop offset="1" class="il-sea2"/></linearGradient>
  <linearGradient id="il-sand" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="il-sand1"/><stop offset="1" class="il-sand2"/></linearGradient>
  <symbol id="il-zero" viewBox="0 0 80 110">
    <circle cx="40" cy="6" r="5" fill="#f2b84b"/><rect x="38" y="8" width="4" height="10" fill="#16203d"/>
    <rect x="12" y="16" width="56" height="36" rx="14" fill="#fff" stroke="#16203d" stroke-width="4"/>
    <rect x="20" y="24" width="40" height="20" rx="9" fill="#16203d"/><rect x="27" y="29" width="8" height="10" rx="4" fill="#6ff0ff"/><rect x="45" y="29" width="8" height="10" rx="4" fill="#6ff0ff"/>
    <ellipse cx="40" cy="78" rx="28" ry="26" fill="#fff" stroke="#16203d" stroke-width="4"/>
    <rect x="24" y="64" width="32" height="22" rx="6" fill="#0d2233"/><rect x="10" y="88" width="60" height="6" rx="3" fill="#19b6c9"/></symbol>
  <symbol id="il-palm" viewBox="0 0 120 200"><path d="M56 200q-8-70 6-120h8q-10 60 0 120z" fill="#8d6a22"/>
    <g fill="#3fa35a"><path d="M62 82q-50-40-60 0q34-22 60 0z"/><path d="M62 82q50-44 58 4q-30-26-58-4z"/><path d="M62 82q-30-70-52-44q36 0 52 44z"/><path d="M62 82q24-74 50-50q-36 4-50 50z"/></g>
    <circle cx="58" cy="88" r="6" fill="#6b4b12"/><circle cx="68" cy="90" r="6" fill="#6b4b12"/></symbol>
  <symbol id="il-hut" viewBox="0 0 140 120"><path d="M20 60h100v60H20z" fill="#e9c98a"/><path d="M4 64L70 8l66 56z" fill="#b5651d"/><rect x="58" y="80" width="26" height="40" rx="4" fill="#8d6a22"/></symbol>
  <symbol id="il-gem" viewBox="0 0 30 30"><path d="M15 2l11 10-11 16L4 12z" fill="#5fd3f3" stroke="#16203d" stroke-width="2"/><path d="M15 2l-4 10h8z" fill="#c9f3ff"/></symbol>
</defs>`;

const markup = ({ demo, title }) => `<div class="il-stage" id="il-stage">
  <svg class="il-world" id="il-world" viewBox="0 0 ${W0} ${H}" preserveAspectRatio="xMinYMin slice" aria-hidden="true">${DEFS}
    <rect width="6000" height="${H}" fill="url(#il-sky)"/>
    <g id="il-sung"><circle class="il-sun" cx="0" cy="120" r="54"/><circle class="il-sun" cx="0" cy="120" r="74" opacity=".3"/></g>
    <g id="il-clouds" class="il-cloud"></g><g id="il-far"></g>
    <rect y="596" width="6000" height="172" fill="url(#il-sea)"/>
    <path id="il-wave" fill="#ffffff44" d=""/>
    <g id="il-cam"></g>
  </svg>
  <div class="il-sign"><i></i><div class="il-signbox"><small id="il-signcap"></small><span id="il-signeq"></span></div></div>
  <div class="il-hud">
    <button class="il-chip" id="il-quit" data-il-quit>✕ Quitter</button>
    <button class="il-chip" id="il-map" data-il-map>☰ Carte</button>
    <span class="il-grow"></span>
    <span class="il-chip" title="clés">🗝 <span id="il-keys"></span></span>
    <span class="il-chip" title="étoiles">★ <span id="il-stars"></span></span>
    <span class="il-chip" title="gemmes">💎 <span id="il-gems"></span></span>
    <span class="il-chip il-small">gestes <span id="il-moves">0</span></span>
    <span class="il-chip il-small">ratés <span id="il-miss">0</span></span>
    <button class="il-chip" id="il-sound" data-il-sound></button>
    <button class="il-chip" id="il-theme"></button>
    <button class="il-chip" id="il-full" title="Plein écran" aria-label="Plein écran">⛶</button>
    ${demo ? '<button class="il-chip il-demo" id="il-demo" data-il-demo>Démo ▸</button>' : ''}
  </div>
  <div class="il-file" id="il-file"><span class="il-pin"></span><h3 id="il-filecap"></h3><p id="il-filetext"></p></div>
  <div class="il-beam" id="il-beam"><div class="il-pan il-pan--l"><b></b><div class="il-zone" data-zone="Lx"></div><div class="il-zone" data-zone="Lc"></div></div>
    <div class="il-pan il-pan--r"><b></b><div class="il-zone" data-zone="Rx"></div><div class="il-zone" data-zone="Rc"></div></div></div>
  <button class="il-saw" id="il-saw" data-il-saw></button>
  <div class="il-check" id="il-check"><h3>Vérifie dans l’énoncé</h3><div id="il-checkrows"></div><button id="il-checkgo" data-il-check>Valider</button></div>
  <div class="il-stamp" id="il-stamp">RÉSOLU</div>
  <svg class="il-face" id="il-face" viewBox="0 0 80 110" aria-hidden="true"><use href="#il-zero"/><text id="il-chest" x="40" y="81" text-anchor="middle" font-size="16" font-weight="900" fill="#6ff0ff">x</text></svg>
  <div class="il-say" id="il-say"><b>ZÉRO</b><span id="il-sayt"></span></div>
  <div class="il-pad"><button data-il-k="left" aria-label="gauche">←</button><button data-il-k="up" aria-label="sauter">↑</button><button data-il-k="right" aria-label="droite">→</button></div>
  <div class="il-card" id="il-card"></div>
  <div class="il-title" hidden>${title}</div>
</div>
<div class="il-round" id="il-round">
  <div class="il-roundbar"><button class="il-chip" id="il-back" data-il-back>← Revenir sur l’île</button>
    <div class="il-roundsay"><b>ZÉRO</b><span id="il-roundsayt"></span></div></div>
  <div class="il-roundwrap"><div id="il-roundhost"></div></div></div>`;

export function mountIsle(host, lesson, opts = {}) {
  const NOOP = () => {};
  const plugs = {
    onSave: opts.onSave ?? NOOP,
    onModule: opts.onModule ?? NOOP,
    onEvidence: opts.onEvidence ?? NOOP,
    onSound: opts.onSound ?? NOOP,
    onTheme: opts.onTheme ?? NOOP,
    onExit: opts.onExit ?? NOOP,
    onNext: opts.onNext ?? NOOP,
  };
  const yard = lesson.yard;
  const steps = yard.steps;
  const preview = Boolean(opts.preview);
  const L = layout(steps, { volley: Boolean(yard.volley) });
  const G = {
    zx: 120,
    zy: GY,
    vy: 0,
    face: 1,
    keys: {},
    cam: 0,
    W: W0,
    qz: null,
    vl: null, // the parrot's volley between two steps
    vlDone: new Set(),
    streak: 0,
    mode: 'walk', // 'walk' | 'quiz' | 'station' | 'round' | 'card'
    st: null,
    save: fromSave(opts.save, steps),
    keysEver: opts.save?.v === 1 ? keysEverOf(opts.save, steps) : [],
    replay: null, // a step asked again from the map
    moves: 0,
    miss: 0,
    sound: opts.sound !== false,
    theme: opts.theme === 'dark' ? 'dark' : 'light',
    t: 0,
    gems: [],
    demo: false,
    dead: false,
    tried: new Set(),
    round: null,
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

  host.classList.add('il-root');
  host.dataset.theme = G.theme;
  host.innerHTML = markup({ demo: Boolean(opts.demo), title: tex(yard.title) });
  const $ = (id) => host.querySelector(`#il-${id}`);
  const qa = (sel) => [...host.querySelectorAll(sel)];
  const starsOf = (s) => G.save.stars[s.id] || 0;
  const isDone = (i) => starsOf(steps[i]) > 0;
  /** A sentence of the island: its formulas drawn, its *stressed words* marked. */
  const rich = (t) => tex(String(t ?? '')).replace(/\*([^*<>]+)\*/g, '<em>$1</em>');
  const say = (t, mood) => {
    $('sayt').innerHTML = rich(t);
    $('face').style.transform = mood === 'sad' ? 'rotate(6deg)' : '';
  };
  const chest = (t) => {
    $('chest').textContent = t;
    const w = $('chestw');
    if (w) w.textContent = t;
  };
  const sign = (cap, eq) => {
    $('signcap').textContent = spaced(cap);
    $('signeq').innerHTML = eq;
  };

  // —— sound: THE WORLDS' OWN (`engine/audio.js`, as the slab yard and the 3D worlds): the same effects and the same soft
  // music, under the same « Son » switch. A browser lets sound start only after a gesture: the first press or key
  // unlocks it and starts the music. A written round is played without music (`openRounds`).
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
    good: () => audio.play('pick'), // a small right gesture: short, it comes often
    bad: () => audio.play('fail'),
    gem: () => audio.play('crystal'),
    win: () => audio.play('success'), // a station solved, a step done
    end: () => audio.play('finale'), // the island crossed
    key: () => audio.play('key'),
    step: () => audio.play('jump'),
    ui: () => audio.play('ui'),
  };

  function hud() {
    $('keys').textContent =
      `${steps.filter((s, i) => s.key && isDone(i)).length} / ${steps.filter((s) => s.key).length}`;
    $('stars').textContent = `${steps.reduce((t, s) => t + starsOf(s), 0)} / ${steps.length * 3}`;
    $('gems').textContent = G.save.wallet ?? 0;
    $('moves').textContent = G.moves;
    $('miss').textContent = G.miss;
    $('sound').textContent = `Son : ${G.sound ? 'oui' : 'non'}`;
    $('theme').textContent = G.theme === 'dark' ? 'Clair' : 'Sombre';
  }
  function miss(msg) {
    G.miss++;
    if (G.st) G.st.miss++;
    hud();
    SFX.bad();
    say(msg, 'sad');
    const b = $('say');
    b.classList.remove('il-shake');
    void b.offsetWidth;
    b.classList.add('il-shake');
  }
  function floatUp(txt, x, y) {
    const f = document.createElement('div');
    f.className = 'il-float';
    f.textContent = txt;
    f.style.left = `${x}px`;
    f.style.top = `${y}px`;
    $('stage').appendChild(f);
    later(() => f.remove(), 1000);
  }
  function store() {
    const save = toSave(G.save, steps, G.keysEver);
    G.keysEver = save.keysEver;
    plugs.onSave(save);
  }

  // ————————————————————————— the island, drawn once —————————————————————————
  function buildWorld() {
    let s = '';
    let clouds = '';
    for (let i = 0; i < 18; i++)
      clouds += `<g transform="translate(${i * 190 - 40 + (i % 2) * 40} ${60 + (i % 3) * 46})"><ellipse rx="60" ry="18"/><ellipse cx="30" cy="-12" rx="34" ry="16"/><ellipse cx="-28" cy="-8" rx="28" ry="12"/></g>`;
    $('clouds').innerHTML = clouds;
    $('far').innerHTML = [0, 1, 2, 3, 4, 5]
      .map(
        (n) =>
          `<path class="il-hill" transform="translate(${n * 1866} 0)" d="M0 596q160-90 330-20q120-60 260 6q200-110 420-8q160-70 356 22q200-80 500 0z"/>`,
      )
      .join('');
    L.lands.forEach(([a, b], i) => {
      s += `<path d="M${a} ${GY}h${b - a}q22 60-10 208H${a + 10}q-30-150-10-208z" fill="url(#il-sand)"/>`;
      s += `<path class="il-grass" d="M${a} ${GY}h${b - a}q4 12-2 22H${a + 2}q-6-10-2-22z"/><path class="il-grass2" d="M${a} ${GY}h${b - a}v6H${a}z"/>`;
      if (i > 0) s += `<use href="#il-hut" x="${a + 60}" y="${GY - 116}" width="140" height="120"/>`;
      for (let k = a + 250; k < b - 420; k += 460)
        if (!L.steps.some((p) => !p.gap && Math.abs(p.wall + 70 - (k + 60)) < 170))
          s += `<use href="#il-palm" x="${k}" y="${GY - 196}" width="120" height="200"/>`;
      for (let k = a + 60; k < b - 60; k += 170)
        s += `<path d="M${k} ${GY}q4-14 8 0q4-18 8 0" stroke="#3f8f3a" stroke-width="3" fill="none"/>`;
    });
    L.steps.forEach((p, i) => {
      const st = steps[i];
      if (p.gap) {
        const [a, b] = p.gap;
        const c = (a + b) / 2;
        const d = st.station;
        s += `<path d="M${c - 26} ${GY + 6}h52l14 210h-80z" fill="#9aa4b4"/><path d="M${c - 26} ${GY + 6}h52l4 18h-60z" fill="#b9c2cf"/>`;
        s += `<g id="il-plank${i}" style="display:none"><rect x="${a - 6}" y="${GY - 14}" width="${b - a + 12}" height="16" rx="8" fill="#8d6a22"/><rect x="${a}" y="${GY - 11}" width="${b - a}" height="10" rx="5" fill="#c99a3a"/></g>`;
        s += `<g transform="translate(${a - 200} ${GY})"><path d="M-30 0v-66q0-32 30-32t30 32v66z" fill="${d.coat}"/><circle cy="-122" r="30" fill="#f3cfa6"/><path d="M-30 -128q4-36 30-36t30 36q-14-18-30-18t-30 18z" fill="#3a2a1a"/>
          <circle cx="-10" cy="-122" r="4" fill="#16203d"/><circle cx="10" cy="-122" r="4" fill="#16203d"/><path d="M-10 -108q10 9 20 0" stroke="#16203d" stroke-width="3" fill="none" stroke-linecap="round"/>
          <g id="il-bang${i}"><circle cx="0" cy="-186" r="18" fill="#fff" stroke="#16203d" stroke-width="3"/><text y="-178" text-anchor="middle" font-size="24" font-weight="900" fill="#e0524f">?</text></g></g>`;
      } else if (p.quiz) {
        // the warm-up's road: a barrier at the end of each question's stretch, and no door of its own
        p.quiz.gates.forEach((gx, k) => {
          s += `<g id="il-qgate${i}-${k}" class="il-qgate" transform="translate(${gx} ${GY})"${isDone(i) ? ' style="display:none"' : ''}>
            <rect x="-34" y="-120" width="10" height="120" rx="4" fill="#8d6a22"/><rect x="24" y="-120" width="10" height="120" rx="4" fill="#8d6a22"/>
            <rect class="il-qbar" x="-30" y="-92" width="60" height="12" rx="6" fill="#e0524f"/><rect class="il-qbar" x="-30" y="-52" width="60" height="12" rx="6" fill="#e0524f"/>
            <circle cy="-140" r="17" fill="#fff" stroke="#b98a2f" stroke-width="3"/><text y="-132" text-anchor="middle" font-size="20" font-weight="900" fill="#16203d">${k + 1}</text></g>`;
        });
      } else {
        // an arch on the path: a step played over the island (its rounds)
        const x = p.wall + 70;
        if (st.place === 'lighthouse')
          s += `<g transform="translate(${x + 170} ${GY})"><path d="M-34 0l12-230h44l12 230z" fill="#fff" stroke="#16203d" stroke-width="3"/><path d="M-27 -70h54M-24 -140h48" stroke="#e0524f" stroke-width="22"/>
            <rect x="-30" y="-266" width="60" height="38" rx="6" fill="#ffe08a" stroke="#16203d" stroke-width="3"/><path d="M-40 -266L0 -306l40 40z" fill="#e0524f" stroke="#16203d" stroke-width="3"/></g>`;
        if (st.place === 'chest')
          s += `<g transform="translate(${x + 170} ${GY})"><rect x="-36" y="-44" width="72" height="44" rx="6" fill="#b5651d" stroke="#16203d" stroke-width="3"/><path d="M-36 -44q36-34 72 0z" fill="#d98a3a" stroke="#16203d" stroke-width="3"/><rect x="-8" y="-34" width="16" height="18" rx="3" fill="#f2b84b" stroke="#16203d" stroke-width="2"/></g>`;
        s += `<g transform="translate(${x} ${GY})"><rect x="-56" y="-150" width="12" height="150" rx="4" fill="#8d6a22"/><rect x="44" y="-150" width="12" height="150" rx="4" fill="#8d6a22"/>
          <rect x="-70" y="-180" width="140" height="44" rx="10" fill="#fff" stroke="#b98a2f" stroke-width="4"/><text y="-149" text-anchor="middle" font-size="24">${st.icon ?? '★'}</text>
          <g id="il-gate${i}"><rect x="-44" y="-136" width="88" height="136" rx="4" fill="#c99a3a" stroke="#8d6a22" stroke-width="4"/><path d="M0 -136v136M-44 -68h88" stroke="#8d6a22" stroke-width="4"/><circle cx="-10" cy="-62" r="5" fill="#16203d"/><circle cx="10" cy="-62" r="5" fill="#16203d"/></g></g>`;
      }
    });
    // between two steps, Coco the parrot on his perch: walking past him starts his volley of answers
    L.steps.forEach((p) => {
      if (p.after === undefined || !yard.volley) return;
      s += `<g transform="translate(${p.after + 150} ${GY})"><rect x="-4" y="-150" width="8" height="150" rx="3" fill="#8d6a22"/><rect x="-30" y="-154" width="60" height="9" rx="4" fill="#8d6a22"/>
        <g class="il-parrot"><path d="M-6 -158q-8 26 4 40" stroke="#3b6fd4" stroke-width="7" fill="none" stroke-linecap="round"/>
        <ellipse cx="0" cy="-174" rx="14" ry="21" fill="#e0524f"/><ellipse cx="-5" cy="-170" rx="7" ry="15" fill="#2fae6b"/>
        <circle cx="5" cy="-198" r="12" fill="#e0524f"/><circle cx="9" cy="-201" r="3.5" fill="#fff"/><circle cx="10" cy="-201" r="1.8" fill="#16203d"/>
        <path d="M15 -199q11 2 6 12q-4-6-8-5z" fill="#f2b84b" stroke="#16203d" stroke-width="1.5"/></g></g>`;
    });
    // the flag at the end of the island
    s += `<g transform="translate(${L.end} ${GY})"><rect x="-3" y="-150" width="6" height="150" fill="#16203d"/><path d="M3 -150l70 24-70 24z" fill="#2fae6b" stroke="#16203d" stroke-width="3"/></g>`;
    L.gems.forEach((g, i) => {
      G.gems.push({ ...g, got: false });
      s += `<use id="il-gem${i}" href="#il-gem" x="${g.x - 15}" y="${g.y - 15}" width="30" height="30"/>`;
    });
    s += `<g id="il-zerog"><ellipse id="il-shadow" cx="0" cy="0" rx="26" ry="6" fill="#0003"/><g id="il-zerob"><g id="il-zerof"><use href="#il-zero" x="-36" y="-100" width="72" height="100"/></g><text id="il-chestw" x="0" y="-25" text-anchor="middle" font-size="15" font-weight="900" fill="#6ff0ff">x</text></g></g>`;
    $('cam').innerHTML = s;
    steps.forEach((_, i) => isDone(i) && openWay(i));
  }
  /** A step that has a star leaves the way open: the bridge is laid, the arch's door is gone. */
  function openWay(i) {
    const plank = $(`plank${i}`);
    const gate = $(`gate${i}`);
    const bang = $(`bang${i}`);
    if (plank) plank.style.display = '';
    if (gate) gate.style.display = 'none';
    if (bang) bang.style.display = 'none';
  }

  // ————————————————————————— a station: the detective, then the balance —————————————————————————
  function signEq() {
    const s = G.st;
    const p = s.pans;
    const load = s.phase === 'load';
    const side = (x, c) => (!load || x + c ? member(x, c) : '\\;?\\;');
    sign(load ? 'L’équation se construit' : 'Garde le pont droit', tex(`$${side(p.Lx, p.Lc)} = ${side(p.Rx, p.Rc)}$`));
  }
  function openStation(i) {
    const d = stationOf(steps[i].station);
    G.mode = 'station';
    G.st = {
      i,
      d,
      phase: 'who',
      pans: { Lx: 0, Lc: 0, Rx: 0, Rc: 0 },
      pending: null,
      placed: 0,
      need: d.text.filter((p) => p.clue).length,
      miss: 0,
    };
    host.dataset.ilPhase = 'who';
    const bang = $(`bang${i}`);
    if (bang) bang.style.display = 'none';
    $(`plank${i}`).style.display = 'none';
    $('filecap').textContent = d.cap;
    $('filetext').innerHTML = d.text
      .map((p, k) =>
        typeof p === 'string'
          ? tex(p)
          : 'who' in p
            ? `<span class="il-who" data-k="${k}" data-il-who="${p.who ? 1 : 0}">${p.t}</span>`
            : `<span class="il-clue il-locked" data-k="${k}" data-il-clue="${p.clue ?? ''}">${p.t}</span>`,
      )
      .join('');
    $('file').style.display = 'block';
    const beam = $('beam');
    beam.style.display = 'block';
    beam.classList.remove('il-loading');
    beam.style.transform = '';
    qa('#il-beam .il-zone').forEach((z) => (z.innerHTML = `<small>${d.zones[z.dataset.zone]}</small>`));
    const names = qa('#il-beam .il-pan > b');
    names[0].textContent = d.pans[0];
    names[1].textContent = d.pans[1];
    sign(`${d.who} a un problème`, '<span class="il-ask">Qui est l’inconnue ?</span>');
    chest('?');
    say(`${d.who} t’a donné son problème. D’abord : *quelle grandeur cherche-t-on ?* Clique-la dans l’énoncé.`);
    qa('#il-file .il-who').forEach((w) => (w.onclick = () => pickWho(w)));
  }
  function pickWho(w) {
    const s = G.st;
    if (!s || s.phase !== 'who' || !w || w.classList.contains('il-off')) return;
    const p = s.d.text[+w.dataset.k];
    if (!p.who) {
      w.classList.add('il-off');
      return miss(`${p.why} L’inconnue, c’est ce qu’on ne connaît pas encore.`);
    }
    SFX.good();
    w.classList.add('il-isx');
    w.innerHTML = `${p.t} = ${tex('$x$')}`;
    qa('#il-file .il-who:not(.il-isx)').forEach((o) => o.classList.add('il-off'));
    s.phase = 'load';
    host.dataset.ilPhase = 'load';
    chest('x');
    $('beam').classList.add('il-loading');
    qa('#il-file .il-clue').forEach((c) => {
      c.classList.remove('il-locked');
      drag(c, (el, target) => {
        const zone = target?.closest?.('.il-zone');
        if (zone) placeClue(el, zone.dataset.zone);
      });
    });
    signEq();
    say(
      `$x$ est ${s.d.xName}. Maintenant, enquête : glisse chaque *donnée utile* de l’énoncé sur le bon plateau du pont. Attention : une donnée ne sert à rien.`,
    );
  }

  /** A ghost follows the pointer; `drop(el, target)` decides. The stage is scaled: the ghost lives in its 1366 × 768. */
  function drag(el, drop) {
    el.onpointerdown = (e) => {
      if (['il-used', 'il-locked', 'il-gone'].some((c) => el.classList.contains(c)) || G.demo) return;
      e.preventDefault();
      const g = el.cloneNode(true);
      g.classList.add('il-ghost');
      g.classList.remove('il-pop');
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
      const cool = () => qa('.il-zone.il-hot').forEach((z) => z.classList.remove('il-hot'));
      at(e);
      el.style.opacity = 0.3;
      const move = (ev) => {
        at(ev);
        cool();
        under(ev)?.closest?.('.il-zone')?.classList.add('il-hot');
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

  /** The detective: a datum of the statement goes on its pan, as crates (it multiplies x) or as weights. */
  function placeClue(el, z) {
    const s = G.st;
    if (!s || s.phase !== 'load' || el.classList.contains('il-used')) return;
    const d = s.d;
    const p = d.text[+el.dataset.k];
    if (!p.clue)
      return miss(`« ${p.t} » ne sert pas à comparer les deux côtés : un énoncé contient parfois une donnée inutile.`);
    if (p.clue !== z)
      return miss(
        p.clue[0] !== z[0]
          ? `« ${p.t} » appartient à l’autre plateau : relis à qui cette donnée se rapporte (${d.pans[p.clue[0] === 'L' ? 0 : 1]}).`
          : p.clue[1] === 'x'
            ? `« ${p.t} » compte pour CHAQUE ${d.each} : cette donnée multiplie $x$.`
            : `« ${p.t} » compte une seule fois : cette donnée n’est pas multipliée par $x$.`,
      );
    el.classList.add('il-used');
    s.pans[z] = p.n;
    s.placed++;
    SFX.good();
    fill(z);
    signEq();
    const left = s.need - s.placed;
    if (left)
      return say(
        `Bien : « ${p.t} » est sur le plateau « ${d.pans[z[0] === 'L' ? 0 : 1]} ». Encore ${left} donnée${left > 1 ? 's' : ''} utile${left > 1 ? 's' : ''}.`,
      );
    // the equation is written: the pans become the balance to empty
    s.phase = 'solve';
    host.dataset.ilPhase = 'solve';
    $('beam').classList.remove('il-loading');
    floatUp('★ équation trouvée', G.W / 2 - 100, 380);
    signEq();
    tilt();
    say(
      'L’équation est écrite, et c’est le pont lui-même. Vide les plateaux jusqu’à *une seule caisse* $x$ : glisse un objet dans la mer… puis fais pareil de l’autre côté.',
    );
  }
  function fill(z) {
    const s = G.st;
    const el = host.querySelector(`.il-zone[data-zone="${z}"]`);
    const kind = z[1] === 'x' ? 'il-crate' : 'il-coin';
    el.innerHTML = `<small>${s.d.zones[z]}</small>`;
    for (let i = 0; i < s.pans[z]; i++) {
      const it = document.createElement('div');
      it.className = `${kind} il-pop`;
      it.dataset.z = z;
      it.dataset.ilItem = z;
      if (kind === 'il-crate') it.innerHTML = tex('$x$');
      el.appendChild(it);
      drag(it, (item, target) => {
        if (!target?.closest?.('#il-beam')) removeItem(item.dataset.z); // put back on the bridge: nothing happens
      });
    }
  }

  /** The balance: one object dropped in the sea tilts the bridge; the same object must leave the other pan. */
  function tilt() {
    const s = G.st;
    const p = s.pans;
    const x = s.d.x;
    const dif = p.Rx * x + p.Rc - (p.Lx * x + p.Lc);
    $('beam').style.transform = `rotate(${Math.max(-7, Math.min(7, dif * 1.6))}deg)`;
  }
  function removeItem(z) {
    const s = G.st;
    if (!s || s.phase !== 'solve' || !s.pans[z]) return;
    const p = s.pans;
    const kind = z[1];
    const other = (z[0] === 'L' ? 'R' : 'L') + kind;
    if (!s.pending) {
      if (!p[other])
        return miss(
          `Il n’y a pas de ${kind === 'x' ? 'caisse' : 'poids'} de l’autre côté : tu ne pourrais pas y faire le même geste, le pont pencherait pour de bon.`,
        );
      take(z);
      s.pending = { z, other };
      tilt();
      SFX.step();
      return say(
        `Le pont penche ! Tu as retiré ${kind === 'x' ? 'une caisse' : 'un poids'} d’un seul côté. Fais *le même geste* de l’autre côté.`,
        'sad',
      );
    }
    if (z !== s.pending.other) {
      // not the matching gesture: what was taken comes back
      p[s.pending.z]++;
      fill(s.pending.z);
      s.pending = null;
      tilt();
      return miss('Ce n’est pas le même geste des deux côtés : l’égalité serait perdue. L’objet retiré est remis.');
    }
    take(z);
    s.pending = null;
    G.moves++;
    hud();
    tilt();
    SFX.good();
    signEq();
    const next = single();
    if (next) return next();
    say(`Le pont est droit : tu as retiré ${kind === 'x' ? '$x$' : '$1$'} aux deux membres. Continue.`);
  }
  function take(z) {
    G.st.pans[z]--;
    const el = host.querySelector(`.il-zone[data-zone="${z}"] .${z[1] === 'x' ? 'il-crate' : 'il-coin'}:not(.il-gone)`);
    if (el) {
      el.classList.add('il-gone');
      later(() => el.remove(), 340);
    }
  }
  /** Crates alone on one pan, weights alone on the other: what is left to do, or null. */
  function single() {
    const p = G.st.pans;
    const [n, m] = p.Lc === 0 && p.Rx === 0 ? [p.Lx, p.Rc] : p.Rc === 0 && p.Lx === 0 ? [p.Rx, p.Lc] : [0, 0];
    if (!n) return null;
    if (n === 1) return () => solved();
    return () => {
      $('saw').style.display = 'block';
      $('saw').innerHTML = `✂ Partager en ${n} parts égales`;
      say(`Il reste $${n}x = ${m}$ : ${n} caisses pèsent ${m}. Partage les deux plateaux en ${n} parts égales.`);
    };
  }
  function share() {
    const s = G.st;
    if (!s || s.phase !== 'solve') return;
    const p = s.pans;
    const left = p.Lx > 0;
    const n = left ? p.Lx : p.Rx;
    const m = left ? p.Rc : p.Lc;
    $('saw').style.display = 'none';
    G.moves++;
    hud();
    SFX.good();
    if (left) {
      p.Lx = 1;
      p.Rc = m / n;
      fill('Lx');
      fill('Rc');
    } else {
      p.Rx = 1;
      p.Lc = m / n;
      fill('Rx');
      fill('Lc');
    }
    signEq();
    tilt();
    solved();
  }

  /** The check: x goes back into the statement. */
  function solved() {
    const s = G.st;
    const d = s.d;
    const e = d.eq;
    const x = d.x;
    s.phase = 'check';
    host.dataset.ilPhase = 'check';
    chest(String(x));
    sign('Une caisse, c’est…', tex(`$x = ${x}$`));
    const calc = (a, c) => `${a ? (a > 1 ? `${a} \\times ${x}` : x) : ''}${a && c ? ' + ' : ''}${c || ''} =`;
    const row = (lab, a, c) =>
      `<div class="il-row"><span class="il-lab">${lab}</span>${tex(`$${calc(a, c)}$`)}<input inputmode="numeric" maxlength="3" data-il-in></div>`;
    $('checkrows').innerHTML = row(d.pans[0], e.Lx, e.Lc) + row(d.pans[1], e.Rx, e.Rc);
    $('check').style.display = 'block';
    say(`$x = ${x}$. Un détective vérifie toujours : remplace $x$ par $${x}$ de chaque côté de l’énoncé, et calcule.`);
    later(() => host.querySelector('#il-checkrows input')?.focus(), 50);
  }
  function checkGo() {
    const s = G.st;
    if (!s || s.phase !== 'check') return;
    const ins = qa('#il-checkrows input');
    const ok = ins.map((i) => i.value.trim() !== '' && Number(i.value.trim().replace(',', '.')) === s.d.value);
    ins.forEach((i, k) => (i.className = ok[k] ? 'il-ok' : 'il-ko'));
    if (!ok.every(Boolean))
      return miss(
        `Recalcule ${ok[0] ? 'le deuxième côté' : 'le premier côté'} : remplace $x$ par $${s.d.x}$, et fais la multiplication d’abord.`,
      );
    closeStation();
  }
  function closeStation() {
    const s = G.st;
    const d = s.d;
    s.phase = 'done';
    host.dataset.ilPhase = 'done';
    SFX.win();
    $('stamp').classList.add('il-on');
    say(
      `Les deux côtés valent ${d.value} ${d.unit} : c’est vérifié. Ta réponse à ${d.who} : « ${d.answer} » Le pont est solide.`,
    );
    sign(`${d.who} te remercie`, tex(`$x = ${d.x}$`));
    later(() => {
      $('stamp').classList.remove('il-on');
      for (const id of ['file', 'check', 'beam']) $(id).style.display = 'none';
      const i = s.i;
      G.st = null;
      delete host.dataset.ilPhase;
      stepDone(i, starsFor(s.miss));
    }, 1700);
  }

  // ————————————————————————— the warm-up, played ON the island: he jumps to hit the board that carries the answer —————————————————————————
  function openQuiz(i) {
    const st = steps[i];
    L.steps[i].quiz.gates.forEach((gx, k) => {
      const g = $(`qgate${i}-${k}`);
      g.style.display = '';
      g.setAttribute('transform', `translate(${gx} ${GY})`);
    });
    G.mode = 'quiz';
    G.replay = null;
    host.dataset.ilPhase = 'quiz';
    G.qz = {
      i,
      k: 0,
      first: [], // right at the first try, per question
      saved: [], // missed, then its second question (same idea) right at the first try
      again: null, // the second question of the open place, while it is asked
      busy: false,
      boards: [],
      old: [], // the boards of the question before, while they fade away (they still follow the camera)
    };
    chest('?');
    ask();
    say(st.quiz.intro ?? 'Place-toi sous la bonne réponse avec *←* *→*, puis saute avec *↑* pour la toucher.');
  }
  /** The question he answers now: the place's own, or its second one on the same idea. */
  const itemOf = (z) => z.again ?? steps[z.i].quiz.items[z.k];
  /**
   * ONE other question on the same idea, after a miss (the model's rule, GAME_WORLD.md « The island »): taken from the
   * skill's `more`, never the question just asked. None left → the road goes on.
   */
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
    // the answers are dealt anew on the three boards: the place of the right one says nothing
    const order = it.o
      .map((_, n) => [Math.random(), n])
      .sort((u, v) => u[0] - v[0])
      .map((p) => p[1]);
    z.busy = false;
    z.missed = false;
    const xs = L.steps[z.i].quiz.boards[z.k];
    // the boards of the question before FADE away (never a sudden change); the new ones drop in further on the road
    const gone = z.boards;
    z.old.push(...gone);
    gone.forEach((b) => b.el.classList.add('il-qout'));
    later(() => {
      gone.forEach((b) => b.el.parentNode?.removeChild(b.el));
      z.old = z.old.filter((b) => !gone.includes(b));
    }, 650);
    sign(
      z.again ? `Question ${z.k + 1} sur ${items.length} · la même idée` : `Question ${z.k + 1} sur ${items.length}`,
      tex(it.q),
    );
    // a second question hangs at the SAME place: its boards drop in once the first ones have risen away
    if (z.again) {
      z.boards = [];
      z.busy = true;
      return later(() => {
        if (G.qz !== z) return;
        z.busy = false;
        deal(z, it, order, xs);
      }, 700);
    }
    deal(z, it, order, xs);
  }
  function deal(z, it, order, xs) {
    z.boards = xs.map((x, j) => {
      const el = document.createElement('button');
      el.className = 'il-qboard il-qin';
      el.dataset.ok = order[j] === it.a ? 1 : 0;
      el.innerHTML = tex(it.o[order[j]]);
      if (el.textContent.length > 26) el.classList.add('il-qlong'); // KaTeX writes a formula twice in the text
      // a tap on a board sends Zéro under it, jumping — the barrier still stops him
      el.onclick = () => {
        if (G.qz !== z || el.classList.contains('il-qout') || G.zy < GY) return;
        G.zx = x;
        G.vy = -15.5;
      };
      $('stage').appendChild(el);
      return { x, el, ok: order[j] === it.a, n: order[j], struck: false };
    });
  }
  /** Where the barrier of question k stands: every place of the road is fixed (`rules.js › layout`). */
  const barrierAt = (k) => L.steps[G.qz.i].quiz.gates[k];
  /**
   * He reached the barrier without touching the right answer. NOTHING MOVES and he never walks back; the question counts
   * as missed and the barrier opens on the next one. THE RIGHT ANSWER IS NEVER SHOWN (owner, 2026-12-02: « a wrong
   * answer must never reveal the right one »): its idea comes back in the report, with the lesson to revise.
   */
  function passedBy() {
    const z = G.qz;
    if (!z || z.busy) return;
    z.busy = true;
    if (!z.again) z.first[z.k] = false;
    z.again = null;
    miss(
      'Tu es arrivé à la barrière sans toucher de bonne réponse : cette idée sera *à revoir* dans ton bilan. La barrière s’ouvre, la question suivante est plus loin.',
    );
    nextQuestion(1500);
  }
  /** The barrier of the open question swings away, and the next question is asked (or the road ends). */
  function nextQuestion(ms) {
    const z = G.qz;
    const gate = $(`qgate${z.i}-${z.k}`);
    gate.classList.add('il-qopen');
    later(() => {
      gate.style.display = 'none';
      gate.classList.remove('il-qopen');
    }, 600);
    later(() => {
      if (G.qz !== z) return;
      z.k++;
      z.again = null;
      if (z.k < steps[z.i].quiz.items.length) return ask();
      closeQuiz();
    }, ms);
  }
  function hitBoard(j) {
    const z = G.qz;
    const b = z?.boards[j];
    if (!z || !b || z.busy || b.struck) return;
    const it = itemOf(z);
    if (!b.ok) {
      b.struck = true;
      b.el.classList.add('il-struck');
      z.missed = true;
      // the world says what is wrong with HIS choice (`no`, one sentence per answer), else it recalls the idea — never
      // the right answer
      const recall = steps[z.i].quiz.skills?.[it.skill]?.recall;
      return miss(
        it.no?.[b.n] ??
          (recall ? `Pas celle-ci. Rappel : ${recall}` : 'Pas celle-ci. Relis bien la question sur le panneau.'),
      );
    }
    z.busy = true;
    b.el.classList.add('il-hit');
    SFX.good();
    if (z.again) {
      z.saved[z.k] = !z.missed;
      say(`${it.why ?? 'Oui !'} La barrière s’ouvre : continue avec *→*.`);
      return nextQuestion(900);
    }
    z.first[z.k] = !z.missed;
    const second = z.missed ? secondOf(z) : null;
    if (!second) {
      say(`${it.why ?? 'Oui !'} La barrière s’ouvre : continue avec *→*.`);
      return nextQuestion(900);
    }
    // a miss on the way: ONE other question on the same idea, at the same place, before the barrier opens
    say(`${it.why ?? 'Oui !'} Une autre question sur la même idée arrive ici : prends ton temps.`);
    later(() => {
      if (G.qz !== z) return;
      z.again = second;
      ask();
    }, 1500);
  }
  function closeQuiz() {
    const z = G.qz;
    const st = steps[z.i];
    const items = st.quiz.items;
    const right = z.first.filter(Boolean).length;
    // an idea is « à revoir » when one of its questions was missed and its second question did not save it
    const weak = [...new Set(items.filter((_, k) => !z.first[k] && !z.saved[k]).map((q) => q.skill))]
      .map((id) => st.quiz.skills?.[id])
      .filter(Boolean);
    const saved = items.filter((_, k) => !z.first[k] && z.saved[k]).length;
    [...z.boards, ...z.old].forEach((b) => b.el.parentNode?.removeChild(b.el));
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
              ? `<button class="il-link" data-il-revise="${s.lesson.path}">Revoir la leçon : ${tex(s.lesson.title)} ▸</button>`
              : ''
          }</div>`,
      )
      .join('')}`;
    stepDone(z.i, right >= items.length ? 3 : right >= items.length - 2 ? 2 : 1, report);
  }

  // ————————————————————————— BETWEEN TWO STEPS: Coco the parrot's road (owner, 2026-12-02: « between the steps … add some
  // creativity to keep the level of fun, practice math … something incredible ») —————————————————————————
  // NOTHING MOVES BUT ZÉRO (owner, the same day: « the questions along the way must always have a fixed position and the
  // robot is the one who moves … the birds must be fixed »). After his perch, Coco has laid the answers of three quick
  // questions of the lesson (`yard.volley.gen`: the runs' own waves) ON THE ROAD, each at its place (`rules.js › layout`,
  // `volley`): a coconut sits on the sand, a seagull hovers over the path. Zéro walks on: he TOUCHES the right answer —
  // he walks into a coconut, he jumps into a seagull — and AVOIDS the others — he jumps over a coconut, he walks under a
  // seagull. A gem per right answer, two more for three out of three. Game format: nothing here is evidence.
  function openVolley(i) {
    G.mode = 'volley';
    host.dataset.ilPhase = 'volley';
    G.vl = { i, k: 0, right: 0, q: null, first: !G.vlDone.size };
    chest('?');
    say(
      G.vl.first
        ? 'Coco a posé ses réponses sur ta route ! *Touche la bonne* : marche dans une noix de coco, saute dans une mouette. *Évite les autres* : saute par-dessus une noix de coco, passe sous une mouette.'
        : 'Coco a encore posé trois questions sur ta route : touche la bonne réponse, évite les autres.',
    );
    volleyAsk();
  }
  function volleyAsk() {
    const v = G.vl;
    if (!v) return;
    const it = yard.volley.gen();
    const xs = L.steps[v.i].volley[v.k];
    // the answers stand in a new order, each as a coconut or a seagull: neither its place nor its kind says anything
    const order = it.o
      .map((_, n) => [Math.random(), n])
      .sort((a, b) => a[0] - b[0])
      .map((p) => p[1]);
    v.q = {
      it,
      over: false,
      end: xs.at(-1) + 170, // past the last answer: the question is closed
      objs: order.map((n, j) => {
        const air = Math.random() < 0.5;
        const el = document.createElement('div');
        el.className = `il-vobj il-vin ${air ? 'il-vobj--air' : 'il-vobj--ground'}`;
        el.dataset.ilVobj = n === it.a ? 'ok' : 'no';
        el.innerHTML = air
          ? `<svg class="il-gull" viewBox="0 0 120 40" aria-hidden="true"><path d="M8 22q24-22 52 0q28-22 52 0q-26-8-52 8q-26-16-52-8z" fill="#fff" stroke="#16203d" stroke-width="3"/><path d="M58 24l8 4-8 2z" fill="#f2b84b"/></svg><b>${tex(it.o[n])}</b>`
          : `<b>${tex(it.o[n])}</b><i class="il-nut"><s></s></i>`;
        $('stage').appendChild(el);
        return { n, ok: n === it.a, air, x: xs[j], el, gone: false };
      }),
    };
    sign(`🦜 Coco demande — ${v.k + 1} / ${L.steps[v.i].volley.length}`, tex(it.q));
  }
  const drop = (o, cls) => {
    o.gone = true;
    o.el.classList.add(cls);
    later(() => o.el.parentNode?.removeChild(o.el), 500);
  };
  /** Zéro meets what stands on the road: nothing moves but him. */
  function volleyStep() {
    const q = G.vl?.q;
    if (!q || q.over) return;
    for (const o of q.objs) {
      if (o.gone) continue;
      const near = Math.abs(o.x - G.zx);
      if (!o.air && near < 34 && G.zy > GY - 26) return o.ok ? caught(o) : bonk(o);
      if (o.air && near < 40 && G.zy < GY - 60) return o.ok ? caught(o) : bonk(o);
    }
    if (G.zx > q.end) escaped();
  }
  function drawVolley() {
    for (const o of G.vl?.q?.objs ?? []) o.el.style.left = `${(o.x - G.cam).toFixed(1)}px`;
    for (const o of G.vl?.old ?? []) o.el.style.left = `${(o.x - G.cam).toFixed(1)}px`;
  }
  function endQuestion() {
    const v = G.vl;
    const q = v.q;
    q.over = true;
    // what is left of the question fades where it stands
    v.old = q.objs;
    q.objs.forEach((o) => !o.gone && drop(o, 'il-vfade'));
    v.k++;
    if (v.k < L.steps[v.i].volley.length) volleyAsk();
    else later(closeVolley, 700);
  }
  function caught(o) {
    const v = G.vl;
    drop(o, 'il-vcaught');
    v.right++;
    G.streak++;
    G.save.wallet = Math.min(999, (G.save.wallet ?? 0) + 1);
    hud();
    SFX.gem();
    floatUp(G.streak >= 3 ? `💎 série ×${G.streak} !` : '+💎', G.zx - G.cam - 40, GY - 160);
    say(
      `Attrapé : ${tex(v.q.it.o[o.n])}, c’est ça !${G.streak >= 3 ? ` Série de ${G.streak} !` : ''} Continue avec *→*.`,
    );
    endQuestion();
  }
  const whyOf = (o) => G.vl.q.it.why?.[o.n] ?? `${tex(G.vl.q.it.o[o.n])} ne convient pas.`;
  function bonk(o) {
    drop(o, 'il-vbonk');
    G.streak = 0;
    miss(`Aïe ! ${whyOf(o)} Évite celle-là, la bonne est encore sur ta route.`);
  }
  function escaped() {
    G.streak = 0;
    // the right answer is never shown (owner, 2026-12-02)
    miss('Tu es passé sans toucher la bonne réponse : pas de gemme pour cette question.');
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
    chest('x');
    if (perfect) SFX.win();
    sign(yard.world, tex(yard.title));
    say(
      perfect
        ? `${n} sur ${n} : Coco t’offre 2 💎 de plus ! Continue avec *→*.`
        : `${v.right} sur ${n}. Coco reviendra plus loin. Continue avec *→*.`,
    );
  }

  // ————————————————————————— a step of rounds, played over the island —————————————————————————
  function openRounds(i, k = 0, missed = 0, given = null) {
    const st = steps[i];
    G.mode = 'round';
    G.roundAt = [i, k];
    audio.setMusic(false); // a written answer is written in silence, as in every world
    $('round').style.display = 'block';
    host.dataset.ilPhase = 'round';
    G.round = mountRound($('roundhost'), st.rounds[k], {
      sound: G.sound,
      theme: G.theme,
      preview,
      replay: isDone(i),
      tried: G.tried,
      evidenceKey: `${st.id}:${k}`,
      // Zéro's words are shown on the island's own bar, above the round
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
    chest('x');
    if (st.key && first) SFX.key();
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
   * THE LESSON WINDOW of a step (`step.lesson = { blocks: [[label, text], …], example }`): after the experience and its
   * key, the definition / method / words he has just lived, stated in a big window, and an example in the step's own
   * numbers. Same shape as the tunable world's (GAME_WORLD.md « Le monde réglable » › lesson windows).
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
       <h2>Ce que tu viens de vivre : ${tex(st.name)}</h2></div></header>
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
    say('La voie est libre : avance avec *→*.');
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
    const lines = steps
      .filter((s) => s.station)
      .map((s) => stationOf(s.station))
      .map(
        (d) =>
          `<li>${d.who} : ${tex(`$${member(d.eq.Lx, d.eq.Lc)} = ${member(d.eq.Rx, d.eq.Rc)}$`)} &nbsp;→&nbsp; ${tex(`$x = ${d.x}$`)}</li>`,
      )
      .join('');
    const c = card(
      `<h2>L’île est traversée !</h2><div class="il-cardstars">★ ${total} / ${steps.length * 3}</div><ul>${lines}</ul>
       <p>${tex(yard.method ?? '')}</p>
       <div class="il-cardrow">${yard.next ? `<button class="il-go" data-il-next>${tex(yard.next.title)} ▸</button>` : ''}
       <button data-il-continue>Rester sur l’île</button><button data-il-leave>Quitter</button></div>`,
      walkOn,
    );
    SFX.end();
    const next = c.querySelector('[data-il-next]');
    if (next) next.onclick = () => plugs.onNext(yard.next.path);
    c.querySelector('[data-il-leave]').onclick = () => plugs.onExit();
  }

  // ————————————————————————— the map: every step, to play again (or any step, for a teacher) —————————————————————————
  function openMap() {
    if (G.mode !== 'walk') return;
    const firstOpen = steps.findIndex((_, i) => !isDone(i));
    const rows = steps
      .map((s, i) => {
        const open = preview || isDone(i) || i === firstOpen;
        return `<button class="il-maprow" data-il-go="${i}" ${open ? '' : 'disabled'}><span>${s.icon ?? '•'}</span><b>${tex(s.name)}</b><i>${'★'.repeat(starsOf(s))}${'☆'.repeat(3 - starsOf(s))}</i></button>`;
      })
      .join('');
    const c = card(
      `<h2>La carte de l’île</h2><div class="il-maplist">${rows}</div><div class="il-cardrow"><button data-il-continue>Fermer</button></div>`,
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
  /** Zéro is put just before the step, which opens again when he walks into it. */
  function goTo(i) {
    G.mode = 'walk';
    G.replay = i;
    G.zx = Math.max(60, steps[i].quiz ? L.steps[i].quiz.from - 150 : L.steps[i].wall - 150);
    G.zy = GY;
    G.cam = Math.max(0, G.zx - 430);
    say(`${steps[i].name} : avance avec *→*.`);
  }

  // ————————————————————————— the walk: arrows, a jump, gems in the air —————————————————————————
  // a key held is read at each frame; a JUMP is also remembered when the key is pressed and released between two
  // frames (a quick tap must never be lost)
  const down = (k, v) => {
    G.keys[k] = v;
    if (k === 'up' && v) G.jump = true;
  };
  const KEYS = { ArrowRight: 'right', ArrowLeft: 'left', ArrowUp: 'up', ' ': 'up' };
  const onKey = (v) => (e) => {
    if (e.target?.tagName === 'INPUT') {
      if (v && e.key === 'Enter' && e.target.closest('#il-check')) checkGo();
      return;
    }
    if (!['walk', 'quiz', 'volley'].includes(G.mode) || !KEYS[e.key]) return;
    down(KEYS[e.key], v);
    e.preventDefault();
  };
  const kd = onKey(true);
  const ku = onKey(false);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);
  qa('[data-il-k]').forEach((b) => {
    b.onpointerdown = () => down(b.dataset.ilK, true);
    b.onpointerup = b.onpointerleave = () => down(b.dataset.ilK, false);
  });

  let raf = 0;
  function frame() {
    if (G.dead) return;
    G.t++;
    if (G.mode === 'walk' || G.mode === 'quiz' || G.mode === 'volley') {
      const v = (G.keys.right ? 5.2 : 0) - (G.keys.left ? 5.2 : 0);
      if (v) G.face = Math.sign(v);
      let nx = Math.max(60, Math.min(L.end + 200, G.zx + v));
      // a step not done yet (or asked again) stops him, and opens
      for (let i = 0; i < steps.length; i++) {
        const blocked = !steps[i].quiz && (!isDone(i) || G.replay === i);
        if (!blocked || G.zx > L.steps[i].wall + 4) continue;
        if (nx >= L.steps[i].wall) {
          nx = L.steps[i].wall;
          if (G.zy >= GY && v > 0) {
            G.keys = {};
            if (steps[i].station) openStation(i);
            else if (!steps[i].quiz) openRounds(i);
          }
        }
        break;
      }
      // a quiz step opens as soon as he steps on its stretch, and keeps him on it
      if (G.mode === 'walk') {
        const q = steps.findIndex(
          (s, i) =>
            s.quiz && (!isDone(i) || G.replay === i) && nx >= L.steps[i].quiz.from && nx <= L.steps[i].quiz.gates[0],
        );
        if (q >= 0) openQuiz(q);
      }
      // walking past Coco's perch on a fresh path: his volley
      if (G.mode === 'walk' && yard.volley && G.replay === null) {
        const k = L.steps.findIndex(
          (p, i) => p.after !== undefined && !G.vlDone.has(i) && !isDone(i + 1) && G.zx < p.after && nx >= p.after,
        );
        if (k >= 0) openVolley(k);
      }
      // on the warm-up's road: the barrier of the open question stops him until its right board is hit
      if (G.mode === 'quiz') {
        const stop = barrierAt(G.qz.k) - 44;
        if (nx >= stop && v > 0 && G.zy >= GY && !G.qz.busy) passedBy();
        nx = Math.max(L.steps[G.qz.i].quiz.from - 200, Math.min(barrierAt(G.qz.k) - 44, nx));
      }
      G.zx = nx;
      const jump = G.keys.up || G.jump;
      G.jump = false;
      if (jump && G.zy >= GY) {
        G.vy = -15.5;
        SFX.step();
      }
      G.vy += 0.8;
      G.zy = Math.min(GY, G.zy + G.vy);
      if (G.zy >= GY) G.vy = 0;
      // a jump under a board: his head hits it
      if (G.mode === 'quiz' && G.vy < 0 && G.zy - 100 <= GY - 180) {
        const j = G.qz.boards.findIndex((b) => Math.abs(b.x - G.zx) < 62);
        if (j >= 0) {
          G.vy = 2;
          hitBoard(j);
        }
      }
      if (G.mode === 'volley') volleyStep();
      G.gems.forEach((g, i) => {
        if (g.got || Math.abs(g.x - G.zx) > 34 || Math.abs(g.y - (G.zy - 60)) > 60) return;
        g.got = true;
        $(`gem${i}`).style.display = 'none';
        G.save.wallet = Math.min(999, (G.save.wallet ?? 0) + 1);
        hud();
        SFX.gem();
      });
    }
    // the camera follows Zéro; at a station it centres the arm of sea under the beam
    const target = G.mode === 'station' ? L.steps[G.st.i].gap[0] + 220 - G.W / 2 : Math.max(0, G.zx - 430);
    G.cam += (target - G.cam) * 0.12;
    $('cam').setAttribute('transform', `translate(${-G.cam.toFixed(1)} 0)`);
    $('far').setAttribute('transform', `translate(${(-G.cam * 0.15).toFixed(1)} 0)`);
    $('clouds').setAttribute('transform', `translate(${(-((G.cam * 0.05 + G.t * 0.08) % 190)).toFixed(1)} 0)`);
    // a board is centred on its place whatever its width (`translateX(-50%)` in the styles)
    if (G.qz) [...G.qz.boards, ...G.qz.old].forEach((b) => (b.el.style.left = `${(b.x - G.cam).toFixed(1)}px`));
    drawVolley();
    const moving = G.zy >= GY && (G.keys.left || G.keys.right) && ['walk', 'quiz', 'volley'].includes(G.mode);
    const bob = moving ? Math.sin(G.t * 0.5) * 3 : Math.sin(G.t * 0.06) * 1.5;
    $('zerog').setAttribute('transform', `translate(${G.zx.toFixed(1)} ${GY})`);
    $('zerob').setAttribute('transform', `translate(0 ${(G.zy - GY + bob).toFixed(1)})`);
    $('zerof').setAttribute('transform', `scale(${G.face} 1)`);
    $('shadow').setAttribute('rx', Math.max(8, 26 - (GY - G.zy) * 0.08));
    let w = `M0 ${H}V604`;
    for (let x = 0; x < G.W; x += 40)
      w += `Q${x + 20} ${604 + Math.sin((x + G.cam) * 0.02 + G.t * 0.05) * 7} ${x + 40} 604`;
    $('wave').setAttribute('d', `${w}V${H}z`);
    raf = requestAnimationFrame(frame);
  }

  // ————————————————————————— « Démo ▸ »: plays what is in front of Zéro (development, preview, the walk) —————————————————————————
  async function demo() {
    if (G.demo || G.dead) return;
    G.demo = true;
    try {
      if (G.mode === 'card') return void host.querySelector('#il-card [data-il-continue]')?.click();
      if (G.mode === 'walk') {
        const i = G.replay ?? steps.findIndex((_, k) => !isDone(k));
        if (i < 0) return;
        G.zx = steps[i].quiz ? L.steps[i].quiz.from - 4 : L.steps[i].wall - 12;
        G.zy = GY;
        G.keys = { right: true };
        return;
      }
      if (G.mode === 'round') return void (await G.round?.solve());
      if (G.mode === 'quiz') {
        const j = G.qz.boards.findIndex((b) => b.ok);
        if (j < 0) return; // a second question is dropping in
        G.zx = G.qz.boards[j].x; // the solver walks Zéro under the right board
        return void hitBoard(j);
      }
      if (G.mode === 'volley') {
        const o = G.vl.q && !G.vl.q.over ? G.vl.q.objs.find((x) => x.ok && !x.gone) : null;
        if (!o) return;
        G.zx = o.x; // the solver walks Zéro to the right answer, where it stands
        G.keys = {};
        return void caught(o);
      }
      const s = G.st;
      if (s.phase === 'who') {
        pickWho(host.querySelector('#il-file [data-il-who="1"]'));
        await wait(600);
      }
      if (s.phase === 'load')
        for (const c of qa('#il-file .il-clue')) {
          const p = s.d.text[+c.dataset.k];
          if (!p.clue || c.classList.contains('il-used')) continue;
          placeClue(c, p.clue);
          await wait(450);
        }
      while (s.phase === 'solve' && $('saw').style.display !== 'block') {
        const p = s.pans;
        const z = p.Lc && p.Rc ? 'Lc' : p.Lx && p.Rx ? 'Lx' : null;
        if (!z) break;
        removeItem(z);
        await wait(420);
        removeItem((z[0] === 'L' ? 'R' : 'L') + z[1]);
        await wait(460);
      }
      if ($('saw').style.display === 'block') {
        share();
        await wait(600);
      }
      if (s.phase === 'check') {
        qa('#il-checkrows input').forEach((i) => (i.value = s.d.value));
        await wait(500);
        checkGo();
      }
    } finally {
      G.demo = false;
    }
  }

  // ————————————————————————— buttons, the window, the first words —————————————————————————
  $('quit').onclick = () => plugs.onExit();
  $('map').onclick = openMap;
  $('saw').onclick = share;
  $('checkgo').onclick = checkGo;
  $('back').onclick = () => {
    closeRounds();
    G.zx -= 40;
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
    // the stage is as tall as the window; its width follows the window's (never under 1366: a narrow window is scaled
    // on its width, the stage then sits at the bottom and the sky goes on above it)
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
    $('sung').setAttribute('transform', `translate(${G.W - 186} 0)`);
  };
  window.addEventListener('resize', fit);
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fit) : null;
  ro?.observe(host);

  buildWorld();
  fit();
  hud();
  // he starts where he stopped: just before the first step that has no star
  const firstOpen = steps.findIndex((_, i) => !isDone(i));
  if (firstOpen > 0) G.zx = L.steps[firstOpen].wall - 260;
  if (firstOpen < 0) G.zx = L.end - 300;
  G.cam = Math.max(0, G.zx - 430);
  sign(yard.world, tex(yard.title));
  say(firstOpen === 0 ? yard.hello : 'Te revoilà sur l’île. Avance avec *→*, saute avec *↑*.');
  raf = requestAnimationFrame(frame);
  // the walk's hook (development and preview only, like the yard's `__chantier`)
  if (opts.demo)
    window.__ile = {
      state: () => ({
        mode: G.mode,
        phase: G.st?.phase ?? null,
        at: G.st
          ? steps[G.st.i].id
          : G.qz
            ? `${steps[G.qz.i].id}:q${G.qz.k}`
            : G.roundAt
              ? `${steps[G.roundAt[0]].id}:${G.roundAt[1]}`
              : null,
        stars: { ...G.save.stars },
        miss: G.miss,
        wallet: G.save.wallet ?? 0,
        // the warm-up's road: where the barrier of the open question stands
        barrier: G.qz ? barrierAt(G.qz.k) : null,
        boards: G.qz ? G.qz.boards.map((b) => Math.round(b.x)) : null,
        // the second question on the same idea is the one asked now
        again: Boolean(G.qz?.again),
        lesson: $('card').dataset.ilLesson ?? null,
        volley: G.vl
          ? {
              at: G.vl.i,
              k: G.vl.k,
              right: G.vl.right,
              live: G.vl.q?.objs.filter((o) => !o.gone).length ?? 0,
              // where each answer of the open question stands on the road: these never change
              places: G.vl.q?.objs.map((o) => o.x) ?? [],
            }
          : null,
        volleysDone: [...G.vlDone],
        zx: Math.round(G.zx),
        finished: steps.every((_, k) => isDone(k)),
        // the sound as the browser has it: the context's state ('running' once a gesture unlocked it), the music loop
        audio: { on: G.sound, ctx: audio.ctx?.state ?? null, music: audio.musicOn },
      }),
      steps: steps.map((s) => ({
        id: s.id,
        station: Boolean(s.station),
        quiz: Boolean(s.quiz),
        rounds: s.rounds?.length ?? 0,
        key: Boolean(s.key),
      })),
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
      window.removeEventListener('resize', fit);
      ro?.disconnect();
      G.round?.dispose();
      window.removeEventListener('pointerdown', startAudio, true);
      window.removeEventListener('keydown', startAudio, true);
      audio.dispose();
      if (window.__ile) delete window.__ile;
      host.innerHTML = '';
      host.classList.remove('il-root');
      delete host.dataset.theme;
      delete host.dataset.ilPhase;
    },
  };
}
