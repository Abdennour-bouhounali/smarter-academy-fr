/**
 * KIT2D — THE ROAD'S WORLD: Ligne Express's evening city and Zéro on his cargo bike, the backdrop of EVERY 2D lesson's
 * ride, stage start and test run (owner, 2026-12-08: « it must be exactly like the prototype only the questions
 * differ »). Moved from Ligne Express's engine; its drawings are `rideArt.js` and `city.js` (moved from Ligne Express
 * with `git mv`), its styles `city.css` (their classes keep the art's own `lx-` names) and `rideCss.js`.
 *
 *   cityHtml(P)    the world's svg: the sky and its hour, stars, sun, moon, clouds, birds, two skylines, the shops, the
 *                  pavement and its people, the landmark's slot, the road (three lanes, its dashes), the road's things,
 *                  the fireworks.
 *   riderHtml(P)   the rider's svg: his shadow, the sparks behind him, the bike, the things drawn over him.
 *   createCity(o)  o = { P, root, frame, FW(), look() (the bike's colour and helmet), landmarkOf?(id) → svg | null }
 *                  → { layers, eve(i, secs), eveNow(), placeOrbs(), land, setLand(id, x), clearLand(), paintBike(cargo),
 *                      draw(world, dt, bobY, tilt) (kit2d/ride.js › createRoad's `draw`) }.
 * The hour of a stop: `EVENING` has six; a world with another number of stops spreads them (`hourAt`).
 */
import { birds, clouds, EVENING, landmark, life, MOON, stars, street } from './city';
import { pavement, skyline, zeroBike } from './rideArt';
import { LANES, ZX } from './ride';
import './city.css';

const H = 768;
const BOX = 1366;
/** The decor runs this far: wider than any screen's shape at 768 px tall. */
const WIDE = 4200;
/** His bike's size on the road. */
export const BIKE_SCALE = 0.74;

/** The hour (an index of `EVENING`) of stop `i` among `n` stops: the evening spread over the lesson. */
export const hourAt = (i, n) =>
  n <= 1 ? 0 : Math.round((Math.max(0, Math.min(n - 1, i)) * (EVENING.length - 1)) / (n - 1));

export const cityHtml = (P) => `<svg class="${P}-world lx-city" data-${P}-world aria-hidden="true">
        <defs>
          <linearGradient id="${P}-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" data-${P}-sky="0"/><stop offset=".55" data-${P}-sky="1"/><stop offset="1" data-${P}-sky="2"/>
          </linearGradient>
          <linearGradient id="${P}-road" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" data-${P}-road="0"/><stop offset="1" data-${P}-road="1"/>
          </linearGradient>
        </defs>
        <rect width="${WIDE}" height="${H}" fill="url(#${P}-sky)"/>
        <g data-${P}-stars class="lx-eve-fade" style="opacity:0">${stars(WIDE)}</g>
        <g data-${P}-sun class="lx-orb"><circle r="70" opacity=".9" class="lx-sun-disc" data-${P}-sun-disc/><circle r="120" opacity=".25" class="lx-sun-disc" data-${P}-sun-disc/></g>
        <g data-${P}-moon class="lx-orb">${MOON}</g>
        <g data-${P}-clouds class="lx-clouds lx-eve-fade">${clouds()}</g>
        <g data-${P}-birds class="lx-birds">${birds()}</g>
        <g data-${P}-layer="far" opacity=".7" class="lx-eve-fade">${skyline(BOX, 470, 7, { win: '#fff7d6', minH: 90, maxH: 230, minW: 60, maxW: 130 })}</g>
        <g data-${P}-layer="mid" class="lx-eve-fade">${skyline(BOX, 470, 19, { win: '#ffe9a8', minH: 60, maxH: 170, minW: 90, maxW: 180 })}</g>
        <g data-${P}-layer="shops" transform="translate(0 454)">${street(BOX, 23)}</g>
        <rect y="452" width="${WIDE}" height="36" class="lx-eve-fade" data-${P}-kerb/>
        <g data-${P}-layer="near" transform="translate(0 470)">${pavement(BOX, 3)}${life(BOX, 5)}</g>
        <g data-${P}-land></g>
        <rect y="482" width="${WIDE}" height="262" fill="url(#${P}-road)"/>
        <rect y="482" width="${WIDE}" height="6" fill="#9aa3c0"/>
        <rect y="740" width="${WIDE}" height="28" class="lx-eve-fade" data-${P}-kerb/>
        <g data-${P}-layer="dash">${Array.from({ length: 54 }, (_, i) =>
          [588, 668]
            .map((y) => `<rect x="${i * 80}" y="${y - 3}" width="44" height="6" rx="3" fill="#eef1fa"/>`)
            .join(''),
        ).join('')}</g>
        <g data-${P}-items></g>
        <g data-${P}-fireworks></g>
      </svg>`;

export const riderHtml = (P) =>
  `<svg class="${P}-world ${P}-rider" data-${P}-rider aria-hidden="true"><ellipse data-${P}-shadow rx="70" ry="9" fill="#16203d" opacity=".16"/><g data-${P}-trail></g><g data-${P}-bike transform="translate(${ZX} ${LANES[1]}) scale(${BIKE_SCALE})"></g><g data-${P}-front></g></svg>`;

/** The parcels of a test run stacked on his cargo box (the box fills up as the test goes). */
const cargoArt = (n) =>
  Array.from(
    { length: Math.min(9, n) },
    (_, k) =>
      `<rect x="${26 + (k % 3) * 21}" y="${-104 - Math.floor(k / 3) * 17}" width="19" height="16" rx="3" fill="#e9c08f" stroke="#16203d" stroke-width="2.5" class="lx-cargo"/>`,
  ).join('');

