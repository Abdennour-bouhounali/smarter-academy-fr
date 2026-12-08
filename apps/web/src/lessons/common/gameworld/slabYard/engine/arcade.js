/**
 * « LA COURSE DE ZÉRO » — THE ARCADE ROUND of the slab yard (GAME_WORLD.md « The slab yard » › the arcade): a small
 * 2D platform game, side view, where the student PLAYS. Zéro runs on the building site (← → or the ◀ ▶ buttons) and
 * jumps (↑, space, or ⤒); a sign asks a calculation, three pallets hang ahead, each carrying one answer; he must land ON
 * the right one. The right pallet holds and lifts him over the wall to the next stretch (points, combo, a chime); a
 * pallet that is not the right one gives way under him and the sign says what that answer would mean (the lesson's
 * reason) — a heart is lost; three hearts. Each stretch is a little faster. Gaps and a rolling crate make running and
 * jumping matter, but the difficulty is the MATHEMATICS: a fall in a gap or a bump on a crate costs no heart, the hit
 * boxes are generous, a jump is allowed a moment after leaving an edge (coyote time) and a moment before landing (buffer).
 *
 *   arcade({ intro, gen, goals = [6, 9, 12], questions, rest = false, title })
 *     gen()      the SAME generator as the sprint: { q, o: [options], a: index of the right one, why?: [a reason per
 *                option] } — a sentence of the lesson (its `$…$` typeset). `why[k]` is what the sign says when the
 *                pallet of option k gives way (a generic sentence otherwise).
 *     goals      right pallets (on the first landing) for ★, ★★, ★★★ — the sprint's goals; `questions` defaults to
 *                goals[2] + 1 (one slip still gives three stars).
 *     rest       a BREAK between two keys (`arcadeBreak`): three questions, no stars of its own, no miss counted.
 *   The switch from the sprint is one word: `sprint({ intro, gen, goals })` → `arcade({ intro, gen, goals })`.
 *
 * It sends NO evidence (a game answer is not an exam answer). Its solver steers Zéro through the game's OWN input (the
 * same `keys` the keyboard and the buttons set), at triple speed. The loop is an animation frame of the engine's
 * resources (`resources.js › frame`), the keys are listened to on the window only while the round is on the board, the
 * game pauses when the tab is hidden, and everything stops with the round. The best score is kept in the save's `yard`.
 */
import {
  G,
  $,
  html,
  zero,
  line,
  done,
  setSolver,
  setStars,
  SFX,
  wide,
  resources,
  bestScore,
  bestOf,
  earn,
  slipsOf,
  addSlip,
  dropSlip,
} from './core.js';
import { tex } from './tex';

const H = 600; // the world's height on screen, in world units (the board's height is H units)
const GY = 500; // the top of the ground
const PW = 46; // Zéro's box
const PH = 66;
const GRAV = 2500;
const JUMP = 960; // ≈ 184 units high, ≈ 0.77 s in the air
const PALLET = { w: 150, h: 54, top: GY - 132, gap: 196, up: GY - 292 };
const WALL = { w: 72, top: GY - 262 };
const COYOTE = 0.12;
const BUFFER = 0.15;

const rnd = (i) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((u, w) => u[0] - w[0])
    .map((p) => p[1]);
const of = (a, b) => `${a} / ${b}`;
const WHY = 'Cette palette ne porte pas le résultat du calcul : refais-le signe par signe.';

/** The colours of the yard, for the canvas (the light and the dark look). */
const LOOK = {
  light: {
    sky: ['#bfe1ff', '#fbe6cc'],
    sun: '#ffd27a',
    far: '#c9d7ef',
    crane: '#f2b84b',
    craneDark: '#c98f22',
    ground: '#dcc8a0',
    groundTop: '#b6955f',
    groundLine: '#c9b183',
    wood: '#b07a45',
    woodDark: '#7c5128',
    wall: ['#3b6fd4', '#19a38a', '#f2b84b'],
    ink: '#16203d',
    pit: '#8d7652',
  },
  dark: {
    sky: ['#0d1430', '#2c2a5c'],
    sun: '#f4f1d0',
    far: '#1c2650',
    crane: '#8f7836',
    craneDark: '#5f4f22',
    ground: '#3a3452',
    groundTop: '#5a4f78',
    groundLine: '#4a4366',
    wood: '#8a5d34',
    woodDark: '#5c3c1f',
    wall: ['#2f5bb0', '#15826e', '#c9952f'],
    ink: '#f4f6ff',
    pit: '#221e33',
  },
};
const FACE = ['#3b6fd4', '#19a38a', '#7a5ad6'];

/** A short break between two keys: three questions, no stars of its own (`arcade({ …, rest: true })`). */
export const arcadeBreak = ({ intro, gen, title = 'Pause : la course de Zéro', questions = 3 }) =>
  arcade({ intro, gen, title, questions, rest: true });

