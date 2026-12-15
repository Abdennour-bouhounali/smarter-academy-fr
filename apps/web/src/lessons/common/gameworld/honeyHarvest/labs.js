/**
 * « La récolte du rucher » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the club's own objects, large, moved by hand (owner, 2026-12-11).
 *   decompose  the atelier's lot of pots and its shelf of separators 2, 3, 5, 7…: a separator that divides shares the
 *              lot in equal parts, one part stays and its label goes on the rail; one that does not leaves pots over;
 *   powers     the étiqueteuse's piles of labels: he raises or lowers a pile, the exponent is its height, the lot follows;
 *   stop       the étal: the lot in p full rows, and the p × p square beside it — the tries stop where it no longer fits;
 *   sheet      the bureau's spreadsheet of remainders: he slides the reading bar down to the first 0, divides, goes on.
 * The pure reader `labLines` (what each method says of a number) is kept and tested; a bench only shows, never marks.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import {
  cartonSvg,
  isPrime,
  labelSvg,
  lastToTry,
  lotSvg,
  powTex,
  powersOf,
  primeFactors,
  primesTo,
  productTex,
  texN,
  txtN,
} from './field';

/** What each lab may be given: whole numbers from 2 to 9 999. */
export const LAB_RANGE = [2, 9999];

/** What the lab writes for the number typed (PURE). */
export function labLines(lab, n) {
  const fs = primeFactors(n);
  const N = texN(n);
  if (lab.kind === 'stop') {
    const last = lastToTry(n);
    const tried = last ? primesTo(last) : [];
    const d = tried.find((p) => n % p === 0);
    const head = tried.length ? `J’essaie ${tried.join(', ')}.` : 'Aucun nombre premier à essayer.';
    if (d) return [head, `$${N} = ${texN(d)} \\times ${texN(n / d)}$ : il n’est pas premier.`];
    const next = primesTo(last ? last * 2 + 2 : 2).find((p) => p > (last ?? 1));
    return [head, `$${texN(next)} \\times ${texN(next)} = ${texN(next * next)} > ${N}$ : ${txtN(n)} est premier.`];
  }
  if (lab.kind === 'sheet') {
    const d = fs[0];
    if (d === n) return [`Aucun reste 0 avant le carré : ${txtN(n)} est premier.`];
    return [`Premier reste 0 à la ligne du ${d}.`, `$${N} = ${texN(d)} \\times ${texN(n / d)}$`];
  }
  if (fs.length === 1) return [`${txtN(n)} est premier : il est sa propre décomposition.`];
  if (lab.kind === 'powers') return [`$${N} = ${productTex(fs)}$`, `$${N} = ${powTex(powersOf(fs))}$`];
  return [`Je divise par ${fs.join(', puis ')}.`, `$${N} = ${productTex(fs)}$`];
}

// ───────────────────────── what the benches read (PURE) ─────────────────────────

const prod = (xs) => xs.reduce((a, b) => a * b, 1);
/** The lot left on the table after the separators `used` (PURE). */
export const lotLeft = (n, used) => n / prod(used);
/** The first prime whose square passes `m`: where the tries stop (PURE). */
export const stopOf = (m) => primesTo(Math.max(2, Math.floor(Math.sqrt(m)) + 40)).find((p) => p * p > m);
/** The primes to try for `m`, then the one where it stops (PURE). */
export const triesOf = (m) => {
  const s = stopOf(m);
  return [...primesTo(s - 1), s];
};
/** The piles of labels of n: { p, e } for 2, 3, 5, 7 always (an empty pile is a place), then its other primes (PURE). */
export const pilesOf = (n) => {
  const fs = powersOf(primeFactors(n));
  const base = [2, 3, 5, 7].map((p) => ({ p, e: fs.find((f) => f.p === p)?.e ?? 0 }));
  return [...base, ...fs.filter((f) => f.p > 7)];
};
/** Every exponent even: n is a square (PURE). */
export const allEven = (n) => powersOf(primeFactors(n)).every((f) => f.e % 2 === 0);

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const RED = '#e0405e';
const GOLD = '#d9a520';
const t = (n) => texN(n);
/** A button drawn in the scene: `press` is its data-press. */
const buttonSvg = (x, y, w, label, press) =>
  `<g data-press="${press}" style="cursor:pointer"><rect x="${x}" y="${y}" width="${w}" height="38" rx="19" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(x + w / 2, y + 25, label, { size: 16, cls: 'is-blue' })}</g>`;
