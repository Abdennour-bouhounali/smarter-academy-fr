/**
 * « LA GALERIE DES NOMBRES » — the engine of the flat world `number-gallery` (GAME_WORLD.md « The gallery »), unit « La
 * notion de fonction » of 3e. A shopping mall seen from the side: three floors, Zéro rides a scooter forward (→, held),
 * ↑ ↓ change floor (one floor per press), he never goes back. The number on his chest is THE NUMBER IN PLAY: « x » on
 * plain road, the current value in the gates, what a machine sets. NOTHING MOVES BUT ZÉRO: every portal, gate, door,
 * stop and board has its place in `rules.js › layout`.
 *
 * A step of `yard.steps` is one of three things (`index.js`):
 *   a warm-up ROAD (`step.quiz`): one question at a time on the hanging sign, its three answers at a fixed x, one per
 *     floor; he rolls through the floor of his answer. TWO stretches per question: wrong on the first → Zéro says what
 *     is wrong with HIS choice (`no[choice]`, or a neutral sentence) and the same question hangs again, dealt anew;
 *     the right portal is NEVER marked, the right answer never said;
 *   a MACHINE (`step.machine`: `machines.js`, opened as `MACHINES[kind](ctx, spec, done)`), laid over the mall;
 *   an ARCH of rounds (`step.rounds`): the slab yard's own rounds (written answers, exam sheet, fiche) over the world.
 * After each machine that is not the last step (and after a step with `gatesAfter: true`, an opt-in): « Les
 * portiques » (`yard.gates`, one puzzle each time): two banks of
 * three gates that change his number, then a door that wants a number — a game, never evidence.
 *
 * Imperative SVG and DOM, on the slab yard's shell (`slabYard/SlabYard.jsx`, prop `mount`), with the options of
 * `mountYard`; the save is the yard's (`toSave` / `fromSave`). The chrome (sign, HUD, bubble, pad, cards, the round
 * overlay) is the island's own look (`riddleIsle.css`, classes `il-…`); what is this world's is `numberGallery.css`
 * (`ng-…`). What counts as evidence: the written answers of the rounds only — never a gesture of a machine.
 */
import { tex } from '../slabYard/engine/tex';
import { toSave, fromSave, keysEverOf } from '../slabYard/engine/rules';
import { openGuarded } from './missionGuard';
import { mapOf, mapMarkup } from './map';
import { mountRound } from '../slabYard/engine/core';
import { GameAudio } from '../engine/audio';
import { NOSE, layout, starsFor, gateOf, applyOp, opTex, frTex, frText, holds, gatesOpen } from './rules';
import { MACHINES } from './machines';

const W0 = 1366;
const H = 768;
const RY = [612, 492, 372]; // the rails of the three floors, on screen: 0 the ground floor, 2 the top
const SPEED = 340; // px a second on the scooter
const OFF = 300; // where Zéro rides on the screen, from the left of the middle 1366
const OFF_MACH = 150; // where he waits while a machine is open
const SHOP = ['#e0524f', '#3b6fd4', '#2fae6b', '#f2b84b', '#8a5cd6'];

const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((u, v) => u[0] - v[0])
    .map((p) => p[1]);

const markup = ({ demo, title }) => `<div class="il-stage ng-stage" id="il-stage">
  <svg class="il-world" id="il-world" viewBox="0 0 ${W0} ${H}" preserveAspectRatio="xMinYMin slice" aria-hidden="true"><defs>
    <symbol id="ng-zero" viewBox="0 0 80 110">
      <circle cx="40" cy="6" r="5" fill="#f2b84b"/><rect x="38" y="8" width="4" height="10" fill="#16203d"/>
      <rect x="12" y="16" width="56" height="36" rx="14" fill="#fff" stroke="#16203d" stroke-width="4"/>
      <rect x="20" y="24" width="40" height="20" rx="9" fill="#16203d"/><rect class="ng-eye" x="27" y="29" width="8" height="10" rx="4" fill="#6ff0ff"/><rect class="ng-eye" x="45" y="29" width="8" height="10" rx="4" fill="#6ff0ff"/>
      <ellipse cx="40" cy="78" rx="28" ry="26" fill="#fff" stroke="#16203d" stroke-width="4"/>
      <rect x="20" y="64" width="40" height="24" rx="6" fill="#0d2233"/></symbol></defs>
    <g id="il-cam"></g>
  </svg>
  <div class="ng-things" id="il-things"></div>
  <div class="ng-mach" id="il-mach"></div>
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
    <button class="il-chip" id="il-theme" data-il-theme></button>
    <button class="il-chip" id="il-full" title="Plein écran" aria-label="Plein écran">⛶</button>
    ${demo ? '<button class="il-chip il-demo" id="il-demo" data-il-demo>Démo ▸</button>' : ''}
  </div>
  <svg class="il-face" id="il-face" viewBox="0 0 80 110" aria-hidden="true"><use href="#ng-zero"/><text id="il-chest" x="40" y="81" text-anchor="middle" font-size="15" font-weight="900" fill="#6ff0ff"></text></svg>
  <div class="il-say" id="il-say"><b>ZÉRO</b><span id="il-sayt"></span></div>
  <div class="il-pad"><button data-il-k="down" aria-label="descendre d’un étage">↓</button><button data-il-k="up" aria-label="monter d’un étage">↑</button><button data-il-k="right" aria-label="rouler">→</button></div>
  <div class="il-card" id="il-card"></div>
  <div class="il-title" hidden>${title}</div>
</div>
<div class="il-round" id="il-round">
  <div class="il-roundbar"><button class="il-chip" id="il-back" data-il-back>← Revenir dans la galerie</button>
    <div class="il-roundsay"><b>ZÉRO</b><span id="il-roundsayt"></span></div></div>
  <div class="il-roundwrap"><div id="il-roundhost"></div></div></div>`;