export function arcade({
  title = 'La course de Zéro',
  intro,
  gen,
  goals = [6, 9, 12],
  questions,
  rest = false,
  onAnswer = null, // (index of the question, right at the first try?) — a diagnostic keeps the detail; `false` back: not counted
  extra = null, // () => how many questions the caller has ADDED to the run so far (a second question after a miss)
  onEnd = null, // ({ right, total, score, show(html), finish(msg) }) — the caller shows its own end (a report) and ends the round
  slips = true, // the questions he slipped on in earlier runs come back (never in a diagnostic, which asks its own)
  boss = false, // the run before the exam sheet: faster from the start
}) {
  // THE SLIPS COME BACK: what he got wrong before this run is asked again, as its second and its fourth question
  const back = slips && !rest ? slipsOf() : [];
  const total = questions ?? (rest ? 3 : goals[2] + 1);
  const res = resources();
  wide();
  zero(
    intro ||
      'Cours, saute, et pose-toi sur la palette qui porte la bonne réponse. Une mauvaise palette cède sous tes pieds !',
    '♥',
  );
  line(`${title} : ${total} questions, trois cœurs`);
  html(`<div class="arc" id="arc" data-sy-arcade>
    <canvas class="arc-cv" id="arccv" aria-hidden="true"></canvas>
    <div class="arc-cards" id="arccards"></div>
    <div class="arc-hud">
      <div class="arc-left"><span class="arc-hearts" id="archearts"></span><span class="arc-pill" id="arcscore"></span><span class="arc-pill soft" id="arcbest"></span></div>
      <div class="arc-sign" id="arcsign"><div class="arc-q" id="arcq"></div><div class="arc-why" id="arcwhy"></div></div>
      <div class="arc-right"><span class="arc-pill" id="arccount"></span><button class="arc-btn small" id="arcpause" aria-label="Pause (P)" title="Pause (P)">❚❚</button></div>
    </div>
    <div class="arc-pad left"><button class="arc-btn" data-key="left" aria-label="Courir à gauche (←)">◀</button><button class="arc-btn" data-key="right" aria-label="Courir à droite (→)">▶</button></div>
    <div class="arc-pad right"><button class="arc-btn jump" data-key="jump" aria-label="Sauter (↑ ou espace)">⤒</button></div>
    <div class="arc-over" id="arcover"></div>
  </div>`);
  const box = $('arc'),
    cv = $('arccv'),
    ctx = cv.getContext?.('2d') ?? null,
    cardsL = $('arccards');

  // —— the state ——
  const keys = { left: false, right: false, jump: false };
  let state = 'ready'; // ready · play · pause · over
  let alive = true;
  let frameId = 0;
  let last = 0;
  let clock = 0;
  const S = {
    hearts: 3,
    score: 0,
    best: bestOf(),
    combo: 0,
    index: 0, // the question being asked (0-based)
    right: 0, // right pallets on the first landing
    jumps: 0,
    speed: 1,
    timeScale: 1,
    auto: false,
    aim: 'right',
  };
  const P = { x: 120, y: GY, vx: 0, vy: 0, on: null, coyote: 0, buffer: 0, sq: 1, face: 1, hurt: 0, runDust: 0 };
  let cam = 0;
  const parts = [];
  const floats = [];
  const segs = [];
  let seg = null; // the stretch whose question is asked
  let whyT = 0;
  let solved = null;

  // —— the stretches: run-up, hazard, sign, three pallets, the wall ——
  function makeSeg(x0, k) {
    const again = (k === 1 || k === 3) && back.length ? back.shift() : null;
    const it = again ?? gen();
    G.pilot?.asked.push(it.q);
    const opts = shuffle(it.o.map((t, i) => ({ t, ok: i === it.a, why: it.why?.[i] ?? null })));
    const R = 760;
    const s = {
      x0,
      k,
      q: it.q,
      item: it,
      slip: Boolean(again),
      gems: [],
      crates: [],
      gap: null,
      pallets: [],
      wall: null,
      done: false,
      missed: false,
    };
    const pit = k % 2 === 1 || k >= 4;
    const crate = k % 2 === 0 || k >= 4;
    if (pit) s.gap = { x: x0 + (crate ? 240 : 360), w: Math.min(92 + 6 * k, 132) };
    if (crate) {
      const lo = x0 + (pit ? 430 : 300);
      s.crates.push({ x: lo + 80, lo, hi: lo + 220, v: (80 + 10 * k) * (k % 3 === 0 ? -1 : 1), w: 46, h: 46 });
    }
    [150, 250, 520].forEach((dx, i) =>
      s.gems.push({ x: x0 + dx + (i === 2 && s.gap ? 0 : 0), y: GY - (i === 2 ? 170 : 70), taken: false }),
    );
    if (s.gap) s.gems[2].x = s.gap.x + s.gap.w / 2;
    const p0 = x0 + R + 40;
    opts.forEach((o, j) =>
      s.pallets.push({
        x: p0 + j * PALLET.gap,
        x0: p0 + j * PALLET.gap,
        w: PALLET.w,
        top: PALLET.top - (j === 1 ? 18 : 0),
        base: PALLET.top - (j === 1 ? 18 : 0),
        state: 'idle',
        t: 0,
        vy: 0,
        rot: 0,
        dx: 0,
        idle: 0,
        ok: o.ok,
        label: o.t,
        why: o.why,
        face: FACE[(k + j) % 3],
        card: null,
      }),
    );
    s.signX = x0 + R - 70;
    s.wall = { x: p0 + 3 * PALLET.gap + 10, w: WALL.w, top: WALL.top };
    s.end = s.wall.x + s.wall.w;
    s.pallets.forEach((p) => {
      const c = document.createElement('div');
      c.className = 'arc-card';
      c.innerHTML = tex(p.label);
      cardsL.appendChild(c);
      p.card = c;
    });
    segs.push(s);
    return s;
  }
  const ask = (s) => {
    // a calculation asks for what it equals; a question written as a sentence already ends itself
    const sentence = /[.?!]\s*$/.test(String(s.q));
    $('arcsign').classList.toggle('back', s.slip);
    $('arcq').innerHTML = sentence ? tex(s.q) : `${tex(s.q)} <span class="arc-eq">${tex('$= \\ ?$')}</span>`;
    $('arcwhy').innerHTML = '';
    $('arcwhy').classList.remove('show');
  };

  // —— the HUD ——
  const hud = () => {
    $('archearts').innerHTML = [0, 1, 2]
      .map((i) => `<i class="${i < S.hearts ? 'on' : ''}" aria-hidden="true">♥</i>`)
      .join('');
    $('archearts').setAttribute('aria-label', `${S.hearts} cœur${S.hearts > 1 ? 's' : ''}`);
    $('arcscore').textContent = `${S.score} pts`;
    $('arcbest').textContent = `record ${Math.max(S.best, S.score)}`;
    const all = total + (extra?.() ?? 0);
    $('arccount').textContent = `question ${of(Math.min(S.index + 1, all), all)}`;
  };
  const say = (msg) => {
    const w = $('arcwhy');
    w.innerHTML = tex(msg);
    w.classList.add('show');
    whyT = 3.2;
  };
  const pop = (t, x, y, color) => floats.push({ t, x, y, life: 1.1, color });
  const dust = (x, y, n, spread = 1) => {
    for (let i = 0; i < n; i++)
      parts.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y - 2,
        vx: (Math.random() - 0.5) * 220 * spread,
        vy: -Math.random() * 160,
        life: 0.5 + Math.random() * 0.3,
        max: 0.8,
        r: 3 + Math.random() * 4,
        c: 'dust',
      });
  };
  const confetti = (x, y) => {
    for (let i = 0; i < 26; i++)
      parts.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 520,
        vy: -200 - Math.random() * 420,
        life: 0.9 + Math.random() * 0.5,
        max: 1.4,
        r: 3 + Math.random() * 3,
        c: FACE[i % 3],
        g: true,
      });
  };

  // —— the overlays: start, pause, end ——
  const over = (markup) => {
    const o = $('arcover');
    o.innerHTML = markup;
    o.classList.toggle('show', Boolean(markup));
    return o;
  };
  const startScreen = () => {
    over(`<div class="arc-card-over"><h3>${title}</h3>
      <p>Saute sur la palette qui porte <b>la bonne réponse</b> : elle te hisse par-dessus le mur.</p>
      <p>Une palette qui ne la porte pas cède sous tes pieds : un cœur de moins. Tu as trois cœurs.</p>
      <div class="arc-keys"><span><kbd>←</kbd> <kbd>→</kbd> courir</span><span><kbd>↑</kbd> ou <kbd>espace</kbd> sauter</span><span><kbd>P</kbd> pause</span></div>
      ${rest ? '' : `<p class="soft">${goals[0]} bonnes palettes : ★ · ${goals[1]} : ★★ · ${goals[2]} : ★★★</p>`}
      <button class="big go" id="arcgo" data-sy-arcade-go>Partir ▸</button></div>`);
    $('arcgo').onclick = go;
  };
  const go = () => {
    if (state !== 'ready' || G.busy) return;
    state = 'play';
    over('');
    SFX.wave();
  };
  const pause = (on) => {
    if (on && state === 'play') {
      state = 'pause';
      keys.left = keys.right = keys.jump = false;
      over(
        `<div class="arc-card-over"><h3>Pause</h3><p>La course t’attend.</p><button class="big go" id="arcback">Reprendre ▸</button></div>`,
      );
      $('arcback').onclick = () => pause(false);
    } else if (!on && state === 'pause') {
      state = 'play';
      over('');
    }
  };
  const starsOf = (n) => (n >= goals[2] ? 3 : n >= goals[1] ? 2 : n >= goals[0] ? 1 : 0);
  function finish(won) {
    if (state === 'over') return;
    state = 'over';
    keys.left = keys.right = keys.jump = false;
    S.best = bestScore(S.score);
    hud();
    SFX.win();
    confetti(P.x, P.y - 40);
    const resolve = () => {
      const r = solved;
      solved = null;
      r?.();
    };
    if (onEnd) {
      // a diagnostic never blocks: it always ends, and its caller says what the result means
      setStars(starsOf(S.right) || 1);
      onEnd({
        right: S.right,
        total,
        score: S.score,
        show: over,
        finish: (msg) => done(msg, { chestText: String(S.right) }),
      });
      return resolve();
    }
    if (rest) {
      over(
        `<div class="arc-card-over"><h3>${won ? 'Pause réussie' : 'Fin de la pause'}</h3><p>${S.right} bonne${S.right > 1 ? 's' : ''} palette${S.right > 1 ? 's' : ''} du premier coup · ${S.score} points</p></div>`,
      );
      done(`Pause terminée : ${S.score} points. On reprend le chantier.`, { quiet: true, chestText: '♥' });
      return resolve();
    }
    const stars = starsOf(S.right);
    if (!stars) {
      over(`<div class="arc-card-over"><h3>${S.right} bonne${S.right > 1 ? 's' : ''} palette${S.right > 1 ? 's' : ''}</h3>
        <p>Il en faut ${goals[0]} du premier coup pour passer. Les mêmes calculs reviennent : regarde chaque signe avant de sauter.</p>
        <p class="soft">${S.score} points · record ${S.best}</p><button class="big go" id="arcagain">Rejouer ▸</button></div>`);
      $('arcagain').onclick = restart;
      zero(`Presque : ${S.right} palettes. Encore une course ?`, S.right, 'sad');
      return resolve();
    }
    setStars(stars);
    over(`<div class="arc-card-over"><div class="arc-stars">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <h3>${S.right} bonnes palettes du premier coup</h3><p>${S.score} points · record ${S.best}</p></div>`);
    done(`${S.right} palettes justes du premier coup, ${S.score} points.`, { chestText: String(S.right) });
    resolve();
  }
  function restart() {
    segs.splice(0).forEach((s) => s.pallets.forEach((p) => p.card?.remove()));
    Object.assign(S, { hearts: 3, score: 0, combo: 0, index: 0, right: 0, speed: 1 });
    Object.assign(P, { x: 120, y: GY, vx: 0, vy: 0, on: null, coyote: 0, buffer: 0, hurt: 0 });
    cam = 0;
    parts.length = 0;
    seg = makeSeg(260, 0);
    ask(seg);
    hud();
    state = 'ready';
    startScreen();
    zero('Une nouvelle course : les mêmes calculs, d’autres nombres.', '♥');
  }

  // —— the input: the keyboard (only while this round is on the board), the buttons, the solver ——
  const KEY = {
    ArrowLeft: 'left',
    KeyA: 'left',
    KeyQ: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    ArrowUp: 'jump',
    Space: 'jump',
    KeyW: 'jump',
    KeyZ: 'jump',
  };
  const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? '');
  const press = (k, on) => {
    if (S.auto) return;
    if (k === 'jump' && on && !keys.jump) P.buffer = BUFFER;
    keys[k] = on;
  };
  const offs = [
    res.listen(window, 'keydown', (e) => {
      if (!alive || typing(e) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.code === 'KeyP' || e.code === 'Escape') {
        if (state === 'play' || state === 'pause') {
          e.preventDefault();
          pause(state === 'play');
        }
        return;
      }
      if ((e.code === 'Enter' || e.code === 'Space') && state === 'ready') {
        e.preventDefault();
        return go();
      }
      const k = KEY[e.code];
      if (!k || (state !== 'play' && state !== 'ready')) return;
      e.preventDefault();
      if (!e.repeat) press(k, true);
    }),
    res.listen(window, 'keyup', (e) => {
      const k = KEY[e.code];
      if (k && !S.auto) keys[k] = false;
    }),
    res.listen(window, 'blur', () => {
      keys.left = keys.right = keys.jump = false;
    }),
    res.listen(document, 'visibilitychange', () => {
      if (document.hidden) pause(true);
    }),
  ];
  box.querySelectorAll('[data-key]').forEach((b) => {
    const k = b.dataset.key;
    const up = () => press(k, false);
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      b.setPointerCapture?.(e.pointerId);
      if (state === 'ready') go();
      press(k, true);
      b.classList.add('on');
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) =>
      b.addEventListener(t, () => {
        up();
        b.classList.remove('on');
      }),
    );
  });
  $('arcpause').onclick = (e) => {
    e.currentTarget.blur(); // a space bar pressed later is a jump, never this button
    pause(state === 'play');
  };

  // —— the autopilot of the solver: it sets the same keys ——
  function autopilot() {
    keys.left = keys.right = false;
    const s = seg;
    if (!s) return;
    const onPallet = P.on && P.on.kind === 'pallet' ? P.on.p : null;
    const target = s.pallets.find((p) => (S.aim === 'wrong' && !s.done ? !p.ok && p.state === 'idle' : p.ok));
    // after the right pallet: ride it up, then run over the wall
    if (s.done) {
      if (onPallet && onPallet.state !== 'up') return;
      // on the wall, under the diamond: jump for it
      const prize = s.gems.find((g) => g.big && !g.taken);
      if (prize && P.on?.kind === 'wall' && Math.abs(P.x - prize.x) < 26) jumpNow();
      keys.right = true;
      return;
    }
    const tx = target ? target.x + target.w / 2 : s.wall.x - 40;
    const grounded = Boolean(P.on) || P.coyote > 0;
    // hazards ahead: a gap (jump at its edge), a crate coming (jump early)
    if (grounded && P.x < (s.pallets[0]?.x ?? Infinity) - 20) {
      const g = s.gap;
      if (g && P.x > g.x - 46 && P.x < g.x + 10) jumpNow();
      for (const c of s.crates) {
        const d = c.x - P.x;
        if (d > 40 && d < 120) jumpNow();
      }
    }
    if (Math.abs(P.x - tx) < 14 && P.on?.kind === 'ground') jumpNow();
    if (P.x < tx - 8) keys.right = true;
    else if (P.x > tx + 8) keys.left = true;
  }
  const jumpNow = () => {
    P.buffer = BUFFER;
  };

  // —— the world: what holds Zéro up ——
  const overGap = (x) => segs.some((s) => s.gap && x > s.gap.x + 8 && x < s.gap.x + s.gap.w - 8);
  function supports() {
    const out = [];
    for (const s of segs) {
      for (const p of s.pallets)
        if (p.state !== 'fall' && p.state !== 'gone')
          out.push({ kind: 'pallet', p, top: p.top, l: p.x - 16, r: p.x + p.w + 16 });
      out.push({ kind: 'wall', top: s.wall.top, l: s.wall.x - 6, r: s.wall.x + s.wall.w + 6 });
      // the plank from the right pallet, once it is up, to the wall
      const up = s.pallets.find((p) => p.ok && p.state === 'up');
      if (up && up.x + up.w < s.wall.x) out.push({ kind: 'bridge', top: up.top, l: up.x + up.w, r: s.wall.x + 6 });
    }
    return out;
  }
  function land(sp) {
    const hard = P.vy > 700;
    P.vy = 0;
    P.on = sp;
    P.sq = hard ? 0.7 : 0.82;
    dust(P.x, P.y, hard ? 10 : 6);
    if (sp.kind !== 'pallet') return;
    const p = sp.p;
    if (p.state !== 'idle' && p.state !== 'ready') return;
    const s = segs.find((x) => x.pallets.includes(p));
    if (p.ok) {
      if (p.state === 'idle') {
        s.done = true;
        const first = !s.missed;
        const counted = onAnswer?.(s.k, first) !== false;
        if (first) dropSlip(s.q);
        if (first && counted) S.right++;
        S.combo = first ? S.combo + 1 : 0;
        const pts = 100 + 25 * Math.min(S.combo, 8);
        S.score += pts;
        pop(`+${pts}`, p.x + p.w / 2, p.top - 90, '#19a38a');
        confetti(p.x + p.w / 2, p.top - 10);
        SFX.pop();
        p.card.classList.add('good');
        // THE PRIZE (owner, 2026-12-01: « it must gain something there like a diamond prize »): a diamond waits at the top
        // — in the AIR above the wall: once he is at the top he must jump to take it (owner, 2026-12-01)
        s.gems.push({ x: s.wall.x + s.wall.w / 2, y: s.wall.top - 112, taken: false, big: true });
        $('arcwhy').innerHTML = tex(
          first ? 'Bonne palette : elle tient, et elle te hisse !' : 'Celle-ci tient : en route.',
        );
        $('arcwhy').classList.add('show', 'ok');
        whyT = 2;
        // the other answers drop away (no heart: the question is answered); the next stretch lies beyond the wall
        s.pallets.forEach((o) => {
          if (o !== p && o.state === 'idle') Object.assign(o, { state: 'shake', t: 0.45, quiet: true });
        });
        makeSeg(s.end + 140, s.k + 1);
        hud();
      }
      p.state = 'held';
      p.t = 0.22;
    } else {
      p.state = 'shake';
      p.t = 0.32;
      if (!s.missed && slips && !rest) addSlip(s.item);
      s.missed = true;
      S.hearts--;
      S.combo = 0;
      SFX.bad();
      p.card.classList.add('bad');
      say(p.why ?? WHY);
      // the walk's pilot: one wrong pallet was asked for, and what the sign said of it is kept
      if (S.aim === 'wrong') S.aim = 'right';
      G.pilot?.log.push({ k: s.k, q: s.q, said: p.why ?? WHY, right: s.pallets.find((o) => o.ok)?.label ?? null });
      pop('−♥', p.x + p.w / 2, p.top - 90, '#e0524f');
      hud();
      if (!rest) G.miss++;
    }
  }

  // —— one step of the physics ——
  function step(dt) {
    clock += dt;
    if (S.auto) autopilot();
    const max = 300 * S.speed;
    const want = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    if (P.hurt > 0) P.hurt -= dt;
    if (want) {
      P.vx += want * 2300 * dt;
      P.face = want;
    } else {
      const d = 2600 * dt;
      P.vx = Math.abs(P.vx) <= d ? 0 : P.vx - Math.sign(P.vx) * d;
    }
    P.vx = Math.max(-max, Math.min(max, P.vx));
    // the jump: buffered, with coyote time
    P.buffer = Math.max(0, P.buffer - dt);
    if (P.on) P.coyote = COYOTE;
    else P.coyote = Math.max(0, P.coyote - dt);
    if (P.buffer > 0 && P.coyote > 0) {
      P.vy = -JUMP;
      P.on = null;
      P.coyote = 0;
      P.buffer = 0;
      P.sq = 1.18;
      S.jumps++;
      SFX.flip();
      dust(P.x, P.y, 4, 0.6);
    }
    // horizontally: the walls stop him unless he is above them
    const px = P.x + P.vx * dt;
    let nx = px;
    for (const s of segs) {
      const w = s.wall;
      if (P.y > w.top + 2 && px + PW / 2 > w.x && px - PW / 2 < w.x + w.w) {
        nx = P.x < w.x ? w.x - PW / 2 : w.x + w.w + PW / 2;
        P.vx = 0;
      }
    }
    P.x = Math.max(cam + PW, nx);
    // vertically
    const prevY = P.y;
    if (P.on) {
      // still held up?
      const sp = P.on;
      if (sp.kind === 'ground') {
        if (overGap(P.x)) P.on = null;
      } else if (sp.kind === 'pallet') {
        const p = sp.p;
        if (p.state === 'fall' || P.x < p.x - 16 || P.x > p.x + p.w + 16) P.on = null;
        else P.y = p.top;
      } else if (P.x < sp.l || P.x > sp.r) P.on = null;
    }
    if (!P.on) {
      P.vy = Math.min(P.vy + GRAV * dt, 1600);
      P.y += P.vy * dt;
      if (P.vy >= 0) {
        for (const sp of supports())
          if (P.x >= sp.l && P.x <= sp.r && prevY <= sp.top + 1 && P.y >= sp.top) {
            P.y = sp.top;
            land(sp);
            break;
          }
        if (!P.on && P.y >= GY && prevY <= GY + 1 && !overGap(P.x)) {
          P.y = GY;
          land({ kind: 'ground' });
        }
      }
    }
    // a fall into a gap: back to its edge, no heart (the difficulty is the mathematics)
    if (P.y > GY + 170) {
      const g = segs.map((s) => s.gap).find((x) => x && P.x > x.x - 30 && P.x < x.x + x.w + 30);
      Object.assign(P, { x: (g ? g.x : P.x) - 50, y: GY, vx: 0, vy: 0, on: { kind: 'ground' }, hurt: 1 });
      S.combo = 0;
      pop('Ouf !', P.x, GY - 110, '#f59e0b');
      SFX.bad();
    }
    // the squash recovers like a spring
    P.sq += (1 - P.sq) * Math.min(1, dt * 12);
    if (P.on?.kind === 'ground' && Math.abs(P.vx) > 120) {
      P.runDust -= dt;
      if (P.runDust <= 0) {
        P.runDust = 0.07;
        dust(P.x - P.face * 16, P.y, 1, 0.4);
      }
    }
    // the crates roll; a bump throws him back — no heart
    for (const s of segs)
      for (const c of s.crates) {
        c.x += c.v * S.speed * dt;
        if (c.x < c.lo || c.x > c.hi) {
          c.v = -c.v;
          c.x = Math.max(c.lo, Math.min(c.hi, c.x));
        }
        if (P.hurt <= 0 && Math.abs(P.x - c.x) < (PW + c.w) / 2 - 10 && P.y > GY - c.h + 10 && P.y - PH < GY) {
          P.hurt = 1;
          P.vx = (P.x < c.x ? -1 : 1) * 320;
          P.vy = -460;
          P.on = null;
          S.combo = 0;
          pop('Aïe !', P.x, P.y - 100, '#f59e0b');
          SFX.bad();
        }
      }
    // the gems
    for (const s of segs)
      for (const g of s.gems)
        if (
          !g.taken &&
          Math.abs(P.x - g.x) < (g.big ? 56 : 34) &&
          P.y - PH / 2 > g.y - (g.big ? 62 : 46) &&
          P.y - PH / 2 < g.y + (g.big ? 62 : 46)
        ) {
          g.taken = true;
          S.score += g.big ? 50 : 10;
          pop(g.big ? '💎 +50' : '+10', g.x, g.y - 30, g.big ? '#1aa6d9' : '#7a5ad6');
          if (g.big) {
            earn(1); // a diamond he holds: it buys a hint
            confetti(g.x, g.y);
            SFX.wave();
          } else SFX.tick();
          hud();
        }
    // the pallets
    for (const s of segs)
      for (const p of s.pallets) {
        const onIt = P.on?.kind === 'pallet' && P.on.p === p;
        if (p.state === 'shake') {
          p.t -= dt;
          p.dx = Math.sin(clock * 90) * 4;
          if (p.t <= 0) {
            p.state = 'fall';
            p.dx = 0;
            dust(p.x + p.w / 2, p.top + PALLET.h, 12, 1.4);
          }
        } else if (p.state === 'fall') {
          p.vy += GRAV * 0.7 * dt;
          p.top += p.vy * dt;
          p.rot += dt * 1.4 * (p.x > P.x ? 1 : -1);
          if (p.top > H + 200) {
            p.state = 'gone';
            p.card?.remove();
            p.card = null;
          }
        } else if (p.state === 'held') {
          p.t -= dt;
          if (p.t <= 0) p.state = 'lift';
        } else if (p.state === 'lift') {
          // it rises WHERE IT HANGS (owner, 2026-12-01: the right answer must not always end in the third place);
          // at the top a plank leads from it to the wall (`supports` › bridge)
          p.top = Math.max(PALLET.up, p.top - 230 * dt);
          const to = p.x;
          const move = Math.max(-260 * dt, Math.min(260 * dt, to - p.x));
          p.x += move;
          if (onIt) P.x += move;
          if (p.top <= PALLET.up && Math.abs(p.x - to) < 1) {
            p.state = 'up';
            p.idle = 0;
          }
        } else if (p.state === 'up') {
          // he stepped off before crossing: the pallet comes back down for him
          p.idle = onIt || P.on?.kind === 'bridge' ? 0 : p.idle + dt;
          if (p.idle > 0.7 && P.x < s.wall.x) p.state = 'down';
        } else if (p.state === 'down') {
          p.top = Math.min(p.base, p.top + 260 * dt);
          const move = Math.max(-260 * dt, Math.min(260 * dt, p.x0 - p.x));
          p.x += move;
          if (onIt) P.x += move;
          if (onIt) p.state = 'lift';
          else if (p.top >= p.base) p.state = 'ready';
        } else if (p.state === 'ready' && onIt) p.state = 'held';
      }
    // past the wall: the next question
    if (seg && seg.done && P.x > seg.end + 30) {
      S.index++;
      S.speed = Math.min(boss ? 1.7 : 1.45, (boss ? 1.25 : 1) + 0.045 * S.index);
      if (S.index >= total + (extra?.() ?? 0)) return finish(true);
      seg = segs.find((s) => s.k === seg.k + 1);
      ask(seg);
      hud();
    }
    if (S.hearts <= 0 && state === 'play') {
      P.vx = 0;
      return finish(false);
    }
    // the stretches left far behind are forgotten
    while (segs.length > 1 && segs[0].end < cam - 600 && segs[0] !== seg) {
      segs.shift().pallets.forEach((p) => p.card?.remove());
    }
  }

  // —— the drawing ——
  let look = LOOK.light;
  let view = { w: 1300, k: 1, dpr: 1, cw: 0, ch: 0 };
  function measure() {
    const w = box.clientWidth,
      h = box.clientHeight;
    if (!w || !h) return;
    const scale = box.getBoundingClientRect().width / w || 1; // the yard scaled to a larger window
    const dpr = (window.devicePixelRatio || 1) * scale;
    const cw = Math.round(w * dpr),
      ch = Math.round(h * dpr);
    if (cv.width !== cw || cv.height !== ch) {
      cv.width = cw;
      cv.height = ch;
    }
    view = { w: w / (h / H), k: h / H, dpr, cw: w, ch: h };
  }
  const rr = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h);
  };
  function drawBack() {
    const g = ctx.createLinearGradient(0, 0, 0, GY);
    g.addColorStop(0, look.sky[0]);
    g.addColorStop(1, look.sky[1]);
    ctx.fillStyle = g;
    ctx.fillRect(cam, 0, view.w + 2, H);
    // the sun (or the moon), almost still
    ctx.fillStyle = look.sun;
    ctx.globalAlpha = 0.85;
    ctx.beginPath();
    ctx.arc(cam * 0.98 + view.w * 0.78, 110, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    // far: the town
    const layer = (f, every, draw) => {
      const off = cam * f;
      const i0 = Math.floor((cam - off) / every) - 1;
      for (let i = i0; i < i0 + view.w / every + 3; i++) draw(off + i * every, i);
    };
    ctx.fillStyle = look.far;
    layer(0.85, 90, (x, i) => {
      const h = 60 + rnd(i) * 140;
      ctx.fillRect(x, GY - 40 - h, 60 + rnd(i + 7) * 40, h + 40);
    });
    // middle: the cranes
    layer(0.55, 640, (x, i) => {
      const hgt = 280 + rnd(i * 3) * 80;
      const top = GY - hgt;
      ctx.strokeStyle = look.crane;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, GY);
      ctx.lineTo(x, top);
      ctx.moveTo(x + 22, GY);
      ctx.lineTo(x + 22, top);
      for (let y = GY; y > top + 20; y -= 26) {
        ctx.moveTo(x, y);
        ctx.lineTo(x + 22, y - 26);
      }
      ctx.moveTo(x - 70, top);
      ctx.lineTo(x + 250, top);
      ctx.moveTo(x - 70, top + 12);
      ctx.lineTo(x + 250, top + 12);
      for (let j = -70; j < 250; j += 24) {
        ctx.moveTo(x + j, top + 12);
        ctx.lineTo(x + j + 12, top);
      }
      ctx.stroke();
      ctx.fillStyle = look.craneDark;
      ctx.fillRect(x - 74, top + 12, 34, 26);
      ctx.fillRect(x - 6, top - 26, 34, 26);
      const hx = x + 150 + Math.sin(clock * 0.7 + i) * 20;
      ctx.strokeStyle = look.craneDark;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(hx, top + 12);
      ctx.lineTo(hx, top + 120);
      ctx.stroke();
      ctx.fillRect(hx - 8, top + 118, 16, 12);
    });
    // near: the stacked slabs
    layer(0.3, 420, (x, i) => {
      const n = 2 + Math.floor(rnd(i * 5) * 4);
      for (let j = 0; j < n; j++) {
        ctx.fillStyle = look.wall[(i + j) % 3];
        ctx.globalAlpha = 0.55;
        rr(x + (j % 2) * 8, GY - 18 - j * 18, 110 - j * 6, 16, 4);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    });
  }
  function drawGround() {
    const x0 = cam - 10,
      x1 = cam + view.w + 10;
    const gaps = segs.map((s) => s.gap).filter(Boolean);
    const solid = [];
    let at = x0;
    for (const g of gaps.sort((a, b) => a.x - b.x)) {
      if (g.x + g.w < x0 || g.x > x1) continue;
      if (g.x > at) solid.push([at, g.x]);
      at = Math.max(at, g.x + g.w);
    }
    if (at < x1) solid.push([at, x1]);
    for (const [a, b] of solid) {
      ctx.fillStyle = look.ground;
      ctx.fillRect(a, GY, b - a, H - GY);
      ctx.fillStyle = look.groundTop;
      ctx.fillRect(a, GY, b - a, 10);
      ctx.fillStyle = look.groundLine;
      for (let x = Math.ceil(a / 60) * 60; x < b - 20; x += 60) ctx.fillRect(x, GY + 34, 30, 5);
    }
    for (const g of gaps) {
      ctx.fillStyle = look.pit;
      ctx.fillRect(g.x, GY + 40, g.w, H - GY);
      // little cones on the edges
      ctx.fillStyle = '#f59e0b';
      [g.x - 14, g.x + g.w + 2].forEach((x) => {
        ctx.beginPath();
        ctx.moveTo(x, GY);
        ctx.lineTo(x + 6, GY - 22);
        ctx.lineTo(x + 12, GY);
        ctx.fill();
      });
    }
  }
  function drawSeg(s) {
    // the sign
    ctx.fillStyle = look.woodDark;
    ctx.fillRect(s.signX - 4, GY - 120, 8, 120);
    rr(s.signX - 46, GY - 168, 92, 56, 10);
    ctx.fillStyle = s === seg ? '#f2b84b' : look.far;
    ctx.fill();
    ctx.fillStyle = '#2b1d00';
    ctx.font = '800 34px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.done ? '✓' : '?', s.signX, GY - 127);
    // the gems
    for (const g of s.gems) {
      if (g.taken) continue;
      const b = Math.sin(clock * 3 + g.x) * 5;
      ctx.save();
      ctx.translate(g.x, g.y + b);
      ctx.rotate(Math.PI / 4);
      if (g.big) ctx.scale(2.4 + Math.sin(clock * 5) * 0.15, 2.4 + Math.sin(clock * 5) * 0.15);
      ctx.fillStyle = g.big ? '#1aa6d9' : '#7a5ad6';
      ctx.fillRect(-10, -10, 20, 20);
      ctx.fillStyle = g.big ? '#bdefff' : '#c9b8ff';
      ctx.fillRect(-10, -10, 8, 8);
      ctx.restore();
    }
    // the crates
    for (const c of s.crates) {
      ctx.save();
      ctx.translate(c.x, GY - c.h / 2);
      ctx.rotate((c.x / 23) % (Math.PI * 2));
      ctx.fillStyle = look.wood;
      ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      ctx.strokeStyle = look.woodDark;
      ctx.lineWidth = 4;
      ctx.strokeRect(-c.w / 2 + 2, -c.h / 2 + 2, c.w - 4, c.h - 4);
      ctx.beginPath();
      ctx.moveTo(-c.w / 2 + 4, -c.h / 2 + 4);
      ctx.lineTo(c.w / 2 - 4, c.h / 2 - 4);
      ctx.stroke();
      ctx.restore();
    }
    // the wall of slabs
    const w = s.wall;
    for (let y = GY, j = 0; y > w.top; y -= 26, j++) {
      ctx.fillStyle = look.wall[j % 3];
      rr(w.x + (j % 2 ? 4 : 0), y - 24, w.w - 4, 24, 5);
      ctx.fill();
    }
    ctx.fillStyle = '#f59e0b';
    for (let x = w.x; x < w.x + w.w; x += 18) ctx.fillRect(x, w.top - 6, 9, 6);
    // the plank from the right pallet to the wall
    const up = s.pallets.find((p) => p.ok && p.state === 'up');
    if (up && up.x + up.w < w.x) {
      ctx.fillStyle = look.wood;
      rr(up.x + up.w - 4, up.top, w.x - up.x - up.w + 10, 12, 4);
      ctx.fill();
      ctx.fillStyle = look.woodDark;
      for (let x = up.x + up.w + 20; x < w.x; x += 44) ctx.fillRect(x, up.top + 12, 6, w.top - up.top - 12);
    }
    // the pallets, hanging from the cranes
    for (const p of s.pallets) {
      if (p.state === 'gone') continue;
      const cx = p.x + p.w / 2 + p.dx;
      ctx.save();
      ctx.translate(cx, p.top + PALLET.h / 2);
      ctx.rotate(p.rot);
      if (p.state !== 'fall') {
        ctx.strokeStyle = look.craneDark;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-p.w / 2 + 12, -PALLET.h / 2);
        ctx.lineTo(0, -PALLET.h / 2 - 70);
        ctx.lineTo(p.w / 2 - 12, -PALLET.h / 2);
        ctx.moveTo(0, -PALLET.h / 2 - 70);
        ctx.lineTo(0, -p.top - 40);
        ctx.stroke();
      }
      // the slab carrying the answer, and the wooden pallet under it
      const glow = p.card?.classList.contains('good');
      ctx.fillStyle = glow ? '#19a38a' : p.face;
      rr(-p.w / 2, -PALLET.h / 2, p.w, PALLET.h - 12, 10);
      ctx.fill();
      ctx.fillStyle = look.wood;
      ctx.fillRect(-p.w / 2 + 4, PALLET.h / 2 - 12, p.w - 8, 6);
      ctx.fillStyle = look.woodDark;
      for (let x = -p.w / 2 + 8; x < p.w / 2 - 8; x += 34) ctx.fillRect(x, PALLET.h / 2 - 6, 14, 6);
      ctx.restore();
    }
  }
  function drawZero() {
    const blink = P.hurt > 0 && Math.floor(clock * 14) % 2 === 0;
    // the shadow on the ground
    if (!overGap(P.x)) {
      const hgt = Math.max(0, GY - P.y);
      ctx.fillStyle = 'rgba(20,30,60,.22)';
      ctx.beginPath();
      ctx.ellipse(P.x, GY + 2, Math.max(8, 24 - hgt / 12), 5, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    if (blink) return;
    const run = P.on && Math.abs(P.vx) > 40;
    const bob = run ? Math.sin(clock * 20) * 3 : Math.sin(clock * 3) * 1.5;
    const lean = (P.vx / 400) * 0.16;
    const sx = 2 - P.sq,
      sy = P.sq;
    ctx.save();
    ctx.translate(P.x, P.y);
    ctx.scale(sx * 0.78, sy * 0.78);
    ctx.rotate(lean);
    ctx.translate(0, -4 + bob);
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1c2540';
    // hover glow, body, belt, screen
    ctx.fillStyle = 'rgba(25,182,201,.7)';
    ctx.beginPath();
    ctx.ellipse(0, -2, 12, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f3f6fb';
    ctx.beginPath();
    ctx.ellipse(0, -30, 28, 25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#19b6c9';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-26, -20);
    ctx.lineTo(26, -20);
    ctx.stroke();
    ctx.fillStyle = '#06202b';
    rr(-17, -46, 34, 22, 5);
    ctx.fill();
    ctx.fillStyle = '#ff7a9a';
    ctx.font = '800 15px "Segoe UI", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('♥'.repeat(Math.max(0, S.hearts)) || '·', 0, -30);
    // head, eyes, antenna
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#1c2540';
    ctx.fillStyle = '#f3f6fb';
    rr(-26, -88, 52, 32, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1c2540';
    rr(-20, -82, 40, 20, 8);
    ctx.fill();
    ctx.fillStyle = S.hearts <= 1 ? '#ff7a7a' : '#7dfcff';
    const eh = P.hurt > 0 ? 4 : 10;
    const look1 = P.face * 3;
    rr(-13 + look1, -77 + (10 - eh) / 2, 8, eh, 4);
    ctx.fill();
    rr(5 + look1, -77 + (10 - eh) / 2, 8, eh, 4);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -88);
    ctx.lineTo(0, -100);
    ctx.stroke();
    ctx.fillStyle = '#ffd34d';
    ctx.beginPath();
    ctx.arc(0, -102, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function drawParts(dt) {
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      p.life -= dt;
      if (p.life <= 0) {
        parts.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.g ? 900 : 200) * dt;
      p.vx *= 1 - Math.min(1, dt * 3);
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.c === 'dust' ? look.groundTop : p.c;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    for (let i = floats.length - 1; i >= 0; i--) {
      const f = floats[i];
      f.life -= dt;
      if (f.life <= 0) {
        floats.splice(i, 1);
        continue;
      }
      f.y -= 50 * dt;
      ctx.globalAlpha = Math.min(1, f.life * 2);
      ctx.fillStyle = f.color;
      ctx.font = '800 30px "Segoe UI", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(f.t, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }
  function draw(dt) {
    measure();
    look = LOOK[box.closest('.sy-root')?.dataset.theme === 'dark' ? 'dark' : 'light'];
    // the camera follows him, a third of the way in
    const want = Math.max(0, P.x - view.w * 0.32);
    cam += (want - cam) * Math.min(1, dt * 6);
    if (ctx) {
      ctx.setTransform(view.dpr * view.k, 0, 0, view.dpr * view.k, -cam * view.dpr * view.k, 0);
      drawBack();
      drawGround();
      segs.forEach(drawSeg);
      drawZero();
      drawParts(dt);
    }
    // the answers ride on their pallets (HTML, typeset)
    for (const s of segs)
      for (const p of s.pallets) {
        if (!p.card) continue;
        const x = (p.x + p.dx - cam) * view.k,
          y = p.top * view.k;
        p.card.style.width = `${p.w * view.k}px`;
        p.card.style.height = `${(PALLET.h - 12) * view.k}px`;
        p.card.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${p.rot.toFixed(3)}rad)`;
        p.card.style.opacity = p.state === 'fall' ? Math.max(0, 1 - (p.top - p.base) / 260) : 1;
        p.card.style.visibility = x < -p.w * view.k || x > view.cw + 10 ? 'hidden' : 'visible';
      }
    if (whyT > 0) {
      whyT -= dt;
      if (whyT <= 0) $('arcwhy')?.classList.remove('show', 'ok');
    }
  }
  function tick(t) {
    if (!alive) return;
    const real = last ? Math.min(0.05, (t - last) / 1000) : 1 / 60;
    last = t;
    if (state === 'play') {
      let left = real * S.timeScale;
      while (left > 0 && state === 'play') {
        const dt = Math.min(1 / 120, left);
        step(dt);
        left -= dt;
      }
    } else clock += real;
    draw(real);
    frameId = res.frame(tick);
  }

  // —— start ——
  seg = makeSeg(260, 0);
  ask(seg);
  hud();
  startScreen();
  frameId = res.frame(tick);
  G.arcade = {
    get state() {
      return state;
    },
    player: P,
    stats: S,
    keys,
  };
  G.onLeave = () => {
    alive = false;
    res.cancelFrame(frameId);
    offs.forEach((off) => off());
    G.arcade = null;
    solved?.();
    solved = null;
  };
  // the walk's handle on a run (development: read through `window.__chantier.G.pilot`): `missOnce()` makes the pilot
  // land on ONE wrong pallet of the open question before the right one; `log` keeps what the sign said of it; `asked`
  // the questions met, in order
  G.pilot = { missOnce: () => (S.aim = 'wrong'), log: [], asked: segs.map((s) => s.q), report: null };
  setSolver(
    () =>
      new Promise((resolve) => {
        if (state === 'over') return resolve();
        solved = resolve;
        S.auto = true;
        S.timeScale = 3;
        if (state === 'ready') go();
        if (state === 'pause') pause(false);
      }),
  );
}
