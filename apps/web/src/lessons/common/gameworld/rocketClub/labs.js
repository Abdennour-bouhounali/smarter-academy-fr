/**
 * « Le club fusée » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the club's flights under his hand, on one orthonormal grid (1 s as long as 1 m). The
 * window's `lab` carries its kind: 'table' — a column of the table is carried to its point, and the points make the
 * curve; 'image' — the moment slides along the time axis, the reading climbs to the curve then goes to the mast, where
 * the rocket hangs at that height; 'level' — a horizontal line is raised, every point where it touches the curve is
 * marked by his press; 'say' — the stopwatch is turned, the rocket flies, and the two units can be exchanged under the
 * writing. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { graph } from '../kit2d/graph';
import { fr as frNum } from '../kit2d/num';
import { BLUE, heightAt, INK, rocketSvg, traceSvg } from './field';

const PLAN = { kind: 'plain', a: 6 };
const CHUTE = { kind: 'chute', a: 6, top: 3, rate: 1 };
const fr = (n) => frNum(n);
/** A number inside a formula: the decimal comma without the space of a list (PURE). */
const texN = (n) => fr(n).replace('−', '-').replace(',', '{,}');

/** The moments the parachute flight is at height y (PURE): its antecedents, rounded to the hundredth. */
export function momentsAt(y) {
  if (y < 0 || y > 9) return [];
  if (y === 9) return [3];
  if (y === 0) return [0, 12];
  return [3 - Math.sqrt(9 - y), 12 - y];
}
/** A moment read on the axis: exact on a whole number or a half, « environ » the nearest tenth elsewhere (PURE). */
export const readOf = (t) => ({ exact: Math.abs(t * 2 - Math.round(t * 2)) < 1e-9, value: Math.round(t * 10) / 10 });

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'level') {
    const m = momentsAt(n);
    if (!m.length) return [`La ligne à ${fr(n)} m ne touche pas la courbe.`, `${fr(n)} n’a aucun antécédent par $h$.`];
    const list = m.map((t) => `${readOf(t).exact ? '' : 'environ '}${fr(readOf(t).value)}`);
    return [
      `La ligne à ${fr(n)} m touche la courbe ${m.length === 1 ? 'une seule fois' : `${m.length} fois`}.`,
      `${m.length === 1 ? 'Son antécédent' : 'Ses antécédents'} : ${list.join(' et ')}.`,
    ];
  }
  if (kind === 'table') {
    const h = heightAt(PLAN, n);
    return [
      `$h(${texN(n)}) = ${texN(n)} \\times (6 - ${texN(n)}) = ${texN(h)}$`,
      `Le point $(${texN(n)}\\,;\\,${texN(h)})$ est sur la courbe.`,
    ];
  }
  const h = heightAt(CHUTE, n);
  if (kind === 'say')
    return [`$h(${texN(n)}) = ${texN(h)}$`, `Au bout de ${fr(n)} s, la fusée est à ${fr(h)} m de haut.`];
  return [`De ${fr(n)} s, on monte à la courbe, puis on lit le mât :`, `$h(${texN(n)}) = ${texN(h)}$`];
}

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const ORANGE = '#d9730d';
const GREEN = '#14763f';
const f1 = (n) => Number(n.toFixed(1));

