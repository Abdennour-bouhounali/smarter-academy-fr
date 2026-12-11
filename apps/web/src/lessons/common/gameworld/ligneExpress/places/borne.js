/**
 * « LIGNE EXPRESS » — 1. THE CHARGING STATION (🗝 lineaire; GAME_WORLD.md « Ligne Express », « The station »).
 * REBUILT on 2026-12-07 (owner, on a screenshot of the first station — a schematic battery, a tiny Zéro, a « hold »
 * button in the side column: « i did not like this one … when i said you are totally free i mean you could change
 * everything »). It is a PIT STOP now: under the station's canopy a pack of 100 cells lies on the bench; the teammates
 * ride in one after the other for a charged pack and say what they need (`rules.js › stationWish` — the free play's
 * goals, said by a person).
 *
 * ONE GESTURE, on the object: he drags the plug into the pack (or clicks it, or Space) — the cells light up, one
 * COLUMN of four a minute (the charger gives 4 % a minute: x minutes are x columns of 4, the pack IS 4 × x), a « +4 % »
 * rises from each column — and pulls it out when he wants: the charger prints a ticket (« 7 min · +28 % · 28 ÷ 7 = 4 »)
 * that hangs on the line, the pack leaves with its client, the next one rides in. Never a failure in the free play: a
 * wish that is not met is asked again by the next client.
 *
 * Then, unchanged in what they ask: the formula of the charger's screen tested on HIS tickets (f(x) = 4x + 4 is refused
 * by his own rows), a prediction (the pack charges up to HIS %, the clock says when), the brevet copy, the window.
 */
import { rider, zeroBody } from '../../kit2d/rideArt';
import * as R from '../rules';
import { enterPlace, placeShell, skyOf, townOf } from './shell';

const INK = '#16203d';
const GROUND = 590;
/** The pack: 25 columns of 4 cells, one cell a percent. */
const ROWS = 4;
const COLS = 25;
const CX0 = 370;
const PITCH = 20;
const CELL_Y = 478;
/** The plug: in its cradle on the charger, in the pack's socket. */
const REST = [200, 536];
const SOCKET = [328, 446];
/** A client: where he parks (wheels on the ground), where he comes from and goes. */
const RX = 600;
const RY = 726;
const FROM = -180;
const AWAY = 1180;
/** Seconds of play for one minute of charge. */
const STEP = 0.4;

const WISH = {
  first: 'Un pack pour ma tournée\u00a0! Quelques minutes suffisent.',
  long: 'Je vais loin\u00a0: charge-le 10\u00a0minutes ou plus.',
  other: 'Une durée que tu n’as pas encore essayée\u00a0!',
  full: 'Le plein, s’il te plaît\u00a0: 100\u00a0%\u00a0!',
  free: 'Comme tu veux, je te fais confiance\u00a0!',
};
const THANKS = ['Parfait, merci\u00a0!', 'Top, merci\u00a0!', 'Génial, merci\u00a0!'];

