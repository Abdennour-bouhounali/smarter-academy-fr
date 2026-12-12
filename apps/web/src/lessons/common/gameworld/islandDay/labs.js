/**
 * « Une journée sur l’île » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the story's own things moved by hand, his fractions typed as two whole numbers. The
 * window's `lab` carries its kind: 'planche' — two pieces of bread and a tool (the end of each piece is dragged; a tool
 * pressed plays); 'pont' — the car deck: the cars' lanes, the campers' rows of WHAT IS LEFT (the end of the cross lines
 * dragged over the cars or back); 'chaussee' — a tide card « height + rise × hours »: the rise dragged on the gauge, the
 * order of the calculation pressed (the priorities, or left to right). A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { F, add, div, eq, fx, mul, sub } from './field';

const VIEW = [720, 410];
const BLUE = '#3b6cf6';
const fr = (f) =>
  f[1] === 1 ? `${f[0] < 0 ? '−' : ''}${Math.abs(f[0])}` : `${f[0] < 0 ? '−' : ''}${Math.abs(f[0])}/${f[1]}`;
const val = ([n, d]) => n / d;
const frac = (v, n, d) => F(v[n], v[d]);

// ───────────────────────── la planche ─────────────────────────

const TOOL_NAMES = { pince: 'la pince', couteau: 'le couteau', peigne: 'le peigne', gabarit: 'le gabarit' };
/** What a tool does with the pieces A and B (PURE): the value, a count or a length, its calculation. */
export function planchePlays(tool, a, b) {
  if (tool === 'pince') return { value: add(a, b), count: false, tex: `${fx(a)} + ${fx(b)}` };
  if (tool === 'couteau') return { value: sub(a, b), count: false, tex: `${fx(a)} - ${fx(b)}` };
  if (tool === 'peigne') return { value: mul(b, a), count: false, tex: `${fx(b)} \\times ${fx(a)}` };
  return { value: div(a, b), count: true, tex: `${fx(a)} \\div ${fx(b)}` };
}

