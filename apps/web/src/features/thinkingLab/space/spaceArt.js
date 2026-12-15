/**
 * The drawings of « Le labo des énigmes »'s screens, in code (SVG strings, as `features/hub/hubArt.js`): the sky every
 * screen stands in, the archipelago of the ladder (its sea, its islands), the hall's three pictures, the eye of « J'observe », the speaker's badge.
 * Taken from the validated mockup `docs/reports/mockups/labo-des-enigmes-espace.html`. Pure; no image file.
 */
import { PHASE_COLOR } from './spaceModel';

const INK = '#16203d';

/** The lesson's title-screen sky: lavender to peach, a pale sun, clouds, a pale town on the hills. */
export const skyScene = () => `<defs><linearGradient id="tls-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e0ff"/><stop offset=".62" stop-color="#fbe9ee"/><stop offset="1" stop-color="#ffe9d6"/></linearGradient></defs>
<rect x="-400" y="-300" width="2166" height="1332" fill="url(#tls-sky)"/>
<circle cx="1180" cy="130" r="62" fill="#fff3c9"/><circle cx="1180" cy="130" r="44" fill="#ffe59a"/>
<g fill="#fff" opacity=".85"><ellipse cx="220" cy="120" rx="80" ry="22"/><ellipse cx="270" cy="104" rx="50" ry="20"/><ellipse cx="900" cy="86" rx="70" ry="18"/><ellipse cx="1010" cy="236" rx="56" ry="15"/><ellipse cx="520" cy="250" rx="46" ry="13"/></g>
<path d="M-400 560H0Q200 470 420 548T860 528T1366 520H1766V1032H-400Z" fill="#ead9f3"/>
<g fill="#dccbee"><rect x="96" y="500" width="34" height="60"/><rect x="134" y="478" width="26" height="82"/><rect x="1100" y="470" width="30" height="70"/><rect x="1134" y="490" width="40" height="50"/><path d="M1090 470l20-22 20 22z"/></g>
<path d="M-400 620H0Q260 560 560 612T1366 584H1766V1032H-400Z" fill="#f4e6ee"/>
<path d="M-400 676H0Q340 632 700 668T1366 650H1766V1032H-400Z" fill="#fdf3ec"/>`;

/** The sky over a pale sea (the archipelago): lavender to peach, a pale sun, clouds, the sea from the horizon down. */
export const seaScene = () => `<defs><linearGradient id="tls-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e4e0ff"/><stop offset="1" stop-color="#fbe9ee"/></linearGradient><linearGradient id="tls-sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e6eefc"/><stop offset="1" stop-color="#d7e7f7"/></linearGradient></defs>
<rect x="-400" y="-300" width="2166" height="1332" fill="url(#tls-sky)"/>
<circle cx="1275" cy="68" r="50" fill="#fff3c9"/><circle cx="1275" cy="68" r="34" fill="#ffe59a"/>
<g fill="#fff" opacity=".85"><ellipse cx="220" cy="112" rx="80" ry="20"/><ellipse cx="270" cy="98" rx="50" ry="18"/><ellipse cx="880" cy="84" rx="70" ry="17"/><ellipse cx="560" cy="200" rx="46" ry="12"/></g>
<rect x="-400" y="300" width="2166" height="732" fill="url(#tls-sea)"/>
<path d="M-400 300H1766" stroke="#fff" stroke-width="3" opacity=".8"/>
<g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".75"><path d="M90 380q14-8 28 0t28 0"/><path d="M600 352q14-8 28 0t28 0"/><path d="M1040 420q14-8 28 0t28 0"/><path d="M300 690q14-8 28 0t28 0"/><path d="M1220 660q14-8 28 0t28 0"/><path d="M760 700q14-8 28 0t28 0"/></g>`;

// an island's ground rises with its level: a flat beach (1), a hill (2), a mountain (3), a snowy one (4 and above)
const ground = (level, cx, base, w) => {
  const k = Math.min(Math.max(level, 1), 5);
  const h = 26 + k * 24;
  const hill = `<path d="M${cx - w * 0.36} ${base}Q${cx - w * 0.12} ${base - h * 1.15} ${cx + w * 0.02} ${base - h}T${cx + w * 0.34} ${base}Z" fill="#bfe3c0"/>`;
  const rock = k >= 3 ? `<path d="M${cx - w * 0.14} ${base - 4}L${cx + w * 0.02} ${base - h - 26}L${cx + w * 0.2} ${base - 4}Z" fill="#d9cdf0"/>` : '';
  const snow = k >= 4 ? `<path d="M${cx - w * 0.035} ${base - h - 6}L${cx + w * 0.02} ${base - h - 26}L${cx + w * 0.075} ${base - h - 6}L${cx + w * 0.04} ${base - h + 2}L${cx + w * 0.02} ${base - h - 8}L${cx} ${base - h + 2}Z" fill="#fff"/>` : '';
  return hill + rock + snow;
};