export function createCity(o) {
  const { P, root, frame } = o;
  const $ = (s) => root.querySelector(s);
  const layers = Object.fromEntries(
    [...root.querySelectorAll(`[data-${P}-layer]`)].map((g) => [g.getAttribute(`data-${P}-layer`), g]),
  );
  const bike = $(`[data-${P}-bike]`);
  const shadow = $(`[data-${P}-shadow]`);
  /**
   * THE EVENING PASSES (`city.js › EVENING`): each stop has its hour — the sun goes down behind the skyline, the sky
   * turns, the moon comes up, the stars come out, the windows of the street light up one after the other. `eve(i, s)`
   * brings hour i in `s` seconds (a ride takes the whole road to change the light). Pale at every hour.
   */
  let eveNow = -1;
  let sunAt = EVENING[0].sun;
  let moonAt = EVENING[0].moon;
  const placeOrbs = () => {
    $(`[data-${P}-sun]`).style.transform = `translate(${o.FW() - 330}px, ${sunAt}px)`;
    $(`[data-${P}-moon]`).style.transform = `translate(${o.FW() - 250}px, ${moonAt}px)`;
  };
  const eve = (i, secs = 2.5) => {
    const k = Math.max(0, Math.min(EVENING.length - 1, i));
    if (k === eveNow) return;
    eveNow = k;
    const E = EVENING[k];
    frame.style.setProperty('--eve-t', `${secs}s`);
    root
      .querySelectorAll(`[data-${P}-sky]`)
      .forEach((n) => (n.style.stopColor = E.sky[Number(n.getAttribute(`data-${P}-sky`))]));
    root
      .querySelectorAll(`[data-${P}-road]`)
      .forEach((n) => (n.style.stopColor = E.road[Number(n.getAttribute(`data-${P}-road`))]));
    root.querySelectorAll(`[data-${P}-kerb]`).forEach((n) => (n.style.fill = E.kerb));
    root.querySelectorAll(`[data-${P}-sun-disc]`).forEach((n) => (n.style.fill = E.sunC));
    layers.far.style.fill = E.far;
    layers.mid.style.fill = E.mid;
    $(`[data-${P}-clouds]`).style.fill = E.cloud;
    $(`[data-${P}-stars]`).style.opacity = String(E.stars);
    sunAt = E.sun;
    moonAt = E.moon;
    placeOrbs();
    frame.dataset[`${P}Eve`] = String(k);
    for (let n = 1; n < EVENING.length; n += 1) frame.classList.toggle(`eve-${n}`, k >= n);
  };
  /** THE LANDMARK of a stop on the pavement: it goes by with the road (the place he leaves, the place he brakes at). */
  const landBox = $(`[data-${P}-land]`);
  const land = { g: null, x: 0 };
  const clearLand = () => {
    landBox.innerHTML = '';
    land.g = null;
  };
  const setLand = (id, x) => {
    const svg = o.landmarkOf ? o.landmarkOf(id) : landmark(id);
    if (!svg) {
      clearLand();
      return;
    }
    landBox.innerHTML = `<g transform="translate(${x.toFixed(1)} 480)">${svg}</g>`;
    land.g = landBox.firstElementChild;
    land.x = x;
  };
  /** His bike as he chose it, and the parcels of the test he is riding on its cargo box. */
  let wheels = [];
  const paintBike = (cargo = 0) => {
    bike.innerHTML = zeroBike('', o.look?.() ?? {}) + cargoArt(cargo);
    wheels = [...bike.querySelectorAll('.lx-wheel')].map((g) => ({ g, base: g.getAttribute('transform') ?? '' }));
  };
  paintBike();
  /** The city goes by (four layers at their own pace), the landmark with the road, and Zéro on his bike. */
  const draw = (world, dt, bobY, tilt) => {
    const s = world.scroll;
    layers.far.setAttribute('transform', `translate(${-((s * 0.12) % BOX)} 0)`);
    layers.mid.setAttribute('transform', `translate(${-((s * 0.3) % BOX)} 0)`);
    layers.shops.setAttribute('transform', `translate(${-((s * 0.5) % BOX)} 454)`);
    layers.near.setAttribute('transform', `translate(${-((s * 0.75) % BOX)} 470)`);
    if (land.g) {
      land.x -= world.speed * dt;
      land.g.setAttribute('transform', `translate(${land.x.toFixed(1)} 480)`);
      if (land.x < -420) clearLand();
    }
    layers.dash.setAttribute('transform', `translate(${-(s % 80)} 0)`);
    bike.setAttribute(
      'transform',
      `translate(${world.x.toFixed(1)} ${(world.laneY + bobY - world.jumpY).toFixed(1)}) rotate(${(-world.wheelie).toFixed(2)} ${(-58 * BIKE_SCALE).toFixed(1)} 0) rotate(${tilt.toFixed(2)} 0 ${(-52 * BIKE_SCALE).toFixed(1)}) scale(${(BIKE_SCALE * (1 + world.sq * 0.5)).toFixed(3)} ${(BIKE_SCALE * (1 - world.sq)).toFixed(3)})`,
    );
    // his shadow stays on the road, smaller as he flies
    const air = Math.min(1, world.jumpY / 320);
    shadow.setAttribute('cx', world.x.toFixed(1));
    shadow.setAttribute('cy', (world.laneY + 3).toFixed(1));
    shadow.setAttribute('rx', (62 * (1 - air * 0.5)).toFixed(1));
    shadow.setAttribute('opacity', (0.16 * (1 - air * 0.6)).toFixed(3));
    wheels.forEach(({ g, base }) => g.setAttribute('transform', `${base} rotate(${world.wheel.toFixed(1)})`));
  };
  return { layers, eve, eveNow: () => eveNow, placeOrbs, land, setLand, clearLand, paintBike, draw };
}