export function borneScene(ctx) {
  const { X, el, tex, say, ask, sfx, later, on, afterVoice, rand, burstAt, shake, evidence, windowOf, learn } = ctx;
  const B = X.borne;
  const A = B.chargers.find((c) => c.id === 'A') ?? B.chargers[0];
  const TEAM = X.rivals.list;
  const T = B.turbo; // the trap: a charger that is not linear
  const MATE = TEAM[1] ?? TEAM[0]; // the teammate whose hand-written ticket is wrong
  let cur = A; // the charger plugged now
  let estimate = null; // « plus ou moins que la moitié » said before the number
  let target = R.pick(B.targets, rand); // the % of the reverse question
  let firstRev = true;
  let flagAt = null; // a % marked on the pack (the reverse question's target)
  let kx = 0; // the minutes of Kenji's ticket
  let rows = []; // the tickets on the line (six at most)
  const hist = []; // every charge he gave: [minutes, %]
  let phase = 'explore';
  let minutes = 0;
  let acc = 0;
  let charging = false;
  let fullT = 0;
  let first = true;
  let saidMore = false;
  let asked = R.pick(B.asks, rand);
  let run = null; // the prediction: the pack charges up to HIS %
  let wish = R.stationWish(hist, A.rate, rand);
  let teamK = 0;
  let client = null; // { who, node, x, to, state: 'in' | 'here' | 'out' }
  const leaving = [];
  let packReady = false;
  // the council of 2026-12-08 (« x and f(x) before the coefficient »): the letters sit on what he handles — the
  // minutes are x, the charge is f(x) —, the quotient of a ticket is HIS, one prediction comes before any formula
  const FX = new Set(['explore', 'quotient', 'guess', 'formula']);
  const quotKnown = new Set(); // the tickets whose quotient he wrote
  let quotAll = false; // every ticket shows its quotient
  let quotAsk = null; // the minutes of the ticket asked now
  let guessN = 0; // the duration he has no ticket for

  const cells = Array.from({ length: ROWS * COLS }, (_, i) => {
    const c = Math.floor(i / ROWS);
    const r = i % ROWS;
    return `<rect class="lx-cell" data-lx-cell="${i}" x="${CX0 + c * PITCH}" y="${CELL_Y - r * 24}" width="16" height="20" rx="4"/>`;
  }).join('');
  const ruler = [0, 5, 10, 15, 20, 25]
    .map((m) => {
      const x = CX0 + m * PITCH - 2;
      return `<path d="M${x} 524 v9" stroke="#8a93b2" stroke-width="2.5" stroke-linecap="round"/><text x="${x}" y="549" text-anchor="middle" class="lx-st-ruler">${m}</text>`;
    })
    .join('');
  const art = `
    <defs><linearGradient id="lx-st-glow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bf" stop-opacity=".55"/><stop offset="1" stop-color="#fff3bf" stop-opacity="0"/></linearGradient></defs>
    ${townOf(1, GROUND, 41)}
    <circle cx="700" cy="560" r="170" fill="#ffdfa6" opacity=".28"/>
    <rect y="${GROUND}" width="960" height="${768 - GROUND}" fill="#e6e9f6"/><path d="M0 ${GROUND} H960" stroke="#cfd5ea" stroke-width="4"/>
    <ellipse cx="${RX}" cy="${RY + 4}" rx="136" ry="15" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="14 10"/>
    <path d="M40 180 V${GROUND} M916 180 V${GROUND}" stroke="#9fb0d8" stroke-width="10"/>
    <path d="M62 188 H898 L938 330 H22 Z" fill="url(#lx-st-glow)"/>
    <rect x="18" y="150" width="924" height="32" rx="12" fill="#fff" stroke="#3b6cf6" stroke-width="3"/>
    <text x="480" y="172" text-anchor="middle" class="lx-wall-label">⚡ STATION DE RECHARGE · LIGNE EXPRESS</text>
    <rect x="62" y="182" width="836" height="6" rx="3" fill="#fff3bf"/>
    <path d="M262 210 Q 584 220 906 210" fill="none" stroke="#9fb0d8" stroke-width="2.5"/>
    <path d="M358 520 V${GROUND} M904 520 V${GROUND}" stroke="#9fb0d8" stroke-width="9" stroke-linecap="round"/>
    <rect x="338" y="508" width="586" height="46" rx="8" fill="#eef1fa" stroke="${INK}" stroke-width="3"/>
    <g class="lx-st-rule">${ruler}<text x="${CX0 + 25 * PITCH + 32}" y="549" text-anchor="middle" class="lx-st-ruler">min</text></g>
    <g data-lx-pack class="lx-st-pack is-away">
      <rect x="352" y="384" width="526" height="124" rx="16" fill="#fff" stroke="${INK}" stroke-width="4"/>
      <rect x="878" y="426" width="12" height="40" rx="4" fill="${INK}"/>
      ${cells}
      <circle cx="352" cy="446" r="14" fill="#0d2233" stroke="${INK}" stroke-width="3"/>
      <circle cx="352" cy="446" r="22" class="lx-st-socket"/>
      <g data-lx-flag class="lx-st-flag" hidden><path d="M0 380 V558" stroke="#e8893a" stroke-width="3" stroke-dasharray="6 5"/><rect x="-34" y="556" width="68" height="26" rx="8" fill="#e8893a"/><text y="574" text-anchor="middle" data-lx-flag-text></text></g>
    </g>
    <g data-lx-post="${A.id}" class="lx-st-post">
      <rect x="124" y="582" width="140" height="10" rx="5" fill="#9fb0d8"/>
      <rect data-lx-post-body x="132" y="318" width="124" height="268" rx="22" fill="${A.tint}" stroke="${INK}" stroke-width="4"/>
      <rect x="142" y="330" width="104" height="66" rx="10" fill="#0d2233"/>
      <circle cx="194" cy="436" r="22" fill="#fff" stroke="${INK}" stroke-width="4"/><path transform="translate(139 304)" d="M60 114 L46 136 H57 L51 152 L66 128 H55 Z" fill="#ffd25e" stroke="${INK}" stroke-width="2"/>
      <rect x="160" y="474" width="68" height="9" rx="4" fill="#0d2233"/>
      <rect x="170" y="516" width="62" height="40" rx="10" fill="${INK}" opacity=".25"/>
    </g>
    <g transform="translate(74 ${GROUND}) scale(1.25)">${zeroBody('0%')}</g>
    <path data-lx-cable d="" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>
    <path data-lx-juice class="lx-st-juice" d="" fill="none"/>
    <g data-lx-plug class="lx-st-plug">
      <circle r="34" class="lx-st-plug__halo"/>
      <rect x="10" y="-9" width="14" height="6" rx="2" fill="${INK}"/><rect x="10" y="3" width="14" height="6" rx="2" fill="${INK}"/>
      <rect x="-24" y="-16" width="38" height="32" rx="9" fill="#fff" stroke="${INK}" stroke-width="4"/>
      <path d="M-3 -9 l-8 11 h6 l-3 8 l9 -12 h-6 z" fill="#ffd25e" stroke="${INK}" stroke-width="1.5"/>
    </g>
    <path data-lx-arrow class="lx-st-arrow" d="M232 520 Q 262 440 322 446" hidden/>
    <g data-lx-ups></g>
    <g data-lx-clients></g>`;
  const over = `
    <div class="lx-st-screen" data-lx-screen><small data-lx-screen-name>BORNE ${A.id}</small><b data-lx-screen-text>PRÊTE</b></div>
    <div class="lx-st-clock" data-lx-clock>⏱ 0 min</div>
    <div class="lx-st-pct" data-lx-pct>0 %</div>
    <div class="lx-rcpts" data-lx-ticket></div>
    <div class="lx-st-hint" data-lx-hint hidden>👆 Glisse la prise dans le pack</div>
    <div class="lx-bubble" data-lx-wish hidden></div>`;
  const P = placeShell(ctx, {
    id: 'borne',
    bg: skyOf(1, GROUND - 2, `#cfd5ea ${GROUND - 2}px ${GROUND + 2}px, #e6e9f6 ${GROUND + 2}px`),
    art,
    over,
  });
  const { view, dock } = P;
  const $ = (q) => view.querySelector(q);
  const cellNodes = [...view.querySelectorAll('[data-lx-cell]')];
  const pct = $('[data-lx-pct]');
  const clock = $('[data-lx-clock]');
  const rcpts = $('[data-lx-ticket]');
  const cable = $('[data-lx-cable]');
  const juice = $('[data-lx-juice]');
  const plug = $('[data-lx-plug]');
  const pack = $('[data-lx-pack]');
  const flag = $('[data-lx-flag]');
  const ups = $('[data-lx-ups]');
  const clients = $('[data-lx-clients]');
  const wishBox = $('[data-lx-wish]');
  const hintChip = $('[data-lx-hint]');
  const arrow = $('[data-lx-arrow]');
  /** The first gesture is shown: a chip and a dotted path from the plug to the socket. */
  const hint = {
    set hidden(v) {
      hintChip.hidden = v;
      arrow.toggleAttribute('hidden', v);
    },
  };
  const screen = (html) => ($('[data-lx-screen-text]').innerHTML = html);

  // ── the pack: `p` percent are p cells, lit column after column ──
  let shownCells = -1;
  const gauge = (p, min, fresh = false) => {
    const n = Math.floor(Math.min(100, p) + 1e-9);
    if (n !== shownCells) {
      cellNodes.forEach((c, i) => {
        const lit = i < n;
        if (lit && fresh && i >= shownCells) {
          c.style.animationDelay = `${(i % ROWS) * 45}ms`;
          c.classList.add('is-new');
        } else if (!lit) c.classList.remove('is-new');
        c.classList.toggle('is-on', lit);
        c.classList.toggle('is-base', lit && cur.start > 0 && i < cur.start);
        c.classList.toggle('is-full', lit && n >= cellNodes.length);
      });
      shownCells = n;
    }
    const fx = cur === A && FX.has(phase) && Number.isInteger(min);
    pct.textContent = fx ? `f(${min}) = ${R.fr(p, 1)} %` : `${R.fr(p, 1)} %`;
    pct.classList.toggle('is-fx', fx);
    clock.textContent = fx ? `⏱ x = ${min} min` : `⏱ ${R.fr(min, 2)} min`;
    $('.lx-chest').textContent = `${Math.round(p)}%`;
  };
  /** A « +4 % » rises from the column a minute has just lit. */
  const rise = (col, word) => {
    const n = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    n.setAttribute('x', String(CX0 + col * PITCH + 8));
    n.setAttribute('y', '378');
    n.setAttribute('text-anchor', 'middle');
    n.setAttribute('class', 'lx-st-up');
    n.textContent = word;
    ups.appendChild(n);
    later(() => n.remove(), 750);
  };
  const paintFlag = () => {
    const at = flagAt ?? (phase === 'explore' && wish.id === 'exact' ? wish.target : null);
    flag.toggleAttribute('hidden', at === null);
    if (at === null) return;
    flag.setAttribute('transform', `translate(${CX0 + (at / A.rate) * PITCH - 2} 0)`);
    flag.querySelector('[data-lx-flag-text]').textContent = `${at} %`;
  };
  const setPack = (here) => {
    packReady = here;
    pack.classList.toggle('is-away', !here);
    view.classList.toggle('has-pack', here);
    if (here) paintFlag();
  };

  // ── the plug and its cable ──
  let plugAt = [...REST];
  let plugTo = [...REST];
  let glide = null; // { from, to, w }: the plug's glide to its aim
  let plugged = false;
  let drag = null;
  const drawPlug = () => {
    const [x, y] = plugAt;
    plug.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
    const d = `M194 566 C 194 ${Math.min(650, Math.max(y, 566) + 70)}, ${(x - 90).toFixed(1)} ${Math.min(650, y + 90).toFixed(1)}, ${(x - 22).toFixed(1)} ${y.toFixed(1)}`;
    cable.setAttribute('d', d);
    juice.setAttribute('d', d);
  };
  /** He charges freely: the first play, and the Turbo's. */
  const free = () => phase === 'explore' || phase === 'turbo';
  const plugIn = () => {
    if (plugged || !free() || !packReady) return false;
    plugged = true;
    plugTo = [...SOCKET];
    view.classList.add('is-plugged');
    hint.hidden = true;
    sfx.stamp();
    startCharge();
    return true;
  };
  const plugOut = () => {
    if (!plugged) return;
    plugged = false;
    plugTo = [...REST];
    view.classList.remove('is-plugged');
    if (free()) {
      sfx.tap();
      stopCharge();
    }
  };
  const near = () => Math.hypot(plugAt[0] - SOCKET[0], plugAt[1] - SOCKET[1]);
  on(plug, 'pointerdown', (e) => {
    if (!free()) return;
    e.preventDefault();
    ctx.audio();
    drag = { from: P.toSvg(e), moved: false };
    plug.setPointerCapture?.(e.pointerId);
    view.classList.add('is-dragging');
  });
  on(plug, 'pointermove', (e) => {
    if (!drag) return;
    const [x, y] = P.toSvg(e);
    if (Math.hypot(x - drag.from[0], y - drag.from[1]) > 6) drag.moved = true;
    if (!drag.moved) return;
    plugAt = [Math.max(60, Math.min(900, x)), Math.max(230, Math.min(700, y))];
    plugTo = [...plugAt];
    // pulled out of the socket: the charge stops there
    if (plugged && near() > 46) plugOut();
    if (!plugged) plugTo = [...plugAt];
    drawPlug();
  });
  const drop = () => {
    if (!drag) return;
    const d = drag;
    drag = null;
    view.classList.remove('is-dragging');
    if (!d.moved) {
      // a click: in if it is out, out if it is in
      if (plugged) plugOut();
      else if (!plugIn()) plugTo = [...REST];
      return;
    }
    if (plugged) plugTo = [...SOCKET];
    else if (!(near() < 84 && plugIn())) plugTo = [...REST];
  };
  on(plug, 'pointerup', drop);
  on(plug, 'pointercancel', drop);

  // ── the tickets on the line ──
  const drawTickets = (tile = null, fresh = null) => {
    const res = tile
      ? R.tileOnTicket(
          tile,
          rows.filter((r) => r.id === A.id).map((r) => [r.x, r.y]),
        )
      : null;
    rcpts.innerHTML = rows
      .map((r, k) => {
        const l = r.id === A.id ? res?.lines[rows.slice(0, k).filter((q) => q.id === A.id).length] : null;
        const last = l
          ? `<small class="${l.ok ? 'is-ok' : 'is-no'}">${tex(`$${tile.sub(l.x)}$`)}</small><small class="${l.ok ? 'is-ok' : 'is-no'}">= <b>${R.fr(l.said)}</b> ${l.ok ? '✓' : '✗'}</small>`
          : r.id === 'K'
            ? `<small>${r.fixed ? 'corrigé ✓' : 'écrit à la main'}</small>`
            : r.id !== A.id || quotAll || quotKnown.has(r.x)
              ? `<small>${R.fr(r.y)} ÷ ${r.x} = ${R.fr(r.y / r.x)}</small>`
              : `<small class="is-open">${R.fr(r.y)} ÷ ${r.x} = ?</small>`;
        // a Turbo ticket shows what the pack DISPLAYS (it started at 20 %), Kenji's is hand-written
        const kind = r.id === 'T' ? ' is-turbo' : r.id === 'K' ? ` is-hand${r.fixed ? ' is-fixed' : ''}` : '';
        const head = r.id === 'T' ? '<i>Turbo</i>' : r.id === 'K' ? `<i>${MATE.name}</i>` : '';
        // a ticket of the charger A is written as the function says it: x, then f(x)
        const body =
          r.id === A.id
            ? `<b>x = ${r.x} min</b><em>f(${r.x}) = ${R.fr(r.y)} %</em>`
            : `<b>${r.x} min</b><em>${r.id === 'T' ? '' : '+'}${R.fr(r.y)} %</em>`;
        const mine = r.id === A.id ? ` is-fx${quotAsk === r.x ? ' is-ask' : ''}` : '';
        return `<div class="lx-rcpt${kind}${mine}${r.x === fresh ? ' is-new' : ''}" data-lx-row="${r.id}-${r.x}" style="--k:${k};--fx:${194 - (320 + k * 107)}px">${head}${body}${last}</div>`;
      })
      .join('');
    return res;
  };
  const progress = () => {
    const tried = new Set(hist.map(([x]) => x)).size;
    const long = hist.some(([x]) => x >= 10);
    const full = hist.some(([, y]) => y >= 100);
    return { tried, long, full, ok: tried >= 3 && long };
  };
  const paintGoals = () => {
    const g = progress();
    P.goals([
      { text: `3 durées différentes (${Math.min(3, g.tried)}/3)`, done: g.tried >= 3 },
      { text: 'Une charge de 10 min ou plus', done: g.long },
      { text: 'En bonus : le plein, 100 %', done: g.full },
    ]);
    return g;
  };

  // ── the clients ──
  const bubble = (who, text, mood = '') => {
    wishBox.hidden = false;
    wishBox.className = `lx-bubble${mood ? ` is-${mood}` : ''}`;
    wishBox.innerHTML = `<b style="color:${who.tint}">${who.name}</b> ${tex(text)}`;
  };
  const wishText = () => (wish.id === 'exact' ? `Il me faut exactement ${wish.target}\u00a0%.` : WISH[wish.id]);
  /** The next teammate rides in; `line`: what he says once parked (the wish of the free play by default). */
  const spawn = (line = null, who = TEAM[teamK++ % TEAM.length]) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    node.dataset.lxClient = who.name;
    node.innerHTML = rider(who.ride, who.tint);
    clients.appendChild(node);
    wishBox.hidden = true;
    client = { who, node, x: FROM, to: RX, state: 'in', line, w: 0 };
  };
  const dismiss = () => {
    if (!client) return;
    client.state = 'out';
    client.from = client.x;
    client.w = 0;
    leaving.push(client);
    client = null;
    wishBox.hidden = true;
  };
  // every motion is a function of the time the client has been moving (`w`), never a sum of frames: a return
  // replays the motion in other steps and must find him at the very same spot (kit2d/resume.js)
  const place = (c) => {
    const bob = c.state === 'here' ? 0 : Math.sin(c.w * 16) * 1.6;
    c.node.setAttribute('transform', `translate(${c.x.toFixed(1)} ${(RY + bob).toFixed(1)}) scale(1.2)`);
  };
  const moveClients = (dt) => {
    if (client?.state === 'in') {
      client.w += dt;
      client.x = client.to + (FROM - client.to) * Math.exp(-5.5 * client.w);
      if (client.to - client.x < 3) {
        client.x = client.to;
        client.state = 'here';
        // he lays his empty pack on the bench, and says what he needs
        gauge(R.chargeOf(cur, 0), 0);
        setPack(true);
        bubble(client.who, client.line ?? wishText());
        if (phase === 'explore' && hist.length === 0) hint.hidden = false;
      }
    }
    if (client) place(client);
    for (let k = leaving.length - 1; k >= 0; k -= 1) {
      const c = leaving[k];
      c.w += dt;
      c.x = RX - 75 + (c.from - RX + 75) * Math.exp(3.2 * c.w); // dx/dt = 240 + 3,2 (x − RX), solved
      place(c);
      if (c.x > AWAY) {
        c.node.remove();
        leaving.splice(k, 1);
      }
    }
  };

  // ── 1. VIVRE: the free play ──
  const spaceKey = (e) => {
    if (e.code !== 'Space' || !free()) return;
    e.preventDefault();
    if (e.repeat) return;
    if (plugged) plugOut();
    else plugIn();
  };
  const explore = () => {
    phase = 'explore';
    ask('La borne A : combien donne-t-elle ?', 'Branche, débranche quand tu veux : un ticket à chaque charge.');
    say(
      'L’équipe vient chercher des packs chargés. Glisse la prise dans le pack, retire-la quand tu veux : la borne imprime un ticket à chaque charge.',
    );
    const done = ctx.button('J’ai fini mes essais ▶', 'borne-tried', 'lx-btn--go');
    done.hidden = true;
    done.onclick = () => {
      sfx.tap();
      quotientPhase();
    };
    P.setDock(done);
    gauge(0, 0);
    paintGoals();
    spawn();
    me.key = spaceKey;
  };
  const startCharge = () => {
    charging = true;
    minutes = 0;
    acc = 0;
    fullT = 0;
    shownCells = -1;
    gauge(R.chargeOf(cur, 0), 0);
    screen('EN CHARGE');
  };
  const stopCharge = () => {
    if (!charging) return;
    charging = false;
    screen('PRÊTE');
    if (minutes === 0) {
      say('Laisse la prise branchée au moins une minute.', 'bad');
      return;
    }
    if (phase === 'turbo') {
      turboTicket();
      return;
    }
    const x = minutes;
    const y = R.chargeOf(A, x);
    const met = R.wishMet(wish, x, y, hist);
    const had = rows.some((r) => r.x === x);
    hist.push([x, y]);
    if (y >= 100) ctx.badge('plein');
    if (had) shake($(`[data-lx-row="${A.id}-${x}"]`));
    else {
      rows = R.trimRows([...rows, { id: A.id, x, y }], 6, A.id, 3);
      drawTickets(null, x);
      sfx.page();
    }
    const g = paintGoals();
    dock.querySelector('[data-lx-btn="borne-tried"]').hidden = !g.ok;
    if (had) say(`${x} minutes : tu as déjà ce ticket. Essaie une autre durée.`);
    else if (g.ok && !saidMore) {
      saidMore = true;
      say(
        'Trois durées : assez pour chercher la règle de la borne. Continue autant que tu veux, ou passe à la suite.',
        'good',
      );
    } else say(`Noté : ${x} min → ${R.fr(y)} %.`, 'good');
    // his client: a word, a tip when the wish is met, and he leaves with the pack; the next one rides in
    const who = client?.who ?? TEAM[0];
    bubble(who, met ? R.pick(THANKS, rand) : 'Merci quand même !', met ? 'good' : '');
    if (met) {
      sfx.good();
      ctx.gain(2);
      burstAt(wishBox, '+2 ⚡');
    }
    wish = R.stationWish(hist, A.rate, rand);
    packReady = false;
    view.classList.remove('has-pack');
    later(() => {
      if (phase !== 'explore') return;
      setPack(false);
      later(() => {
        if (phase !== 'explore') return;
        dismiss();
        spawn();
      }, 320);
    }, 520);
  };

  /** A choice between reasons (`shell.js › reasons`); a wrong one's family is counted on HIS numbers. */
  const reasons = (list, id, onRight) => P.reasons(list, id, onRight, () => ({ a: A.rate, x: asked }));

  // ── 2a. THE QUOTIENT IS HIS (council, 2026-12-08): two tickets whose last line he writes; the others follow ──
  const quotientPhase = () => {
    phase = 'quotient';
    me.key = null;
    P.goals(null);
    charging = false;
    plugged = false;
    plugTo = [...REST];
    view.classList.remove('is-plugged');
    hint.hidden = true;
    flag.setAttribute('hidden', '');
    dismiss();
    gauge(0, 0);
    setPack(false);
    screen('TICKETS');
    const todo = rows
      .filter((r) => r.id === A.id)
      .sort((p, q) => p.x - q.x)
      .slice(0, 2);
    ask('Tes tickets cachent un nombre', 'Divise le pourcentage gagné par les minutes.');
    say('Regarde tes tickets. Sur chacun, divise le pourcentage gagné par le nombre de minutes.');
    const step = (k) => {
      if (k >= todo.length) {
        quotAsk = null;
        quotAll = true;
        drawTickets();
        P.setDock();
        sfx.good();
        burstAt(rcpts, `Toujours ${A.rate}`);
        say(
          `Toujours ${A.rate} : chaque minute donne ${A.rate} %. Le pourcentage gagné est proportionnel à la durée.`,
          'good',
        );
        afterVoice(guessPhase, 1500);
        return;
      }
      const r = todo[k];
      quotAsk = r.x;
      drawTickets();
      const f = ctx.field(`$${R.fr(r.y)} \\div ${r.x} =$`, '', 'borne-quot');
      const go = ctx.button('Écrire sur le ticket ✓', 'borne-quot-go', 'lx-btn--go');
      P.setDock(f.node, go);
      f.focus();
      go.onclick = () => {
        const q = f.value();
        if (q === null) {
          say('Tape le quotient.', 'bad');
          f.focus();
          return;
        }
        if (q !== r.y / r.x) {
          // what is wrong with HIS number: multiplied back, it does not give the ticket's charge
          sfx.bad();
          say(`${R.fr(q)} × ${r.x} = ${R.fr(q * r.x)} : le ticket dit ${R.fr(r.y)}.`, 'bad');
          f.clear();
          f.focus();
          return;
        }
        sfx.stamp();
        quotKnown.add(r.x);
        step(k + 1);
      };
    };
    step(0);
  };

  // ── 2b. ONE PREDICTION BEFORE ANY FORMULA: f(n) for a duration he has no ticket for; then the n becomes x ──
  const guessPhase = () => {
    phase = 'guess';
    const have = new Set(hist.map(([x]) => x));
    guessN = B.guesses.find((n) => !have.has(n) && n !== guessN) ?? B.guesses[0];
    dismiss();
    setPack(false);
    plugTo = [...REST];
    shownCells = -1;
    gauge(0, 0);
    screen(tex(`$f(${guessN}) = \\;?$`));
    spawn(`Je branche mon pack ${guessN} min.`, TEAM[0]);
    ask(`Borne A : $f(${guessN}) = \\;?$`, `Aucun ticket de ${guessN} minutes : prévois-le.`);
    const f = ctx.field(`$f(${guessN}) =$`, '%', 'borne-guess');
    const go = ctx.button('Brancher ▶', 'borne-guess-go', 'lx-btn--go');
    P.setDock(f.node, go);
    say(`Aucun de tes tickets ne dure ${guessN} minutes. Que donnera la borne A ? Écris-le, puis branche.`);
    f.focus();
    go.onclick = () => {
      const p = f.value();
      const v = R.borneVerdict(A.rate, guessN, p);
      if (p === null) {
        say(v.msg, 'bad');
        f.focus();
        return;
      }
      f.lock(true);
      go.disabled = true;
      charge({ kind: 'guess', to: p, v, p });
    };
  };
  const guessShown = (r) => {
    if (r.v.ok) {
      sfx.great();
      burstAt(pct, 'PILE ! ⚡');
      if (client) bubble(client.who, R.pick(THANKS, rand), 'good');
      say(`$f(${guessN}) = ${R.fr(r.p)}$ : exact. Et pour n’importe quelle durée ? Le ${guessN} devient $x$.`, 'good');
      afterVoice(formulaPhase, 1500);
    } else {
      sfx.bad();
      say(r.v.msg, 'bad');
      const again = ctx.button('Réessayer ▶', 'borne-guess-again');
      P.setDock(again);
      again.onclick = () => guessPhase();
    }
  };

  // ── 2c. DIRE: the formula of the charger's screen, tested on his tickets by substitution ──
  const formulaPhase = () => {
    phase = 'formula';
    me.key = null;
    P.goals(null);
    charging = false;
    plugged = false;
    plugTo = [...REST];
    view.classList.remove('is-plugged');
    hint.hidden = true;
    flag.setAttribute('hidden', '');
    dismiss();
    gauge(0, 0);
    setPack(true);
    screen(tex('$f(x) = \\;?$'));
    ask('$x$ minutes branchées, $f(x)$ % gagnés : quelle formule ?', 'Elle est testée sur TES tickets.');
    say(
      'Pour $x$ minutes branchées, la borne donne $f(x)$ %. Choisis sa formule : je la teste sur chacun de tes tickets.',
    );
    const box = el('<div class="lx-tiles" data-lx-tiles></div>');
    R.shuffle(B.tiles, rand).forEach((tile) => {
      const b = el(`<button class="lx-tile" data-lx-tile="${tile.tex}">${tex(`$f(x) = ${tile.tex}$`)}</button>`);
      b.onclick = () => {
        sfx.tap();
        ask(`Écran de la borne A : $f(x) = ${tile.tex}$`, 'Testée sur tes tickets…');
        screen(tex(`$f(x) = ${tile.tex}$`));
        const res = drawTickets(tile);
        if (res.ok) {
          box.querySelectorAll('button').forEach((x) => (x.disabled = true));
          b.classList.add('is-right');
          later(() => {
            sfx.good();
            burstAt(rcpts, 'Testée ✓');
            say(
              `Ta formule colle à chacun de tes tickets. Le ${A.rate}, c’est ce que donne chaque minute : on l’appelle le coefficient.`,
              'good',
            );
            afterVoice(predictPhase, 1500); // the test comes once he has said it, never over his sentence
          }, 700);
        } else {
          b.disabled = true;
          b.classList.add('is-wrong');
          const bad = res.lines.find((l) => !l.ok);
          later(() => {
            sfx.bad();
            screen(tex('$f(x) = \\;?$'));
            say(
              `Avec $f(x) = ${tile.tex}$, $f(${bad.x}) = ${R.fr(bad.said)}$ : mais en ${bad.x} min, la borne A a donné ${R.fr(bad.y)} %.`,
              'bad',
            );
          }, 600);
        }
      };
      box.appendChild(b);
    });
    P.setDock(box);
  };

  // ── 3. PRÉVOIR (the evidence): an estimate, then his number, then the pack charges to HIS % ──
  /** The charger A again, the pack empty and away, the plug at rest. */
  const reset = () => {
    cur = A;
    view.classList.remove('is-turbo', 'is-plugged');
    $('[data-lx-post-body]').setAttribute('fill', A.tint);
    $('[data-lx-screen-name]').textContent = `BORNE ${A.id}`;
    plugTo = [...REST];
    shownCells = -1;
    gauge(0, 0);
    screen(tex(`$f(x) = ${A.rate}x$`));
    dismiss();
    setPack(false);
  };
  const predictPhase = () => {
    phase = 'predict';
    ctx.fresh();
    flagAt = null;
    drawTickets();
    reset();
    ask(`Borne A : $f(x) = ${A.rate}x$`, 'La borne affiche sa formule.');
    // « une livreuse »: Nova or Inès rides in with her empty pack
    spawn(`Je branche mon pack ${asked} min.`, TEAM[first ? 0 : 2] ?? TEAM[0]);
    // an ESTIMATE before the calculation (the plan, point 8): judged by the pack itself, never by a number said
    estimate = null;
    P.setDock(
      P.estimate(
        `À vue d’œil : en ${asked} min, le pack sera chargé…`,
        [
          ['less', 'à moins de la moitié'],
          ['more', 'à plus de la moitié'],
        ],
        'borne-est',
        (id) => {
          estimate = id;
          numberStep();
        },
      ),
    );
    say('Avant de calculer, une estimation : le pack sera-t-il à plus ou à moins de la moitié ?');
  };
  const numberStep = () => {
    const f = ctx.field(`En ${asked} min, la batterie gagne`, '%', 'borne');
    const go = ctx.button('Brancher ▶', 'borne-go', 'lx-btn--go');
    P.setDock(f.node, go);
    say(
      `Une livreuse branche sa batterie vide sur la borne A pendant ${asked} minutes. Combien de % gagnera-t-elle ? Calcule, puis branche.`,
    );
    f.focus();
    go.onclick = () => {
      const p = f.value();
      const v = R.borneVerdict(A.rate, asked, p);
      if (p === null) {
        say(v.msg, 'bad');
        f.focus();
        return;
      }
      evidence('borne', first, B.key, A.rate * asked, p);
      f.lock(true);
      go.disabled = true;
      charge({ kind: 'predict', to: p, v, p, was: first });
      first = false;
    };
  };
  /** The world runs HIS number: the client is parked, the pack on the bench, the plug in. */
  const charge = (r) => {
    phase = 'run';
    if (client) client.x = client.to - 1;
    setPack(true);
    plugTo = [...SOCKET];
    view.classList.add('is-plugged');
    sfx.stamp();
    run = { ...r, to: Math.max(0, Math.min(100, r.to)), at: 0 };
  };
  const shown = () => {
    const r = run;
    run = null;
    phase = 'shown';
    plugTo = [...REST];
    view.classList.remove('is-plugged');
    if (r.kind === 'reverse') {
      reverseShown(r);
      return;
    }
    if (r.kind === 'guess') {
      guessShown(r);
      return;
    }
    const { v, p } = r;
    if (v.ok) {
      sfx.great();
      burstAt(pct, 'PILE ! ⚡');
      if (client) bubble(client.who, R.pick(THANKS, rand), 'good');
      if (r.was) learn.ok(B.key, 'predict');
      if (p > 50 === (estimate === 'more')) {
        ctx.gain(1);
        later(() => burstAt(pct, 'Bonne estimation +1 ⚡'), 900);
      }
      say(`En ${asked} min : ${R.fr(p)} %. Ta prédiction était exacte. Dis-moi pourquoi.`, 'good');
      becausePhase();
    } else {
      sfx.bad();
      say(v.msg, 'bad');
      learn.miss(R.familyOf('image', { a: A.rate, x: asked }, p), { a: A.rate, x: asked });
      const again = ctx.button('Nouvelle livreuse ▶', 'borne-again');
      P.setDock(again);
      again.onclick = () => {
        asked = R.pick(B.asks, rand, asked);
        predictPhase();
      };
    }
  };
  /** « Parce que » (the plan, point 4): the reason of the number he has just found. */
  const becausePhase = () => {
    phase = 'because';
    ask(`$f(${asked}) = ${A.rate * asked}$ : pourquoi ?`, 'Choisis la raison qui explique ton calcul.');
    P.setDock(
      reasons(B.because(A.rate, asked), 'because', (firstTry) => {
        if (firstTry) {
          learn.ok(B.key, 'explain');
          ctx.badge('parceque');
          ctx.gain(1);
        }
        say('Oui : une fonction linéaire répète toujours la même multiplication.', 'good');
        afterVoice(reversePhase, 1400);
      }),
    );
  };

  // ── 4. VARIER: the reverse question, the trap, a teammate's mistake ──
  /** The reverse question (point 5): the result is known, he looks for the minutes — an antecedent. */
  const reversePhase = () => {
    phase = 'reverse';
    ctx.fresh();
    reset();
    flagAt = target;
    const who = TEAM[2] ?? TEAM[0];
    spawn(`Il me faut exactement ${target} %.`, who);
    ask(`Borne A : $f(x) = ${A.rate}x$`, 'Cette fois on connaît le résultat : on cherche la durée.');
    const f = ctx.field(`Pour gagner ${target} %, il faut`, 'min', 'borne-rev');
    const go = ctx.button('Brancher ▶', 'borne-rev-go', 'lx-btn--go');
    P.setDock(f.node, go);
    say(`${who.name} veut exactement ${target} %. Combien de minutes faut-il ? Calcule, puis branche.`);
    f.focus();
    go.onclick = () => {
      const m = f.value();
      const v = R.reverseVerdict(A.rate, target, m);
      if (m === null) {
        say(v.msg, 'bad');
        f.focus();
        return;
      }
      f.lock(true);
      go.disabled = true;
      charge({ kind: 'reverse', to: A.rate * m, v, p: m, was: firstRev });
      firstRev = false;
    };
  };
  const reverseShown = (r) => {
    if (r.v.ok) {
      sfx.great();
      burstAt(pct, 'PILE ! ⚡');
      if (client) bubble(client.who, R.pick(THANKS, rand), 'good');
      if (r.was) learn.ok(B.key, 'reverse');
      say(
        `${R.fr(r.p)} min donnent ${target} %. Tu viens de trouver un antécédent : le nombre de minutes qui donne ${target}.`,
        'good',
      );
      const next = ctx.button('La borne Turbo ▶', 'borne-turbo', 'lx-btn--go');
      P.setDock(next);
      next.onclick = () => {
        sfx.tap();
        turboPhase();
      };
    } else {
      sfx.bad();
      say(r.v.msg, 'bad');
      learn.miss(R.familyOf('antecedent', { a: A.rate, c: target }, r.p), { a: A.rate, x: asked });
      const again = ctx.button('Nouveau client ▶', 'borne-rev-again');
      P.setDock(again);
      again.onclick = () => {
        target = R.pick(B.targets, rand, target);
        reversePhase();
      };
    }
  };
  /** The trap (point 2): the Turbo charger — the pack arrives with 20 % already. Two tickets, then he decides. */
  const turboRows = () => rows.filter((r) => r.id === T.id);
  const turboGoals = () => {
    const n = turboRows().length;
    P.goals([{ text: `2 tickets de durées différentes (${Math.min(2, n)}/2)`, done: n >= 2 }], 'La borne Turbo');
    return n;
  };
  const turboPhase = () => {
    reset();
    phase = 'turbo';
    cur = T;
    flagAt = null;
    view.classList.add('is-turbo');
    $('[data-lx-post-body]').setAttribute('fill', T.tint);
    $('[data-lx-screen-name]').textContent = 'BORNE TURBO';
    screen('PRÊTE');
    rows = rows.filter((r) => r.id === A.id).slice(-3);
    drawTickets();
    ask('La borne Turbo : linéaire, elle aussi ?', 'Charge deux packs, de deux durées différentes.');
    say(
      'Voici la borne Turbo. Avec elle, le pack arrive déjà chargé à 20 %. Charge deux packs de durées différentes, puis compare leurs tickets.',
    );
    P.setDock();
    turboGoals();
    spawn('Un coup de Turbo !');
    me.key = spaceKey;
  };
  const turboTicket = () => {
    const x = minutes;
    const y = R.chargeOf(T, x);
    if (turboRows().some((r) => r.x === x)) {
      shake($(`[data-lx-row="${T.id}-${x}"]`));
      say(`${x} minutes : tu as déjà ce ticket Turbo. Essaie une autre durée.`);
    } else {
      rows = [...rows, { id: T.id, x, y }];
      drawTickets(null, x);
      sfx.page();
      say(`Noté : ${x} min → le pack affiche ${R.fr(y)} %.`, 'good');
    }
    const n = turboGoals();
    packReady = false;
    view.classList.remove('has-pack');
    later(() => {
      if (phase !== 'turbo') return;
      setPack(false);
      later(() => {
        if (phase !== 'turbo') return;
        dismiss();
        if (n >= 2) turboAsk();
        else spawn('À mon tour, un coup de Turbo !');
      }, 320);
    }, 520);
  };
  const turboAsk = () => {
    phase = 'decide';
    me.key = null;
    P.goals(null);
    rcpts.classList.add('is-compare');
    ask('La borne Turbo est-elle une fonction linéaire ?', 'Compare la dernière ligne de ses deux tickets.');
    say('Regarde la dernière ligne des deux tickets Turbo. Alors : la borne Turbo est-elle une fonction linéaire ?');
    P.setDock(
      reasons(B.turboChoices, 'turbo', (firstTry) => {
        if (firstTry) {
          learn.ok(B.key, 'decide');
          ctx.badge('piege');
          ctx.gain(1);
        }
        say(
          'Exact : à 0 minute, la Turbo affiche déjà 20 %, et ses quotients changent. Elle n’est pas linéaire.',
          'good',
        );
        afterVoice(kenjiPhase, 1400);
      }),
    );
  };
  /** A teammate's mistake to find, then to correct: Kenji's hand-written ticket. */
  const kenjiPhase = () => {
    reset();
    phase = 'kenji';
    rcpts.classList.remove('is-compare');
    kx = R.pick(B.asks, rand, asked);
    rows = [...rows.filter((r) => r.id !== 'K'), { id: 'K', x: kx, y: A.rate + kx }];
    drawTickets(null, kx);
    sfx.page();
    spawn('La borne était en panne\u00a0: j’ai rempli mon ticket à la main…', MATE);
    ask(`Le ticket ${R.de(MATE.name)}`, `Rempli à la main pour la borne A : ${kx} min, +${A.rate + kx} %.`);
    say(`${MATE.name} a rempli un ticket à la main pour la borne A, et il s’est trompé. Qu’a-t-il fait ?`);
    P.setDock(
      reasons(B.kenji(A.rate, kx), 'kenji', () => {
        say('Oui : il a ajouté au lieu de multiplier. Corrige son ticket.', 'good');
        const f = ctx.field(`En ${kx} min, la borne A donne`, '%', 'borne-fix');
        const go = ctx.button('Corriger le ticket ✓', 'borne-fix-go', 'lx-btn--go');
        P.setDock(f.node, go);
        f.focus();
        go.onclick = () => {
          const p = f.value();
          const v = R.borneVerdict(A.rate, kx, p);
          if (!v.ok) {
            sfx.bad();
            say(v.msg, 'bad');
            if (p !== null) learn.miss(R.familyOf('image', { a: A.rate, x: kx }, p), { a: A.rate, x: kx });
            f.focus();
            return;
          }
          f.lock(true);
          go.disabled = true;
          rows = rows.map((r) => (r.id === 'K' ? { ...r, y: A.rate * kx, fixed: true } : r));
          drawTickets();
          sfx.stamp();
          burstAt(rcpts, 'Corrigé ✓');
          if (client)
            bubble(client.who, 'Ah oui, 4 % CHAQUE minute… Merci\u00a0!'.replace('4', String(A.rate)), 'good');
          say(`Ticket corrigé : ${MATE.name} te remercie. Maintenant, rédige-le comme au brevet.`, 'good');
          // owner, 2026-12-08: the copy comes by itself once this sentence is said — no button to click
          P.setDock();
          afterVoice(copyPhase, 1200);
        };
      }),
    );
  };

  // ── 5. ÉCRIRE: the brevet copy, then the lesson's window ──
  const copyPhase = () => {
    phase = 'copy';
    dismiss();
    ask('Comme au brevet', 'Complète la copie : un correcteur lit chaque ligne.');
    P.setDock();
    say('Au brevet, il faut justifier. Complète la copie : les nombres au clavier, les mots d’un clic.');
    P.copy(B.brevet(R.pick(B.brevetAsks, rand)), (firstTry) => {
      if (firstTry) learn.ok(B.key, 'write');
      windowOf(B.key, () => ctx.finish('borne'));
    });
  };

  const me = {
    id: 'borne',
    // a test's handle (`e2e/ligne-express.mjs`): the step he is at, the charge under way, the numbers asked
    station: () => ({
      phase,
      minutes,
      charging,
      plugged,
      packReady,
      wish,
      charges: hist.length,
      quot: quotAsk,
      guess: guessN,
      client: client?.state ?? null,
      asked,
      target,
      kx,
      turbo: turboRows().length,
      reasons: dock.querySelector('[data-lx-reasons]')?.lxRight ?? null,
    }),
    enter() {
      enterPlace(ctx, 'borne', view);
      learn.seen(B.key);
      drawTickets();
      drawPlug();
      explore();
    },
    update(dt) {
      moveClients(dt);
      if (!drag && (plugAt[0] !== plugTo[0] || plugAt[1] !== plugTo[1])) {
        // the plug glides to its aim: a function of the time since it was aimed (a return replays it exactly)
        if (!glide || glide.to[0] !== plugTo[0] || glide.to[1] !== plugTo[1])
          glide = { from: [...plugAt], to: [...plugTo], w: 0 };
        glide.w += dt;
        const k = 1 - Math.exp(-16 * glide.w);
        plugAt = [glide.from[0] + (plugTo[0] - glide.from[0]) * k, glide.from[1] + (plugTo[1] - glide.from[1]) * k];
        if (Math.hypot(plugTo[0] - plugAt[0], plugTo[1] - plugAt[1]) < 0.6) plugAt = [...plugTo];
        drawPlug();
      } else glide = null;
      if (free() && charging) {
        acc += dt;
        while (
          acc >= STEP &&
          R.chargeOf(cur, minutes + 1) <= 100 &&
          R.chargeOf(cur, minutes + 1) > R.chargeOf(cur, minutes)
        ) {
          acc -= STEP;
          minutes += 1;
          const p = R.chargeOf(cur, minutes);
          gauge(p, minutes, true);
          rise(Math.floor((p - 1) / ROWS), `+${cur.rate} %`);
          sfx.charge(p);
        }
        // full: the plug comes out by itself
        if (R.chargeOf(cur, minutes) >= 100) {
          fullT += dt;
          if (fullT > 0.55) plugOut();
        }
      } else if (phase === 'run' && run) {
        run.at += dt * 18; // % per real second
        const p = Math.min(run.to, run.at);
        gauge(p, p / A.rate, true);
        if (Math.floor(p) % 8 === 0) sfx.charge(p);
        if (p >= run.to) shown();
      }
    },
  };
  return me;
}