function plancheBench([an, ad], [bn, bd]) {
  const X0 = 40;
  const PX = 150; // a baguette
  const first = { an, ad, bn, bd, tool: 'pince' };
  const moved = (v) => v.an !== an || v.ad !== ad || v.bn !== bn || v.bd !== bd;
  const piece = (f, y, label, cls = '#f1c27d') => {
    const w = Math.max(0, val(f) * PX);
    return `<rect x="${X0}" y="${y}" width="${w}" height="40" rx="12" fill="${cls}" stroke="#b07a33" stroke-width="2"/>${textSvg(X0 + w + 12, y + 27, `${label} ${fr(f)}`, { anchor: 'start', size: 17 })}`;
  };
  return {
    tag: 'Tire le bout du pain, puis choisis un outil',
    first,
    vars: [
      { id: 'an', before: 'A =', min: 1, max: (v) => 2 * v.ad, size: 2 },
      { id: 'ad', before: '/', min: 1, max: 12, size: 2 },
      { id: 'bn', before: 'B =', min: 1, max: (v) => 2 * v.bd, size: 2 },
      { id: 'bd', before: '/', min: 1, max: 12, size: 2 },
    ],
    cases: [
      { label: 'Malo et Chloé', set: { an: 5, ad: 6, bn: 2, bd: 3, tool: 'pince' } },
      { label: 'Les 5/6 du morceau', set: { an: 6, ad: 5, bn: 5, bd: 6, tool: 'peigne' } },
      { label: 'Le piège : 2/3 mesurent 1/3', set: { an: 1, ad: 3, bn: 2, bd: 3, tool: 'gabarit' } },
    ],
    quests: [
      {
        ask: 'Avec la pince, fais exactement une baguette.',
        ok: (v) => moved(v) && v.tool === 'pince' && eq(add(frac(v, 'an', 'ad'), frac(v, 'bn', 'bd')), F(1)),
      },
      {
        ask: 'Avec le gabarit, fais exactement 3 sandwichs.',
        ok: (v) => moved(v) && v.tool === 'gabarit' && eq(div(frac(v, 'an', 'ad'), frac(v, 'bn', 'bd')), F(3)),
      },
    ],
    settle: (v) => ({ an: clamp(v.an, 1, 2 * v.ad), bn: clamp(v.bn, 1, 2 * v.bd) }),
    view: VIEW,
    drag: {
      a: ([x], v) => ({ an: clamp(Math.round(((x - X0) / PX) * v.ad), 1, 2 * v.ad) }),
      b: ([x], v) => ({ bn: clamp(Math.round(((x - X0) / PX) * v.bd), 1, 2 * v.bd) }),
    },
    press: { tool: (v, t) => ({ tool: t }) },
    draw: (v) => {
      const a = frac(v, 'an', 'ad');
      const b = frac(v, 'bn', 'bd');
      const p = planchePlays(v.tool, a, b);
      let ruler = `<rect x="${X0 - 6}" y="250" width="${4 * PX + 12}" height="44" rx="8" fill="#fff" stroke="#c9d3ea"/>`;
      for (let k = 0; k <= 4; k += 1)
        ruler += `<path d="M${X0 + k * PX} 250v22" stroke="${BLUE}" stroke-width="3"/>${textSvg(X0 + k * PX, 289, String(k), { size: 15 })}`;
      let result = '';
      if (p.count) {
        const step = val(b) * PX;
        const k = Math.floor(val(p.value) + 1e-9);
        result += `<rect x="${X0}" y="194" width="${val(a) * PX}" height="40" rx="12" fill="#f6e3c4"/>`;
        if (step >= 6)
          for (let i = 0; i < k; i += 1)
            result += `<rect x="${X0 + i * step + 2}" y="198" width="${step - 4}" height="32" rx="8" fill="#ffe7a8" stroke="${BLUE}" stroke-width="2"/>`;
        result += textSvg(X0 + Math.min(4, val(a)) * PX + 12, 222, `${fr(p.value)} fois`, {
          anchor: 'start',
          size: 17,
          cls: 'is-blue',
        });
      } else if (val(p.value) > 0) result += piece(p.value, 194, '=', '#ffd98a');
      else
        result += textSvg(
          X0,
          222,
          val(p.value) === 0 ? 'Il ne reste rien.' : 'On ne peut pas enlever plus que le morceau.',
          { anchor: 'start', size: 17, cls: 'is-no' },
        );
      const tools = Object.keys(TOOL_NAMES)
        .map(
          (t, i) =>
            `<g data-press="tool:${t}" transform="translate(${X0 + i * 165} 322)"><rect width="150" height="44" rx="12" fill="${t === v.tool ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="2"/>${textSvg(75, 28, TOOL_NAMES[t], { size: 16, cls: t === v.tool ? 'is-white' : 'is-blue' })}</g>`,
        )
        .join('');
      return {
        formula: `$${p.tex} = ${fx(p.value)}$`,
        svg: `${piece(a, 40, 'A')}${gripSvg('a', X0 + val(a) * PX, 60)}${piece(b, 112, 'B', '#f6d199')}${gripSvg('b', X0 + val(b) * PX, 132)}${result}${ruler}${tools}`,
        lines: [
          {
            pince: '« En tout » : la pince met les deux morceaux bout à bout.',
            couteau: '« Il reste » : le couteau enlève la longueur B.',
            peigne: '« Les … de » : le peigne prend la partie B du morceau A.',
            gabarit: '« Combien de fois » : le gabarit compte combien de fois B tient dans A.',
          }[v.tool],
        ],
      };
    },
  };
}

// ───────────────────────── le pont ─────────────────────────

/** The shares of the deck (PURE): cars a/b, campers c/d of what is left, the free part. */
export function pontShares(first, then) {
  const left = sub(F(1), first);
  const campers = mul(then, left);
  return { left, campers, free: sub(left, campers) };
}