/** The board of the wall that names what a step of rounds is (the mockup's landmarks). */
const boardOf = (st) =>
  /fiche|révision/i.test(st.name ?? '')
    ? ['#2fae6b', '📘 Fiche de révision']
    : /brevet/i.test(st.name ?? '')
      ? ['#e0524f', '📄 Défi brevet']
      : ['#3b6fd4', `${st.icon ?? '★'} ${st.name ?? ''}`];

export function mountGallery(host, lesson, opts = {}) {
  const NOOP = () => {};
  const plugs = Object.fromEntries(
    ['onSave', 'onModule', 'onEvidence', 'onSound', 'onTheme', 'onExit', 'onNext'].map((k) => [k, opts[k] ?? NOOP]),
  );
  const yard = lesson.yard;
  const steps = yard.steps;
  const preview = Boolean(opts.preview);
  // « Les portiques »: every puzzle is checked once, here — one that has not exactly one path is refused loudly
  const PUZ = (yard.gates ?? []).map((p) => gateOf(p));
  const L = layout(steps, { gates: PUZ.length > 0 });
  const G = {
    s: 0, // the road: Zéro's x
    rail: 0, // the floor he goes to (a press changes it at once; his body follows)
    y: RY[0],
    lean: 0,
    keys: {}, // { right } — held keys
    pad: false, // the pad's → held
    auto: false, // « Démo ▸ » rolls and steers
    W: W0,
    cx: 0, // the camera
    mode: 'walk', // 'walk' | 'quiz' | 'gates' | 'machine' | 'round' | 'card'
    qz: null,
    gt: null,
    gtDone: new Set(),
    gtLast: null,
    mc: null,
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
    roundAt: null,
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

  host.classList.add('il-root', 'ng-root');
  host.dataset.theme = G.theme;
  host.innerHTML = markup({ demo: Boolean(opts.demo), title: tex(yard.title) });
  const $ = (id) => host.querySelector(`#il-${id}`);
  const qa = (sel) => [...host.querySelectorAll(sel)];
  const starsOf = (s) => G.save.stars[s.id] || 0;
  const isDone = (i) => starsOf(steps[i]) > 0;
  /** The gates after step i open when he reaches them (rules.js › gatesOpen: a plain ride, or a replay). */
  const gatesHere = (i) =>
    gatesOpen(i, {
      done: isDone(i),
      nextDone: i + 1 < steps.length && isDone(i + 1),
      replay: G.replay,
      passed: G.gtDone.has(i),
    });
  const rich = (t) => tex(String(t)).replace(/\*([^*<>]+)\*/g, '<em>$1</em>');
  const m = (s) => tex(`$${s}$`);
  const say = (t, mood) => {
    $('sayt').innerHTML = rich(t);
    $('face').style.transform = mood === 'sad' ? 'rotate(6deg)' : '';
    const z = $('hop');
    if (z && mood === 'happy') {
      z.classList.remove('ng-hop');
      void z.getBoundingClientRect();
      z.classList.add('ng-hop');
    }
  };
  const chest = (t) => {
    let v = String(t);
    v = String(v).replace(/^(−?\d+,\d\d)\d+$/, '$1…');
    G.chest = v;
    for (const [id, big] of [
      ['chest', 18],
      ['chestw', 18],
    ]) {
      const e = $(id);
      if (!e) continue;
      e.textContent = v;
      e.setAttribute(
        'font-size',
        String(Math.max(12, big - (v.length > 4 ? 6 : v.length > 3 ? 5 : v.length > 2 ? 3 : 0))),
      );
    }
  };
  const sign = (cap, eq) => {
    $('signcap').textContent = cap;
    $('signeq').innerHTML = eq;
  };

  // —— sound: the worlds' own (`engine/audio.js`), unlocked by the first press or key; the mall's tick and chime ——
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
    // a gate's « clac »: a short square click and a wooden knock
    tick: () => {
      audio.tone({ f: 1250, d: 0.035, type: 'square', g: 0.05 });
      audio.tone({ f: 830, d: 0.06, type: 'sine', g: 0.14 });
    },
    // a change of floor: a little rising (or falling) whistle
    step: (up) => audio.tone({ f: up ? 420 : 560, slide: up ? 1.35 : 0.75, d: 0.09, type: 'triangle', g: 0.12 }),
    // the door: a chime that rises, higher with the number he brings
    chime: (n) =>
      [0, 4, 7, 12, 16].forEach((s, i) =>
        audio.tone({ f: 392 * 2 ** ((s + (Math.abs(n) % 7)) / 12), t: i * 0.09, d: 0.6, type: 'triangle', g: 0.3 }),
      ),
  };

  function hud() {
    $('keys').textContent =
      `${steps.filter((s, i) => s.key && isDone(i)).length} / ${steps.filter((s) => s.key).length}`;
    $('stars').textContent = `${steps.reduce((t, s) => t + starsOf(s), 0)} / ${steps.length * 3}`;
    $('gems').textContent = G.save.wallet ?? 0;
    $('miss').textContent = G.miss;
    $('sound').textContent = `Son : ${G.sound ? 'oui' : 'non'}`;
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
  /** A short pop over Zéro's head (a gem, the new number after a gate). */
  function floatUp(txt) {
    const f = document.createElement('div');
    f.className = 'il-float ng-float';
    f.textContent = txt;
    f.style.left = `${G.s - G.cx - 20}px`;
    f.style.top = `${G.y - 150}px`;
    $('stage').appendChild(f);
    later(() => f.remove(), 1000);
  }
  function store() {
    const save = toSave(G.save, steps, G.keysEver);
    G.keysEver = save.keysEver;
    plugs.onSave(save);
  }
  /** A thing of the mall written in HTML (KaTeX fits its own box), at a FIXED place: x on the road, y on the screen. */
  function thing(x, y, html, cls, data = {}) {
    const t = document.createElement('div');
    t.className = `ng-thing ${cls}`;
    t.innerHTML = html;
    t.style.left = `${x}px`;
    t.style.top = `${y}px`;
    Object.entries(data).forEach(([k, v]) => t.setAttribute(k, v));
    $('things').appendChild(t);
    return t;
  }
  const fade = (els) => {
    els.forEach((e) => e.classList.add('ng-out'));
    later(() => els.forEach((e) => e.remove()), 800);
  };

  // ————————————————————————— the mall, drawn once —————————————————————————
  function buildWorld() {
    const X0 = -1600;
    const X1 = L.end + 2000;
    const Wd = X1 - X0;
    let s = `<rect class="ng-wall" x="${X0}" y="0" width="${Wd}" height="${H}"/><rect class="ng-roof" x="${X0}" y="138" width="${Wd}" height="30"/>`;
    for (let x = X0 + 100; x < X1; x += 130) s += `<path class="ng-mullion" d="M${x} 138v30"/>`; // the glass roof
    for (let x = X0, i = 0; x < X1; x += 520, i++) {
      s += `<rect class="ng-pillar" x="${x + 432}" y="168" width="24" height="472"/>`;
      RY.forEach((y, f) => {
        const c = SHOP[(i + f * 2) % SHOP.length];
        s += `<g class="ng-shop"><rect class="ng-win" x="${x}" y="${y - 104}" width="340" height="100" rx="6"/><rect x="${x}" y="${y - 104}" width="340" height="24" rx="6" fill="${c}" class="ng-awn"/>
          <rect class="ng-shopdoor" x="${x + 262}" y="${y - 70}" width="58" height="66"/><rect x="${x + 24}" y="${y - 62}" width="${70 + (i % 3) * 30}" height="40" rx="6" fill="${c}" class="ng-goods"/></g>`;
      });
      // an escalator, as decoration, every other bay
      if (i % 2)
        [0, 1].forEach((f) => {
          s += `<path class="ng-escal" d="M${x + 350} ${RY[f]}L${x + 424} ${RY[f + 1]}"/><path class="ng-escal" d="M${x + 350} ${RY[f] - 30}L${x + 424} ${RY[f + 1] - 30}" style="stroke-width:4"/>`;
        });
    }
    RY.forEach((y) => {
      s += `<rect class="ng-rail" x="${X0}" y="${y}" width="${Wd}" height="10" rx="3"/><rect class="ng-mullion-f" x="${X0}" y="${y + 10}" width="${Wd}" height="5"/>`;
    });
    s += `<rect class="ng-floor" x="${X0}" y="640" width="${Wd}" height="128"/>`;
    for (let x = X0; x < X1; x += 120) s += `<path class="ng-tile" d="M${x} 640v128"/>`;
    // a landmark: a banner hung under the glass roof, above the top floor's shop fronts
    const board = (x, c, label) => {
      thing(x, 216, rich(label), 'ng-lmk').style.setProperty('--ng-lmk', c);
    };
    L.steps.forEach((p, i) => {
      const st = steps[i];
      if (p.quiz) {
        board(p.quiz.from + 120, '#f2b84b', `${st.icon ?? '🔥'} ${st.name ?? 'Échauffement'}`);
        // the warm-up road: a portal on each floor, at the fixed x of each stretch
        p.quiz.gates.forEach((X) =>
          RY.forEach((y) => {
            s += `<path class="ng-portal" data-fixed="portal" d="M${X - 56} ${y}v-104h112v104"/>`;
          }),
        );
        return;
      }
      // a stop: Zéro is held at `wall` while the step is not done — a barrier across the floors, lifted once done
      const bx = p.wall + NOSE + 34;
      s += `<g id="il-gate${i}" class="ng-bar"><rect x="${bx - 7}" y="230" width="14" height="410" rx="7"/>${RY.map((y) => `<rect class="ng-barstripe" x="${bx - 7}" y="${y - 70}" width="14" height="40"/>`).join('')}</g>`;
      if (st.rounds) {
        const [c, label] = boardOf(st);
        board(p.wall + 200, c, label);
      } else board(p.wall + 200, '#19a3a8', `${st.icon ?? '⚙️'} ${st.name ?? ''}`);
      if (p.portiques) {
        const { banks, door } = p.portiques;
        // the gates: an arch on each floor of each bank; their operations are dealt when he arrives
        banks.forEach((X) =>
          RY.forEach((y) => {
            s += `<path class="ng-arch" d="M${X - 50} ${y}v-92q0-16 16-16h68q16 0 16 16v92"/>`;
          }),
        );
        s += `<g class="ng-door" id="il-door${i}"><rect class="ng-doorframe" x="${door - 8}" y="222" width="76" height="418" rx="6"/><rect class="ng-doorleaf" x="${door}" y="230" width="60" height="410" rx="4"/><circle cx="${door + 48}" cy="440" r="6" fill="#f2b84b"/></g>`;
      }
    });
    board(L.end - 260, '#f2b84b', 'ℹ️ L’accueil');
    s += `<g transform="translate(${L.end} 640)"><path d="M-70 0v-150q0-60 70-60t70 60v150z" class="ng-exit"/></g>`;
    s += `<g id="il-zerog"><g id="il-zerob"><g id="il-hop">
      <use href="#ng-zero" x="-34" y="-108" width="58" height="80"/><text id="il-chestw" x="-5" y="-42" text-anchor="middle" font-size="15" font-weight="900" fill="#6ff0ff"></text>
      <path d="M-40 -14h70" stroke="#16203d" stroke-width="8" stroke-linecap="round"/><path d="M30 -14L40 -84h-16" fill="none" stroke="#16203d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
      <g transform="translate(-32 -8)"><g id="il-wh1"><circle r="9" fill="#19a3a8" stroke="#16203d" stroke-width="3"/><path d="M-7 0h14M0 -7v14" stroke="#16203d" stroke-width="2"/></g></g>
      <g transform="translate(32 -8)"><g id="il-wh2"><circle r="9" fill="#19a3a8" stroke="#16203d" stroke-width="3"/><path d="M-7 0h14M0 -7v14" stroke="#16203d" stroke-width="2"/></g></g></g></g></g>`;
    $('cam').innerHTML = s;
    steps.forEach((_, i) => isDone(i) && openWay(i, false));
  }
  function openWay(i, anim = true) {
    const gate = $(`gate${i}`);
    if (!gate) return;
    if (anim) gate.classList.add('ng-lift');
    else gate.style.display = 'none';
  }

  // ————————————————————————— the warm-up road: three portals per stretch, two stretches per question —————————————————————————
  function openQuiz(i) {
    G.mode = 'quiz';
    host.dataset.ilPhase = 'quiz';
    G.qz = { i, k: 0, t: 0, first: [], X: null, boards: [] };
    ask();
    say(
      steps[i].quiz.intro ??
        'La question est sur le panneau. Ses trois réponses t’attendent plus loin, *une par étage* : change d’étage avec *↑* *↓*, roule avec *→*, et passe par *la bonne réponse*.',
    );
  }
  function ask() {
    const z = G.qz;
    const items = steps[z.i].quiz.items;
    const it = items[z.k];
    const X = L.steps[z.i].quiz.gates[2 * z.k + z.t];
    // the answers are dealt anew on every stretch: the floor of an answer is never the same by habit
    const order = shuffle([0, 1, 2]);
    fade(z.boards.map((b) => b.el));
    z.boards = RY.map((y, f) => {
      const el = thing(X, y - 56, tex(it.o[order[f]]), 'ng-choice ng-drop', {
        'data-ng-portal': String(2 * z.k + z.t),
        'data-ng-floor': String(f),
      });
      return { floor: f, n: order[f], ok: order[f] === it.a, el };
    });
    z.X = X;
    sign(`Question ${z.k + 1} sur ${items.length}${z.t ? ' — deuxième essai' : ''}`, tex(it.q));
    chest(it.chest ?? '?');
  }
  /** His nose reaches the portals: the floor he is on is his answer. He never goes back. */
  function crossPortal() {
    const z = G.qz;
    const items = steps[z.i].quiz.items;
    const it = items[z.k];
    const b = z.boards[G.rail];
    z.X = null;
    if (b.ok) {
      if (z.t === 0) z.first[z.k] = true;
      b.el.classList.add('ng-good');
      SFX.good();
      say(`${it.why ?? 'Oui !'} Continue avec *→*.`, 'happy');
      z.k++;
      z.t = 0;
    } else {
      // what is wrong with HIS choice — never the right one, never the right portal
      b.el.classList.add('ng-bad');
      const why = it.no?.[b.n] ?? 'Ce n’est pas ça : regarde encore.';
      if (z.t === 0) {
        z.first[z.k] = false;
        z.t = 1;
        miss(`${why} La même question t’attend un peu plus loin.`);
      } else {
        miss(`${why} On passe à la suite : cette question reviendra dans ton bilan.`);
        z.k++;
        z.t = 0;
      }
    }
    if (z.k < items.length) return later(() => G.qz === z && ask(), 800);
    later(() => G.qz === z && closeQuiz(), 1300);
  }
  function closeQuiz() {
    const z = G.qz;
    if (!z) return;
    const st = steps[z.i];
    const items = st.quiz.items;
    const right = z.first.filter(Boolean).length;
    const weak = [...new Set(items.filter((_, k) => !z.first[k]).map((q) => q.skill))]
      .map((id) => st.quiz.skills?.[id])
      .filter(Boolean);
    fade(z.boards.map((b) => b.el));
    G.qz = null;
    delete host.dataset.ilPhase;
    const report = `<p><b>${right} sur ${items.length}</b> du premier coup.</p>${
      weak.length
        ? `<div class="il-rule">${weak.map((s) => `<p>À revoir : ${tex(s.name)}</p><p class="il-recall">${tex(s.recall ?? '')}</p>`).join('')}</div>`
        : ''
    }`;
    stepDone(z.i, right >= items.length ? 3 : right >= items.length - 2 ? 2 : 1, report);
  }

  // ————————————————————————— between two steps: « Les portiques » —————————————————————————
  function openGates(i) {
    const p = L.steps[i].portiques;
    // the n-th gap with gates plays the n-th puzzle (gaps after a machine, or after a step that asks for them)
    const nth = L.steps.slice(0, i + 1).filter((p) => p.portiques).length - 1;
    const pz = PUZ[nth % PUZ.length];
    G.mode = 'gates';
    host.dataset.ilPhase = 'gates';
    const perm = pz.banks.map(() => shuffle([0, 1, 2]));
    const gt = {
      i,
      pz,
      perm,
      val: pz.start,
      took: [null, null],
      over: false,
      first: G.gtDone.size === 0,
      els: p.banks.map((X, k) =>
        RY.map((y, f) =>
          thing(X, y - 56, m(opTex(pz.banks[k][perm[k][f]])), 'ng-choice ng-op ng-drop', {
            'data-ng-gate': String(k),
            'data-ng-floor': String(f),
          }),
        ),
      ),
      door: thing(p.door + 30, 196, `sortie : ${m(frTex(pz.target))}`, 'ng-choice ng-lock ng-drop', {
        'data-ng-door': '',
      }),
    };
    G.gt = gt;
    sign('Les portiques', tex(`Entre avec $${frTex(pz.start)}$, sors avec $${frTex(pz.target)}$`));
    chest(frText(pz.start));
    say(
      gt.first
        ? `Mon écran affiche $${frTex(pz.start)}$. Chaque portique *change mon nombre* quand je le traverse. La porte veut $${frTex(pz.target)}$ : choisis ton étage, deux fois.`
        : `Encore des portiques : j’entre avec $${frTex(pz.start)}$, la porte veut $${frTex(pz.target)}$.`,
    );
  }
  function crossBank(k) {
    const gt = G.gt;
    const n = gt.perm[k][G.rail];
    const op = gt.pz.banks[k][n];
    gt.took[k] = n;
    gt.val = applyOp(op, gt.val);
    chest(frText(gt.val));
    SFX.tick();
    floatUp(frText(gt.val));
    gt.els[k].forEach((e, f) => e.classList.add(f === G.rail ? 'ng-took' : 'ng-dim'));
  }
  function crossDoor() {
    const gt = G.gt;
    const { start, target } = gt.pz;
    gt.over = true;
    const ok = gt.val === target;
    const door = $(`door${gt.i}`);
    G.gtDone.add(gt.i);
    G.gtLast = { step: steps[gt.i].id, ok, val: gt.val, target };
    if (ok) {
      door?.classList.add('ng-open');
      gt.door.classList.add('ng-good');
      SFX.chime(target);
      later(SFX.gem, 380);
      G.save.wallet = Math.min(999, (G.save.wallet ?? 0) + 1);
      store();
      hud();
      floatUp('+💎');
      say(`$${frTex(start)}$ est devenu $${frTex(target)}$ : la porte s’ouvre. Continue avec *→*.`, 'happy');
    } else {
      // his number and the door's — never the path; the door lets him through, he never goes back
      door?.classList.add('ng-pass');
      SFX.ui();
      say(
        `Tu sors avec $${frTex(gt.val)}$ : la porte voulait $${frTex(target)}$. Elle te laisse passer, sans gemme cette fois. Continue avec *→*.`,
        'sad',
      );
    }
    G.gt = null;
    G.mode = 'walk';
    delete host.dataset.ilPhase;
    const els = [...gt.els.flat(), gt.door];
    later(() => {
      fade(els);
      if (G.mode === 'walk') {
        chest('x');
        sign(yard.world, tex(yard.title));
      }
    }, 1800);
  }

  // ————————————————————————— a machine, laid over the mall —————————————————————————
  /** A ghost follows the pointer; `drop(el, target)` decides. The stage is scaled: the ghost lives in its own pixels. */
  function drag(el, drop) {
    el.style.touchAction = 'none';
    el.onpointerdown = (e) => {
      if (el.classList.contains('ng-gone') || G.demo) return;
      e.preventDefault();
      const g = el.cloneNode(true);
      g.classList.add('ng-ghost');
      // the ghost leaves the machine, whose colours are variables of `.ng-machine`: it carries the label's own look
      const look = getComputedStyle(el);
      g.style.background = look.backgroundImage !== 'none' ? look.backgroundImage : look.backgroundColor;
      g.style.boxShadow = look.boxShadow;
      g.style.color = look.color;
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
      const cool = () => qa('.ng-hot').forEach((z) => z.classList.remove('ng-hot'));
      at(e);
      el.style.opacity = 0.3;
      const move = (ev) => {
        at(ev);
        cool();
        under(ev)?.closest?.('[data-ng-drop]')?.classList.add('ng-hot');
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
  /**
   * « La halte s’ouvre » — OPT-IN: a step whose `machine.mission` exists (`{ stops, id }`, the lesson's content) opens
   * « L’atelier des machines » full screen instead of its machine (`missionHost.jsx`, loaded on demand). The gallery
   * slides away and comes back at the seal; the atelier's memory lives in `G.memory` for this run only, never saved.
   * The mode stays 'machine' (a walk and « Démo ▸ » read it as any machine).
   */
  function openMission(i) {
    const st = steps[i];
    const spec = st.machine.mission;
    G.mode = 'machine';
    G.auto = false;
    host.dataset.ilPhase = 'mission';
    host.classList.add('ng-has-mission');
    audio.setMusic(false);
    G.memory ??= { state: null };
    const mc = { i, miss: 0, api: null };
    G.mc = mc;
    const el = document.createElement('div');
    el.className = 'ng-mission';
    el.id = 'il-mission';
    el.dataset.ngMission = spec.id;
    $('stage').appendChild(el);
    const close = (miss) => {
      if (G.mc !== mc) return;
      G.mc = null;
      host.classList.remove('ng-mission-full');
      later(() => host.classList.remove('ng-missioning'), 30);
      later(() => {
        mc.api?.dispose();
        if (G.ms === mc.api) G.ms = null;
        el.remove();
        delete host.dataset.ilPhase;
        audio.setMusic(true);
        stepDone(i, starsFor(miss));
      }, 700);
    };
    // the atelier could not load in time, could not mount, or broke once mounted: the stop plays its OWN machine —
    // never mode 'machine' in front of an empty mall (missionGuard.js)
    const fallback = () => {
      G.mc = null;
      if (G.ms === mc.api) G.ms = null;
      try {
        mc.api?.dispose();
      } catch {
        /* a broken tree: it goes with its element */
      }
      el.remove();
      host.classList.remove('ng-has-mission', 'ng-missioning', 'ng-mission-full');
      audio.setMusic(true);
      openMachine(i, true);
    };
    later(() => G.mc === mc && !mc.api && say('L’atelier se prépare…'), 1200);
    openGuarded({
      load: () => import('./missionHost'),
      alive: () => !G.dead && G.mc === mc,
      later,
      fallback,
      mount: ({ mountMission }, fail) => {
        mc.api = mountMission(el, {
          stops: spec.stops,
          id: spec.id,
          memory: G.memory,
          soundOn: () => G.sound,
          onDone: close,
          onFail: fail,
        });
        G.ms = mc.api;
        later(() => G.mc === mc && host.classList.add('ng-missioning'), 40);
        later(() => G.mc === mc && host.classList.add('ng-mission-full'), 720);
      },
    });
  }
  function openMachine(i, plain = false) {
    const st = steps[i];
    if (st.machine.mission && !plain) return openMission(i);
    G.mode = 'machine';
    G.auto = false;
    host.dataset.ilPhase = 'machine';
    const box = $('mach');
    box.innerHTML = '';
    box.classList.add('ng-on');
    const mc = { i, miss: 0, api: null };
    G.mc = mc;
    mc.api = MACHINES[st.machine.kind](
      {
        box,
        m,
        tex: rich,
        say,
        sign,
        chest,
        miss,
        good: SFX.good,
        tick: SFX.tick,
        later,
        wait,
        drag,
      },
      st.machine,
      () => {
        if (G.mc !== mc) return;
        box.classList.remove('ng-on');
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
    G.auto = false;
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
        const mm = missed + (r.miss ?? 0);
        const stars = r.stars ?? given;
        if (k + 1 < st.rounds.length) return openRounds(i, k + 1, mm, stars);
        closeRounds();
        stepDone(i, Number.isInteger(stars) ? Math.max(1, Math.min(3, stars)) : starsFor(mm));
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
    // a replay goes on through every LATER stop (this one is behind him now); it ends at the first stop he had never
    // done
    G.replay = first || G.replay === null ? null : i + 1;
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
    card(
      `<div class="il-cardstars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
       <h2>${st.key && first ? `Clé gagnée : ${tex(st.key.name)}` : `${tex(st.name)} : réussi`}</h2>${rule}
       ${extra}<p>${tex(st.bravo ?? '')}</p>
       <div class="il-cardrow"><button class="il-go" data-il-continue>${all && first ? 'Voir le bilan' : 'Continuer ▸'}</button></div>`,
      () => (all && first ? finish() : walkOn()),
    );
  }
  function walkOn() {
    G.mode = 'walk';
    sign(yard.world, tex(yard.title));
    chest('x');
    say('La voie est libre : roule avec *→*.');
  }
  function card(html, onGo) {
    G.mode = 'card';
    G.keys = {};
    G.pad = false;
    G.auto = false;
    const c = $('card');
    c.innerHTML = `<div>${html}</div>`;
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
      `<h2>Tu es au bout de la galerie !</h2><div class="il-cardstars">★ ${total} / ${steps.length * 3}</div>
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
    const model = mapOf({ steps, L, stars: steps.map((s) => starsOf(s)), preview, s: G.s });
    // a teacher's preview writes nothing: no restart there
    const again = preview ? '' : '<button data-il-restart>Recommencer la leçon</button>';
    const c = card(
      `<h2>Le plan de la galerie</h2>${mapMarkup(model, rich)}
       <div class="il-cardrow" data-ng-map-row>${again}<button class="il-go" data-il-continue>Fermer</button></div>
       <div class="ng-confirm" data-ng-confirm hidden><p>Tu recommences la leçon depuis le début ? Tes étoiles de cette leçon repartent de zéro.</p>
       <div class="il-cardrow"><button class="il-go" data-il-restart-yes>Recommencer</button><button data-il-restart-no>Annuler</button></div></div>`,
      () => (G.mode = 'walk'),
    );
    c.firstElementChild.classList.add('ng-mapcard');
    c.querySelectorAll('[data-il-go]').forEach(
      (b) =>
        (b.onclick = () => {
          SFX.ui();
          c.style.display = 'none';
          c.firstElementChild.classList.remove('ng-mapcard');
          goTo(+b.dataset.ilGo);
        }),
    );
    const row = c.querySelector('[data-ng-map-row]');
    const ask = c.querySelector('[data-ng-confirm]');
    const restartBtn = c.querySelector('[data-il-restart]');
    if (restartBtn)
      restartBtn.onclick = () => {
        SFX.ui();
        row.hidden = true;
        ask.hidden = false;
      };
    c.querySelector('[data-il-restart-no]').onclick = () => {
      SFX.ui();
      ask.hidden = true;
      row.hidden = false;
    };
    c.querySelector('[data-il-restart-yes]').onclick = () => {
      c.style.display = 'none';
      c.firstElementChild.classList.remove('ng-mapcard');
      restart();
    };
  }
  /**
   * « Recommencer la leçon » (owner, 2026-12-03): THIS lesson's world starts again — its stars, gems, best scores, the
   * diamonds and slips of the run, the gates passed, the atelier's memory, Zéro's place — written through the same save
   * as every step (`store` → `plugs.onSave`, which keeps the kit's own parts of the save). The keys he EVER held
   * (`keysEver`) stay, and nothing already sent to the server (learning evidence, modules) is touched.
   */
  function restart() {
    G.save = fromSave(null, steps);
    G.memory = null;
    G.gtDone.clear();
    G.gtLast = null;
    G.replay = null;
    G.miss = 0;
    G.tried = new Set();
    G.keys = {};
    G.pad = false;
    G.auto = false;
    store();
    // the mall drawn again: every passage closed; its signposts once (they are things of the road)
    qa('.ng-lmk').forEach((e) => e.remove());
    buildWorld();
    G.mode = 'walk';
    G.s = 0;
    G.rail = 0;
    G.cx = G.s - offset();
    hud();
    sign(yard.world, tex(yard.title));
    chest('x');
    SFX.win();
    say(yard.hello);
  }
  /** Zéro is put just before the step, which opens again when he rolls into it. */
  function goTo(i) {
    G.mode = 'walk';
    G.replay = i;
    // the road is replayed from here: the gate games of the gaps ahead play again too, and the atelier's missions
    // start from an empty table, as on a return (a table full of this run's numbers left a replayed stop no fresh
    // order and no number to seal: walk of 2026-12-03)
    G.memory = null;
    [...G.gtDone].forEach((k) => k >= i && G.gtDone.delete(k));
    G.s = Math.max(0, (steps[i].quiz ? L.steps[i].quiz.from : L.steps[i].wall) - 160);
    G.cx = G.s - offset();
    say(`${steps[i].name} : roule avec *→*.`);
  }

  // ————————————————————————— the keys: → held, ↑ ↓ one floor per press —————————————————————————
  const KEYS = { ArrowRight: 'right', ArrowLeft: 'left', ArrowUp: 'up', ArrowDown: 'down', Enter: 'enter' };
  const moving = () => G.mode === 'walk' || G.mode === 'quiz' || G.mode === 'gates';
  /** One floor up or down: a press is an event, so it can never stick. */
  const floor = (d) => {
    if (!moving()) return;
    const r = Math.max(0, Math.min(2, G.rail + d));
    if (r === G.rail) return;
    G.rail = r;
    SFX.step(d > 0);
  };
  const kd = (e) => {
    if (['INPUT', 'TEXTAREA'].includes(e.target?.tagName) || !KEYS[e.key]) return;
    const k = KEYS[e.key];
    if (G.mode === 'machine') {
      if (G.mc?.api?.onKey) {
        G.mc.api.onKey(k);
        e.preventDefault();
      }
      return;
    }
    if (!moving()) return;
    e.preventDefault();
    if (!G.demo) G.auto = false;
    if (k === 'right') G.keys.right = true;
    else if ((k === 'up' || k === 'down') && !e.repeat) floor(k === 'up' ? 1 : -1);
  };
  // a key RELEASED is always released, whatever is on screen — and nothing stays pressed when the window loses the keys
  const release = (e) => KEYS[e.key] === 'right' && (G.keys.right = false);
  const dropKeys = () => {
    G.keys = {};
    G.pad = false;
  };
  const onHide = () => document.hidden && dropKeys();
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', release, true);
  window.addEventListener('blur', dropKeys);
  document.addEventListener('visibilitychange', onHide);
  qa('[data-il-k]').forEach((b) => {
    const k = b.dataset.ilK;
    if (k === 'right') {
      b.onpointerdown = () => {
        G.auto = false;
        G.pad = true;
      };
      b.onpointerup = b.onpointerleave = b.onpointercancel = () => (G.pad = false);
    } else b.onpointerdown = () => floor(k === 'up' ? 1 : -1);
  });

  // ————————————————————————— the ride —————————————————————————
  const offset = () => (G.W - W0) / 2 + (G.mode === 'machine' ? OFF_MACH : OFF);
  /** The floor « Démo ▸ » takes: the right answer's, the path's gate. */
  function autoRail() {
    if (G.mode === 'quiz' && G.qz?.X != null) return G.qz.boards.find((b) => b.ok).floor;
    if (G.mode === 'gates' && G.gt) {
      const k = G.gt.took.findIndex((t) => t === null);
      if (k >= 0) return G.gt.perm[k].indexOf(G.gt.pz.path[k]);
    }
    return G.rail;
  }
  let raf = 0;
  function frame(now) {
    if (G.dead) return;
    const dt = Math.min(0.05, (now - G.last) / 1000);
    G.last = now;
    let rolled = 0;
    if (moving()) {
      if (G.auto) G.rail = autoRail();
      if (G.keys.right || G.pad || G.auto) {
        const s0 = G.s;
        let ns = Math.min(L.end, G.s + SPEED * dt);
        // a step not done yet (or asked again) holds him at its stop, and opens
        for (let i = 0; i < steps.length; i++) {
          if (steps[i].quiz || !holds(i, isDone(i), G.replay) || G.s > L.steps[i].wall + 4) continue;
          if (ns >= L.steps[i].wall) {
            ns = L.steps[i].wall;
            G.keys = {};
            G.pad = false;
            G.s = ns;
            G.rail = 0;
            if (steps[i].machine) openMachine(i);
            else openRounds(i);
          }
          break;
        }
        G.s = ns;
        rolled = G.s - s0;
        if (G.mode === 'walk') {
          const q = steps.findIndex(
            (st, i) =>
              st.quiz &&
              holds(i, isDone(i), G.replay) &&
              G.s >= L.steps[i].quiz.from &&
              G.s + NOSE < L.steps[i].quiz.gates[0],
          );
          if (q >= 0) openQuiz(q);
        }
        if (G.mode === 'walk' && PUZ.length) {
          const k = L.steps.findIndex(
            (p, i) => p.portiques && gatesHere(i) && G.s >= p.portiques.from && G.s + NOSE < p.portiques.banks[0] - 40,
          );
          if (k >= 0) openGates(k);
        }
        const nose0 = s0 + NOSE;
        const nose = G.s + NOSE;
        if (G.mode === 'quiz' && G.qz.X != null && nose0 < G.qz.X && nose >= G.qz.X) crossPortal();
        if (G.mode === 'gates' && G.gt && !G.gt.over) {
          const p = L.steps[G.gt.i].portiques;
          p.banks.forEach((X, k) => G.gt.took[k] === null && nose0 < X && nose >= X && crossBank(k));
          if (G.gt.took.every((t) => t !== null) && nose0 < p.door && nose >= p.door) crossDoor();
        }
      }
    } else if (G.mode === 'machine') G.rail = 0;
    // his body follows the floor he chose, and leans while it changes floor
    const dy = RY[G.rail] - G.y;
    G.y += dy * Math.min(1, 9 * dt);
    G.lean += (Math.max(-14, Math.min(14, dy * 0.12)) - G.lean) * Math.min(1, 12 * dt);
    G.cx += (G.s - offset() - G.cx) * Math.min(1, 5 * dt);
    $('cam').setAttribute('transform', `translate(${(-G.cx).toFixed(1)} 0)`);
    $('things').style.transform = `translate(${(-G.cx).toFixed(1)}px,0px)`;
    const bob = rolled ? Math.sin(now / 70) * 1.2 : 0;
    $('zerog').setAttribute('transform', `translate(${G.s.toFixed(1)} ${(G.y + bob).toFixed(1)})`);
    $('zerob').setAttribute('transform', `rotate(${G.lean.toFixed(1)} 0 -8)`);
    const turn = ((G.s / 9) * 180) / Math.PI;
    $('wh1').setAttribute('transform', `rotate(${turn.toFixed(1)})`);
    $('wh2').setAttribute('transform', `rotate(${turn.toFixed(1)})`);
    raf = requestAnimationFrame(frame);
  }

  // ————————————————————————— « Démo ▸ »: plays what is in front of Zéro —————————————————————————
  async function demo() {
    if (G.demo || G.dead) return;
    G.demo = true;
    try {
      if (G.mode === 'card') return void host.querySelector('#il-card [data-il-continue]')?.click();
      if (G.mode === 'round') return void (await G.round?.solve());
      if (G.mode === 'machine') return void (await G.mc?.api?.solve());
      if (G.mode === 'walk') {
        // forward only: to just before the next thing that waits for him
        const ahead = [];
        L.steps.forEach((p, i) => {
          const pending = holds(i, isDone(i), G.replay);
          if (steps[i].quiz && pending) ahead.push(p.quiz.from);
          else if (!steps[i].quiz && pending) ahead.push(p.wall);
          if (p.portiques && gatesHere(i)) ahead.push(p.portiques.from);
        });
        const to = Math.min(...ahead.filter((x) => x > G.s + 4));
        if (Number.isFinite(to) && to - 30 > G.s) G.s = to - 30;
      } else if (G.mode === 'quiz' && G.qz.X != null && G.qz.X - NOSE - 160 > G.s) G.s = G.qz.X - NOSE - 160;
      G.auto = true;
    } finally {
      G.demo = false;
    }
  }

  // ————————————————————————— buttons, the window, the first words —————————————————————————
  $('quit').onclick = () => plugs.onExit();
  $('map').onclick = openMap;
  $('back').onclick = () => {
    closeRounds();
    say('Le passage reste fermé : reviens quand tu veux.');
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
  // the stage covers the whole window: as wide as the window, never under 1366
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
  // a lesson whose stops open a mission fetches the atelier NOW, while he rolls: at the stop it is already there
  if (steps.some((s) => s.machine?.mission)) import('./missionHost').catch(() => {});
  const firstOpen = steps.findIndex((_, i) => !isDone(i));
  if (firstOpen > 0)
    G.s = Math.max(0, (steps[firstOpen].quiz ? L.steps[firstOpen].quiz.from : L.steps[firstOpen].wall) - 260);
  // a RETURN to the lesson (OPT-IN `yard.gatesOnReturn`, owner 2026-12-03: « a fun game between the steps »): the
  // gap before his next stop has gates → he starts BEFORE them, so the stop is reached through its game
  const gap = firstOpen > 0 ? L.steps[firstOpen - 1].portiques : null;
  if (yard.gatesOnReturn && gap && PUZ.length) G.s = Math.max(0, gap.from - 120);
  if (firstOpen < 0) G.s = L.end - 200;
  G.cx = G.s - offset();
  sign(yard.world, tex(yard.title));
  chest('x');
  say(
    firstOpen === 0
      ? yard.hello
      : 'Te revoilà dans la galerie. Roule avec *→*, change d’étage avec *↑* *↓*. Mon écran montre *le nombre que je transporte*.',
  );
  raf = requestAnimationFrame(frame);
  if (opts.demo)
    window.__gallery = {
      state: () => ({
        mode: G.mode,
        at: G.mc
          ? steps[G.mc.i].id
          : G.qz
            ? `${steps[G.qz.i].id}:q${G.qz.k}`
            : G.gt
              ? `${steps[G.gt.i].id}:gates`
              : G.roundAt
                ? `${steps[G.roundAt[0]].id}:${G.roundAt[1]}`
                : null,
        stars: { ...G.save.stars },
        miss: G.miss,
        wallet: G.save.wallet ?? 0,
        s: Math.round(G.s),
        rail: G.rail,
        y: Math.round(G.y),
        cam: Math.round(G.cx),
        rolling: Boolean(G.keys.right || G.pad || G.auto),
        chest: G.chest,
        quiz: G.qz
          ? { step: steps[G.qz.i].id, k: G.qz.k, try: G.qz.t, X: G.qz.X, n: steps[G.qz.i].quiz.items.length }
          : null,
        boards: G.qz && G.qz.X != null ? G.qz.boards.map((b) => ({ floor: b.floor, ok: b.ok })) : null,
        gates: G.gt
          ? {
              step: steps[G.gt.i].id,
              start: G.gt.pz.start,
              target: G.gt.pz.target,
              val: G.gt.val,
              next: G.gt.took.findIndex((t) => t === null),
              banks: L.steps[G.gt.i].portiques.banks,
              door: L.steps[G.gt.i].portiques.door,
              floors: G.gt.perm.map((p, k) => p.map((n) => G.gt.pz.banks[k][n])),
              pathFloors: G.gt.pz.path.map((n, k) => G.gt.perm[k].indexOf(n)),
            }
          : null,
        lastGates: G.gtLast,
        finished: steps.every((_, k) => isDone(k)),
        audio: { on: G.sound, ctx: audio.ctx?.state ?? null },
      }),
      steps: steps.map((s) => ({
        id: s.id,
        machine: s.machine?.kind ?? null,
        quiz: Boolean(s.quiz),
        rounds: s.rounds?.length ?? 0,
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
      window.removeEventListener('keyup', release, true);
      window.removeEventListener('blur', dropKeys);
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('resize', fit);
      ro?.disconnect();
      G.round?.dispose();
      G.ms?.dispose();
      window.removeEventListener('pointerdown', startAudio, true);
      window.removeEventListener('keydown', startAudio, true);
      audio.dispose();
      if (window.__gallery) delete window.__gallery;
      host.innerHTML = '';
      host.classList.remove('il-root', 'ng-root', 'ng-has-mission', 'ng-missioning', 'ng-mission-full');
      delete host.dataset.theme;
      delete host.dataset.ilPhase;
    },
  };
}