/** A separator of the bench's shelf: a cardboard insert with its number, pressed onto the lot. */
const sepChip = (x, y, p, cls = '') =>
  `<g class="hh-sep ${cls}" data-press="sep:${p}" style="cursor:pointer"><rect class="hh-sep__box" x="${x}" y="${y}" width="50" height="44" rx="9"${cls === 'is-miss' ? ` style="stroke:${RED};stroke-width:3.5"` : ''}/><text x="${x + 25}" y="${y + 31}" text-anchor="middle" style="font-size:${p > 99 ? 17 : 22}px">${p}</text></g>`;

const SHELF31 = primesTo(31);
const LOTBOX = { x: 14, y: 72, w: 440, h: 252 };

function decomposeBench({ first = 60 } = {}) {
  const n0 = clamp(first, 2, 999);
  return {
    tag: 'Pose un séparateur sur le lot',
    first: { n: n0, used: [], miss: null, of: n0 },
    vars: [{ id: 'n', before: 'un lot de', after: 'pots', min: 2, max: 999, size: 3, hook: 'data-hh-lab-x' }],
    cases: [
      { label: 'un lot de 84', set: { n: 84, used: [], miss: null, of: 84 } },
      { label: 'un lot de 97', set: { n: 97, used: [], miss: null, of: 97 } },
      { label: 'le piège : $4 \\times 15$', set: { n: 60, used: [4], miss: null, of: 60 } },
    ],
    quests: [
      {
        ask: 'Décompose 60 jusqu’au dernier pot.',
        ok: (v) => v.n === 60 && lotLeft(v.n, v.used) === 1 && v.used.every(isPrime),
      },
      {
        ask: 'Trouve un lot qui demande deux fois le séparateur 7.',
        ok: (v) => lotLeft(v.n, v.used) === 1 && v.used.every(isPrime) && v.used.filter((p) => p === 7).length >= 2,
      },
    ],
    // a new lot typed: the table is cleared
    settle: (v) => (v.of === v.n ? {} : { used: [], miss: null, of: v.n }),
    view: VIEW,
    press: {
      sep: (v, arg) => {
        const p = Number(arg);
        const lot = lotLeft(v.n, v.used);
        if (lot === 1) return { miss: null };
        return lot % p === 0 ? { used: [...v.used, p], miss: null } : { miss: p };
      },
      again: () => ({ used: [], miss: null }),
    },
    draw: (v) => {
      const lot = lotLeft(v.n, v.used);
      const last = v.used.at(-1);
      const prev = last ? lot * last : null;
      const trap = v.used.some((p) => !isPrime(p));
      const big = lot > 31 && isPrime(lot) ? [lot] : [];
      const shelf = [...SHELF31, ...big];
      const chips = shelf.map((p, i) => sepChip(12 + i * 56, 8, p, v.miss === p ? 'is-miss' : '')).join('');
      // the table: a miss leaves pots over beside the parts; a sharing that works shows its parts, the new lot lit
      let table;
      if (v.miss && v.miss <= 13 && v.miss <= lot && lot <= 90) table = lotSvg(lot, { p: v.miss }, { box: LOTBOX });
      else if (last && last <= 13 && !v.miss) table = lotSvg(prev, { p: last }, { pick: true, box: LOTBOX });
      else table = lotSvg(lot, null, { box: LOTBOX });
      const missTag =
        v.miss && !(v.miss <= 13 && v.miss <= lot && lot <= 90)
          ? textSvg(
              LOTBOX.x + LOTBOX.w / 2,
              LOTBOX.y + LOTBOX.h + 22,
              `en ${v.miss} parts : il reste ${lot % v.miss} pots`,
              {
                size: 17,
                cls: 'is-no',
              },
            )
          : '';
      const labels = v.used
        .map((p, i) =>
          labelSvg(500 + (i % 4) * 56, 112 + Math.floor(i / 4) * 54, String(p), {
            r: 22,
            cls: isPrime(p) ? 'is-small' : 'is-small is-trap',
          }),
        )
        .join('');
      const q = v.miss ? Math.floor(lot / v.miss) : 0;
      const head = v.used.length
        ? `${t(v.n)} = ${productTex(v.used)}${lot > 1 ? ` \\times ${t(lot)}` : ''}`
        : `${t(v.n)}`;
      const lower = !trap && last && prev ? SHELF31.find((p) => p < last && prev % p === 0) : null;
      const say = [];
      if (v.miss)
        say.push(
          `${txtN(lot)} pots en ${v.miss} parts : il en reste ${lot % v.miss}. ${v.miss} ne divise pas ${txtN(lot)}.`,
        );
      else if (lot === 1 && !trap)
        say.push(
          `Il reste 1 pot : les étiquettes ${v.used.join(', ')} sont des nombres premiers, c’est la décomposition.`,
        );
      else if (last)
        say.push(
          `${txtN(prev)} pots en ${last} parts égales de ${txtN(lot)} : une part reste sur la table, l’étiquette ${last} va sur le rail.`,
        );
      else say.push('Pose un séparateur sur le lot : 2, puis 3, 5, 7… dans l’ordre.');
      if (trap)
        say.push(
          `Le piège : $${head}$ est un produit, pas une décomposition, car ${[...new Set(v.used.filter((p) => !isPrime(p)))].join(' et ')}${lot > 1 && !isPrime(lot) ? ` et ${txtN(lot)}` : ''} ne sont pas premiers.`,
        );
      else if (lower) say.push(`${lower} divisait encore ${txtN(prev)} : dans l’ordre, on l’essaie avant ${last}.`);
      else if (v.used.length === 0 && isPrime(v.n) && !v.miss)
        say.push(`${txtN(v.n)} : aucun séparateur plus petit ne tombera juste.`);
      return {
        formula: `$${v.miss && !v.used.length ? '' : head}${v.miss ? `${v.used.length ? ' \\qquad ' : ''}${t(lot)} = ${v.miss} \\times ${q} + ${lot % v.miss}` : ''}$`,
        tone: '',
        svg: `${chips}${table}${missTag}
          ${textSvg(590, 82, 'Les étiquettes', { size: 16, cls: 'is-soft' })}${labels}
          ${v.used.length ? '' : `<rect x="480" y="92" width="220" height="44" rx="10" fill="none" stroke="#c9d6f5" stroke-width="2" stroke-dasharray="6 5"/>`}
          ${textSvg(590, 286, lot === 1 ? 'il reste 1 pot' : `sur la table : ${txtN(lot)} pots`, { size: 17, cls: lot === 1 ? 'is-ok' : '' })}
          ${buttonSvg(510, 304, 160, 'remettre le lot', 'again')}`,
        lines: say,
      };
    },
  };
}