/** The grid of a bench: one unit for both axes; the name of the time axis at its end, clear of the numbers. */
const gridOf = ({ gx, gy, unit, xMax, yMax, xName = 'temps (s)', yName = 'hauteur (m)', under = false }) => {
  const G = graph({ gx, gy, unit, xMax, yMax, step: 1, xLabel: '', yLabel: yName, id: '-lab', prefix: 'rc' });
  const name = under
    ? textSvg(G.px(xMax) + 6, gy + 44, xName, { anchor: 'end', size: 14, cls: 'is-blue' })
    : textSvg(G.px(xMax) + 24, gy + 5, xName, { anchor: 'start', size: 14, cls: 'is-blue' });
  return { ...G, svg: `${G.svg}${name}` };
};
/** The launch mast beside the height axis, on its scale, and the rocket hanging at height h. */
const mast = (G, x, h, { label = '' } = {}) =>
  `<line x1="${x}" y1="${G.gy}" x2="${x}" y2="${G.py(G.yMax)}" stroke="#c3cde2" stroke-width="7" stroke-linecap="round"/>
  <path d="M ${x - 24} ${G.gy} h 48" stroke="${INK}" stroke-width="4"/>
  ${flying(x, G.py(h), 0.78)}${label ? textSvg(x, G.gy + 36, label, { size: 14 }) : ''}`;
/** The world's own rocket, its ring at (x, y). */
const flying = (x, y, s, soft = false) =>
  `<g transform="translate(${x} ${f1(y)}) scale(${s})" ${soft ? 'opacity="0.4"' : ''}>${rocketSvg({ gx: 0, py: () => 0 }, 0)}</g>`;
const dash = (x1, y1, x2, y2, color = BLUE) =>
  `<line x1="${f1(x1)}" y1="${f1(y1)}" x2="${f1(x2)}" y2="${f1(y2)}" stroke="${color}" stroke-width="3" stroke-dasharray="7 5"/>`;
const halo = (svg) => `<g stroke="#fbfcff" stroke-width="5" paint-order="stroke" stroke-linejoin="round">${svg}</g>`;
const spot = (x, y, color = BLUE, r = 8) =>
  `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${color}" stroke="#fff" stroke-width="2.5"/>`;

/** The two functions of a table of values: the planned flight, and the one of the window's exam. */
const TABLES = {
  h: { a: 6, x: 't' },
  f: { a: 4, x: 'x' },
};
const exprSvg = ({ a, x }) => `<tspan font-style="italic">${x}</tspan>(${a} − <tspan font-style="italic">${x}</tspan>)`;
/** The image by x(a − x) (PURE). */
export const valueOf = (a, x) => x * (a - x);