function pontBench([fn, fd], [tn, td]) {
  const D = { x: 40, y: 60, w: 520, h: 280 };
  const first = { fn, fd, tn, td, over: 0 };
  const moved = (v) => v.fn !== fn || v.fd !== fd || v.tn !== tn || v.td !== td;
  return {
    tag: 'Change les parts, tire le bout des traits',
    first,
    vars: [
      { id: 'fn', before: 'voitures', min: 1, max: (v) => v.fd - 1, size: 1 },
      { id: 'fd', before: '/', min: 2, max: 8, size: 1 },
      { id: 'tn', before: 'puis camping-cars', min: 1, max: (v) => v.td, size: 1 },
      { id: 'td', before: '/', min: 2, max: 8, size: 1, after: 'du reste' },
    ],
    cases: [
      { label: '1/3 puis 2/5', set: { fn: 1, fd: 3, tn: 2, td: 5, over: 0 } },
      { label: 'Le piège : la moitié, puis la moitié', set: { fn: 1, fd: 2, tn: 1, td: 2, over: 0 } },
      { label: 'Le pont de Théo', set: { fn: 1, fd: 5, tn: 3, td: 4, over: 0 } },
    ],
    quests: [
      {
        ask: 'Trouve un chargement qui laisse 1/4 du pont libre.',
        ok: (v) => moved(v) && eq(pontShares(F(v.fn, v.fd), F(v.tn, v.td)).free, F(1, 4)),
      },
      { ask: 'Remplis tout le pont.', ok: (v) => moved(v) && v.tn === v.td },
    ],
    settle: (v) => ({ fn: clamp(v.fn, 1, v.fd - 1), tn: clamp(v.tn, 1, v.td) }),
    view: VIEW,
    drag: { end: ([, y]) => ({ over: y < D.y + 40 ? 1 : 0 }) },
    press: { over: (v) => ({ over: v.over ? 0 : 1 }) },
    draw: (v) => {
      const s = pontShares(F(v.fn, v.fd), F(v.tn, v.td));
      const lh = D.h / v.fd;
      const cw = D.w / v.td;
      let svg = `<rect x="${D.x}" y="${D.y}" width="${D.w}" height="${D.h}" rx="6" fill="#e9edf5" stroke="#9aa6c2" stroke-width="2"/>`;
      for (let l = 0; l < v.fd; l += 1)
        for (let r = 0; r < v.td; r += 1) {
          const car = l < v.fn;
          const camp = r < v.tn && (!car || v.over);
          const fill = car && camp ? '#f6b2a8' : camp ? '#ffd98a' : car ? '#bcd0fb' : '#fff';
          svg += `<rect x="${D.x + r * cw + 2}" y="${D.y + l * lh + 2}" width="${cw - 4}" height="${lh - 4}" rx="4" fill="${fill}"/>`;
        }
      for (let l = 1; l < v.fd; l += 1)
        svg += `<path d="M${D.x} ${D.y + l * lh}h${D.w}" stroke="${BLUE}" stroke-width="2"/>`;
      const top = v.over ? D.y : D.y + v.fn * lh;
      for (let r = 1; r < v.td; r += 1)
        svg += `<path d="M${D.x + r * cw} ${top}V${D.y + D.h}" stroke="${BLUE}" stroke-width="2" stroke-dasharray="7 5"/>`;
      svg += gripSvg('end', D.x + cw / 2, top, 'y');
      svg += textSvg(D.x + D.w + 20, D.y + 30, 'Voitures', { anchor: 'start', size: 16 });
      svg += textSvg(D.x + D.w + 20, D.y + 52, fr(F(v.fn, v.fd)), { anchor: 'start', size: 18, cls: 'is-blue' });
      svg += textSvg(D.x + D.w + 20, D.y + 100, 'Camping-cars', { anchor: 'start', size: 16 });
      svg += textSvg(D.x + D.w + 20, D.y + 122, v.over ? '—' : fr(s.campers), {
        anchor: 'start',
        size: 18,
        cls: 'is-blue',
      });
      svg += textSvg(D.x + D.w + 20, D.y + 170, 'Libre', { anchor: 'start', size: 16 });
      svg += textSvg(D.x + D.w + 20, D.y + 192, v.over ? '—' : fr(s.free), {
        anchor: 'start',
        size: 18,
        cls: 'is-blue',
      });
      svg += `<g data-press="over" transform="translate(${D.x} ${D.y + D.h + 16})"><rect width="300" height="40" rx="12" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${textSvg(150, 26, v.over ? 'Traits sur tout le pont' : 'Traits sur ce qui reste', { size: 16, cls: 'is-blue' })}</g>`;
      return {
        formula: `$${fx(F(v.tn, v.td))} \\times \\left(1 - ${fx(F(v.fn, v.fd))}\\right) = ${fx(s.campers)}$`,
        tone: v.over ? 'no' : '',
        svg,
        lines: v.over
          ? ['Les traits passent sur les voitures : les camping-cars rouleraient sur elles.']
          : [
              `Les camping-cars prennent ${fr(F(v.tn, v.td))} de ce qui reste, soit ${fr(s.campers)} du pont ; ${fr(s.free)} reste libre.`,
            ],
      };
    },
  };
}

