/**
 * « LIGNE EXPRESS » — 2. THE GPS (🗝 droite; GAME_WORLD.md « Ligne Express »).
 * REBUILT on 2026-12-08 (owner: « very weak in term of user interface and even user experience … make them more
 * interesting »): the place is a LIVE STREET over the GPS's own screen. He pulls the throttle up to a speed (or lights
 * the rush-hour traffic light): the bike really rides along the street, graduated in metres, and every 15 s a pin
 * drops where it is while the same point lands on the GPS screen. Later the street runs HIS numbers: the bike rides
 * to the distance he typed, to the time he typed, a teammate starts ahead of the line.
 * THE ROAD IS THE GRAPH'S AXIS OF DISTANCES (owner, 2026-12-08: « make the road vertically, the vélo starts from the
 * bottom left to the top left, so that the lines that connect the points on the road and the points on the graph will
 * be horizontal »): the road stands at the left of the screen, on the SAME scale as the axis (`RY(m) = gr.py(m)`), so a
 * pin on the road and its dot on the graph are at the same height and the beam between them is horizontal.
 * A 3D ILLUSION (owner, the same day: « create a 3d illusion, the vélo-robot must look like they are really going
 * forward »): the road is drawn in perspective — wide at the bottom, narrow and hazy at the top, its dashes shorter as
 * they go — and Zéro is seen FROM BEHIND, pedalling away, smaller as he goes (`zeroBikeBack`, `SCALE`). Only the
 * HEIGHT of a distance is exact (the graph's scale); the width and the size are the illusion.
 * FREE PLAY: a speed (4, 6, 8 m/s, or a ride in traffic); every 15 s the GPS drops a dot
 * (time ; distance) in the ride's colour. A RULER lies on the graph: he drags its two ends onto a ride's dots — on a
 * steady ride it fits every dot and, stretched, meets the origin; in traffic it never fits. His goals: the ruler on two
 * steady rides, one ride in traffic. Then a client's point he places by TYPING its ordinate (the line from the origin
 * through HIS point is drawn), the brevet copy, the window.
 */
import { graph, riderBack, zeroBikeBack } from '../../kit2d/rideArt';
import * as R from '../rules';
import { enterPlace, placeShell } from './shell';

const GX = 214;
const GY = 700;
const GW = 520;
const GH = 480;
const STEP = 15;
const INK = '#16203d';
// the road: a vertical band at the left of the graph, on the scale of its axis of distances
const RC = 95; // its middle
const HW = (y) => 24 + ((y - 150) / 618) * 31; // its half-width at the height y: a road that goes away from us
const SCALE = (y) => 0.22 + (0.48 * HW(y)) / 55; // how big a thing on the road is drawn at the height y
const BEZEL = 160; // where the GPS's case starts
// the throttle: where its knob rests, and where each speed's notch is
const LEVER_X = 866;
const REST_Y = 700;
const NOTCH_Y = { s4: 628, s6: 556, s8: 484 };

