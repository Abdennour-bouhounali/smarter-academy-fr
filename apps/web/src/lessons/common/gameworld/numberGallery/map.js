/**
 * « LE PLAN DE LA GALERIE » — the map card of the gallery as an ADVENTURE MAP (owner, 2026-12-03: « the card design
 * lost the adventure design »): the lesson's road drawn as one path through a pale mall, left to right (a learning game
 * is a journey), each step a place on it, the gate games as small arches between the places where the layout has
 * them, Zéro's scooter where he stands. PURE: `mapOf` (the rules: what is lit, what is clickable) and `mapMarkup` (the
 * HTML, drawn in code). The rules are the list's, unchanged: a place is clickable when it is done, the next one, or in
 * a teacher's preview; a name is always shown (the list never hid one). Tested by `map.test.js`.
 */

/** The map's own box, in px (the card at 1366 × 768 holds it whole). */
export const MAP_W = 1000;
export const MAP_H = 320;
const UP = 118; // a place above the road's middle…
const DOWN = 206; // …and below it: the places alternate, so each name has two places' width
const MARGIN = 70;

/**
 * The map's model. `steps`: the yard's steps; `L`: `layout(...)` (its `steps[i].portiques` say where the gates are);
 * `stars[i]`: the stars of step i (0 = not done); `preview`: a teacher's preview (everything open); `s`: Zéro's x on the
 * road. Returns `{ places, gates, zero }` — x, y in the map's px.
 */
export function mapOf({ steps, L, stars, preview = false, s = 0 }) {
  const n = steps.length;
  const firstOpen = stars.findIndex((v) => !v);
  const gapX = n > 1 ? (MAP_W - 2 * MARGIN) / (n - 1) : 0;
  const places = steps.map((st, i) => {
    const done = stars[i] > 0;
    const next = i === firstOpen;
    return {
      i,
      id: st.id,
      name: st.name ?? '',
      icon: st.icon ?? '•',
      key: Boolean(st.key),
      stars: stars[i] || 0,
      state: done ? 'done' : next ? 'next' : 'far',
      open: preview || done || next,
      x: n > 1 ? MARGIN + i * gapX : MAP_W / 2,
      y: i % 2 === 0 ? UP : DOWN,
      side: i % 2 === 0 ? 'up' : 'down',
    };
  });
  const gates = L.steps
    .map((p, i) =>
      p.portiques && i + 1 < n
        ? {
            after: i,
            x: (places[i].x + places[i + 1].x) / 2,
            y: (places[i].y + places[i + 1].y) / 2,
            passed: places[i].state === 'done' && places[i + 1].state === 'done',
          }
        : null,
    )
    .filter(Boolean);
  // Zéro: between the two places whose road positions frame his x (a place's road position: where it holds him)
  const at = (i) => (L.steps[i].quiz ? L.steps[i].quiz.from : L.steps[i].wall);
  let zx = places[0].x - 40;
  for (let i = 0; i < n; i++) {
    if (s < at(i)) {
      if (i === 0) break;
      const t = Math.max(0, Math.min(1, (s - at(i - 1)) / (at(i) - at(i - 1))));
      zx = places[i - 1].x + t * (places[i].x - places[i - 1].x);
      break;
    }
    if (i === n - 1) {
      zx = Math.min(MAP_W - 24, places[i].x + 40);
    }
  }
  // he stands on the road just BEFORE a place, never on its dot
  const near = places.find((p) => Math.abs(p.x - zx) < 46);
  if (near) zx = near.x - 46;
  zx = Math.max(20, zx);
  return { places, gates, zero: { x: Math.round(zx), y: Math.round(roadY(places, zx)) } };
}

/** The road: one smooth curve through the places, flat at each place (cubic, control points at half way). */
function roadPath(places) {
  const pts = [{ x: 0, y: places[0].y }, ...places, { x: MAP_W, y: places[places.length - 1].y }];
  let d = `M${pts[0].x} ${pts[0].y}`;
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1];
    const b = pts[k];
    const m = (a.x + b.x) / 2;
    d += ` C${m} ${a.y} ${m} ${b.y} ${b.x} ${b.y}`;
  }
  return d;
}
/** The road's height at x (the same curve as `roadPath`, solved for x by halving). */
function roadY(places, x) {
  const pts = [{ x: 0, y: places[0].y }, ...places, { x: MAP_W, y: places[places.length - 1].y }];
  for (let k = 1; k < pts.length; k++) {
    const a = pts[k - 1];
    const b = pts[k];
    if (x > b.x && k < pts.length - 1) continue;
    const m = (a.x + b.x) / 2;
    const bx = (t) => (1 - t) ** 3 * a.x + 3 * (1 - t) ** 2 * t * m + 3 * (1 - t) * t ** 2 * m + t ** 3 * b.x;
    let lo = 0;
    let hi = 1;
    for (let it = 0; it < 30; it++) {
      const t = (lo + hi) / 2;
      if (bx(t) < x) lo = t;
      else hi = t;
    }
    const t = (lo + hi) / 2;
    return ((1 - t) ** 3 + 3 * (1 - t) ** 2 * t) * a.y + (3 * (1 - t) * t ** 2 + t ** 3) * b.y;
  }
  return places[places.length - 1].y;
}