// ───────────────────────── la chaussée ─────────────────────────

/** A tide card « height + rise × hours » (PURE): its value in the order of the priorities, or left to right. */
export function tideOf(h, r, t, order = 'prio') {
  return order === 'prio' ? add(h, mul(r, t)) : mul(add(h, r), t);
}

function chausseeBench(card) {
  const [h0, , r0, , t0] = card;
  const Z = 210; // the y of 0 (the road)
  const PXM = 90; // a metre
  const yOf = (f) => Z - val(f) * PXM;
  const first = { hn: h0[0], hd: h0[1], rn: r0[0], rd: r0[1], tn: t0[0], td: t0[1], order: 'prio' };
  const moved = (v) => ['hn', 'hd', 'rn', 'rd', 'tn', 'td'].some((k) => v[k] !== first[k]);
  return {
    tag: 'Tire la montée de la mer, change l’ordre du calcul',
    first,
    vars: [
      { id: 'hn', before: 'hauteur', min: -12, max: 12, size: 2 },
      { id: 'hd', before: '/', min: 1, max: 12, size: 2 },
      { id: 'rn', before: 'montée par heure', min: 0, max: 12, size: 2 },
      { id: 'rd', before: '/', min: 1, max: 12, size: 2 },
      { id: 'tn', before: 'pendant', min: 1, max: 12, size: 2 },
      { id: 'td', before: '/', min: 1, max: 12, size: 2, after: 'h' },
    ],
    cases: [
      { label: 'La première marée', set: { ...first } },
      { label: 'Le piège : de gauche à droite', set: { ...first, order: 'left' } },
      { label: 'Une heure de marée', set: { hn: -1, hd: 2, rn: 3, rd: 4, tn: 1, td: 1, order: 'prio' } },
    ],
    quests: [
      {
        ask: 'Fais finir la mer juste au niveau de la route.',
        ok: (v) => moved(v) && val(tideOf(F(v.hn, v.hd), F(v.rn, v.rd), F(v.tn, v.td), v.order)) === 0,
      },
      {
        ask: 'Trouve une marée qui recouvre la route.',
        ok: (v) => moved(v) && val(tideOf(F(v.hn, v.hd), F(v.rn, v.rd), F(v.tn, v.td), v.order)) > 0,
      },
    ],
    settle: (v) => ({ hn: clamp(v.hn, -2 * v.hd, 2 * v.hd), rn: clamp(v.rn, 0, 2 * v.rd) }),
    view: VIEW,
    drag: { rise: ([, y], v) => ({ rn: clamp(Math.round(((Z - y) / PXM - val(F(v.hn, v.hd))) * v.rd), 0, 2 * v.rd) }) },
    press: { order: (v, o) => ({ order: o }) },
    draw: (v) => {
      const h = F(v.hn, v.hd);
      const r = F(v.rn, v.rd);
      const t = F(v.tn, v.td);
      const end = tideOf(h, r, t, v.order);
      const seaY = clamp(yOf(end), 20, 360);
      let gauge = `<rect x="30" y="20" width="44" height="340" rx="8" fill="#fff" stroke="#c9d3ea"/>`;
      for (let m = -1; m <= 2; m += 1)
        gauge += `<path d="M50 ${yOf(F(m))}h24" stroke="${BLUE}" stroke-width="3"/>${textSvg(42, yOf(F(m)) + 6, m < 0 ? `−${-m}` : String(m), { size: 17 })}`;
      const card =
        v.order === 'prio'
          ? `${fx(h)} + ${fx(r)} \\times ${fx(t)}`
          : `\\left(${fx(h)} + ${fx(r)}\\right) \\times ${fx(t)}`;
      return {
        formula: `$${card} = ${fx(end)}$`,
        tone: v.order === 'left' ? 'no' : '',
        svg: `<rect x="80" y="${seaY}" width="620" height="${Math.max(0, 400 - seaY)}" fill="#bfe0f5" opacity="0.8"/><path d="M80 ${seaY}h620" stroke="${BLUE}" stroke-width="3"/>
          <rect x="80" y="${Z}" width="400" height="12" rx="4" fill="#d9cdb4"/>${gauge}
          <path d="M120 ${yOf(h)}h40" stroke="#d2453a" stroke-width="3"/>${textSvg(166, yOf(h) + 6, `départ ${fr(h)} m`, { anchor: 'start', size: 17 })}
          <path d="M140 ${yOf(h)}V${yOf(add(h, r))}" stroke="${BLUE}" stroke-width="4"/>${gripSvg('rise', 140, yOf(add(h, r)), 'y')}
          ${textSvg(500, 60, `fin : ${fr(end)} m`, { anchor: 'start', size: 18, cls: val(end) > 0 ? 'is-no' : 'is-ok' })}
          <g data-press="order:prio" transform="translate(470 290)"><rect width="230" height="40" rx="12" fill="${v.order === 'prio' ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="2"/>${textSvg(115, 26, 'Les priorités', { size: 17, cls: v.order === 'prio' ? 'is-white' : 'is-blue' })}</g>
          <g data-press="order:left" transform="translate(470 340)"><rect width="230" height="40" rx="12" fill="${v.order === 'left' ? BLUE : '#fff'}" stroke="${BLUE}" stroke-width="2"/>${textSvg(115, 26, 'De gauche à droite', { size: 17, cls: v.order === 'left' ? 'is-white' : 'is-blue' })}</g>`,
        lines: [
          v.order === 'prio'
            ? `La montée d’abord : ${fr(r)} × ${fr(t)} = ${fr(mul(r, t))} m, puis la hauteur.`
            : 'De gauche à droite, on multiplie la hauteur de la mer par un temps : ce n’est plus une hauteur.',
          val(end) > 0 ? 'La mer recouvre la route.' : 'La mer est sous la route : on passe.',
        ],
      };
    },
  };
}

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export function benchOf(lab = {}) {
  const kind = lab.kind ?? 'planche';
  const spec =
    kind === 'pont'
      ? pontBench(lab.first ?? [1, 3], lab.then ?? [2, 5])
      : kind === 'chaussee'
        ? chausseeBench(lab.card ?? [[-5, 4], '+', [2, 3], '×', [3, 2]])
        : plancheBench(lab.a ?? [5, 6], lab.b ?? [2, 3]);
  return { prefix: 'iy', kind, ...spec };
}
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