function powersBench({ first = 72 } = {}) {
  const BASE = 286; // the lowest label of a pile
  const STEP = 20; // one label more, one step higher
  const xs = (i) => 62 + i * 78;
  const topY = (e) => BASE - e * STEP - 22; // the grip, above the pile
  /** One label of a pile, seen from the side: a flat hexagon with its number. */
  const tile = (x, y, p, dashed = false) =>
    `<g class="hh-label"><polygon points="${x - 24},${y} ${x - 16},${y - 9} ${x + 16},${y - 9} ${x + 24},${y} ${x + 16},${y + 9} ${x - 16},${y + 9}"${dashed ? ' style="fill:none;stroke:#9fb5ef;stroke-dasharray:5 4"' : ''}/>${dashed ? '' : `<text x="${x}" y="${y + 5}" text-anchor="middle" style="font-size:${p > 99 ? 13 : 15}px">${p}</text>`}</g>`;
  return {
    tag: 'Monte une pile d’étiquettes',
    first: { n: first, trap: false },
    vars: [{ id: 'n', before: 'un lot de', after: 'pots', min: 2, max: 9999, size: 4, hook: 'data-hh-lab-x' }],
    cases: [
      { label: 'un lot de 3 136', set: { n: 3136, trap: false } },
      { label: 'un lot de 97', set: { n: 97, trap: false } },
      { label: 'le piège : $2^3 = 2 \\times 3$ ?', set: { n: 72, trap: true } },
    ],
    quests: [
      { ask: 'Empile les étiquettes d’un lot de 200 pots.', ok: (v) => v.n === 200 },
      {
        ask: 'Fabrique un lot de plus de 1 000 pots dont tous les exposants sont pairs.',
        ok: (v) => v.n > 1000 && allEven(v.n),
      },
    ],
    settle: (v) => ({ trap: v.trap && v.n === 72 }),
    view: VIEW,
    drag: {
      e: ([, y], v, v0, arg) => {
        const p = Number(arg);
        const e0 = pilesOf(v0.n).find((f) => f.p === p)?.e ?? 0;
        const rest = v0.n / p ** e0;
        const most = Math.floor(Math.log(9999 / rest) / Math.log(p) + 1e-9);
        const e = clamp(Math.round((BASE - 22 - y) / STEP), rest === 1 ? 1 : 0, Math.min(most, 12));
        return { n: rest * p ** e, trap: false };
      },
    },
    draw: (v) => {
      const piles = pilesOf(v.n);
      const fs = primeFactors(v.n);
      const pw = powersOf(fs);
      const pileSvg = ({ p, e }, i) => {
        const x = xs(i);
        const pile = e
          ? Array.from({ length: e }, (_, k) => tile(x, BASE - k * STEP, p)).join('')
          : tile(x, BASE, p, true);
        const pow =
          e > 1
            ? `<text x="${x}" y="${BASE + 40}" font-size="18" font-weight="800" text-anchor="middle" class="kb-t">${p}<tspan dy="-8" font-size="13">${e}</tspan></text>`
            : textSvg(x, BASE + 40, e ? p : 'aucune', { size: e ? 18 : 14, cls: e ? '' : 'is-soft' });
        return `${pile}${pow}${e > 1 ? textSvg(x, BASE + 62, `= ${txtN(p ** e)}`, { size: 15, cls: 'is-soft' }) : ''}${gripSvg(`e:${p}`, x, topY(e), 'y')}`;
      };
      const trapNote = v.trap
        ? textSvg(xs(0) - 30, topY(3) - 34, '2 × 3 = 6 ? non : 2 × 2 × 2 = 8', {
            size: 16,
            anchor: 'start',
            cls: 'is-no',
          })
        : '';
      const square = v.n > 1 && allEven(v.n) ? Math.round(Math.sqrt(v.n)) : null;
      const e2 = pw.reduce((a, f) => (f.e > a.e ? f : a), pw[0]);
      return {
        formula: fs.length === 1 ? `$${t(v.n)} = ${t(v.n)}$` : `$${t(v.n)} = ${productTex(fs)} = ${powTex(pw)}$`,
        tone: '',
        svg: `${piles.map(pileSvg).join('')}${trapNote}
          ${cartonSvg(610, 112, 180, 104, `${txtN(v.n)} pots`, 'is-pick')}
          ${textSvg(610, 200, `${fs.length} étiquette${fs.length > 1 ? 's' : ''}`, { size: 16 })}
          ${textSvg(610, 226, `${pw.length} pile${pw.length > 1 ? 's' : ''}`, { size: 16, cls: 'is-soft' })}
          ${square ? textSvg(610, 270, `${txtN(square)} × ${txtN(square)}`, { size: 18, cls: 'is-ok' }) : ''}`,
        lines: [
          fs.length === 1
            ? `${txtN(v.n)} est premier : une seule étiquette, sans exposant écrit.`
            : `L’exposant compte les étiquettes d’une pile : ${e2.p} revient ${e2.e} fois, $${e2.p}^{${e2.e}} = ${t(e2.p ** e2.e)}$.`,
          v.trap
            ? 'Le piège : $2^3$ n’est pas $2 \\times 3 = 6$, la pile compte trois étiquettes 2 : $2 \\times 2 \\times 2 = 8$.'
            : square
              ? `Tous les exposants sont pairs : ${txtN(v.n)} est un carré, $${t(square)} \\times ${t(square)}$.`
              : 'Une pile vide n’est pas écrite ; une étiquette seule n’a pas d’exposant écrit.',
        ],
      };
    },
  };
}