export function gpsScene(ctx) {
  const { X, tex, say, ask, sfx, later, on, rand, burstAt, evidence, windowOf, afterVoice, learn } = ctx;
  const G = X.gps;
  const gr = graph({
    gx: GX,
    gy: GY,
    w: GW,
    h: GH,
    xMax: G.xMax,
    yMax: G.yMax,
    xStep: STEP,
    yStep: 120,
    xLabel: 'temps (s)',
    yLabel: 'distance (m)',
    id: 'g',
  });
  // a distance on the road is at the height of the same distance on the graph
  const RY = (m) => gr.py(Math.max(0, Math.min(1000, m)));
  let dashes = '';
  for (let y = 768; y > 152; ) {
    const k = HW(y) / 55;
    dashes += `<rect x="${(RC - 3 * k).toFixed(1)}" y="${(y - 34 * k).toFixed(1)}" width="${(6 * k).toFixed(1)}" height="${(34 * k).toFixed(1)}" rx="2" fill="#fff"/>`;
    y -= 62 * k;
  }
  const marks = Array.from({ length: 9 }, (_, k) => k * 120)
    .map((m) => `<path d="M${RC - HW(RY(m))} ${RY(m)} H${RC + HW(RY(m))}" stroke="#fff" stroke-width="2"/>`)
    .join('');
  const notches = G.speeds
    .filter((s) => !s.steps)
    .map(
      (s) =>
        `<g data-lx-speed="${s.id}" class="lx-notch" transform="translate(${LEVER_X} ${NOTCH_Y[s.id]})" style="--tint:${s.tint}"><rect x="-46" y="-19" width="92" height="38" rx="12"/><text y="6" text-anchor="middle">${s.label}</text></g>`,
    )
    .join('');
  const art = `
    <defs><linearGradient id="lxRoadFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef1fb" stop-opacity=".95"/><stop offset="1" stop-color="#eef1fb" stop-opacity="0"/></linearGradient></defs>
    <rect x="30" y="150" width="${BEZEL - 30}" height="618" fill="#e6f0e6"/>
    <path d="M${RC - HW(150)} 150 H${RC + HW(150)} L${RC + HW(768)} 768 H${RC - HW(768)} Z" fill="#d6dbea"/>
    ${dashes}
    <g>${marks}</g>
    <path d="M${RC - HW(RY(0))} ${RY(0)} H${RC + HW(RY(0))}" stroke="${INK}" stroke-width="4" stroke-dasharray="8 6"/>
    ${[250, 330, 420]
      .map((y) => {
        const k = SCALE(y);
        const x = RC + HW(y) + 16 * k + 6;
        return `<g transform="translate(${x} ${y}) scale(${k.toFixed(2)})"><rect x="-3" y="-16" width="6" height="16" fill="#b9a58a"/><circle cy="-30" r="18" fill="#cfe6cf" stroke="#b5d3b5" stroke-width="3"/></g>`;
      })
      .join('')}
    <rect x="30" y="150" width="${BEZEL - 30}" height="170" fill="url(#lxRoadFade)"/>
    <g data-lx-cars class="lx-cars" hidden>
      ${[250, 470, 700]
        .map(
          (m, k) =>
            `<g transform="translate(${(RC - HW(RY(m)) * 0.45).toFixed(1)} ${RY(m)}) scale(${SCALE(RY(m)).toFixed(2)})"><ellipse cy="2" rx="34" ry="7" fill="${INK}" opacity=".16"/><rect x="-28" y="-14" width="12" height="16" rx="4" fill="${INK}"/><rect x="16" y="-14" width="12" height="16" rx="4" fill="${INK}"/><rect x="-32" y="-46" width="64" height="40" rx="10" fill="${['#f0a8b8', '#a8c7f0', '#f3d9a2'][k]}" stroke="${INK}" stroke-width="3.5"/><rect x="-22" y="-62" width="44" height="22" rx="8" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="-22" cy="-22" r="5" fill="#e0607e"/><circle cx="22" cy="-22" r="5" fill="#e0607e"/></g>`,
        )
        .join('')}
    </g>
    <g data-lx-houses></g>
    <g data-lx-mate hidden></g>
    <g data-lx-mini>${zeroBikeBack(ctx.S.look)}</g>
    <rect x="${BEZEL}" y="150" width="${GX + GW + 26 - BEZEL}" height="610" rx="26" fill="${INK}"/>
    <rect x="${BEZEL + 10}" y="192" width="${GX + GW + 16 - BEZEL}" height="556" rx="14" fill="#f6f8ff"/>
    <g>${gr.svg}</g>
    <g data-lx-fits></g>
    <g data-lx-plot></g>
    <g data-lx-beams></g>
    <g data-lx-pins></g>
    <g data-lx-tag class="lx-rtag" hidden><rect x="-62" y="-24" width="124" height="30" rx="10"/><text y="-3" text-anchor="middle" data-lx-tag-text></text></g>
    <g data-lx-speed="jam" class="lx-light" transform="translate(${LEVER_X} 400)">
      <circle cy="-44" r="34" class="lx-light__halo"/>
      <rect x="-4" y="-22" width="8" height="22" fill="${INK}"/><rect x="-15" y="-92" width="30" height="72" rx="10" fill="${INK}"/>
      <circle cy="-76" r="8" class="lx-light__red"/><circle cy="-56" r="8" class="lx-light__amber"/><circle cy="-36" r="8" class="lx-light__green"/>
      <text y="-100" text-anchor="middle" class="lx-light__label">Bouchons</text>
    </g>
    <g data-lx-ruler></g>
    <g class="lx-lever">
      <rect x="${LEVER_X - 62}" y="420" width="124" height="330" rx="22" fill="#fff" stroke="${INK}" stroke-width="4"/>
      <text x="${LEVER_X}" y="446" text-anchor="middle" class="lx-lever__title">POIGNÉE</text>
      <path d="M${LEVER_X} ${REST_Y} V${NOTCH_Y.s8}" stroke="#cfd6ec" stroke-width="10" stroke-linecap="round"/>
      ${notches}
      <text x="${LEVER_X}" y="${REST_Y + 42}" text-anchor="middle" class="lx-lever__zero">arrêt</text>
      <circle data-lx-knob cx="${LEVER_X}" cy="${REST_Y}" r="20" class="lx-handle lx-knob is-call"/>
    </g>`;
  const over = `<div class="lx-gpsbar" data-lx-phone><b>🛰️ GPS du vélo</b><span data-lx-phone-body></span></div>`;
  const P = placeShell(ctx, {
    id: 'gps',
    bg: '#eef1fb',
    art,
    over,
  });
  const { view } = P;
  const plot = view.querySelector('[data-lx-plot]');
  const fits = view.querySelector('[data-lx-fits]');
  const rulerG = view.querySelector('[data-lx-ruler]');
  const mini = view.querySelector('[data-lx-mini]');
  const phone = view.querySelector('[data-lx-phone-body]');
  const pins = view.querySelector('[data-lx-pins]');
  const beams = view.querySelector('[data-lx-beams]');
  const houses = view.querySelector('[data-lx-houses]');
  const cars = view.querySelector('[data-lx-cars]');
  const mateG = view.querySelector('[data-lx-mate]');
  const tag = view.querySelector('[data-lx-tag]');
  const knob = view.querySelector('[data-lx-knob]');
  const setPhone = (html) => (phone.innerHTML = tex(html.replace(/<br\s*\/?>/g, ' · ')));

  // ── the street: where the bike is (in metres), a tag over it, the pins the GPS drops, a glide to a distance ──
  let bikeM = 0;
  // the tag rides over the bike (under it near the top of the road)
  const BX = (y) => RC + HW(y) * 0.42; // he rides the right-hand lane
  const tagAt = (m) => {
    const y = RY(m);
    const top = y - 153 * SCALE(y) - 10;
    return `translate(${RC} ${(top < 182 ? y + 34 : top).toFixed(1)})`;
  };
  const bikeAt = (m) => {
    bikeM = m;
    // seen from behind, smaller as he goes: his rear wheel touches the road at the height of his distance
    mini.setAttribute(
      'transform',
      `translate(${BX(RY(m)).toFixed(1)} ${RY(m).toFixed(1)}) scale(${SCALE(RY(m)).toFixed(3)})`,
    );
    if (!tag.hasAttribute('hidden')) tag.setAttribute('transform', tagAt(m));
  };
  const setTag = (text) => {
    tag.toggleAttribute('hidden', !text);
    if (!text) return;
    tag.querySelector('[data-lx-tag-text]').textContent = text;
    tag.setAttribute('transform', tagAt(bikeM));
  };
  bikeAt(0);
  /** A pin on the road's edge at `m` metres and the HORIZONTAL beam that carries it to its dot on the graph. */
  const pinAt = (m, tint, dot) => {
    pins.insertAdjacentHTML(
      'beforeend',
      `<g transform="translate(${(RC + HW(RY(m))).toFixed(1)} ${RY(m).toFixed(1)})"><g class="lx-pin"><circle r="8" fill="${tint}" stroke="#fff" stroke-width="3"/></g></g>`,
    );
    if (!dot) return;
    beams.insertAdjacentHTML(
      'beforeend',
      `<line x1="${(RC + HW(RY(m))).toFixed(1)}" y1="${RY(m).toFixed(1)}" x2="${dot[0]}" y2="${dot[1]}" class="lx-beam" style="stroke:${tint}"/>`,
    );
    const b = beams.lastElementChild;
    later(() => b.remove(), 1400);
  };
  const house = (m, label) =>
    houses.insertAdjacentHTML(
      'beforeend',
      `<g class="lx-house" transform="translate(26 ${RY(m).toFixed(1)})"><g transform="translate(0 18) scale(.62)"><path d="M-26 0 V-34 L0 -58 L26 -34 V0 Z" fill="#fff6dc" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><rect x="-8" y="-24" width="16" height="24" rx="3" fill="#e8893a" stroke="${INK}" stroke-width="3"/></g><text y="-26" text-anchor="middle" class="lx-house__label">${label}</text></g>`,
    );
  const clearStreet = () => {
    pins.innerHTML = '';
    houses.innerHTML = '';
    cars.setAttribute('hidden', '');
    mateG.setAttribute('hidden', '');
    setTag('');
    glide = null;
    bikeAt(0);
  };
  let glide = null; // { from, to, t, dur, done }
  /** The bike rides to `m` metres (the street runs HIS number), then `done`. */
  const rideTo = (m, done) => {
    glide = { from: bikeM, to: Math.max(0, Math.min(980, m)), t: 0, dur: 1.1, done };
    mini.classList.add('is-pedal');
    sfx.whoosh();
  };

  let phase = 'explore';
  const rides = new Map(); // id → { speed, dots: [[px, py]], done, fitted }
  let riding = null; // { speed, t, dots }
  let first = true;
  let asked = R.pick(G.asks, rand);

  const goalsNow = () => {
    const done = [...rides.values()].filter((r) => r.done);
    const fitted = done.filter((r) => r.fitted).length;
    const jam = done.some((r) => r.speed.steps);
    P.goals([
      { text: `La règle sur les points de 2 trajets réguliers (${Math.min(2, fitted)}/2)`, done: fitted >= 2 },
      { text: 'Un trajet dans les bouchons', done: jam },
    ]);
    const ok = fitted >= 2 && jam;
    const b = P.dock.querySelector('[data-lx-btn="gps-tried"]');
    if (b) b.hidden = !ok;
    return ok;
  };

  // ── FREE PLAY: the rides — the throttle pulled to a notch (or the traffic light lit) starts one ──
  const knobTo = (y) => knob.setAttribute('cy', String(y));
  /** A ride at this speed sets off (it replaces the old one of the same speed); nothing while one is under way. */
  const startRide = (s) => {
    if (phase !== 'explore' || riding) return false;
    sfx.tap();
    rides.get(s.id)?.node.remove();
    const node = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    node.dataset.lxRide = s.id;
    plot.appendChild(node);
    riding = { speed: s, t: 0, dots: [], real: R.rideDots(s, G.xMax, STEP), node };
    rides.set(s.id, { speed: s, dots: riding.dots, done: false, fitted: false, node });
    fits.querySelector(`[data-lx-fit="${s.id}"]`)?.remove();
    pins.innerHTML = '';
    bikeAt(0);
    knob.classList.remove('is-call');
    knobTo(s.steps ? REST_Y : NOTCH_Y[s.id]);
    cars.toggleAttribute('hidden', !s.steps);
    view.classList.toggle('is-jam', Boolean(s.steps));
    view.classList.add('is-riding');
    setTag(s.steps ? 'bouchons' : s.label);
    setPhone(`Trajet ${s.label} : en route…`);
    goalsNow();
    return true;
  };
  /** The metres ridden after `t` seconds of the ride under way (its dots joined, from 0). */
  const metresAt = (real, t) => {
    const k = Math.min(real.length - 1, Math.floor(t / STEP));
    const [s0, m0] = k === 0 ? [0, 0] : real[k - 1];
    const [s1, m1] = real[k];
    return m0 + ((m1 - m0) * Math.max(0, Math.min(STEP, t - s0))) / (s1 - s0);
  };
  view
    .querySelectorAll('[data-lx-speed]')
    .forEach((n) => on(n, 'click', () => startRide(G.speeds.find((s) => s.id === n.dataset.lxSpeed))));
  // the knob he pulls up: the notch it is let go on (or passes close to) is the speed
  let pull = false;
  on(knob, 'pointerdown', (e) => {
    if (phase !== 'explore' || riding) return;
    pull = true;
    knob.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  });
  on(knob, 'pointermove', (e) => {
    if (!pull) return;
    const y = Math.max(NOTCH_Y.s8, Math.min(REST_Y, P.toSvg(e)[1]));
    knobTo(y);
  });
  const letGo = () => {
    if (!pull) return;
    pull = false;
    const y = Number(knob.getAttribute('cy'));
    const hit = Object.entries(NOTCH_Y).find(([, ny]) => Math.abs(ny - y) <= 30);
    if (!hit || !startRide(G.speeds.find((s) => s.id === hit[0]))) knobTo(REST_Y);
  };
  on(knob, 'pointerup', letGo);
  on(knob, 'pointercancel', letGo);
  const explore = () => {
    phase = 'explore';
    ask(
      'Le GPS note ta distance toutes les 15 secondes',
      'Monte la poignée sur une vitesse, puis pose la règle sur les points.',
    );
    say(
      'Monte la poignée sur une vitesse : le vélo part, et le GPS pose un point toutes les 15 s. Essaie plusieurs vitesses, et le feu des bouchons. Puis attrape les deux bouts ronds de la règle.',
    );
    setPhone('Monte la poignée : 4, 6 ou 8 m/s.');
    const tried = ctx.button('J’ai fini mes essais ▶', 'gps-tried', 'lx-btn--go');
    tried.hidden = true;
    tried.onclick = () => {
      sfx.tap();
      commonPhase();
    };
    P.setDock(tried);
    goalsNow();
    makeRuler();
  };

  // ── THE RULER: two round ends he drags; it fits a ride when it passes through every dot of it ──
  const ends = [
    [GX + 120, GY - 40],
    [GX + 420, GY - 200],
  ];
  const makeRuler = () => {
    rulerG.innerHTML = `<line data-lx-ruler-line class="lx-ruler"/>
      <circle data-lx-end="0" r="16" class="lx-handle"/><circle data-lx-end="1" r="16" class="lx-handle"/>`;
    const line = rulerG.querySelector('[data-lx-ruler-line]');
    const draw = () => {
      line.setAttribute('x1', ends[0][0]);
      line.setAttribute('y1', ends[0][1]);
      line.setAttribute('x2', ends[1][0]);
      line.setAttribute('y2', ends[1][1]);
      rulerG.querySelectorAll('[data-lx-end]').forEach((c, i) => {
        c.setAttribute('cx', ends[i][0]);
        c.setAttribute('cy', ends[i][1]);
      });
    };
    draw();
    let drag = null;
    rulerG.querySelectorAll('[data-lx-end]').forEach((c) => {
      on(c, 'pointerdown', (e) => {
        if (phase !== 'explore' && phase !== 'trap') return;
        drag = Number(c.dataset.lxEnd);
        c.setPointerCapture?.(e.pointerId);
        sfx.tap();
      });
      on(c, 'pointermove', (e) => {
        if (drag === null) return;
        const [x, y] = P.toSvg(e);
        ends[drag] = [Math.max(GX - 20, Math.min(GX + GW + 10, x)), Math.max(GY - GH - 10, Math.min(GY + 20, y))];
        draw();
        let best = null;
        rides.forEach((r) => {
          if (!r.done) return;
          const hits = r.dots.filter((d) => R.distanceToLine(d, ends[0], ends[1]) <= 9).length;
          if (!best || hits > best.hits) best = { r, hits };
          r.node
            .querySelectorAll('[data-lx-dot]')
            .forEach((n, i) => n.classList.toggle('is-on', R.distanceToLine(r.dots[i], ends[0], ends[1]) <= 9));
        });
        if (best)
          setPhone(
            `Points sur la règle : <b>${best.hits} / ${best.r.dots.length}</b><br/>trajet ${best.r.speed.label}`,
          );
      });
      on(c, 'pointerup', () => {
        if (drag === null) return;
        drag = null;
        const fit = [...rides.values()].find((r) => r.done && !r.fitted && R.rulerFits(r.dots, ends[0], ends[1], 8));
        if (fit) return fitted(fit);
        const jam = phase === 'explore' && [...rides.values()].find((r) => r.done && r.speed.steps);
        if (jam) {
          const hits = jam.dots.filter((d) => R.distanceToLine(d, ends[0], ends[1]) <= 9).length;
          if (hits >= 3)
            say('Les bouchons : la règle touche quelques points, jamais tous. Ces points ne sont pas alignés.', 'bad');
        }
      });
    });
  };
  const fitted = (r) => {
    r.fitted = true;
    if (phase === 'trap') return trapFitted(r);
    const a = r.speed.a;
    const xEnd = Math.min(G.xMax, G.yMax / a);
    fits.insertAdjacentHTML(
      'beforeend',
      `<g data-lx-fit="${r.speed.id}"><line x1="${gr.px(0)}" y1="${gr.py(0)}" x2="${gr.px(xEnd)}" y2="${gr.py(a * xEnd)}" class="lx-fitline" style="stroke:${r.speed.tint}"/>
       <circle cx="${gr.px(0)}" cy="${gr.py(0)}" r="11" class="lx-origin"/></g>`,
    );
    r.node.querySelectorAll('[data-lx-dot]').forEach((n) => n.classList.remove('is-on'));
    sfx.good();
    burstAt(rulerG.querySelector('[data-lx-end="1"]'), 'Alignés ✓');
    const count = [...rides.values()].filter((x) => x.fitted).length;
    say(
      count === 1
        ? `Tous les points à ${r.speed.label} sont sur une droite… et prolongée, elle passe par l’origine : à 0 s, 0 m. Essaie une autre vitesse.`
        : `Encore une droite qui passe par l’origine — plus tu roules vite, plus elle est pentue.`,
      'good',
    );
    setPhone(`Trajet ${r.speed.label} : une <b>droite</b> par l’<b>origine</b>`);
    // the ruler goes back, ready for another ride
    ends[0] = [GX + 120, GY - 40];
    ends[1] = [GX + 420, GY - 200];
    makeRuler();
    goalsNow();
  };

  const TEAM = X.rivals.list;
  const MATE = TEAM[1] ?? TEAM[0]; // the teammate with a head start (the trap)
  const WHO = TEAM[2] ?? TEAM[0]; // the teammate whose point is misplaced
  const HALF = G.yMax / 2;
  const main = G.speeds.find((s) => s.a === G.a) ?? G.speeds[0];
  let estimate = null;
  let target = R.pick(G.targets, rand);
  let firstRev = true;
  let sx = 0; // the abscissa of the teammate's point
  let fix = null; // [x, y] of the point he drags in the last « varier »
  const clearBoard = () => {
    plot.innerHTML = '';
    fits.innerHTML = '';
    rulerG.innerHTML = '';
    clearStreet();
  };
  /** The line of d(x) = ax, now that he knows it. */
  const theLine = () =>
    fits.insertAdjacentHTML(
      'beforeend',
      `<line x1="${gr.px(0)}" y1="${gr.py(0)}" x2="${gr.px(G.xMax)}" y2="${gr.py(G.a * G.xMax)}" class="lx-fitline" style="stroke:${main.tint}"/><circle cx="${gr.px(0)}" cy="${gr.py(0)}" r="8" class="lx-origin"/>`,
    );
  const nums = () => ({ a: G.a, x: asked });

  // ── 2. DIRE: what his steady rides have in common ──
  const commonPhase = () => {
    phase = 'common';
    view.classList.add('is-told'); // the throttle has done its work: it rests
    view.classList.remove('is-jam', 'is-riding');
    cars.setAttribute('hidden', '');
    knobTo(REST_Y);
    setTag('');
    P.goals(null);
    rulerG.innerHTML = '';
    setPhone('Tes trajets réguliers');
    ask('Tes trajets réguliers : qu’ont-ils en commun ?', 'Regarde leurs droites sur le graphique.');
    say('Regarde les droites de tes trajets réguliers. Qu’ont-elles toutes en commun ?');
    P.setDock(
      P.reasons(
        G.common,
        'common',
        (firstTry) => {
          if (firstTry) learn.ok(G.key, 'decide');
          say(
            'Oui : des points alignés avec l’origine. C’est la représentation graphique d’une fonction linéaire.',
            'good',
          );
          afterVoice(pointPhase, 1400);
        },
        nums,
      ),
    );
  };

  // ── 3. PRÉVOIR (the evidence): an estimate, then the ordinate he types; the line from the origin through HIS point ──
  const pointPhase = () => {
    phase = 'point';
    ctx.fresh();
    clearBoard();
    estimate = null;
    ask(`$d(x) = ${G.a}x$`, `Le vélo roule à ${G.a} m/s : $d(x)$ mètres après $x$ secondes.`);
    setPhone(`Cliente à <b>${asked} s</b> de vélo`);
    plot.insertAdjacentHTML(
      'beforeend',
      `<line x1="${gr.px(asked)}" y1="${GY}" x2="${gr.px(asked)}" y2="${GY - GH}" class="lx-guide"/><circle cx="${gr.px(0)}" cy="${gr.py(0)}" r="8" class="lx-origin"/><text x="${gr.px(asked) + 8}" y="${GY - GH + 22}" class="lx-guide-label">🏠 cliente : ${asked} s</text>
       <line x1="${GX}" y1="${gr.py(HALF)}" x2="${GX + GW}" y2="${gr.py(HALF)}" class="lx-guide lx-guide--half"/><text x="${GX + GW - 6}" y="${gr.py(HALF) - 8}" text-anchor="end" class="lx-guide-label">${HALF} m</text>`,
    );
    P.setDock(
      P.estimate(
        `À vue d’œil : le point d’abscisse ${asked} sera…`,
        [
          ['less', `sous les ${HALF} m`],
          ['more', `au-dessus des ${HALF} m`],
        ],
        'gps-est',
        (id) => {
          estimate = id;
          numberStep();
        },
      ),
    );
    say(
      `La cliente habite à ${asked} secondes de vélo. Avant de calculer : son point sera-t-il au-dessus ou au-dessous de la ligne des ${HALF} mètres ?`,
    );
  };
  const numberStep = () => {
    say(
      `La cliente habite à ${asked} secondes de vélo. Place le point de la droite d’abscisse ${asked} : tape son ordonnée, la droite partira de l’origine.`,
    );
    const f = ctx.field(`Point d’abscisse ${asked} : ordonnée`, 'm', 'gps');
    const go = ctx.button('Placer le point ▶', 'gps-go', 'lx-btn--go');
    P.setDock(f.node, go);
    f.focus();
    go.onclick = () => {
      const y = f.value();
      const v = R.gpsVerdict(G.a, asked, y);
      if (y === null) {
        say(v.msg, 'bad');
        f.focus();
        return;
      }
      evidence('gps', first, G.key, G.a * asked, y);
      const was = first;
      first = false;
      f.lock(true);
      go.disabled = true;
      // HIS point, and the line from the origin through it — what he set is what the board shows
      const top = y > G.yMax;
      const cy = top ? GY - GH : gr.py(Math.max(0, y));
      const k = y / asked;
      const xEnd = Math.min(G.xMax, k > 0 ? G.yMax / k : G.xMax);
      plot.insertAdjacentHTML(
        'beforeend',
        `<line x1="${gr.px(0)}" y1="${gr.py(0)}" x2="${gr.px(xEnd)}" y2="${gr.py(Math.min(G.yMax, k * xEnd))}" class="lx-laser ${v.ok ? 'is-ok' : ''}"/>
         <circle cx="${gr.px(asked)}" cy="${cy}" r="11" class="lx-mypoint" data-lx-mypoint/>
         <text x="${gr.px(asked) + 16}" y="${cy - 12}" class="lx-mylabel">${top ? '↑ ' : ''}(${asked} ; ${R.fr(y)})</text>`,
      );
      // the street runs HIS number: the bike rides to the distance he typed, its pin drops there
      setTag(`${asked} s`);
      rideTo(y, () => {
        pinAt(Math.min(y, 980), main.tint, null);
        setTag(`${asked} s → ${R.fr(y)} m`);
        if (v.ok) house(y, 'cliente');
      });
      later(() => {
        if (v.ok) {
          sfx.great();
          burstAt(plot.querySelector('[data-lx-mypoint]'), 'LIVRÉ ! 📦');
          if (was) learn.ok(G.key, 'predict');
          if (y > HALF === (estimate === 'more')) {
            ctx.gain(1);
            later(() => burstAt(plot.querySelector('[data-lx-mypoint]'), 'Bonne estimation +1 ⚡'), 900);
          }
          say(
            `Le point $(${asked}\\,;${R.fr(y)})$ est sur la droite de $d(x) = ${G.a}x$ : le colis est livré. Dis-moi pourquoi.`,
            'good',
          );
          setPhone('Colis livré ✓');
          becausePhase(y);
        } else {
          sfx.bad();
          say(v.msg, 'bad');
          learn.miss(R.familyOf('image', nums(), y), nums());
          const again = ctx.button('Nouvelle cliente ▶', 'gps-again');
          P.setDock(again);
          again.onclick = () => {
            asked = R.pick(G.asks, rand, asked);
            pointPhase();
          };
        }
      }, 1300);
    };
  };
  const becausePhase = (y) => {
    phase = 'because';
    ask(
      `Le point $(${asked}\\,;${R.fr(y)})$ : pourquoi cette ordonnée ?`,
      'Choisis la raison qui explique ton calcul.',
    );
    P.setDock(
      P.reasons(
        G.because(G.a, asked),
        'because',
        (firstTry) => {
          if (firstTry) {
            learn.ok(G.key, 'explain');
            ctx.badge('parceque');
            ctx.gain(1);
          }
          say(`Oui : sur cette droite, l’ordonnée est toujours ${G.a} fois l’abscisse.`, 'good');
          afterVoice(reversePhase, 1400);
        },
        nums,
      ),
    );
  };

  // ── 4. VARIER: the reverse question, the trap, a teammate's mistake ──
  /** The reverse question: the distance is known (a line across the board), he looks for the abscissa. */
  const reversePhase = () => {
    phase = 'reverse';
    ctx.fresh();
    clearBoard();
    theLine();
    plot.insertAdjacentHTML(
      'beforeend',
      `<line x1="${GX}" y1="${gr.py(target)}" x2="${GX + GW}" y2="${gr.py(target)}" class="lx-guide"/><text x="${GX + GW - 6}" y="${gr.py(target) - 8}" text-anchor="end" class="lx-guide-label">🏠 client : ${target} m</text>`,
    );
    house(target, `${target} m`);
    ask(`$d(x) = ${G.a}x$`, 'Cette fois on connaît la distance : on cherche le temps.');
    setPhone(`Client à <b>${target} m</b>`);
    say(
      `Un client habite à ${target} mètres. Quelle est l’abscisse du point de la droite d’ordonnée ${target} ? Calcule, puis place-le.`,
    );
    const f = ctx.field(`Point d’ordonnée ${target} : abscisse`, 's', 'gps-rev');
    const go = ctx.button('Placer le point ▶', 'gps-rev-go', 'lx-btn--go');
    P.setDock(f.node, go);
    f.focus();
    go.onclick = () => {
      const x = f.value();
      if (x === null || x < 0) {
        say('Tape l’abscisse du point : un nombre de secondes.', 'bad');
        f.focus();
        return;
      }
      const was = firstRev;
      firstRev = false;
      f.lock(true);
      go.disabled = true;
      // HIS abscissa: the point of the line above it
      const y = G.a * x;
      const out = x > G.xMax || y > G.yMax;
      const cx = gr.px(Math.min(G.xMax, x));
      const cy = gr.py(Math.min(G.yMax, y));
      plot.insertAdjacentHTML(
        'beforeend',
        `<line x1="${cx}" y1="${GY}" x2="${cx}" y2="${cy}" class="lx-guide"/><circle cx="${cx}" cy="${cy}" r="11" class="lx-mypoint" data-lx-mypoint/>
         <text x="${cx + 16}" y="${cy + 24}" class="lx-mylabel">${out ? '↗ ' : ''}(${R.fr(x)} ; ${R.fr(y)})</text>`,
      );
      // the street runs HIS seconds: the bike stops where they take it — at the door, before it or past it
      setTag(`${R.fr(x)} s`);
      rideTo(y, () => {
        pinAt(Math.min(y, 980), main.tint, null);
        setTag(`${R.fr(x)} s → ${R.fr(y)} m`);
      });
      later(() => {
        if (y === target) {
          sfx.great();
          burstAt(plot.querySelector('[data-lx-mypoint]'), 'LIVRÉ ! 📦');
          if (was) learn.ok(G.key, 'reverse');
          say(
            `Le point $(${R.fr(x)}\\,;${target})$ : ${R.fr(x)} est l’antécédent de ${target}. Sur le graphique, on part de l’ordonnée et on lit l’abscisse.`,
            'good',
          );
          const next = ctx.button(`Le départ ${R.de(MATE.name)} ▶`, 'gps-trap', 'lx-btn--go');
          P.setDock(next);
          next.onclick = () => {
            sfx.tap();
            trapPhase();
          };
        } else {
          sfx.bad();
          say(
            `Ton point $(${R.fr(x)}\\,;${R.fr(y)})$ est sur la droite, mais ${y > target ? 'plus haut' : 'plus bas'} que la maison du client.`,
            'bad',
          );
          learn.miss(R.familyOf('antecedent', { a: G.a, c: target }, x), nums());
          const again = ctx.button('Nouveau client ▶', 'gps-rev-again');
          P.setDock(again);
          again.onclick = () => {
            target = R.pick(G.targets, rand, target);
            reversePhase();
          };
        }
      }, 1300);
    };
  };
  /** The trap: a teammate at the same speed with a head start — he lays the ruler on those dots himself. */
  const trapPhase = () => {
    phase = 'trap';
    clearBoard();
    rides.clear();
    plot.insertAdjacentHTML(
      'beforeend',
      `<circle cx="${gr.px(0)}" cy="${gr.py(0)}" r="8" class="lx-origin"/><g data-lx-ride="head"></g>`,
    );
    const node = plot.querySelector('[data-lx-ride="head"]');
    const real = [];
    for (let s = STEP; s <= G.xMax; s += STEP) real.push([s, G.a * s + G.head]);
    // the teammate seen from behind too, in the left-hand lane
    mateG.innerHTML = riderBack(MATE.tint);
    mateG.removeAttribute('hidden');
    const mateAt = (m) =>
      mateG.setAttribute(
        'transform',
        `translate(${(RC - HW(RY(m)) * 0.42).toFixed(1)} ${RY(m).toFixed(1)}) scale(${SCALE(RY(m)).toFixed(3)})`,
      );
    mateAt(G.head);
    house(G.head, 'départ');
    const ride = {
      speed: { id: 'head', label: MATE.name, a: G.a, tint: MATE.tint },
      dots: [],
      done: false,
      fitted: false,
      node,
    };
    rides.set('head', ride);
    real.forEach(([s, m], k) =>
      later(
        () => {
          if (phase !== 'trap') return;
          const d = [gr.px(s), gr.py(m)];
          ride.dots.push(d);
          node.insertAdjacentHTML(
            'beforeend',
            `<circle data-lx-dot cx="${d[0]}" cy="${d[1]}" r="9" class="lx-dot" style="fill:${MATE.tint}"/>`,
          );
          mateAt(m);
          pinAt(m, MATE.tint, d);
          sfx.tick();
          if (k === real.length - 1) {
            ride.done = true;
            ends[0] = [GX + 120, GY - 40];
            ends[1] = [GX + 420, GY - 150];
            makeRuler();
          }
        },
        500 + k * 260,
      ),
    );
    ask(`${MATE.name} part avec ${G.head} m d’avance`, 'Pose la règle sur ses points.');
    setPhone(`${MATE.name} : ${G.a} m/s<br/>départ à <b>${G.head} m</b>`);
    P.setDock();
    P.goals([{ text: `La règle sur les points ${R.de(MATE.name)}`, done: false }], `Le départ ${R.de(MATE.name)}`);
    say(
      `${MATE.name} roule à ${G.a} mètres par seconde, lui aussi, mais il part avec ${G.head} mètres d’avance. Pose la règle sur ses points.`,
    );
  };
  const trapFitted = (r) => {
    rulerG.innerHTML = '';
    r.node.querySelectorAll('[data-lx-dot]').forEach((n) => n.classList.remove('is-on'));
    fits.insertAdjacentHTML(
      'beforeend',
      `<g data-lx-fit="head"><line x1="${gr.px(0)}" y1="${gr.py(G.head)}" x2="${gr.px(G.xMax)}" y2="${gr.py(G.a * G.xMax + G.head)}" class="lx-fitline" style="stroke:${MATE.tint}"/>
       <circle cx="${gr.px(0)}" cy="${gr.py(G.head)}" r="11" class="lx-origin lx-origin--off"/><text x="${gr.px(0) + 18}" y="${gr.py(G.head) - 12}" class="lx-mylabel">(0 ; ${G.head})</text></g>`,
    );
    sfx.good();
    burstAt(fits.querySelector('[data-lx-fit="head"] circle'), 'Alignés ✓');
    P.goals(null);
    phase = 'decide';
    ask(`Le trajet ${R.de(MATE.name)} : linéaire ou pas ?`, 'Regarde où sa droite coupe l’axe des distances.');
    say(
      `La règle tient : ses points sont alignés. Alors : la distance ${R.de(MATE.name)} est-elle une fonction linéaire du temps ?`,
    );
    P.setDock(
      P.reasons(
        G.trapChoices,
        'trap',
        (firstTry) => {
          if (firstTry) {
            learn.ok(G.key, 'decide');
            ctx.badge('piege');
            ctx.gain(1);
          }
          say('Exact : une droite qui ne passe pas par l’origine n’est pas celle d’une fonction linéaire.', 'good');
          afterVoice(matePhase, 1400);
        },
        nums,
      ),
    );
  };
  /** A teammate's point with ONE mistake (abscissa and ordinate swapped): he says what she did, then drags it right. */
  const SNAP = [5, 30]; // the grid the dragged point snaps to: seconds, metres
  const drawFix = () => {
    const h = plot.querySelector('[data-lx-fix]');
    if (!h) return;
    h.setAttribute('cx', gr.px(fix[0]));
    h.setAttribute('cy', gr.py(fix[1]));
    const label = plot.querySelector('[data-lx-fix-label]');
    label.setAttribute('x', gr.px(fix[0]) + 20);
    label.setAttribute('y', gr.py(fix[1]) - 14);
    label.textContent = `(${fix[0]} ; ${fix[1]})`;
  };
  const moveFix = (x, y) => {
    const next = [
      Math.max(0, Math.min(G.xMax, Math.round(x / SNAP[0]) * SNAP[0])),
      Math.max(0, Math.min(G.yMax, Math.round(y / SNAP[1]) * SNAP[1])),
    ];
    if (next[0] === fix[0] && next[1] === fix[1]) return;
    fix = next;
    sfx.tick();
    drawFix();
    setPhone(`Le point ${R.de(WHO.name)}<br/><b>(${fix[0]} ; ${fix[1]})</b>`);
  };
  const fixKey = (e) => {
    if (phase !== 'fix') return;
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (!d) return;
    e.preventDefault();
    moveFix(fix[0] + d[0] * SNAP[0], fix[1] + d[1] * SNAP[1]);
  };
  const matePhase = () => {
    phase = 'mate';
    clearBoard();
    theLine();
    sx = R.pick(G.swaps, rand);
    fix = [G.a * sx, sx];
    plot.insertAdjacentHTML(
      'beforeend',
      `<line x1="${gr.px(sx)}" y1="${GY}" x2="${gr.px(sx)}" y2="${GY - GH}" class="lx-guide"/><text x="${gr.px(sx) + 8}" y="${GY - GH + 22}" class="lx-guide-label">🏠 cliente : ${sx} s</text>
       <circle data-lx-fix r="14" class="lx-mypoint lx-mypoint--mate" style="fill:${WHO.tint}"/><text data-lx-fix-label class="lx-mylabel"></text>`,
    );
    drawFix();
    setPhone(`Le point ${R.de(WHO.name)}<br/><b>(${fix[0]} ; ${fix[1]})</b>`);
    ask(`Le point ${R.de(WHO.name)}`, `Cliente à ${sx} s : elle a placé le point (${fix[0]} ; ${fix[1]}).`);
    say(
      `${WHO.name} devait placer le point de la droite d’abscisse ${sx}. Regarde le point qu’elle a placé. Qu’a-t-elle fait ?`,
    );
    P.setDock(
      P.reasons(
        G.mate(G.a, sx),
        'mate',
        () => {
          phase = 'fix';
          const h = plot.querySelector('[data-lx-fix]');
          h.classList.add('lx-handle', 'is-call');
          let drag = false;
          on(h, 'pointerdown', (e) => {
            if (phase !== 'fix') return;
            drag = true;
            h.setPointerCapture?.(e.pointerId);
            h.classList.remove('is-call');
            sfx.tap();
          });
          on(h, 'pointermove', (e) => {
            if (!drag) return;
            const [px, py] = P.toSvg(e);
            moveFix(((px - GX) / GW) * G.xMax, ((GY - py) / GH) * G.yMax);
          });
          const stop = () => (drag = false);
          on(h, 'pointerup', stop);
          on(h, 'pointercancel', stop);
          me.key = fixKey;
          ask(`Le point ${R.de(WHO.name)}`, `Glisse-le à sa place : le point de la droite d’abscisse ${sx}.`);
          say('Oui : l’abscisse d’abord, l’ordonnée ensuite. Glisse son point à la bonne place, puis valide.', 'good');
          const go = ctx.button('Valider le point ✓', 'gps-fix-go', 'lx-btn--go');
          P.setDock(go);
          go.onclick = () => {
            const [x, y] = fix;
            if (x === sx && y === G.a * sx) {
              phase = 'fixed';
              me.key = null;
              go.disabled = true;
              h.classList.remove('lx-handle');
              sfx.great();
              burstAt(h, 'Corrigé ✓');
              say(`Point corrigé : ${WHO.name} te remercie. Maintenant, rédige-le comme au brevet.`, 'good');
              // owner, 2026-12-08: the copy comes by itself once this sentence is said — no button to click
              P.setDock();
              afterVoice(copyPhase, 1200);
              return;
            }
            sfx.bad();
            say(
              x === sx
                ? `Le point $(${x}\\,;${y})$ a la bonne abscisse, mais il n’est pas sur la droite de $d(x) = ${G.a}x$.`
                : `Le point $(${x}\\,;${y})$ n’a pas l’abscisse ${sx} : l’abscisse se lit sur l’axe du temps.`,
              'bad',
            );
            if (x !== sx) learn.miss('swap', nums());
          };
        },
        nums,
      ),
    );
  };

  // ── 5. ÉCRIRE: the brevet copy, then the window ──
  const copyPhase = () => {
    phase = 'copy';
    ask('Comme au brevet', 'Justifie, calcule, conclus.');
    P.setDock();
    say('Au brevet, on justifie avant de calculer. Complète la copie.');
    P.copy(G.brevet(R.pick(G.brevetAsks, rand)), (firstTry) => {
      if (firstTry) learn.ok(G.key, 'write');
      windowOf(G.key, () => ctx.finish('gps'));
    });
  };

  const me = {
    id: 'gps',
    // a test's handle (`e2e/ligne-express.mjs`): the step he is at and the numbers drawn
    station: () => ({
      phase,
      asked,
      target,
      sx,
      fix,
      headDots: rides.get('head')?.dots.length ?? 0,
      headDone: rides.get('head')?.done ?? false,
      // where a point (x s ; y m) is on the screen, for a walk's real drag
      riding: Boolean(riding),
      bike: bikeM,
      at: (x, y) => {
        const r = P.svg.getBoundingClientRect();
        return [r.left + (gr.px(x) / 960) * r.width, r.top + (gr.py(y) / 768) * r.height];
      },
    }),
    enter() {
      enterPlace(ctx, 'gps', view);
      learn.seen(G.key);
      explore();
    },
    update(dt) {
      if (glide) {
        glide.t = Math.min(glide.dur, glide.t + dt);
        const u = glide.t / glide.dur;
        bikeAt(glide.from + (glide.to - glide.from) * (1 - (1 - u) ** 3));
        if (glide.t >= glide.dur) {
          const { done } = glide;
          glide = null;
          mini.classList.remove('is-pedal');
          done?.();
        }
      }
      if (phase !== 'explore' || !riding) return;
      const before = riding.t;
      riding.t = Math.min(G.xMax, riding.t + dt * 30);
      bikeAt(metresAt(riding.real, riding.t));
      const k = Math.floor(riding.t / STEP);
      if (k > Math.floor(before / STEP) || (riding.t === G.xMax && riding.dots.length < riding.real.length)) {
        while (riding.dots.length < Math.min(k, riding.real.length)) {
          const [s, m] = riding.real[riding.dots.length];
          const d = [gr.px(s), gr.py(m)];
          riding.dots.push(d);
          riding.node.insertAdjacentHTML(
            'beforeend',
            `<circle data-lx-dot cx="${d[0]}" cy="${d[1]}" r="9" class="lx-dot" style="fill:${riding.speed.tint}"/>`,
          );
          pinAt(m, riding.speed.tint, d);
          sfx.tick();
          setPhone(`Trajet ${riding.speed.label}<br/>point $(${s}\\,;${m})$`);
        }
      }
      if (riding.t >= G.xMax) {
        const r = rides.get(riding.speed.id);
        r.done = true;
        riding = null;
        knobTo(REST_Y);
        view.classList.remove('is-riding');
        say(
          r.speed.steps
            ? 'Dans les bouchons, le vélo s’arrête et repart : essaie de poser la règle sur ces points-là.'
            : `Trajet à ${r.speed.label} enregistré. Pose la règle sur ses points, ou essaie une autre vitesse.`,
        );
        goalsNow();
      }
    },
  };
  return me;
}