/** A column of the table is carried to its point: first its number across, then its image up. */
function tableBench() {
  const G = gridOf({ gx: 48, gy: 312, unit: 29, xMax: 9, yMax: 9, xName: '', yName: '' });
  const T = { x: 366, y: 92, head: 54, cw: 41, rh: 46 };
  const ok = (v) => v.x === v.t && v.y === valueOf(TABLES[v.f].a, v.t);
  return {
    tag: 'Choisis une colonne, porte son point',
    first: { f: 'h', t: 1, x: 0, y: 0, placed: [], seen: [] },
    vars: [
      { id: 't', before: 'colonne', min: 0, max: (v) => TABLES[v.f].a, size: 2, hook: 'data-rc-lab-x' },
      { id: 'x', before: 'le point (', min: 0, max: 9, size: 2 },
      { id: 'y', before: ';', after: ')', min: 0, max: 9, size: 2 },
    ],
    cases: [
      { label: '$f(x) = x(4 - x)$', set: { f: 'f', t: 1, x: 0, y: 0 } },
      { label: 'le piège : le point $(8\\,;\\,2)$', set: { f: 'h', t: 2, x: 8, y: 2 } },
    ],
    quests: [
      { ask: 'Place le point de la colonne 2.', ok: (v) => v.f === 'h' && v.placed.includes(2) },
      {
        ask: 'Place les points de toutes les colonnes : la courbe apparaît.',
        ok: (v) => v.placed.length === TABLES[v.f].a + 1,
      },
    ],
    settle: (v) => {
      const t = Math.min(v.t, TABLES[v.f].a);
      const same = (v.of ?? v.f) === v.f;
      const add = (list) => (list.includes(t) ? list : [...list, t]);
      const [placed, seen] = same ? [v.placed, v.seen] : [[], []];
      return { t, of: v.f, seen: add(seen), placed: ok({ ...v, t }) ? add(placed) : placed };
    },
    view: VIEW,
    drag: {
      point: ([X, Y]) => ({
        x: clamp(Math.round((X - G.gx) / G.unit), 0, 9),
        y: clamp(Math.round((G.gy - Y) / G.unit), 0, 9),
      }),
    },
    press: { col: (v, t) => ({ t: Number(t) }) },
    draw: (v) => {
      const F = TABLES[v.f];
      const y = valueOf(F.a, v.t);
      const good = ok(v);
      const started = v.x > 0 || v.y > 0 || good;
      const color = good ? GREEN : started ? ORANGE : BLUE;
      const [X, Y] = [G.px(v.x), G.py(v.y)];
      const all = v.placed.length === F.a + 1;
      const cols = Array.from({ length: F.a + 1 }, (_, i) => {
        const x = T.x + T.head + i * T.cw;
        const on = i === v.t;
        const done = v.placed.includes(i);
        const shown = on || v.seen.includes(i);
        const fill = on ? '#dbe6ff' : done ? '#dff6e8' : '#fff';
        return `<g data-press="col:${i}"><rect x="${x}" y="${T.y}" width="${T.cw}" height="${T.rh * 2}" fill="${fill}" stroke="#8ea2cf" stroke-width="1.5"/>${textSvg(x + T.cw / 2, T.y + 30, i, { size: 20 })}${shown ? textSvg(x + T.cw / 2, T.y + T.rh + 30, valueOf(F.a, i), { size: 20, cls: done ? 'is-ok' : 'is-blue' }) : ''}</g>`;
      }).join('');
      const cx = T.x + T.head + (v.t + 0.5) * T.cw;
      const name = `<tspan font-style="italic">${v.f}</tspan>(<tspan font-style="italic">${F.x}</tspan>)`;
      return {
        formula: `$${v.f}(${v.t}) = ${v.t} \\times (${F.a} - ${v.t}) = ${y} \\ \\longrightarrow\\ (${v.t}\\,;\\,${y})$`,
        tone: good ? 'ok' : started ? 'no' : '',
        svg: `${G.svg}${textSvg(G.gx + 10, G.py(9) - 14, v.f === 'h' ? 'hauteur (m)' : 'f(x)', { anchor: 'start', size: 14, cls: 'is-blue' })}${textSvg(G.px(9) + 20, G.gy + 42, v.f === 'h' ? 'temps (s)' : 'x', { anchor: 'end', size: 14, cls: 'is-blue' })}
          ${all ? traceSvg(G, { kind: 'plain', a: F.a }, F.a) : ''}
          ${v.placed.map((t) => spot(G.px(t), G.py(valueOf(F.a, t)), GREEN)).join('')}
          ${dash(X, G.gy, X, Y, color)}${dash(G.gx, Y, X, Y, color)}
          ${textSvg(X + (v.x > 6 ? -24 : 24), Y - (v.y > 8 ? -34 : 22), `(${v.x} ; ${v.y})`, { anchor: v.x > 6 ? 'end' : 'start', size: 19, cls: good ? 'is-ok' : started ? 'is-no' : 'is-blue' })}
          ${gripSvg('point', X, Y, 'xy')}
          ${textSvg(T.x, T.y - 26, `${name} = ${exprSvg(F)}`, { anchor: 'start', size: 21 })}
          <rect x="${T.x}" y="${T.y}" width="${T.head}" height="${T.rh * 2}" fill="#f4f6fb" stroke="#8ea2cf" stroke-width="1.5"/>${textSvg(T.x + T.head / 2, T.y + 30, `<tspan font-style="italic">${F.x}</tspan>`, { size: 19 })}${textSvg(T.x + T.head / 2, T.y + T.rh + 30, name, { size: 19 })}
          ${cols}
          <path d="M ${cx} ${T.y + T.rh * 2 + 6} v 22" stroke="${BLUE}" stroke-width="3"/><path d="M ${cx} ${T.y + T.rh * 2 + 36} l -7 -12 h 14 z" fill="${BLUE}"/>
          <rect x="${clamp(cx - 62, T.x, 586)}" y="${T.y + T.rh * 2 + 42}" width="124" height="44" rx="14" fill="#fff" stroke="${BLUE}" stroke-width="3"/>${textSvg(clamp(cx - 62, T.x, 586) + 62, T.y + T.rh * 2 + 72, `(${v.t} ; ${y})`, { size: 21 })}
          ${textSvg(T.x, 322, `Points placés : ${v.placed.length} sur ${F.a + 1}`, { anchor: 'start', size: 17, cls: all ? 'is-ok' : '' })}`,
        lines: good
          ? [
              `Le point $(${v.t}\\,;\\,${y})$ est sur la courbe : ${v.t} en abscisse, ${y} en ordonnée.`,
              all ? 'Tous les points sont placés : la courbe les relie.' : 'Choisis une autre colonne du tableau.',
            ]
          : v.x === y && v.y === v.t
            ? [
                `Les deux nombres sont échangés : $(${v.x}\\,;\\,${v.y})$ n’est pas $(${v.t}\\,;\\,${y})$.`,
                `La valeur de $${F.x}$ se lit en bas, son image sur l’axe vertical.`,
              ]
            : [`Colonne ${v.t} : avance jusqu’à ${v.t} sur l’axe horizontal, puis monte jusqu’à ${y}.`],
      };
    },
  };
}