function stopBench({ first = 97 } = {}) {
  const [X0, Y0] = [24, 66];
  const [TX, TY, RH] = [430, 62, 30];
  return {
    tag: 'Range le lot en rangées pleines',
    first: { n: first, tried: [], at: null, trap: false, of: first },
    vars: [{ id: 'n', before: 'un lot de', after: 'pots', min: 2, max: 400, size: 3, hook: 'data-hh-lab-x' }],
    cases: [
      { label: 'un lot de 221', set: { n: 221, tried: [], at: null, trap: false, of: 221 } },
      { label: 'un lot de 143', set: { n: 143, tried: [], at: null, trap: false, of: 143 } },
      { label: 'le piège : s’arrêter après 7', set: { n: 221, tried: [2, 3, 5, 7], at: 7, trap: true, of: 221 } },
    ],
    quests: [
      { ask: 'Montre que 91 n’est pas premier.', ok: (v) => v.n === 91 && v.tried.includes(7) },
      {
        ask: 'Prouve qu’un lot de 150 à 200 pots est premier.',
        ok: (v) =>
          v.n >= 150 &&
          v.n <= 200 &&
          isPrime(v.n) &&
          triesOf(v.n)
            .slice(0, -1)
            .every((p) => v.tried.includes(p)),
      },
    ],
    settle: (v) => (v.of === v.n ? {} : { tried: [], at: null, trap: false, of: v.n }),
    view: VIEW,
    press: {
      try: (v, arg) => {
        const p = Number(arg);
        const s = stopOf(v.n);
        return { at: p, trap: false, tried: p < s && !v.tried.includes(p) ? [...v.tried, p] : v.tried };
      },
    },
    draw: (v) => {
      const rows = triesOf(v.n);
      const s = rows.at(-1);
      const before = rows.slice(0, -1);
      const div = before.find((p) => v.tried.includes(p) && v.n % p === 0);
      const allTried = before.every((p) => v.tried.includes(p));
      // the lot in p full rows, the pots left over in an extra column, the p × p square on the same unit
      let lot;
      if (v.at) {
        const p = v.at;
        const q = Math.floor(v.n / p);
        const r = v.n % p;
        const u = Math.min(24, 372 / Math.max(q + (r ? 1 : 0), p), 246 / p);
        const cells =
          u >= 7
            ? Array.from({ length: v.n }, (_, k) => {
                const [c, row] = k < p * q ? [Math.floor(k / p), k % p] : [q, k - p * q];
                return `<rect x="${(X0 + c * u + 1).toFixed(1)}" y="${(Y0 + row * u + 1).toFixed(1)}" width="${(u - 2).toFixed(1)}" height="${(u - 2).toFixed(1)}" rx="${(u / 4).toFixed(1)}" fill="${k < p * q ? '#f7d774' : '#ffd9df'}" stroke="${k < p * q ? BLUE : RED}" stroke-width="1.2"/>`;
              }).join('')
            : `<rect x="${X0}" y="${Y0}" width="${(q * u).toFixed(1)}" height="${(p * u).toFixed(1)}" fill="#f7d774" stroke="${BLUE}" stroke-width="2"/>${r ? `<rect x="${(X0 + q * u).toFixed(1)}" y="${Y0}" width="${u.toFixed(1)}" height="${(r * u).toFixed(1)}" fill="#ffd9df" stroke="${RED}" stroke-width="1.5"/>` : ''}`;
        lot = `${cells}<rect x="${X0}" y="${Y0}" width="${(p * u).toFixed(1)}" height="${(p * u).toFixed(1)}" fill="none" stroke="${GOLD}" stroke-width="3" stroke-dasharray="8 5"/>
          ${textSvg(X0, Y0 - 12, `${p} rangées de ${q}${r ? `, reste ${r}` : ''}`, { size: 16, anchor: 'start', cls: r ? 'is-no' : 'is-ok' })}
          ${textSvg(X0 + p * u + 6, Y0 + p * u + 18, `carré ${p} × ${p}`, { size: 14, anchor: p * u > 300 ? 'end' : 'start', cls: 'is-soft' })}`;
      } else
        lot = `${cartonSvg(200, 190, 230, 140, `${txtN(v.n)} pots`, 'is-pick')}${textSvg(200, 300, 'choisis un nombre de rangées →', { size: 16, cls: 'is-soft' })}`;
      const table = rows
        .map((p, i) => {
          const y = TY + 34 + i * RH;
          const stop = p === s;
          const seen = v.tried.includes(p);
          const rest = v.n % p;
          const cls = stop ? 'is-no' : seen ? (rest ? '' : 'is-ok') : 'is-soft';
          return `<g data-press="try:${p}" style="cursor:pointer"><rect x="${TX}" y="${y - 21}" width="280" height="${RH - 2}" rx="6" fill="${v.at === p ? '#e8efff' : stop ? '#fdecef' : '#fff'}" stroke="${v.at === p ? BLUE : '#dfe6f5'}" stroke-width="${v.at === p ? 2.5 : 1.5}"/>
            ${textSvg(TX + 34, y, p, { size: 17 })}${textSvg(TX + 124, y, `${p * p}${stop ? ` > ${txtN(v.n)}` : ''}`, { size: 16, cls: stop ? 'is-no' : 'is-soft' })}
            ${textSvg(TX + 232, y, stop ? 'stop' : seen ? rest : '…', { size: 17, cls })}</g>`;
        })
        .join('');
      const head = `${textSvg(TX + 34, TY, 'rangées', { size: 14, cls: 'is-soft' })}${textSvg(TX + 124, TY, 'carré', { size: 14, cls: 'is-soft' })}${textSvg(TX + 232, TY, 'reste', { size: 14, cls: 'is-soft' })}`;
      const say = [];
      if (v.at) {
        const q = Math.floor(v.n / v.at);
        const r = v.n % v.at;
        if (v.at === s)
          say.push(`Avec ${s} rangées, il y aurait moins de ${s} colonnes : ce rectangle, couché, est déjà essayé.`);
        else
          say.push(
            r
              ? `${v.at} rangées de ${q} pots, il en reste ${r} : ${v.at} ne divise pas ${txtN(v.n)}.`
              : `${v.at} rangées de ${q} pots, sans reste : ${v.at} divise ${txtN(v.n)}.`,
          );
      } else say.push('Essaie les nombres premiers dans l’ordre : une ligne du tableau à la fois.');
      if (v.trap) say.push('Le piège : $13 \\times 13 = 169$ ne dépasse pas 221 : il fallait encore essayer 11 et 13.');
      else if (div) say.push(`$${t(v.n)} = ${div} \\times ${t(v.n / div)}$ : ${txtN(v.n)} n’est pas premier.`);
      else if (allTried)
        say.push(
          `$${s} \\times ${s} = ${t(s * s)}$ dépasse ${txtN(v.n)} : aucune rangée pleine, ${txtN(v.n)} est premier.`,
        );
      else
        say.push(
          `Encore à essayer : ${before.filter((p) => !v.tried.includes(p)).join(', ')} ; leur carré ne dépasse pas ${txtN(v.n)}.`,
        );
      return {
        formula: `$${v.at && v.at !== s ? `${t(v.n)} = ${v.at} \\times ${Math.floor(v.n / v.at)}${v.n % v.at ? ` + ${v.n % v.at}` : ''} \\qquad ` : ''}${s} \\times ${s} = ${t(s * s)} > ${t(v.n)}$`,
        tone: '',
        svg: `${lot}${head}${table}`,
        lines: say,
      };
    },
  };
}