const palm = (x, y) =>
  `<path d="M${x} ${y}q4-34-6-58" fill="none" stroke="#c9a77a" stroke-width="7" stroke-linecap="round"/><g fill="#8fd19e"><path d="M${x - 6} ${y - 58}q-30-8-44 10q24-6 44-10z"/><path d="M${x - 6} ${y - 58}q28-14 46 2q-26-4-46-2z"/><path d="M${x - 6} ${y - 58}q-10-24 6-36q-4 18-6 36z"/></g>`;

/**
 * One island of the archipelago (380 × 240): its ring of shallow water, its sand, its ground (higher for a harder
 * level), a palm; `ghost`: the misty dashed island of « D'autres énigmes arrivent ».
 */
export function islandSvg(level, { ghost = false } = {}) {
  if (ghost) {
    return `<svg viewBox="0 0 380 240" aria-hidden="true"><ellipse cx="190" cy="190" rx="170" ry="34" fill="#e9f1fb"/><path d="M40 186Q60 150 190 146Q320 150 340 186Q300 208 190 210Q80 208 40 186Z" fill="#fff" opacity=".6" stroke="#b8c1e2" stroke-width="3" stroke-dasharray="8 8"/><path d="M110 160Q170 70 230 120T290 160" fill="none" stroke="#b8c1e2" stroke-width="3" stroke-dasharray="8 8"/><text x="190" y="140" text-anchor="middle" font-size="44" font-weight="700" fill="#b8c1e2">?</text></svg>`;
  }
  return `<svg viewBox="0 0 380 240" aria-hidden="true"><ellipse cx="190" cy="190" rx="172" ry="36" fill="#cfe2f6"/><ellipse cx="190" cy="190" rx="150" ry="26" fill="#e2eefb"/>${ground(level, 180, 172, 300)}<path d="M40 184Q60 152 190 150Q320 152 340 184Q300 206 190 208Q80 206 40 184Z" fill="#fbe7c2"/><path d="M58 182Q190 196 322 182" fill="none" stroke="#f3d6a2" stroke-width="3"/>${palm(92, 170)}</svg>`;
}

/**
 * The dotted boat route through `n` islands spaced `step` apart from `x0`, at the height `y` (an SVG for the track,
 * `width` wide): a gentle wave between each pair, and a small boat on the first stretch.
 */
export function routeSvg(n, { x0, step, y, width, height }) {
  if (n < 2) return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true"></svg>`;
  let d = `M${x0} ${y}`;
  for (let i = 1; i < n; i += 1) {
    const a = x0 + (i - 1) * step;
    const b = x0 + i * step;
    d += `C${a + step * 0.35} ${y + (i % 2 ? 46 : -46)} ${b - step * 0.35} ${y + (i % 2 ? 46 : -46)} ${b} ${y}`;
  }
  const bx = x0 + step / 2;
  const by = y + 34;
  const boat = `<g transform="translate(${bx} ${by})"><path d="M-26 0h52l-10 14h-32z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0 0v-36" stroke="${INK}" stroke-width="3"/><path d="M2 -34l20 28h-20z" fill="#ffd25e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></g>`;
  return `<svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" aria-hidden="true"><path d="${d}" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".8"/><path d="${d}" fill="none" stroke="#9fb2ee" stroke-width="4" stroke-dasharray="4 14" stroke-linecap="round"/>${boat}</svg>`;
}

/** One island seen close (a level's page): the sea, and the island's sand filling the lower stage, its ground behind. */
export const islandScene = (level) => `${seaScene()}
<ellipse cx="683" cy="560" rx="720" ry="230" fill="#cfe2f6"/>
${ground(level, 1140, 360, 520)}
<path d="M-20 560Q40 340 683 330Q1326 340 1386 560Q1300 760 683 770Q66 760 -20 560Z" fill="#fbe7c2"/>
<path d="M60 600Q683 690 1306 600" fill="none" stroke="#f3d6a2" stroke-width="4"/>
${palm(190, 470)}`;