/** The moment slides; the reading climbs to the curve, then goes to the mast. The trap starts from the other axis. */
function imageBench() {
  const G = gridOf({ gx: 124, gy: 306, unit: 29, xMax: 12, yMax: 9 });
  return {
    tag: 'Fais glisser le moment sur l’axe du temps',
    first: { t: 2, side: false, seen: [] },
    vars: [{ id: 't', before: 'temps (s)', min: 0, max: 12, digits: 1, size: 4, hook: 'data-rc-lab-x' }],
    cases: [
      { label: '$h(6)$', set: { t: 6, side: false } },
      { label: '$h(2{,}5)$', set: { t: 2.5, side: false } },
      { label: 'le piège : partir du mauvais axe', set: { t: 2, side: true } },
    ],
    quests: [
      { ask: 'Lis l’image de 10.', ok: (v) => !v.side && v.t === 10 },
      { ask: 'Trouve le nombre qui a la plus grande image.', ok: (v) => !v.side && v.t === 3 },
    ],
    // the trap is shown where the height axis has that number and the curve reaches it
    settle: (v) => ({
      side: v.side && v.t <= 9,
      seen: v.side || v.seen.includes(v.t) ? v.seen : [...v.seen, v.t].slice(-5),
    }),
    view: VIEW,
    drag: { t: ([X]) => ({ side: false, t: clamp(Math.round(((X - G.gx) / G.unit) * 2) / 2, 0, 12) }) },
    press: { t: (v, t) => ({ side: false, t: Number(t) }) },
    draw: (v) => {
      const h = heightAt(CHUTE, v.t);
      const exact = readOf(h).exact;
      const read = readOf(h).value;
      const [X, Y] = [G.px(v.t), G.py(h)];
      // the trap: the same number taken on the height axis, its last crossing with the curve, then down
      const wrongT = momentsAt(Math.min(v.t, 9)).at(-1);
      const [WX, WY] = [G.px(wrongT), G.py(v.t)];
      const step = (n, y, s, cls = '') =>
        `<circle cx="536" cy="${y - 6}" r="13" fill="${BLUE}"/>${textSvg(536, y, n, { size: 16, cls: 'is-white' })}${textSvg(558, y, s, { anchor: 'start', size: 16, cls })}`;
      const rows = v.seen.map((t, i) => {
        const on = t === v.t;
        const r = readOf(heightAt(CHUTE, t));
        return `<g data-press="t:${t}"><rect x="${522 + i * 37}" y="222" width="37" height="76" fill="${on ? '#dbe6ff' : '#fff'}" stroke="#8ea2cf" stroke-width="1.5"/>${textSvg(540.5 + i * 37, 248, fr(t), { size: 15 })}${textSvg(540.5 + i * 37, 286, fr(r.value), { size: 15, cls: 'is-blue' })}</g>`;
      });
      return {
        formula: v.side
          ? `$h(${texN(wrongT)}) = ${texN(v.t)} \\quad\\text{et non}\\quad h(${texN(v.t)})$`
          : `$h(${texN(v.t)}) ${exact ? '=' : '\\approx'} ${texN(read)}$`,
        tone: v.side ? 'no' : 'ok',
        svg: `${G.svg}${traceSvg(G, CHUTE, 12)}${mast(G, 62, v.side ? v.t : h, { label: 'le mât' })}
          ${
            v.side
              ? `${dash(G.gx, WY, WX, WY, ORANGE)}${dash(WX, WY, WX, G.gy, ORANGE)}${spot(G.gx, WY, ORANGE)}${spot(WX, WY, ORANGE)}${halo(textSvg(WX + (v.t > 7 ? 12 : -10), WY + (v.t > 7 ? 30 : -14), `à ${fr(wrongT)} s`, { anchor: v.t > 7 ? 'start' : 'end', size: 17, cls: 'is-no' }))}`
              : `${dash(X, G.gy, X, Y)}${dash(X, Y, 62, Y)}${spot(X, Y)}${spot(G.gx, Y)}`
          }
          <line x1="${X}" y1="${G.gy + 24}" x2="${X}" y2="${G.gy + 36}" stroke="${BLUE}" stroke-width="3"/>${gripSvg('t', X, G.gy + 44)}
          ${
            v.side
              ? `${textSvg(522, 84, 'Parti de l’axe vertical :', { anchor: 'start', size: 16, cls: 'is-no' })}${textSvg(522, 110, `on trouve ${fr(wrongT)}, un moment`, { anchor: 'start', size: 16, cls: 'is-no' })}${textSvg(522, 136, `où la fusée est à ${fr(v.t)} m.`, { anchor: 'start', size: 16, cls: 'is-no' })}`
              : `${step(1, 76, `je pars de ${fr(v.t)}`)}${step(2, 112, 'je monte à la courbe')}${step(3, 148, `je lis ${exact ? '' : 'environ '}${fr(read)}`, 'is-blue')}`
          }
          ${textSvg(522, 206, 'Tes lectures', { anchor: 'start', size: 16 })}${rows.join('')}`,
        lines: v.side
          ? [
              `L’image de ${fr(v.t)} se lit en partant de ${fr(v.t)} sur l’axe du temps, en bas.`,
              'Tire la poignée bleue pour repartir du bon axe.',
            ]
          : [
              `L’image de ${fr(v.t)} est ${exact ? '' : 'environ '}${fr(read)} : au bout de ${fr(v.t)} s, la fusée est à cette hauteur sur le mât.`,
              exact
                ? `Dans un tableau, ${fr(read)} serait écrit sous ${fr(v.t)}.`
                : 'Le point est entre deux lignes du quadrillage : la lecture est approchée.',
            ],
      };
    },
  };
}

