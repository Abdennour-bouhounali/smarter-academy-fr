/**
 * « Le festival de la BD » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the stand's own pieces, moved by hand — a carton holds x albums, blue arrives, red
 * leaves. 'oppose' — the return note beside the table, filled until the two leave nothing; 'parenthese' — the bag poured
 * on the stock, each of its terms turned over, the sign before it changed; 'facteur' — the factor slid from + to −, the
 * parenthesis copied that many times. A bench only shows: it never marks him.
 */
import { bench, clamp, gripSvg, textSvg } from '../kit2d/bench';
import { exprTex, exprText, fr, pieceSvg } from './field';

/** Terms one after the other as on paper, the zeros left out: [[7, 'x'], [4, ''], [-2, 'x']] → « 7x + 4 - 2x » (PURE). */
export function chainTex(terms) {
  const kept = terms.filter(([n]) => n);
  if (!kept.length) return '0';
  return kept
    .map(([n, unit], i) => {
      const size = Math.abs(n) === 1 && unit ? '' : Math.abs(n);
      return `${i ? (n < 0 ? ' - ' : ' + ') : n < 0 ? '-' : ''}${size}${unit}`;
    })
    .join('');
}
const inBrackets = (n) => (n < 0 ? `(${n})` : String(n));
/** An expression in its brackets; a bare 0 needs none. */
const enclosed = (e) => (e.a || e.b ? `(${exprTex(e)})` : '0');
/** k(ax + b) as on paper: « -(2x + 5) », « 3(2x - 5) », and with its × when one side is a bare number (PURE). */
export function productTex(k, e) {
  if (!e.a || !e.b || k === 0 || k === 1) {
    const inside = e.a && e.b ? `(${exprTex(e)})` : e.a < 0 ? `(${exprTex(e)})` : e.a ? exprTex(e) : inBrackets(e.b);
    return `${k} \\times ${inside}`;
  }
  return `${k === -1 ? '-' : k}(${exprTex(e)})`;
}

/**
 * What the lab writes for the number n (PURE). `o`: the other numbers of the line, the story's when left out —
 * 'oppose' { b } of A = nx + b; 'parenthese' { a, b, c } of ax + b − (cx + n); 'facteur' { a, b } of n(ax + b).
 */
export function labLines(n, kind, o = {}) {
  if (kind === 'parenthese') {
    const { a, b, c } = { a: 7, b: 4, c: 2, ...o };
    const opened = chainTex([
      [a, 'x'],
      [b, ''],
      [-c, 'x'],
      [-n, ''],
    ]);
    return [
      `$${exprTex({ a, b })} - (${exprTex({ a: c, b: n })}) = ${opened}$`,
      `$= ${exprTex({ a: a - c, b: b - n })}$`,
    ];
  }
  if (kind === 'facteur') {
    const { a, b } = { a: 2, b: -5, ...o };
    const ax = exprTex({ a, b: 0 });
    return [
      `$${n} \\times ${a < 0 ? `(${ax})` : ax} = ${exprTex({ a: n * a, b: 0 })}$ et $${n} \\times ${inBrackets(b)} = ${n * b || 0}$`,
      `$${productTex(n, { a, b })} = ${exprTex({ a: n * a, b: n * b || 0 })}$`,
    ];
  }
  const { b } = { b: 4, ...o };
  return [`$A = ${exprTex({ a: n, b })}$`, `$-A = ${exprTex({ a: -n, b: -b || 0 })}$`];
}

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const RED = '#e0405e';
const neg = (n) => -n || 0;
/** n pieces of a kind in a row from x, centred on y; `off(i)`: the pieces that have cancelled, faded. */
const row = (t, n, x, y, { step, k, off = () => false }) =>
  Array.from(
    { length: Math.abs(n) },
    (_, i) =>
      `<g opacity="${off(i) ? 0.28 : 1}">${pieceSvg({ t, s: Math.sign(n) }, x + (i + 0.5) * step, y, { k })}</g>`,
  ).join('');