function sheetBench({ first = 2431 } = {}) {
  const [TX, TY, RH, SHOW] = [24, 52, 30, 9];
  const mOf = (v) => v.n / prod(v.found);
  /** The rows he may read: up to the first 0, or to the stop. */
  const limitOf = (v) => {
    const m = mOf(v);
    const rows = triesOf(m);
    const z = rows.slice(0, -1).findIndex((p) => m % p === 0);
    return z < 0 ? rows.length - 1 : z;
  };
  const topOf = (v) => clamp(v.cur - 4, 0, Math.max(0, triesOf(mOf(v)).length - SHOW));
  const gripY = (v) => TY + 30 + (v.cur - topOf(v)) * RH - 6;
  return {
    tag: 'Descends la barre de lecture du tableur',
    first: { n: first, found: [], cur: 0, trap: false, of: first },
    vars: [
      { id: 'n', before: 'le nombre', after: '', min: LAB_RANGE[0], max: LAB_RANGE[1], size: 4, hook: 'data-hh-lab-x' },
    ],
    cases: [
      { label: '3 127', set: { n: 3127, found: [], cur: 0, trap: false, of: 3127 } },
      { label: 'le piège : s’arrêter au 47', set: { n: 3127, found: [], cur: 14, trap: true, of: 3127 } },
    ],
    quests: [
      {
        ask: 'Décompose 2 431 jusqu’au bout.',
        ok: (v) => v.n === 2431 && v.cur === triesOf(mOf(v)).length - 1,
      },
      {
        ask: 'Trouve un nombre de quatre chiffres dont le premier reste 0 est à la ligne du 31.',
        ok: (v) => v.n >= 1000 && v.found[0] === 31,
      },
    ],
    settle: (v) => {
      if (v.of !== v.n) return { found: [], cur: 0, trap: false, of: v.n };
      return { cur: clamp(v.cur, 0, limitOf(v)), trap: v.trap && v.n === 3127 && v.cur === 14 && !v.found.length };
    },
    view: VIEW,
    drag: {
      row: ([, y], v, v0) => ({ cur: clamp(v0.cur + Math.round((y - gripY(v0)) / RH), 0, limitOf(v0)), trap: false }),
    },
    press: {
      row: (v, arg) => ({ cur: clamp(Number(arg), 0, limitOf(v)), trap: false }),
      divide: (v) => {
        const m = mOf(v);
        const p = triesOf(m)[v.cur];
        if (m % p || p * p > m) return {};
        const found = [...v.found, p];
        return { found, cur: Math.max(0, triesOf(m / p).indexOf(p)), trap: false };
      },
    },
    draw: (v) => {
      const m = mOf(v);
      const rows = triesOf(m);
      const s = rows.at(-1);
      const top = topOf(v);
      const p = rows[v.cur];
      const zero = p !== s && m % p === 0;
      const done = p === s;
      const shown = rows.slice(top, top + SHOW);
      const table = shown
        .map((d, k) => {
          const i = top + k;
          const y = TY + 30 + k * RH;
          const stop = d === s;
          const seen = i <= v.cur;
          const cls = stop ? 'is-no' : seen ? (m % d ? '' : 'is-ok') : 'is-soft';
          return `<g data-press="row:${i}" style="cursor:pointer"><rect x="${TX}" y="${y - 21}" width="300" height="${RH - 2}" fill="${i === v.cur ? '#e8efff' : i % 2 ? '#f7f9fe' : '#fff'}" stroke="${i === v.cur ? BLUE : '#dfe6f5'}" stroke-width="${i === v.cur ? 2.5 : 1}"/>
            ${textSvg(TX + 60, y, d, { size: 17 })}${textSvg(TX + 210, y, stop ? `${d} × ${d} > ${txtN(m)}` : seen ? m % d : '…', { size: stop ? 14 : 17, cls })}</g>`;
        })
        .join('');
      const head = `<rect x="${TX}" y="${TY - 22}" width="300" height="30" fill="#eef2fb" stroke="#dfe6f5"/>${textSvg(TX + 60, TY - 1, 'Diviseur', { size: 15 })}${textSvg(TX + 210, TY - 1, `Reste de ${txtN(m)} ÷`, { size: 15 })}`;
      const more =
        top + SHOW < rows.length ? textSvg(TX + 150, TY + 30 + SHOW * RH - 10, '⋮', { size: 18, cls: 'is-soft' }) : '';
      const all = done ? [...v.found, m] : v.found;
      const labels = all
        .map((d, i) =>
          labelSvg(420 + (i % 5) * 56, 196 + Math.floor(i / 5) * 54, String(d), { r: 22, cls: 'is-small' }),
        )
        .join('');
      const N = t(v.n);
      // what he has written so far, then the division of the row he reads (at first, the division alone)
      const sofar = all.length ? `${N} = ${productTex(all)}${done ? '' : ` \\times ${t(m)}`}` : '';
      const row = done ? '' : `${t(m)} = ${p} \\times ${t(Math.floor(m / p))}${m % p ? ` + ${m % p}` : ''}`;
      return {
        formula: `$${[sofar, row].filter(Boolean).join(' \\qquad ')}$`,
        tone: '',
        svg: `${head}${table}${more}${gripSvg('row', TX + 330, gripY(v), 'y')}
          ${textSvg(530, 52, done ? 'décomposé' : 'le nombre lu', { size: 15, cls: 'is-soft' })}
          ${textSvg(530, 92, txtN(m), { size: 34, cls: done ? 'is-ok' : '' })}
          ${textSvg(530, 126, `stop à la ligne du ${s} : ${s} × ${s} = ${txtN(s * s)}`, { size: 15, cls: 'is-soft' })}
          ${textSvg(530, 164, 'Les facteurs trouvés', { size: 15, cls: 'is-soft' })}${labels}
          ${zero ? buttonSvg(420, 316, 260, `diviser par ${p} ▶`, 'divide') : ''}`,
        lines: [
          v.trap
            ? `Le piège : $53 \\times 53 = 2\\,809$ ne dépasse pas 3 127 : il fallait lire jusqu’à la ligne du 53.`
            : done
              ? `${labLines({ kind: 'sheet' }, m)[0]} La décomposition est finie.`
              : zero
                ? `Reste 0 à la ligne du ${p} : ${p} divise ${txtN(m)}. Je divise, puis je recommence avec ${txtN(m / p)}.`
                : `À la ligne du ${p}, le reste est ${m % p} : ${p} ne divise pas ${txtN(m)}. Je lis la ligne suivante.`,
          v.found.length && !v.trap ? `Déjà trouvés : ${v.found.join(', ')}.` : '',
        ].filter(Boolean),
      };
    },
  };
}