/** The line is raised by hand; he presses every point where it touches the curve, and reads under it. */
function levelBench() {
  const G = gridOf({ gx: 112, gy: 308, unit: 26, xMax: 12, yMax: 10, xName: '' });
  const GX = G.px(12) + 40;
  const marksOf = (v) => (v.of === v.y ? v.marks : []);
  return {
    tag: 'Monte la ligne, puis touche chaque point',
    first: { y: 5, marks: [] },
    vars: [{ id: 'y', before: 'hauteur (m)', min: 0, max: 10, digits: 1, size: 4, hook: 'data-rc-lab-x' }],
    cases: [
      { label: '8 m', set: { y: 8, marks: [] } },
      { label: '10 m', set: { y: 10, marks: [] } },
      { label: 'le piège : un seul point', set: { y: 8, of: 8, marks: [0] } },
    ],
    quests: [
      { ask: 'Marque tous les antécédents de 6.', ok: (v) => v.y === 6 && marksOf(v).length === 2 },
      { ask: 'Trouve la hauteur qui n’a qu’un seul antécédent.', ok: (v) => v.y === 9 && marksOf(v).length === 1 },
    ],
    settle: (v) => ({ of: v.y, marks: marksOf(v) }),
    view: VIEW,
    drag: { y: ([, Y]) => ({ y: clamp(Math.round(((G.gy - Y) / G.unit) * 2) / 2, 0, 10) }) },
    press: {
      mark: (v, i) => (marksOf(v).includes(Number(i)) ? null : { marks: [...marksOf(v), Number(i)].sort() }),
    },
    draw: (v) => {
      const ts = momentsAt(v.y);
      const marks = marksOf(v);
      const Y = G.py(v.y);
      const all = ts.length > 0 && marks.length === ts.length;
      const gap = ts.length === 2 ? G.px(ts[1]) - G.px(ts[0]) : 99;
      const [hit, ring] = [Math.min(22, gap / 2), Math.max(5, Math.min(11, gap / 2 - 2))];
      const far = ts.length === 2 ? Math.max(0, 70 - (G.px(ts[1]) - G.px(ts[0]))) / 2 : 0;
      const points = ts.map((t, i) => {
        const X = G.px(t);
        const on = marks.includes(i);
        const r = readOf(t);
        const L = X + (i ? far : -far);
        return on
          ? `${dash(X, Y, X, G.gy, GREEN)}${spot(X, Y, GREEN, Math.min(10, ring))}<rect x="${f1(L - 33)}" y="${G.gy + 26}" width="66" height="30" rx="9" fill="#fff" stroke="${GREEN}" stroke-width="2.5"/>${textSvg(f1(L), G.gy + 47, `${r.exact ? '' : '≈ '}${fr(r.value)} s`, { size: 17, cls: 'is-ok' })}`
          : `<g data-press="mark:${i}"><circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(hit)}" class="kb-hit"/><circle cx="${f1(X)}" cy="${f1(Y)}" r="${f1(ring)}" fill="#fff" stroke="${ORANGE}" stroke-width="${ring > 7 ? 4 : 3}"/></g>`;
      });
      const said = marks.map((i) => {
        const r = readOf(ts[i]);
        return `t ${r.exact ? '=' : '\\approx'} ${texN(r.value)}`;
      });
      return {
        formula: ts.length
          ? `$h(t) = ${texN(v.y)}${said.length ? ` \\ \\text{pour}\\ ${said.join(' \\ \\text{et}\\ ')}` : ''}$`
          : `$h(t) = ${texN(v.y)} \\ \\text{: aucun moment}$`,
        tone: all || !ts.length ? 'ok' : marks.length ? 'no' : '',
        svg: `${G.svg}${traceSvg(G, CHUTE, 12)}${mast(G, 54, Math.min(v.y, 9))}
          ${dash(54, Y, G.gx, Y)}<line x1="${G.gx}" y1="${Y}" x2="${GX}" y2="${Y}" stroke="${BLUE}" stroke-width="3.5"/>${gripSvg('y', GX, Y, 'y')}
          ${points.join('')}
          <rect x="516" y="56" width="194" height="226" rx="16" fill="#fff" stroke="#c9d6ff" stroke-width="2.5"/>
          ${textSvg(613, 90, `Antécédents de ${fr(v.y)}`, { size: 17 })}
          ${marks.map((i, k) => `<rect x="${548}" y="${112 + k * 62}" width="130" height="48" rx="12" fill="${GREEN}"/>${textSvg(613, 144 + k * 62, `${readOf(ts[i]).exact ? '' : '≈ '}${fr(readOf(ts[i]).value)} s`, { size: 21, cls: 'is-white' })}`).join('')}
          ${ts.length ? (marks.length ? '' : `${textSvg(613, 164, 'Touche un point', { size: 16, cls: 'is-soft' })}${textSvg(613, 188, 'de la courbe', { size: 16, cls: 'is-soft' })}`) : textSvg(613, 170, 'aucun', { size: 22, cls: 'is-no' })}
          ${all ? textSvg(613, 264, ts.length === 1 ? 'le seul' : 'les deux ✓', { size: 16, cls: 'is-ok' }) : marks.length ? textSvg(613, 264, 'il en reste', { size: 16, cls: 'is-no' }) : ''}`,
        lines:
          all || !ts.length
            ? labLines(v.y, 'level')
            : marks.length
              ? ['La ligne touche encore la courbe ailleurs : ce moment-là est aussi un antécédent.']
              : ['Chaque point où la ligne touche la courbe donne un antécédent, lu sur l’axe du temps.'],
      };
    },
  };
}