const CAR = { step: 40, k: 0.8 };
const ALB = { step: 33, k: 0.95 };
/** A term in large, blue when it arrives, red when it leaves. */
const termSvg = (x, y, text, n, size = 24) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="900" text-anchor="middle" fill="${n < 0 ? RED : n > 0 ? '#2450c8' : '#5b6588'}">${text}</text>`;
/** « + 5 », « − 3 », « 0 »: a number that follows another term. */
const after = (n) => (n ? `${n < 0 ? '−' : '+'} ${Math.abs(n)}` : '0');

/** The table and the return note: each piece of the one meets a piece of the other; opposites leave together. */
function opposeBench() {
  const MAX = 9;
  const COLS = [
    { of: 'a', to: 'c', t: 'x', x: 14, w: 360, ...CAR },
    { of: 'b', to: 'd', t: '1', x: 410, w: 297, ...ALB },
  ];
  const RAIL = 318;
  const at = (c, n) => c.x + c.w / 2 + (n / MAX) * (c.w / 2 - 20);
  const num = (id, before, word) => ({ id, before, after: word, min: -MAX, max: MAX, size: 2 });
  const slide =
    (c) =>
    ([x]) => ({ [c.to]: clamp(Math.round(((x - c.x - c.w / 2) / (c.w / 2 - 20)) * MAX) || 0, -MAX, MAX) });
  return {
    tag: 'Remplis le bon de retour',
    first: { a: 3, b: 5, c: 1, d: 2 },
    vars: [
      { ...num('a', 'sur la table', 'cartons,'), hook: 'data-bd-lab-x' },
      num('b', '', 'albums'),
      num('c', 'sur le bon', 'cartons,'),
      num('d', '', 'albums'),
    ],
    cases: [
      { label: '$A = 4x - 7$', set: { a: 4, b: -7 } },
      { label: 'le piège : un seul signe changé', set: (v) => ({ c: neg(v.a), d: v.b }) },
    ],
    quests: [
      {
        ask: 'Remplis le bon pour que tout parte de la table.',
        ok: (v) => Boolean(v.a || v.b) && v.c === neg(v.a) && v.d === neg(v.b),
      },
      { ask: 'Trouve l’opposé de $4x - 7$.', ok: (v) => v.a === 4 && v.b === -7 && v.c === -4 && v.d === 7 },
    ],
    view: VIEW,
    drag: { c: slide(COLS[0]), d: slide(COLS[1]) },
    press: { turn: (v, id) => ({ [id]: neg(v[id]) }) },
    draw: (v) => {
      const left = { a: v.a + v.c, b: v.b + v.d };
      const empty = !left.a && !left.b;
      const col = (c, i) => {
        const [n, m] = [v[c.of], v[c.to]];
        const pairs = n * m < 0 ? Math.min(Math.abs(n), Math.abs(m)) : 0;
        const off = (j) => j < pairs;
        const word = (k) => (i ? after(k) : exprText({ a: k, b: 0 }));
        return `${Array.from({ length: pairs }, (_, j) => `<path d="M ${c.x + (j + 0.5) * c.step} 88 V 172" stroke="#14763f" stroke-width="2.5" stroke-dasharray="4 5"/>`).join('')}
          <g data-press="turn:${c.of}"><rect x="${c.x}" y="38" width="${c.w}" height="54" class="kb-hit"/>${row(c.t, n, c.x, 66, { ...c, off })}</g>
          <g data-press="turn:${c.to}"><rect x="${c.x}" y="168" width="${c.w}" height="54" class="kb-hit"/>${row(c.t, m, c.x, 194, { ...c, off })}</g>
          ${termSvg(c.x + c.w / 2, 28, word(n), n)}${termSvg(c.x + c.w / 2, 264, word(m), m, 28)}
          <rect x="${c.x + 20}" y="${RAIL - 4}" width="${c.w - 40}" height="8" rx="4" fill="#dfe6f5"/><path d="M ${at(c, 0)} ${RAIL - 11} v 22" stroke="#5b6588" stroke-width="3"/>
          ${textSvg(c.x + 20, RAIL + 36, '−9', { size: 14, cls: 'is-soft' })}${textSvg(at(c, 0), RAIL + 36, '0', { size: 14, cls: 'is-soft' })}${textSvg(c.x + c.w - 20, RAIL + 36, '9', { size: 14, cls: 'is-soft' })}
          ${gripSvg(c.to, at(c, m), RAIL)}`;
      };
      const half = !empty && ((v.a && !left.a) || (v.b && !left.b));
      return {
        formula: `$${enclosed({ a: v.a, b: v.b })} + ${enclosed({ a: v.c, b: v.d })} = ${exprTex(left)}$`,
        tone: empty ? 'ok' : 'no',
        svg: `<rect x="4" y="2" width="712" height="96" rx="12" fill="#f3e6cf"/>${textSvg(18, 24, 'La table', { anchor: 'start', size: 16 })}
          <rect x="4" y="130" width="712" height="238" rx="12" fill="#fffdf6" stroke="#c9b79e" stroke-width="2"/>${textSvg(18, 262, 'Le bon de retour', { anchor: 'start', size: 16 })}
          ${COLS.map(col).join('')}`,
        lines: empty
          ? [
              labLines(v.a, 'oppose', { b: v.b }).join(' et '),
              v.a || v.b ? 'Chaque pièce part avec son opposée : la table est vide.' : 'L’opposé de $0$ est $0$.',
            ]
          : [
              `Il reste sur la table : $${exprTex(left)}$.`,
              half
                ? `${left.a ? 'Les albums sont partis, pas les cartons' : 'Les cartons sont partis, pas les albums'} : chaque terme doit changer de signe.`
                : 'Appuie sur une rangée pour la retourner, ou fais glisser les poignées.',
            ],
      };
    },
  };
}

/** The bag poured on the stock: what leaves the stand is turned over, term by term; a + before the bag turns nothing. */
function parentheseBench() {
  const X0 = 34;
  const HOME = [572, 78];
  const mine = (v) => ({ a: v.a + (v.tc ? -v.c : v.c), b: v.b + (v.td ? -v.d : v.d) }); // what his line gives
  const asked = (v) => ({ a: v.a + v.sign * v.c, b: v.b + v.sign * v.d }); // what the calculation gives
  const fits = (v) => v.out && mine(v).a === asked(v).a && mine(v).b === asked(v).b;
  const at = (e, x) => e.a * x + e.b;
  return {
    tag: 'Verse le sac, retourne ses pièces',
    first: { a: 7, b: 4, c: 2, d: 3, x: 10, sign: -1, out: false, tc: false, td: false, at: null },
    vars: [
      { id: 'c', before: 'dans le sac', after: 'cartons et', min: -6, max: 6, size: 2 },
      { id: 'd', after: 'albums ;', min: -9, max: 9, size: 2, hook: 'data-bd-lab-x' },
      { id: 'x', before: 'un carton :', after: 'albums', min: 0, max: 50, size: 2 },
    ],
    cases: [
      { label: '$9x - (4x - 6)$', set: { a: 9, b: 0, c: 4, d: -6, sign: -1, out: false, tc: false, td: false } },
      { label: 'le piège : un seul signe', set: { sign: -1, out: true, tc: true, td: false } },
      { label: '↺ remplir', set: { out: false, tc: false, td: false } },
    ],
    quests: [
      { ask: 'Le sac quitte le stand : verse-le, puis retourne ce qui doit l’être.', ok: (v) => v.sign < 0 && fits(v) },
      { ask: 'Mets un $+$ devant le sac : que faut-il retourner maintenant ?', ok: (v) => v.sign > 0 && fits(v) },
    ],
    settle: (v) => ({ out: v.out || (v.at?.[1] ?? 0) > 160, at: null }),
    view: VIEW,
    drag: { bag: ([x, y]) => ({ at: [clamp(x, 140, 580), clamp(y, 78, 290)] }) },
    press: { sign: (v) => ({ sign: -v.sign }), turn: (v, id) => ({ [id]: !v[id] }) },
    draw: (v) => {
      const whole = exprTex({ a: v.c, b: v.d });
      const line = `${exprTex({ a: v.a, b: v.b })} ${v.sign < 0 ? '-' : '+'} ${enclosed({ a: v.c, b: v.d })}`;
      const good = fits(v);
      const [nc, nd] = [v.tc ? neg(v.c) : v.c, v.td ? neg(v.d) : v.d];
      const opened = chainTex([
        [v.a, 'x'],
        [v.b, ''],
        [nc, 'x'],
        [nd, ''],
      ]);
      const [bx, by] = v.at ?? HOME;
      const inside =
        v.c || v.d
          ? `${row('x', v.c, -Math.abs(v.c) * 20, -24, CAR)}${row('1', v.d, -Math.abs(v.d) * 14, 26, { step: 28, k: 0.88 })}`
          : textSvg(0, 12, 'vide', { cls: 'is-soft' });
      const bag = `<g transform="translate(${bx} ${by})" ${v.out ? 'opacity="0.55"' : 'data-drag="bag"'}>
          <path d="M -40 -58 q 40 -30 80 0" fill="none" stroke="#d38b3a" stroke-width="6" stroke-linecap="round"/>
          <path d="M -136 -42 q 0 -16 18 -16 h 236 q 18 0 18 16 v 96 q 0 16 -16 16 h -240 q -16 0 -16 -16 z" fill="#fff1e0" stroke="#d38b3a" stroke-width="3"/>
          ${v.out ? textSvg(0, 14, 'le sac est versé', { size: 18, cls: 'is-soft' }) : inside}</g>`;
      /** One row of the table: the stock, then the bag's pieces, pressed to be turned over. */
      const shelf = (t, n, m, id, y, s) => {
        const pairs = v.out && n * m < 0 ? Math.min(Math.abs(n), Math.abs(m)) : 0;
        const gx = X0 + Math.abs(n) * s.step + (n ? 22 : 0);
        const gw = Math.abs(m) * s.step;
        const pill = gx + gw + 14;
        const poured = `<g data-press="turn:${id}"><rect x="${gx - 6}" y="${y - 28}" width="${gw + 12}" height="56" rx="10" fill="#fff" fill-opacity="0.55" stroke="${m < 0 ? RED : BLUE}" stroke-width="2" stroke-dasharray="6 5"/>${row(t, m, gx, y, { ...s, off: (i) => i < pairs })}
              <rect x="${pill}" y="${y - 19}" width="76" height="38" rx="19" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${textSvg(pill + 38, y + 7, `${t === 'x' ? exprText({ a: m, b: 0 }) : fr(m)} ↻`, { size: 18, cls: 'is-blue' })}</g>`;
        return `${row(t, n, X0, y, { ...s, off: (i) => i >= Math.abs(n) - pairs })}${v.out && m ? poured : ''}`;
      };
      const want = v.sign < 0;
      const [whatIs, hisIs] = [at(asked(v), v.x), at(mine(v), v.x)];
      const check = `Avec $x = ${v.x}$ : $${inBrackets(at(v, v.x))} ${want ? '-' : '+'} ${inBrackets(at({ a: v.c, b: v.d }, v.x))} = ${whatIs}$`;
      const wrong = [
        v.c && v.tc !== want ? exprTex({ a: v.c, b: 0 }) : '',
        v.d && v.td !== want ? String(v.d) : '',
      ].filter(Boolean);
      const names = `$${wrong.join('$ et de $')}$`;
      const signColor = want ? RED : BLUE;
      const told = () => {
        if (!v.out)
          return [
            `Le sac contient $${whole}$ : ${want ? 'il quitte le stand.' : 'il arrive au stand.'}`,
            'Fais-le glisser sur la table : ses pièces sortent comme elles étaient rangées.',
          ];
        if (good)
          return [
            !v.c && !v.d
              ? 'Le sac est vide : rien ne change.'
              : want
                ? 'Chaque terme du sac a changé de signe.'
                : 'Avec un $+$ devant, aucun terme ne change de signe.',
            `${check}, et la ligne sans parenthèse donne aussi $${hisIs}$.`,
          ];
        return [
          want
            ? `Le signe de ${names} n’a pas changé : avec un $-$ devant, il doit changer.`
            : `Le signe de ${names} a changé : avec un $+$ devant, il ne change pas.`,
          whatIs === hisIs ? `${check}.` : `${check}, mais cette ligne donne $${hisIs}$.`,
        ];
      };
      return {
        formula: !v.out
          ? `$${line}$`
          : good
            ? `$${line} = ${opened}${opened === exprTex(asked(v)) ? '' : ` = ${exprTex(asked(v))}`}$`
            : `$${line} \\neq ${opened}$`,
        tone: !v.out ? '' : good ? 'ok' : 'no',
        svg: `<path d="M 24 168 H 696 L 718 366 H 2 Z" fill="#f3e6cf" stroke="#c9ae84" stroke-width="2"/>
          ${shelf('x', v.a, nc, 'tc', 218, CAR)}${shelf('1', v.b, nd, 'td', 306, ALB)}
          ${textSvg(34, 34, 'Le stand', { anchor: 'start', size: 17, cls: 'is-soft' })}${textSvg(34, 70, exprText({ a: v.a, b: v.b }), { anchor: 'start', size: 30 })}
          ${v.out ? `${textSvg(34, 112, 'Il reste', { anchor: 'start', size: 17, cls: 'is-soft' })}${textSvg(34, 148, exprText(mine(v)), { anchor: 'start', size: 30, cls: good ? 'is-ok' : 'is-no' })}` : ''}
          <g data-press="sign"><circle cx="376" cy="72" r="30" fill="#fff" stroke="${signColor}" stroke-width="3"/><text x="376" y="85" font-size="38" font-weight="900" text-anchor="middle" fill="${signColor}">${want ? '−' : '+'}</text></g>
          ${textSvg(376, 126, 'change-moi', { size: 14, cls: 'is-soft' })}${bag}`,
        lines: told(),
      };
    },
  };
}

/** The factor slid down from 6 to −6: the parenthesis copied that many times, turned over under zero. */
function facteurBench() {
  const MAX = 6;
  const T = { y: 46, h: 24.4, x: 462 };
  const rowY = (k) => T.y + (MAX - k) * T.h;
  const A = { x: 14, w: 240 };
  const B = { x: 270, w: 174 };
  const key = (v) => `${v.k}|${v.a}|${v.b}`;
  return {
    tag: 'Fais descendre le facteur sous zéro',
    first: { k: 2, a: 2, b: 5, trap: '' },
    vars: [
      { id: 'k', before: 'le facteur', min: -MAX, max: MAX, size: 2, hook: 'data-bd-lab-x' },
      { id: 'a', before: 'la parenthèse :', after: 'cartons et', min: -MAX, max: MAX, size: 2 },
      { id: 'b', after: 'albums', min: -MAX, max: MAX, size: 2 },
    ],
    cases: [
      { label: '$-4(x - 3)$', set: { k: -4, a: 1, b: -3 } },
      { label: 'le piège : $-3 \\times (-2) = -6$', set: { k: -3, a: 2, b: -2, trap: '-3|2|-2' } },
    ],
    quests: [
      { ask: 'Obtiens $-6x - 15$.', ok: (v) => v.k * v.a === -6 && v.k * v.b === -15 },
      { ask: 'Obtiens $-6x + 15$ : quel signe faut-il changer ?', ok: (v) => v.k * v.a === -6 && v.k * v.b === 15 },
    ],
    // the trap's line stays on the bench as long as its three numbers do
    settle: (v) => ({ trap: v.trap === key(v) ? v.trap : '' }),
    view: VIEW,
    drag: { k: ([, y]) => ({ k: clamp(MAX - Math.round((y - T.y) / T.h), -MAX, MAX) }) },
    press: { turn: (v, id) => ({ [id]: neg(v[id]) }), k: (v, k) => ({ k: Number(k) }) },
    draw: (v) => {
      const n = Math.abs(v.k);
      const trap = v.trap === key(v);
      const s = v.k < 0 ? -1 : 1;
      const step = Math.min(50, 280 / Math.max(1, n));
      const lines = labLines(v.k, 'facteur', { a: v.a, b: v.b });
      const copies = Array.from({ length: n }, (_, i) => {
        const y = 90 + i * step;
        return `${row('x', s * v.a, A.x + A.w / 2 - Math.abs(v.a) * 20, y, CAR)}${row('1', s * v.b, B.x + B.w / 2 - (Math.abs(v.b) * 29) / 2, y, { step: 29, k: 0.9 })}`;
      }).join('');
      const head = (id, x, w, text) =>
        `<g data-press="turn:${id}"><rect x="${x + w / 2 - 52}" y="8" width="104" height="46" rx="12" fill="#fff" stroke="${BLUE}" stroke-width="2"/>${textSvg(x + w / 2, 39, `${text} ↻`, { size: 22, cls: 'is-blue' })}</g>`;
      const cell = (k) => {
        const on = k === v.k;
        const y = rowY(k);
        const [pa, pb] = [k * v.a || 0, k * v.b || 0];
        const bad = on && trap;
        return `<g data-press="k:${k}"><rect x="486" y="${y - T.h / 2}" width="230" height="${T.h}" rx="7" fill="${on ? (bad ? '#fff0e0' : '#dbe6ff') : 'transparent'}"/>
          ${textSvg(514, y + 6, fr(k), { size: 16, cls: on ? 'is-blue' : '' })}${textSvg(590, y + 6, exprText({ a: pa, b: 0 }), { size: 16, cls: pa < 0 ? 'is-no' : '' })}${textSvg(672, y + 6, bad ? '−6 ?' : fr(pb), { size: 16, cls: pb < 0 || bad ? 'is-no' : '' })}</g>`;
      };
      const ax = exprText({ a: v.a, b: 0 });
      return {
        formula: trap ? '$-3 \\times (-2) = -6\\ ?$' : lines[1],
        tone: trap ? 'no' : '',
        svg: `${textSvg(32, 40, fr(v.k), { size: 28, cls: v.k < 0 ? 'is-no' : 'is-blue' })}${textSvg(66, 43, '(', { size: 38, weight: 400 })}${head('a', A.x, A.w, ax)}${head('b', B.x, B.w, after(v.b))}${textSvg(424, 43, ')', { size: 38, weight: 400 })}
          ${n ? copies : textSvg(229, 200, '0 fois la parenthèse : il ne reste rien', { size: 19, cls: 'is-soft' })}
          <rect x="486" y="4" width="230" height="27" rx="7" fill="#eef2ff"/>${textSvg(514, 23, 'facteur', { size: 13, cls: 'is-soft' })}${textSvg(590, 23, `× ${v.a < 0 ? `(${ax})` : ax}`, { size: 16 })}${textSvg(672, 23, `× ${v.b < 0 ? `(${fr(v.b)})` : v.b}`, { size: 16 })}
          ${Array.from({ length: 2 * MAX + 1 }, (_, i) => cell(MAX - i)).join('')}
          <rect x="${T.x - 4}" y="${rowY(MAX)}" width="8" height="${rowY(-MAX) - rowY(MAX)}" rx="4" fill="#dfe6f5"/>${gripSvg('k', T.x, rowY(v.k), 'y')}`,
        lines: trap
          ? [
              'Lis la dernière colonne en descendant : le produit monte de $2$ à chaque ligne.',
              'Après $0$, $2$ et $4$, la ligne suivante est $6$, pas $-6$.',
            ]
          : [
              lines[0],
              !v.k
                ? 'Le facteur $0$ donne $0$ pour chaque terme.'
                : v.k < 0
                  ? 'Le facteur est négatif : chaque pièce de la parenthèse est retournée.'
                  : 'Le facteur est positif : chaque pièce garde son signe.',
            ],
      };
    },
  };
}

const BENCHES = { oppose: opposeBench, parenthese: parentheseBench, facteur: facteurBench };

/** The bench of a window, as data (PURE): `kit2d/bench.js` mounts it. */
export const benchOf = ({ kind = 'oppose' } = {}) => ({ prefix: 'bd', kind, ...BENCHES[kind]() });
export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab ?? {}), kit);
