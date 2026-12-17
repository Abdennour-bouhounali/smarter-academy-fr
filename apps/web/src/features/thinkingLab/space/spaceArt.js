/**
 * The drawings of « Le labo des énigmes » in the port (founder, 2026-12-17; docs/architecture/THINKING_LAB.md §8quater.4)
 * — the lighthouse whose floors are the method and whose lamp is the eye, the column of posters, an island seen close
 * and its stones, the six buildings of the method, the wall of the programme. Pure SVG strings coloured by the variables
 * of `features/hub/port.css`, like `portArt.js`; nothing is taken from a riddle or a chapter.
 */
import { cloud, fitText } from '../../hub/portArt';

const CARD = 'var(--card)';
const LIT = 'var(--s6)';
const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const bx = (x, y, w, h, r, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${e}/>`;
const pa = (d, f = 'none', e = '') => `<path d="${d}" fill="${f}" ${e}/>`;
const ci = (x, y, r, f, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e}/>`;
const word = (t, x, y, size, anchor = 'middle', extra = '') =>
  `<text class="pt-u" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" ${extra}>${esc(t)}</text>`;
const small = (t, x, y, size = 16, anchor = 'middle', extra = '') =>
  `<text class="pt-v" x="${x}" y="${y}" font-size="${size}" text-anchor="${anchor}" ${extra}>${esc(t)}</text>`;
const rows = (lines, x, y, size, step = 1.12) => lines.map((line, k) => word(line, x, y + k * size * step, size)).join('');
const pale = (c, p = 40) => `color-mix(in srgb,${c} ${p}%,var(--card))`;

/** The colour of each step of the method, the same in every screen of the lab. */
const STEP = { S: 'var(--c4)', M: 'var(--c5)', A: 'var(--c2)', R: 'var(--c3)', T: 'var(--c1)', O: 'var(--c6)' };

/* ---------- small pieces ---------- */
const tick = (x, y, r = 18) =>
  `<g transform="translate(${x} ${y}) scale(${r / 20})">${ci(0, 0, 20, 'var(--k2)')}${pa('M-9 1-3 7 9-6', 'none', 'stroke="#fff" stroke-width="4.5"')}</g>`;
/** The eye of « J'observe », `w` wide. */
const eye = (x, y, w) =>
  pa(`M${x - w / 2} ${y}Q${x} ${y - w * 0.56} ${x + w / 2} ${y}Q${x} ${y + w * 0.56} ${x - w / 2} ${y}Z`, CARD) +
  ci(x, y, w * 0.17, 'var(--k1)') +
  ci(x + w * 0.05, y - w * 0.05, w * 0.045, '#fff', 'stroke="none"');
const speaker = (x, y) =>
  `${ci(x, y, 16, 'var(--c4)')}<g stroke-width="2.5">${pa(`M${x - 8} ${y - 3}h4l5-5v16l-5-5h-4Z`, CARD)}${pa(`M${x + 5} ${y - 4}q4 4 0 8`)}</g>`;
const lock = (x, y) => `${pa(`M${x - 8} ${y}v-7a8 8 0 0 1 16 0v7`)}${bx(x - 12, y, 24, 18, 5, 'var(--c2)')}`;
const tree = (x, y, r) =>
  `<ellipse cx="${x}" cy="${y + 1}" rx="${r * 0.75}" ry="${r * 0.2}" fill="var(--on)" stroke="none" opacity=".16"/>${pa(`M${x} ${y}V${y - r}`, 'none', 'stroke-width="5"')}${ci(x, y - r * 1.7, r, 'var(--s5)')}`;
const sprout = (x, y, r) =>
  `<g stroke-width="2.5">${pa(`M${x} ${y}V${y - r * 0.6}`)}${pa(`M${x} ${y - r * 0.5}c${-r * 0.65} 0 ${-r * 0.7} ${-r * 0.5} ${-r * 0.65} ${-r * 0.55}c${r * 0.55} 0 ${r * 0.65} ${r * 0.3} ${r * 0.65} ${r * 0.55}Zc${r * 0.65} 0 ${r * 0.7} ${-r * 0.5} ${r * 0.65} ${-r * 0.55}c${-r * 0.55} 0 ${-r * 0.65} ${r * 0.3} ${-r * 0.65} ${r * 0.55}Z`, 'var(--c1)')}</g>`;
const coast = (x, y, w, h, dy, f) =>
  pa(
    `M${x - w} ${y + dy}C${x - w * 1.02} ${y - h * 0.8 + dy} ${x - w * 0.4} ${y - h * 1.15 + dy} ${x + w * 0.1} ${y - h + dy}S${x + w * 1.05} ${y - h * 0.5 + dy} ${x + w} ${y + h * 0.1 + dy} ${x + w * 0.3} ${y + h * 1.1 + dy} ${x - w * 0.2} ${y + h + dy} ${x - w * 0.98} ${y + h * 0.7 + dy} ${x - w} ${y + dy}Z`,
    f,
  );
const waves = (spots) => spots.map(([x, y]) => pa(`M${x} ${y}q14-13 28 0t28 0`, 'none', 'stroke="#fff" stroke-width="5"')).join('');
const plate = (name, line, x, y, w) =>
  `<g class="pt-sign">${bx(x, y, w, 80, 18, CARD)}${word(name, x + 22, y + 36, fitText(name, w - 40, 1, 27, 18).size, 'start')}${small(line, x + 22, y + 62, 17, 'start')}</g>`;

/* ---------- the hall: the lighthouse, the islands, the column ---------- */
const HORIZON = 436;
const BEAM = 'M196 190L1700 30V420L196 232Z';
/** The sea at the foot of the lighthouse, the beam over it, the quay at the right. */
export const hallScene = () =>
  cloud(700, 148, 0.8) +
  cloud(1180, 190, 0.6) +
  `<g class="pt-beam">${pa(BEAM, LIT, 'stroke="none" opacity=".85"')}${pa('M196 190L1700 30M196 232L1700 420', 'none', 'stroke="var(--c2)" stroke-width="4" stroke-dasharray="14 14"')}</g>` +
  bx(-1200, HORIZON, 3700, 1200, 0, 'var(--c4)') +
  waves([[880, 474], [440, 700], [836, 690], [1240, 474], [-120, 660], [-300, 500], [1400, 690]]) +
  bx(880, 560, 2000, 66, 0, 'var(--c2)') +
  Array.from({ length: 12 }, (_, k) => pa(`M${940 + k * 90} 564V622`, 'none', 'opacity=".25"')).join('');

const FLOORS = { top: 246, h: 62, x: 146 };
/** Half the tower's width at the height `y`. */
const half = (y) => 50 + ((y - FLOORS.top) / 310) * 24;
/**
 * The lighthouse: a floor per step of the method, its letter on it and its name beside it, ticked when its lesson is
 * finished; the lamp is the eye. `steps`: `[{ key, name, done }]`, the eye (`O`) last.
 */
export function methodTower({ steps, name, line }) {
  const { top, h, x } = FLOORS;
  const lamp = steps.find((step) => step.key === 'O');
  const floors = steps
    .filter((step) => step.key !== 'O')
    .map((step, k) => {
      const y = top + k * h;
      return (
        pa(`M${x - half(y)} ${y}H${x + half(y)}L${x + half(y + h)} ${y + h}H${x - half(y + h)}Z`, STEP[step.key]) +
        word(step.key, x, y + 46, 44) +
        word(step.name, 244, y + 39, 22, 'start') +
        (step.done ? tick(x + half(y + h / 2), y + h / 2, 14) : '')
      );
    })
    .join('');
  return (
    pa(`M16 606Q30 548 92 548H214Q300 552 330 606Z`, 'var(--sand)') +
    floors +
    pa(`M${x - 64} ${top}H${x + 64}`, 'none', 'stroke-width="9"') +
    bx(x - 44, top - 66, 88, 62, 8, LIT) +
    `<g class="pt-disc">${eye(x, top - 35, 66)}</g>` +
    pa(`M${x - 56} ${top - 66}L${x} ${top - 112}L${x + 56} ${top - 66}Z`, 'var(--k1)') +
    (lamp ? word(lamp.name, 244, top - 27, 22, 'start') + (lamp.done ? tick(x + 48, top - 36, 14) : '') : '') +
    plate(name, line, 40, 606, 352)
  );
}

const ISLES = [[522, 492, 74, 32], [664, 530, 88, 38], [806, 486, 66, 29]];
/** The archipelago seen from the lighthouse; a tree per part of it behind him. */
export function farIsles({ done, total, name, line }) {
  const grown = total ? Math.round((6 * done) / total) : 0;
  const spot = (x, y, w, k) => [x + (k % 2 ? w * 0.36 : -w * 0.34), y + (k % 2 ? 12 : 6)];
  return (
    pa('M396 566C440 590 480 560 522 520S620 560 664 566S770 540 806 516', 'none', 'stroke="#fff" stroke-width="6" stroke-dasharray="3 15"') +
    ISLES.map(
      ([x, y, w, h], i) =>
        `<ellipse cx="${x}" cy="${y + 12}" rx="${w + 14}" ry="${h + 8}" fill="#fff" stroke="none" opacity=".5"/>${coast(x, y, w, h, 11, 'var(--c2)')}${coast(x, y, w, h, 0, done > 0 && grown > i * 2 ? 'var(--c1)' : 'var(--sand)')}${[0, 1]
          .map((j) => {
            const [px, py] = spot(x, y, w, j);
            return i * 2 + j < grown ? tree(px, py, 15) : sprout(px, py, 19);
          })
          .join('')}`,
    ).join('') +
    plate(name, line, 470, 606, 352)
  );
}

/** The column of posters on the quay: the programme's challenges. */
export const posterColumn = ({ name, line }) =>
  pa('M992 250Q1000 206 1050 198Q1064 194 1064 176H1080Q1080 194 1094 198Q1144 206 1152 250Z', 'var(--s5)') +
  ci(1072, 168, 9, LIT) +
  bx(970, 250, 204, 34, 8, 'var(--s5)') +
  bx(986, 284, 172, 276, 0, pale('var(--c4)', 45)) +
  bx(974, 530, 196, 34, 6, 'var(--k1)') +
  `<g transform="rotate(-3 1040 410)">${bx(998, 310, 100, 140, 4, 'var(--c3)')}${ci(1048, 366, 28, CARD)}${pa('M1014 418H1082M1014 434H1060', 'none', 'stroke-width="5"')}</g>` +
  `<g transform="rotate(3 1110 420)"><g class="pt-card1">${bx(1074, 356, 76, 110, 4, CARD)}${pa('M1088 380H1136M1088 398H1136M1088 416H1116', 'none', 'opacity=".45"')}${pa('M1104 440 1114 450 1134 426', 'none', 'stroke="var(--acc)" stroke-width="7"')}</g></g>` +
  bx(1004, 472, 84, 44, 4, 'var(--c5)') +
  pa('M1018 488H1074M1018 502H1054', 'none', 'stroke-width="4"') +
  plate(name, line, 900, 606, 322);

/* ---------- the method: six buildings on the quay ---------- */
const QUAY_Y = 574;
const FRONT = { w: 186, gap: 12, x: 41 };
const TALL = [360, 378, 366, 392, 372, 384];
// prettier-ignore
const ROOF = [
  (x, w, y) => pa(`M${x - 8} ${y}L${x + w / 2} ${y - 56}L${x + w + 8} ${y}Z`, 'var(--s5)'),
  (x, w, y) => pa(`M${x - 6} ${y}L${x + 18} ${y - 40}H${x + w - 18}L${x + w + 6} ${y}Z`, 'var(--k1)'),
  (x, w, y) => pa(`M${x} ${y}V${y - 18}H${x + w * 0.18}V${y - 36}H${x + w * 0.36}V${y - 54}H${x + w * 0.64}V${y - 36}H${x + w * 0.82}V${y - 18}H${x + w}V${y}Z`, 'var(--c3)'),
  (x, w, y) => pa(`M${x - 8} ${y}L${x + w / 2} ${y - 56}L${x + w + 8} ${y}Z`, 'var(--c2)'),
  (x, w, y) => pa(`M${x - 6} ${y}L${x + w * 0.3} ${y - 46}H${x + w * 0.7}L${x + w + 6} ${y}Z`, 'var(--c5)'),
  (x, w, y) => pa(`M${x + 6} ${y}Q${x + w / 2} ${y - 112} ${x + w - 6} ${y}Z`, 'var(--s5)'),
];
/** Where the building `k` stands: its left wall and its middle. */
export const frontAt = (k) => ({ x: FRONT.x + k * (FRONT.w + FRONT.gap), c: FRONT.x + k * (FRONT.w + FRONT.gap) + FRONT.w / 2 });
/**
 * A step's building: its letter (the eye for « J'observe »), the gesture it teaches, one line, its door and the word on it.
 * `look`: `now` (a flag, the green key), `open`, `done` (a tick), `shut` (its lesson does not exist yet), `paid`.
 */
export function stepBuilding({ k, letter, name, line, state, look }) {
  const { w } = FRONT;
  const { x, c } = frontAt(k);
  const y = QUAY_Y - TALL[k];
  const shut = look === 'shut';
  const single = fitText(name, w - 30, 1, 22, 19);
  const title = single.lines.length === 1 ? single : fitText(name, w - 34, 2, 22, 16);
  const said = fitText(line, w - 34, 3, 16, 14);
  const signH = title.lines.length * title.size * 1.12 + said.lines.length * 19 + 24;
  const signY = y + 118;
  const now = look === 'now';
  const key = fitText(state, w - 42, 2, 19, 14);
  return (
    ROOF[k](x, w, y) +
    bx(x, y, w, TALL[k], 6, shut ? pale(STEP[letter], 25) : STEP[letter]) +
    (letter === 'O' ? eye(c, y + 60, 118) : word(letter, c, y + 102, 116)) +
    `<g class="pt-sign">${bx(x + 9, signY, w - 18, signH, 12, now ? LIT : CARD)}${rows(title.lines, c, signY + 8 + title.size, title.size)}${said.lines
      .map((l, i) => small(l, c, signY + title.lines.length * title.size * 1.12 + 26 + i * 19, said.size))
      .join('')}</g>` +
    // the door, and over it the word that says where he is
    pa(`M${c - 25} ${QUAY_Y}V${QUAY_Y - 40}Q${c - 25} ${QUAY_Y - 60} ${c} ${QUAY_Y - 60}T${c + 25} ${QUAY_Y - 40}V${QUAY_Y}Z`, shut ? CARD : 'var(--k1)') +
    ci(c + 14, QUAY_Y - 26, 3, shut ? 'var(--ink)' : CARD) +
    `<g class="pt-disc">${bx(x + 12, QUAY_Y - 120, w - 24, 52, 14, now ? 'var(--ad)' : look === 'done' ? 'var(--c1)' : CARD)}${now ? `${bx(x + 12, QUAY_Y - 120, w - 24, 47, 14, 'var(--acc)', 'stroke="none"')}${bx(x + 12, QUAY_Y - 120, w - 24, 52, 14, 'none')}` : ''}${key.lines
      .map((l, i) => word(l, c, QUAY_Y - 95 + key.size * 0.32 + (i - (key.lines.length - 1) / 2) * key.size * 1.08, key.size, 'middle', now ? 'style="fill:#fff"' : ''))
      .join('')}</g>` +
    (look === 'done' ? tick(x + w - 6, y + 4, 19) : '') +
    (look === 'paid' ? `${ci(x + w - 8, y + 6, 22, CARD)}${lock(x + w - 8, y + 2)}` : '') +
    (now ? pa(`M${x + w - 22} ${y - 4}V${y - 66}L${x + w + 16} ${y - 52}L${x + w - 22} ${y - 38}`, 'var(--acc)') : '')
  );
}

/* ---------- one island seen close ---------- */
export const STONES_PER_ISLE = 10;
/** The places of `n` stones on the island, the easiest first: one winding way up to five, then there and back. */
export function stonePlaces(n) {
  if (n <= 0) return [];
  if (n === 1) return [[629, 400]];
  if (n <= 5) {
    const step = Math.min(210, 860 / (n - 1));
    const from = 629 - ((n - 1) * step) / 2;
    return Array.from({ length: n }, (_, k) => [from + k * step, k % 2 ? 478 : 336]);
  }
  const top = Math.ceil(n / 2);
  const line = (count, y, back) => {
    const step = Math.min(250, 840 / Math.max(1, top - 1));
    const from = 629 - ((top - 1) * step) / 2;
    return Array.from({ length: count }, (_, k) => [from + (back ? top - 1 - k : k) * step, y + (k % 2 ? 16 : -4)]);
  };
  return [...line(top, 300), ...line(n - top, 502, true)];
}
/** The sea, the island and the way through its stones; `done`: how much of the way is behind him. */
export function nearIsle(places, done) {
  const way = (list) => {
    if (!list.length) return '';
    const [first, ...rest] = list;
    let d = `M${first[0]} ${first[1] + 14}`;
    let [px, py] = first;
    for (const [x, y] of rest) {
      const turn = x === px || Math.abs(x - px) < 40 ? 150 : 0;
      d += turn ? `C${px + turn} ${py + 14} ${x + turn} ${y + 14} ${x} ${y + 14}` : `C${(px + x) / 2} ${py + 14} ${(px + x) / 2} ${y + 14} ${x} ${y + 14}`;
      [px, py] = [x, y];
    }
    return d;
  };
  const start = places[0] ?? [629, 400];
  // from the shore, where his boat lands, to the first stone
  const half = (112 + start[0]) / 2;
  const shore = `M112 400C${half} 400 ${half} ${start[1] + 14} ${start[0]} ${start[1] + 14}`;
  const trail = (d, colour, width, dash = '') => pa(d, 'none', `stroke="${colour}" stroke-width="${width}" ${dash}`);
  const all = `${shore}${way(places)}`;
  return (
    waves([[70, 170], [1150, 150], [1190, 640], [30, 640], [-170, 320], [1330, 420], [-220, 600], [1400, 200], [600, 694], [300, 740]]) +
    '<ellipse cx="629" cy="432" rx="632" ry="262" fill="#fff" stroke="none" opacity=".5"/>' +
    coast(629, 398, 566, 226, 34, 'var(--c2)') +
    coast(629, 398, 566, 226, 0, done > 0 && done === places.length ? 'var(--c1)' : 'color-mix(in srgb,var(--c1) 55%,var(--sand))') +
    trail(all, 'var(--sand)', 40) +
    trail(all, 'var(--k1)', 4, 'stroke-dasharray="3 15" opacity=".6"')
  );
}
const ROCK = { done: 'var(--c1)', learned: 'var(--c5)', trying: LIT, postponed: CARD, open: CARD };
/**
 * A riddle's stone: its number, its state in a word, a speaker when it is told aloud, the country it comes from, a tree
 * behind it once it is behind him. `look`: `stoneLook` of the model; `next`: the one to open now.
 */
export function riddleStone({ x, y, number, look, next = false, voiced = false, closed = false, state, country = '' }) {
  const top = closed ? pale('var(--on)', 12) : next ? LIT : (ROCK[look] ?? CARD);
  const grown = look === 'done' || look === 'learned';
  const shape = (dy, f, e = '') =>
    pa(`M${x - 62} ${y + dy}C${x - 64} ${y - 34 + dy} ${x - 34} ${y - 48 + dy} ${x + 4} ${y - 47 + dy}S${x + 64} ${y - 30 + dy} ${x + 62} ${y + 2 + dy} ${x + 32} ${y + 40 + dy} ${x - 4} ${y + 39 + dy} ${x - 61} ${y + 28 + dy} ${x - 62} ${y + dy}Z`, f, e);
  const label = fitText(state, 112, 1, 17, 14);
  const tag = Math.max(84, state.length * label.size * 0.56 + 26);
  return (
    (grown ? tree(x - 68, y - 20, 23) : closed ? '' : sprout(x - 60, y - 20, 25)) +
    shape(13, look === 'postponed' ? 'var(--sand)' : 'color-mix(in srgb,var(--on) 28%,var(--card))') +
    shape(0, top, look === 'postponed' ? 'stroke-dasharray="9 8"' : '') +
    word(number, x, y + 14, 42) +
    `<g class="pt-sign">${bx(x - tag / 2, y + 36, tag, 30, 15, look === 'trying' ? LIT : CARD)}${small(state, x, y + 57, label.size, 'middle', 'style="fill:var(--ink)"')}</g>` +
    (country ? small(country, x, y + 86, 16, 'middle', 'style="fill:var(--ink)"') : '') +
    (closed ? lock(x + 48, y - 36) : grown ? tick(x + 50, y - 32, 16) : voiced ? speaker(x + 50, y - 32) : '')
  );
}

/* ---------- the programme: a wall of posters ---------- */
const WALL = { top: 138, bottom: QUAY_Y };
/** The wall the posters are pasted on: it runs past the stage on both sides. */
export const posterWall = () =>
  bx(-1200, WALL.top, 3700, WALL.bottom - WALL.top, 0, 'var(--sand)') +
  bx(-1200, WALL.top - 14, 3700, 20, 0, 'var(--c3)') +
  [[-160, 200], [-30, 300], [1238, 250], [1290, 480], [1380, 190], [-120, 480], [1450, 380]].map(([x, y]) => bx(x, y, 46, 20, 3, 'var(--c2)', 'stroke="none"')).join('');

/** The print of a chapter's posters, behind their words (a box of 130 × 100, at the corner). */
const PRINT = [
  ci(96, 70, 50, CARD),
  pa('M14 100L72 8L130 100Z', CARD),
  pa('M20 100A55 55 0 0 1 130 100H102A27 27 0 0 0 48 100Z', CARD),
  [0, 1, 2, 3].map((k) => bx(24 + k * 28, 76 - k * 20, 18, 60 + k * 20, 0, CARD)).join(''),
  [0, 1, 2].map((i) => [0, 1, 2].map((j) => ci(52 + i * 32, 22 + j * 32, 10, CARD)).join('')).join(''),
  pa('M72 6L118 52L72 98L26 52Z', CARD),
];
export const posterPrint = (k) => PRINT[k % PRINT.length];