/** The stopwatch is turned, the rocket flies; the units under the writing can be exchanged: the sentence changes. */
function sayBench() {
  const M = { x: 92, gy: 336, unit: 29 };
  const C = { x: 312, y: 196, r: 104 };
  const py = (h) => M.gy - h * M.unit;
  const hand = (t, r) => [C.x + r * Math.sin((t * Math.PI) / 6), C.y - r * Math.cos((t * Math.PI) / 6)].map(f1);
  return {
    tag: 'Tourne le chronomètre, lis la phrase',
    first: { t: 4, swap: false },
    vars: [{ id: 't', before: 'temps (s)', min: 0, max: 12, size: 2, hook: 'data-rc-lab-x' }],
    cases: [
      { label: '$h(7) = 5$', set: { t: 7, swap: false } },
      { label: 'le piège : les unités échangées', set: { t: 1, swap: true } },
    ],
    quests: [
      { ask: 'Trouve un moment où la fusée est à 3 m de haut.', ok: (v) => !v.swap && heightAt(CHUTE, v.t) === 3 },
      {
        ask: 'Trouve un moment où les deux nombres sont égaux, pas leurs unités.',
        ok: (v) => !v.swap && heightAt(CHUTE, v.t) === v.t,
      },
    ],
    view: VIEW,
    drag: {
      t: ([x, y], v) => {
        const turn = (Math.atan2(x - C.x, C.y - y) / (2 * Math.PI) + 1) % 1;
        const t = Math.round(turn * 12) % 12;
        return { t: t === 0 && v.t > 6 ? 12 : t };
      },
    },
    press: { swap: (v) => ({ swap: !v.swap }) },
    draw: (v) => {
      const h = heightAt(CHUTE, v.t);
      const [hx, hy] = hand(v.t, 46);
      const arc =
        v.t === 12
          ? `<circle cx="${C.x}" cy="${C.y}" r="${C.r}" fill="none" stroke="${BLUE}" stroke-width="9"/>`
          : v.t
            ? `<path d="M ${C.x} ${C.y - C.r} A ${C.r} ${C.r} 0 ${v.t > 6 ? 1 : 0} 1 ${hand(v.t, C.r).join(' ')}" fill="none" stroke="${BLUE}" stroke-width="9"/>`
            : '';
      const unit = (x, u, name) =>
        `<path d="M ${x} 122 v 18" stroke="#8ea2cf" stroke-width="3"/><g data-press="swap"><rect x="${x - 50}" y="142" width="100" height="62" rx="14" fill="${v.swap ? '#fff0e0' : '#eef3ff'}" stroke="${v.swap ? ORANGE : BLUE}" stroke-width="3"/>${textSvg(x, 172, u, { size: 24, cls: v.swap ? 'is-no' : 'is-blue' })}${textSvg(x, 194, name, { size: 14, cls: 'is-soft' })}</g>`;
      const [left, right] = v.swap
        ? [
            ['m', 'hauteur'],
            ['s', 'temps'],
          ]
        : [
            ['s', 'temps'],
            ['m', 'hauteur'],
          ];
      return {
        formula: v.swap ? `$h(${v.t}\\ \\text{m}) = ${h}\\ \\text{s}$` : `$h(${v.t}\\ \\text{s}) = ${h}\\ \\text{m}$`,
        tone: v.swap ? 'no' : 'ok',
        svg: `<line x1="${M.x}" y1="${M.gy}" x2="${M.x}" y2="${py(9)}" stroke="#c3cde2" stroke-width="8" stroke-linecap="round"/><path d="M ${M.x - 22} ${M.gy} h 66" stroke="${INK}" stroke-width="4"/>
          ${Array.from({ length: 10 }, (_, i) => `<path d="M ${M.x - 30} ${py(i)} h 14" stroke="${INK}" stroke-width="2"/>${textSvg(M.x - 38, py(i) + 5, i, { anchor: 'end', size: 15 })}`).join('')}${textSvg(M.x - 38, py(9) - 22, 'm', { anchor: 'end', size: 16, cls: 'is-blue' })}
          ${v.swap && v.t <= 9 ? `${flying(M.x + 46, py(v.t), 0.8, true)}${textSvg(M.x + 66, py(v.t) + 5, '?', { anchor: 'start', size: 20, cls: 'is-no' })}` : ''}${flying(M.x, py(h), 0.9)}
          <circle cx="${C.x}" cy="${C.y}" r="${C.r}" fill="#fff" stroke="#c9d6ff" stroke-width="9"/><rect x="${C.x - 12}" y="${C.y - C.r - 24}" width="24" height="16" rx="5" fill="${INK}"/>${arc}
          ${Array.from({ length: 12 }, (_, i) => {
            const [x, y] = hand(i, 84);
            return textSvg(x, y + 6, i, { size: 16, cls: i === v.t % 12 ? 'is-blue' : 'is-soft' });
          }).join('')}
          <line x1="${C.x}" y1="${C.y}" x2="${hx}" y2="${hy}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/><circle cx="${C.x}" cy="${C.y}" r="7" fill="${INK}"/>
          <g class="kb-grip" data-drag="t"><circle cx="${hx}" cy="${hy}" r="34" class="kb-hit"/><circle cx="${hx}" cy="${hy}" r="14"/></g>
          ${textSvg(C.x, C.y + C.r + 34, `${v.t} s`, { size: 22, cls: 'is-blue' })}
          ${textSvg(466, 106, '<tspan font-style="italic">h</tspan>(', { size: 42, weight: 700 })}${textSvg(516, 106, v.t, { size: 42, cls: 'is-blue' })}${textSvg(574, 106, ') =', { size: 42, weight: 700 })}${textSvg(646, 106, h, { size: 42, cls: 'is-blue' })}
          ${unit(516, ...left)}${unit(646, ...right)}
          <g data-press="swap" transform="translate(480 228)"><rect width="202" height="40" rx="20" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${textSvg(101, 26, '⇄ échanger les unités', { size: 16, cls: 'is-blue' })}</g>`,
        lines: v.swap
          ? h === v.t
            ? ['Les deux nombres sont égaux : seules les unités disent lequel est le temps.']
            : [
                `La phrase devient : « au bout de ${h} s, la fusée est à ${v.t} m ».`,
                `Elle dit autre chose que $h(${v.t}) = ${h}$ : entre parenthèses, c’est le temps.`,
              ]
          : [labLines(v.t, 'say')[1], `${v.t} porte l’unité de l’axe horizontal, ${h} celle de l’axe vertical.`],
      };
    },
  };
}

const BENCHES = { table: tableBench, image: imageBench, level: levelBench, say: sayBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'table' } = {}) => ({ prefix: 'rc', kind, ...BENCHES[kind]() });
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