/** The eye of « J'observe » (white strokes, for a coloured disc). */
export const eyeSvg = (size = 22) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" fill="none" stroke="#fff" stroke-width="2.6"/><circle cx="12" cy="12" r="3.2" fill="#fff"/></svg>`;

/** A speaker: the stone of a challenge told aloud. */
export const speakerSvg = () =>
  `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9v6h3l5 4V5L8 9z" fill="#fff"/><path d="M17 9a4 4 0 010 6"/></svg>`;

/** A card of « l'outil du mathématicien ». */
export const cardSvg = () =>
  `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="3" fill="#ffd25e" stroke="${INK}" stroke-width="2"/><path d="M9 9h6M9 13h6" stroke="${INK}" stroke-width="2" stroke-linecap="round"/></svg>`;

/** The flask of the lab (its logo). */
export const flaskSvg = () =>
  `<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linecap="round"><path d="M9 3h6M10 3v6l-5 9a2 2 0 002 3h10a2 2 0 002-3l-5-9V3"/><path d="M8 15h8"/></svg>`;

/** The pictures of the hall's three places (296 × 158). */
export function placeArt(place) {
  if (place === 'methode') {
    const arches = ['S', 'M', 'A', 'R', 'T']
      .map(
        (k, i) =>
          `<path d="M${42 + i * 44} 158V102a18 18 0 0136 0v56z" fill="${PHASE_COLOR[k]}" stroke="${INK}" stroke-width="3.5"/><text x="${60 + i * 44}" y="130" text-anchor="middle" font-size="24" font-weight="700" fill="#fff">${k}</text>`,
      )
      .join('');
    return `<svg viewBox="0 0 296 158" aria-hidden="true"><rect width="296" height="158" fill="#eaf0ff"/><rect x="28" y="50" width="240" height="108" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M16 52L148 10l132 42z" fill="#ffd25e" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>${arches}<circle cx="148" cy="38" r="11" fill="#7a6ff0" stroke="${INK}" stroke-width="3"/><circle cx="148" cy="38" r="4" fill="#fff"/></svg>`;
  }
  if (place === 'echelle') {
    // the archipelago: three islands rising from easy to hard on a pale sea, a dotted route, a small boat
    const isle = (x, w, top, peak) =>
      `<ellipse cx="${x}" cy="124" rx="${w / 2 + 8}" ry="12" fill="#d4e2fb"/><path d="M${x - w / 2} 122q${w / 2} -${top} ${w} 0z" fill="#c6e8c4"/>${peak}<ellipse cx="${x}" cy="122" rx="${w / 2}" ry="9" fill="#fde7b7"/>`;
    return `<svg viewBox="0 0 296 158" aria-hidden="true"><rect width="296" height="158" fill="#f1ecff"/><rect y="84" width="296" height="74" fill="#e4ecfd"/><path d="M40 134C90 146 120 112 150 128S230 140 262 120" fill="none" stroke="#9fb4ea" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>${isle(54, 70, 34, '')}${isle(150, 80, 56, '')}${isle(246, 84, 70, '<path d="M232 94l14 -40 14 40z" fill="#d9cdf0"/><path d="M241 67l5 -13 5 13 -5 4z" fill="#fff"/>')}<path d="M104 142h22l-4 7h-14z" fill="#fff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/><path d="M114 141v-18l10 16z" fill="#ffd25e" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/></svg>`;
  }
  return `<svg viewBox="0 0 296 158" aria-hidden="true"><rect width="296" height="158" fill="#fff4e3"/><rect x="62" y="22" width="150" height="124" rx="10" fill="#fff" stroke="${INK}" stroke-width="4" transform="rotate(-5 137 84)"/><g transform="rotate(-5 137 84)" stroke-linecap="round"><path d="M84 52h70" stroke="#3b6cf6" stroke-width="6"/><path d="M84 76h106M84 96h92M84 116h60" stroke="#cfd7f6" stroke-width="6"/><path d="M168 108l10 10 20-24" fill="none" stroke="#2fbf71" stroke-width="7" stroke-linejoin="round"/></g><g transform="rotate(32 232 80)"><rect x="222" y="26" width="20" height="92" fill="#ffd25e" stroke="${INK}" stroke-width="3.5"/><path d="M222 118l10 20 10-20z" fill="#ffe9c9" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/><rect x="222" y="20" width="20" height="12" fill="#e86fa3" stroke="${INK}" stroke-width="3.5"/></g></svg>`;
}