/** French typography outside the formulas: a no-break space before « : ; ! ? » and inside « » (PURE). */
const nb = (s) =>
  typeof s === 'string'
    ? s
        .split(/(\$[^$]*\$)/)
        .map((p, i) => (i % 2 ? p : p.replace(/ ([:;!?»])/g, ' $1').replace(/« /g, '« ')))
        .join('')
    : s;
/** A bench whose every sentence (tag, cases, challenges, fields, lines) is written with French typography (PURE). */
const french = (spec) => ({
  ...spec,
  tag: nb(spec.tag),
  cases: spec.cases?.map((c) => ({ ...c, label: nb(c.label) })),
  quests: spec.quests?.map((q) => ({ ...q, ask: nb(q.ask) })),
  vars: spec.vars?.map((f) => ({
    ...f,
    before: nb(f.before),
    after: typeof f.after === 'function' ? (v) => nb(f.after(v)) : nb(f.after),
  })),
  draw: (v) => {
    const d = spec.draw(v);
    return { ...d, lines: d.lines?.map(nb) };
  },
});

const BENCHES = { decompose: decomposeBench, powers: powersBench, stop: stopBench, sheet: sheetBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = (lab = {}) =>
  french({ prefix: 'hh', kind: lab.kind ?? 'decompose', ...(BENCHES[lab.kind] ?? decomposeBench)(lab) });
/** kit2d's `spec.labOf`: the window's `lab: { kind, first }` mounted into the fiche's column. */
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