const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Zéro on his scooter, small (the world's own figure, drawn again at map size). */
const ZERO = `<svg class="ng-mapzero__fig" viewBox="-40 -78 80 86" width="46" height="50" aria-hidden="true">
  <path d="M-30 0h52l8-34" fill="none" stroke="#16203d" stroke-width="5" stroke-linecap="round"/>
  <circle cx="-26" cy="2" r="7" fill="#19a3a8" stroke="#16203d" stroke-width="3"/><circle cx="20" cy="2" r="7" fill="#19a3a8" stroke="#16203d" stroke-width="3"/>
  <rect x="-18" y="-44" width="30" height="34" rx="11" fill="#fff" stroke="#16203d" stroke-width="4"/>
  <rect x="-20" y="-74" width="34" height="26" rx="10" fill="#fff" stroke="#16203d" stroke-width="4"/>
  <circle cx="-9" cy="-61" r="4" fill="#19b6c9"/><circle cx="4" cy="-61" r="4" fill="#19b6c9"/></svg>`;

/**
 * The map as HTML: an SVG of the pale mall and its road, the gates on it, then the places as BUTTONS (`data-il-go`,
 * disabled when not open — the engine wires them to `goTo`), then Zéro. `tex` typesets a name that has `$…$`.
 */
export function mapMarkup(model, tex) {
  const { places, gates, zero } = model;
  const road = roadPath(places);
  let shops = '';
  for (let x = 14; x < MAP_W; x += 166)
    shops += `<rect class="ng-mshop" x="${x}" y="22" width="140" height="62" rx="8"/><rect class="ng-mshop" x="${x}" y="${MAP_H - 70}" width="140" height="56" rx="8"/>`;
  const svg = `<svg class="ng-mapsvg" viewBox="0 0 ${MAP_W} ${MAP_H}" width="${MAP_W}" height="${MAP_H}" aria-hidden="true">
    <rect class="ng-mwall" x="0" y="0" width="${MAP_W}" height="${MAP_H}" rx="16"/>
    ${shops}
    <path class="ng-mfloor" d="M0 96H${MAP_W}M0 ${MAP_H - 82}H${MAP_W}"/>
    <path class="ng-mroad" d="${road}"/>
    <path class="ng-mroadline" d="${road}"/>
    ${gates
      .map(
        (
          g,
        ) => `<g class="ng-mgate${g.passed ? ' is-passed' : ''}" transform="translate(${g.x} ${g.y})" data-ng-map-gate="${g.after}">
      <path d="M-13 12V-6a13 13 0 0 1 26 0V12"/><path d="M-4 12V2a4 4 0 0 1 8 0V12" class="ng-mgate__in"/></g>`,
      )
      .join('')}
    <g class="ng-mflag" transform="translate(${MAP_W - 22} ${places[places.length - 1].y})"><path d="M0 0V-34"/><path d="M0 -34l16 6-16 6z"/></g>
  </svg>`;
  const buttons = places
    .map((p) => {
      const stars = `<span class="ng-place__stars" aria-label="${p.stars} étoile${p.stars > 1 ? 's' : ''} sur 3">${'★'.repeat(p.stars)}${'☆'.repeat(3 - p.stars)}</span>`;
      const label = `<span class="ng-place__name">${tex(esc(p.name))}</span>`;
      return `<button class="ng-place is-${p.state} is-${p.side}${p.key ? ' is-key' : ''}" data-il-go="${p.i}" data-ng-place="${p.id}" data-ng-state="${p.state}" style="left:${p.x}px;top:${p.y}px" ${p.open ? '' : 'disabled'}>
        <span class="ng-place__dot">${p.icon}</span>
        <span class="ng-place__tag">${p.side === 'up' ? label + stars : stars + label}</span>
      </button>`;
    })
    .join('');
  return `<div class="ng-map" data-ng-map style="width:${MAP_W}px;height:${MAP_H}px">${svg}${buttons}
    <div class="ng-mapzero" data-ng-map-zero style="left:${zero.x}px;top:${zero.y}px">${ZERO}</div></div>`;
}
