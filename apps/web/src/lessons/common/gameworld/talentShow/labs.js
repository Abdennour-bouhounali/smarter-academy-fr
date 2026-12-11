/**
 * « La soirée des talents » — the BENCHES of the fiche's windows (kit2d/bench.js, mounted by kit2d/fiche.js ›
 * `labOf(box, lab, key, kit)`): the magician's envelopes (a number nobody knows: x) and number cards (each worth 1),
 * moved by hand. 'machine' — Inès's slip played step by step on a tray: cards put, the WHOLE tray copied, cards taken
 * back (a card owed is red, never a negative pile); 'preuve' — ropes tied from each term of a bracket to each term of
 * the other, then Léo's sheet compared, and two trials that agree proving nothing; 'contre-exemple' — number cards slid
 * into Léa's two machines until one makes them differ; 'entiers' — neighbouring seats n, n + 1, n + 2… whose cards are
 * shared until every seat holds the same. A bench only shows: it never marks him.
 */
import { bench, clamp, textSvg } from '../kit2d/bench';
import { cardSvg, envelopeSvg, polyTex, productOf, sumTex, termText, valueAt } from './field';

const n$ = (v) => (v < 0 ? `(${v})` : String(v));

/** What the lab writes for the number typed (PURE). */
export function labLines(n, kind) {
  if (kind === 'preuve') {
    const p = productOf(n, 3);
    return [
      `$(x ${n < 0 ? '-' : '+'} ${Math.abs(n)})(x + 3) = x^2 + 3x ${n < 0 ? '-' : '+'} ${Math.abs(n)}x ${n * 3 < 0 ? '-' : '+'} ${Math.abs(n * 3)}$`,
      `$= ${polyTex(p)}$`,
    ];
  }
  if (kind === 'contre-exemple') {
    const a = valueAt({ a2: 1, a0: 10 }, n);
    const b = valueAt({ a1: 7 }, n);
    return [
      `$${n$(n)}^2 + 10 = ${a}$ et $7 \\times ${n$(n)} = ${b}$`,
      a === b
        ? 'Les deux machines sont d’accord : ce nombre ne prouve rien.'
        : 'Les deux machines diffèrent : un contre-exemple.',
    ];
  }
  if (kind === 'entiers')
    return [`$${n} + ${n + 1} + ${n + 2} = ${3 * n + 3}$`, `$= 3 \\times ${n + 1}$ : trois fois le siège du milieu.`];
  const s1 = n + 5;
  return [
    `$${n} \\to ${s1} \\to ${2 * s1} \\to ${2 * s1 - 10} \\to ${(2 * s1 - 10) / 2}$`,
    `On retrouve ${n} : $2(x + 5) - 10 = 2x$.`,
  ];
}

/** Inès's slip a, k, b played on x: the expression after each step, in LaTeX (PURE). */
export const slipOf = ({ a, k, b }) => [
  'x',
  `x + ${a}`,
  `${k}(x + ${a})`,
  b ? `${k}(x + ${a}) - ${b}` : `${k}(x + ${a})`,
];
/** What the slip gives at the end: k·x + (k·a − b) (PURE). */
export const slipResult = ({ a, k, b }) => ({ a1: k, a0: k * a - b });
/** The numbers a spectator sees when his number is x, step by step (PURE). */
export const slipNumbers = ({ a, k, b }, x) => [x, x + a, k * (x + a), k * (x + a) - b];
/** The integers of the strip 0…9 where x² + c and b·x agree (PURE). */
export const agreeOf = (b, c) => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].filter((t) => t * t + c === b * t);
/** n, n + 1, …, n + s − 1 summed: s·n + s(s − 1)/2 (PURE). */
export const seatsSum = (s) => ({ a1: s, a0: (s * (s - 1)) / 2 });

// ───────────────────────── the benches ─────────────────────────

const VIEW = [720, 370];
const BLUE = '#3b6cf6';
const plain = (t) => String(t).replace(/-/g, '−');
const range = (s) => Array.from({ length: s }, (_, i) => i);
/** A row of n cards from x, centred on y, `cls` on each; `off(i)`: the i-th faded. */
const cardsRow = (x, y, n, { step = 30, cls = '', off = () => false } = {}) =>
  range(n)
    .map((i) => cardSvg(x + i * step, y, { cls: `${cls}${off(i) ? ' is-off' : ''}` }))
    .join('');

/** Inès's slip played on a tray: an envelope, cards put, the whole tray copied, cards taken back. */
function machineBench() {
  return {
    tag: 'Joue le programme sur le plateau',
    first: { x: 4, a: 5, k: 2, b: 10, step: 0, trap: false },
    vars: [
      { id: 'x', before: 'ton nombre secret', min: -9, max: 12, size: 2, hook: 'data-ts-lab-x' },
      { id: 'a', before: 'ajouter', min: 1, max: 6, size: 1 },
      { id: 'k', before: 'multiplier par', min: 2, max: 3, size: 1 },
      { id: 'b', before: 'retirer', min: 0, max: 20, size: 2 },
    ],
    cases: [
      { label: '$3(x + 2) - 6$', set: { a: 2, k: 3, b: 6, step: 0, trap: false } },
      { label: 'le piège : $2x + 5$', set: { a: 5, k: 2, b: 10, step: 2, trap: true } },
      { label: '↺ recommencer', set: { step: 0, trap: false } },
    ],
    quests: [
      { ask: 'Joue le programme : appuie sur ses trois étapes, dans l’ordre.', ok: (v) => v.step === 3 && !v.trap },
      {
        ask: 'Change le programme pour qu’il rende toujours le triple du nombre : $3x$.',
        ok: (v) => v.step === 3 && !v.trap && v.k === 3 && v.b === 3 * v.a,
      },
    ],
    view: VIEW,
    press: {
      step: (v, i) => (Number(i) <= v.step + 1 ? { step: Number(i), trap: false } : {}),
    },
    draw: (v) => {
      const { a, k, b, step, x } = v;
      const exprs = slipOf(v);
      const res = slipResult(v);
      const nums = slipNumbers(v, x);
      const trays = step >= 2 ? k : 1;
      const TH = trays === 3 ? 100 : 112;
      const owed = step === 3 ? Math.max(0, b - k * a) : 0;
      const taken = step === 3 ? Math.min(b, k * a) : 0;
      // the cards taken back: the last ones, tray after tray from the bottom
      const off = (t, i) => step === 3 && (trays - 1 - t) * a + (a - 1 - i) < taken;
      let svg = '';
      for (let t = 0; t < trays; t += 1) {
        const y = 12 + t * (TH + 8);
        const bare = v.trap && t > 0;
        svg += `<rect x="20" y="${y}" width="340" height="${TH}" rx="14" class="ts-tray"/>${envelopeSvg(72, y + TH / 2)}`;
        if (step >= 1 && !bare) svg += cardsRow(140, y + TH / 2, a, { off: (i) => off(t, i) });
        if (bare)
          svg += `<rect x="122" y="${y + TH / 2 - 34}" width="${a * 30 + 8}" height="46" rx="6" fill="none" stroke="#e0405e" stroke-width="2" stroke-dasharray="7 5"/>${textSvg(
            190,
            y + TH / 2 + 38,
            `les ${a} cartes n’ont pas été copiées`,
            { size: 14, cls: 'is-no' },
          )}`;
      }
      if (owed)
        svg += `${textSvg(400, 296, 'à rendre :', { size: 15, anchor: 'start', cls: 'is-no' })}${cardsRow(492, 290, Math.min(owed, 7), { step: 26, cls: 'is-red' })}${textSvg(550, 332, `${owed} carte${owed > 1 ? 's' : ''} due${owed > 1 ? 's' : ''}`, { size: 15, cls: 'is-no' })}`;
      // the slip: four steps, the next one pressed
      const rows = ['1. choisis un nombre', `2. ajoute ${a}`, `3. multiplie le résultat par ${k}`, `4. retire ${b}`];
      const S = { x: 400, y: 30, w: 300, h: 46 };
      svg += `<rect x="${S.x - 12}" y="6" width="${S.w + 24}" height="${S.y + 4 * (S.h + 8) + 8}" rx="14" fill="#fff" stroke="#c9d4f2" stroke-width="2"/>
        ${textSvg(S.x + S.w / 2, 24, 'le programme d’Inès', { size: 14, cls: 'is-soft' })}`;
      rows.forEach((r, i) => {
        const y = S.y + i * (S.h + 8);
        const done = i <= step && !(v.trap && i === 2);
        const next = i === step + 1;
        const fill = done ? '#e6f6ec' : next ? '#eaf0ff' : '#f6f7fb';
        const stroke = done ? '#2e9d5b' : next ? BLUE : '#d5dbea';
        svg += `<g ${i ? `data-press="step:${i}"` : ''} style="cursor:${i ? 'pointer' : 'default'}"><rect x="${S.x}" y="${y}" width="${S.w}" height="${S.h}" rx="10" fill="${fill}" stroke="${stroke}" stroke-width="2"/>${textSvg(S.x + 14, y + 29, `${r}${done && i ? '  ✓' : ''}`, { size: 17, anchor: 'start' })}</g>`;
      });
      svg += textSvg(
        S.x + S.w / 2,
        owed ? 358 : 310,
        `avec ${plain(x)} : ${nums
          .slice(0, step + 1)
          .map(plain)
          .join(' → ')}`,
        {
          size: 17,
          cls: 'is-blue',
        },
      );
      const chain = exprs.slice(0, step + 1).join(' \\to ');
      if (v.trap)
        return {
          formula: `$x \\to x + ${a} \\to ${k}x + ${a}$`,
          tone: 'no',
          svg,
          lines: [
            `Seule l’enveloppe a été multipliée : on obtient $${k}x + ${a}$.`,
            `Le résultat de l’étape 2 est tout le plateau, cartes comprises : $${k}(x + ${a}) = ${polyTex({ a1: k, a0: k * a })}$.`,
          ],
        };
      if (step === 3)
        return {
          formula: `$${chain} = ${polyTex(res)}$`,
          tone: 'ok',
          svg,
          lines: [
            owed
              ? `On retire $${b}$ cartes : il n’y en a que $${k * a}$, on en doit $${owed}$.`
              : `On retire $${b}$ cartes sur les $${k * a}$ des plateaux.`,
            `Avec $x = ${x}$ : $${nums.map(n$).join(' \\to ')}$.`,
            res.a0
              ? `Le programme rend toujours $${polyTex(res)}$.`
              : `Il ne reste que les enveloppes : le programme rend toujours $${polyTex(res)}$.`,
          ],
        };
      return {
        formula: `$${chain}$`,
        tone: '',
        svg,
        lines: [
          [
            'Le nombre choisi est dans l’enveloppe : personne ne le connaît, on le note $x$.',
            `On pose $${a}$ cartes à côté de l’enveloppe : $x + ${a}$.`,
            `Tout le plateau est copié, enveloppe ET cartes : $${k}(x + ${a})$.`,
          ][step],
          `Appuie sur l’étape ${step + 2} du programme.`,
        ],
      };
    },
  };
}

/** Ropes tied from each term of a bracket to each term of the other; Léo's sheet compared, two trials. */
function preuveBench() {
  const L = [
    [90, 66],
    [190, 66],
  ];
  const R = [
    [320, 66],
    [420, 66],
  ];
  const KNOT = 112;
  const key = (k, j) => `${k}-${j}`;
  /** The product a rope makes: x·x, x·q, p·x, p·q. */
  const productAt = (v, k, j) => ({
    a2: !k && !j ? 1 : 0,
    a1: !k && j ? v.q : k && !j ? v.p : 0,
    a0: k && j ? v.p * v.q : 0,
  });
  const claimOf = (v) => (v.claim === 'trial' ? { a2: 0, a1: v.p + v.q + 3, a0: v.p * v.q - 2 } : productOf(v.p, v.q));
  const clean = { ropes: [], at: null, from: -1 };
  return {
    tag: 'Attache les cordes',
    first: { p: 2, q: 3, t: 1, claim: 'dev', ...clean },
    vars: [
      { id: 'p', before: '$(x +$', after: '$)$', min: 1, max: 6, size: 1, hook: 'data-ts-lab-x' },
      { id: 'q', before: '$(x +$', after: '$)$', min: 1, max: 6, size: 1 },
      { id: 't', before: 'un essai : $x =$', min: -9, max: 12, size: 2 },
    ],
    cases: [
      { label: '$(x + 4)(x + 1)$', set: { p: 4, q: 1, claim: 'dev', ...clean } },
      { label: 'le piège : deux essais', set: { p: 2, q: 3, t: 2, claim: 'trial', ...clean } },
      { label: '↺ détacher', set: { ...clean } },
    ],
    quests: [
      {
        ask: 'Attache les quatre cordes : chaque terme de la première parenthèse à chaque terme de la seconde.',
        ok: (v) => v.ropes.length === 4,
      },
      {
        ask: 'Prouve que $(x + 4)(x + 1) = x^2 + 5x + 4$ : attache les cordes.',
        ok: (v) => v.ropes.length === 4 && v.claim === 'dev' && v.p + v.q === 5 && v.p * v.q === 4,
      },
    ],
    settle: (v) => {
      if (!v.at) return {};
      const j = R.findIndex(([rx]) => Math.abs(v.at[0] - rx) < 48 && Math.abs(v.at[1] - KNOT) < 60);
      const k = key(v.from, j);
      return { at: null, from: -1, ...(j >= 0 && !v.ropes.includes(k) ? { ropes: [...v.ropes, k] } : {}) };
    },
    view: VIEW,
    drag: { rope: ([x, y], v, v0, k) => ({ at: [clamp(x, 20, 700), clamp(y, 20, 350)], from: Number(k) }) },
    draw: (v) => {
      const A = productOf(v.p, v.q);
      const B = claimOf(v);
      const lhs = `(${sumTex(v.p)})(${sumTex(v.q)})`;
      const term = ([cx, cy], t) =>
        `<rect x="${cx - 40}" y="${cy - 26}" width="80" height="52" rx="12" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>${textSvg(cx, cy + 9, t, { size: 24 })}`;
      const bracket = (a, b) =>
        `<path d="M ${a[0] - 50} ${a[1] - 32} q -16 32 0 64 M ${b[0] + 50} ${b[1] - 32} q 16 32 0 64" fill="none" stroke="#16203d" stroke-width="3"/>`;
      let svg = `${bracket(...L)}${bracket(...R)}${term(L[0], 'x')}${term(L[1], `+ ${v.p}`)}${term(R[0], 'x')}${term(R[1], `+ ${v.q}`)}`;
      const rope = (k, j) => {
        const [x1, x2] = [L[k][0], R[j][0]];
        return `<path d="M ${x1} ${KNOT} Q ${(x1 + x2) / 2} ${KNOT + 70 + 24 * k + 12 * j} ${x2} ${KNOT}" fill="none" stroke="#c0843d" stroke-width="4" stroke-linecap="round"/>`;
      };
      svg += v.ropes.map((r) => rope(...r.split('-').map(Number))).join('');
      if (v.at)
        svg += `<path d="M ${L[v.from][0]} ${KNOT} L ${v.at[0]} ${v.at[1]}" stroke="#c0843d" stroke-width="4" stroke-dasharray="8 6" stroke-linecap="round"/>`;
      svg += L.map(
        ([x], k) =>
          `<g data-drag="rope:${k}" style="cursor:grab"><circle cx="${x}" cy="${KNOT}" r="26" fill="transparent"/><circle cx="${x}" cy="${KNOT}" r="11" fill="#c0843d"/></g>`,
      ).join('');
      svg += R.map(
        ([x]) => `<circle cx="${x}" cy="${KNOT}" r="11" fill="#fff" stroke="#c0843d" stroke-width="3"/>`,
      ).join('');
      // the four products, in the order of the ropes
      const order = [key(0, 0), key(0, 1), key(1, 0), key(1, 1)];
      order.forEach((r, i) => {
        const [k, j] = r.split('-').map(Number);
        const x = 40 + i * 106;
        const tied = v.ropes.includes(r);
        svg += `<rect x="${x}" y="246" width="94" height="48" rx="10" fill="${tied ? '#fff7e8' : 'none'}" stroke="${tied ? '#c0843d' : '#c9d4f2'}" stroke-width="2" ${tied ? '' : 'stroke-dasharray="6 5"'}/>${textSvg(x + 47, 278, tied ? termText(productAt(v, k, j), i > 0) : '?', { size: 21, cls: tied ? '' : 'is-soft' })}`;
      });
      svg += textSvg(232, 324, 'chaque corde : un produit', { size: 14, cls: 'is-soft' });
      // Léo's sheet and the trial
      const S = { x: 480, y: 16, w: 224 };
      const atA = (t) => valueAt(A, t);
      const atB = (t) => valueAt(B, t);
      svg += `<rect x="${S.x}" y="${S.y}" width="${S.w}" height="120" rx="12" fill="#fff" stroke="#c9d4f2" stroke-width="2"/>
        ${textSvg(S.x + S.w / 2, S.y + 26, 'la feuille de Léo', { size: 14, cls: 'is-soft' })}
        ${textSvg(S.x + S.w / 2, S.y + 64, polyText(B), { size: 24 })}
        ${textSvg(S.x + S.w / 2, S.y + 100, 'son programme', { size: 14, cls: 'is-soft' })}
        <rect x="${S.x}" y="${S.y + 136}" width="${S.w}" height="150" rx="12" fill="#f6f7fb" stroke="#d5dbea" stroke-width="2"/>
        ${textSvg(S.x + S.w / 2, S.y + 162, `essai : x = ${plain(v.t)}`, { size: 16, cls: 'is-blue' })}
        ${textSvg(S.x + S.w / 2, S.y + 196, `${lhs} → ${plain(atA(v.t))}`, { size: 16 })}
        ${textSvg(S.x + S.w / 2, S.y + 226, `Léo → ${plain(atB(v.t))}`, { size: 16 })}
        ${textSvg(S.x + S.w / 2, S.y + 262, atA(v.t) === atB(v.t) ? 'les mêmes : rien de prouvé' : 'différents', { size: 15, cls: atA(v.t) === atB(v.t) ? 'is-soft' : 'is-no' })}`;
      const tied = order.filter((r) => v.ropes.includes(r));
      const developed = tied
        .map((r, i) => {
          const [k, j] = r.split('-').map(Number);
          const t = productAt(v, k, j);
          return `${i ? ' + ' : ''}${polyTex(t)}`;
        })
        .join('');
      const all = tied.length === 4;
      const same = B.a2 === A.a2 && B.a1 === A.a1 && B.a0 === A.a0;
      const trial = `Essai $x = ${v.t}$ : $${lhs}$ donne $${atA(v.t)}$, Léo $${atB(v.t)}$.`;
      if (v.claim === 'trial') {
        return {
          formula: all ? `$${lhs} = ${polyTex(A)} \\neq ${polyTex(B)}$` : `$${lhs} \\ ? \\ ${polyTex(B)}$`,
          tone: all ? 'no' : '',
          svg,
          lines: [
            `Avec $1$ puis $2$, les deux programmes donnent $${atA(1)}$ puis $${atA(2)}$ : d’accord.`,
            `Mais avec $0$ : $${atA(0)}$ et $${atB(0)}$. Des essais ne prouvent rien : développe.`,
            trial,
          ],
        };
      }
      return {
        formula: all
          ? `$${lhs} = ${developed} = ${polyTex(A)}$`
          : tied.length
            ? `$${lhs} = ${developed} + \\ ?$`
            : `$${lhs} = \\ ?$`,
        tone: all && same ? 'ok' : '',
        svg,
        lines: [
          all
            ? 'Développé et réduit, c’est l’expression de Léo : les deux programmes sont égaux pour tout nombre $x$.'
            : tied.length
              ? `Encore ${4 - tied.length} corde${4 - tied.length > 1 ? 's' : ''} : chaque terme multiplie chaque terme.`
              : 'Tire une corde depuis un nœud de la première parenthèse jusqu’à un terme de la seconde.',
          trial,
        ],
      };
    },
  };
}
/** a2·x² + a1·x + a0 in plain text with a true minus and « x² » (PURE). */
const polyText = (e) => plain(polyTex(e).replace('x^2', 'x²'));

/** Number cards slid into Léa's two machines, x² + c and b·x: one number where they differ is enough. */
function contreBench() {
  const HOP = [360, 62];
  const M = [
    { x: 40, y: 96, w: 260, h: 140 },
    { x: 420, y: 96, w: 260, h: 140 },
  ];
  const stripAt = (t) => [78 + t * 63, 318];
  return {
    tag: 'Glisse une carte dans les machines',
    first: { x: 1, lastX: 1, b: 7, c: 10, fed: null, tried: [], at: null, held: -1 },
    vars: [
      { id: 'x', before: 'ou tape un nombre', min: -9, max: 12, size: 2, hook: 'data-ts-lab-x' },
      { id: 'c', before: 'la machine A : $x^2 +$', min: 0, max: 20, size: 2 },
      { id: 'b', before: 'la machine B :', after: '$\\times x$', min: 0, max: 12, size: 2 },
    ],
    cases: [
      { label: 'Léa : $x^2 + 10$ et $7x$', set: { b: 7, c: 10, fed: null, tried: [] } },
      { label: 'le piège : essayer $2$', set: { b: 7, c: 10, fed: 2, x: 2, lastX: 2, tried: [2] } },
      { label: '$x^2 + 6$ et $5x$', set: { b: 5, c: 6, fed: null, tried: [] } },
    ],
    quests: [
      {
        ask: 'Trouve un contre-exemple : un nombre où les deux machines diffèrent.',
        ok: (v) => v.fed !== null && valueAt({ a2: 1, a0: v.c }, v.fed) !== v.b * v.fed,
      },
      {
        ask: 'Trouve les deux nombres de la bande où les machines sont d’accord.',
        ok: (v) => {
          const r = agreeOf(v.b, v.c);
          return r.length === 2 && r.every((t) => v.tried.includes(t));
        },
      },
    ],
    settle: (v) => {
      let fed = null;
      const patch = {};
      if (v.at) {
        if (v.at[1] < 260) fed = v.held;
        Object.assign(patch, { at: null, held: -1 });
        if (fed !== null) Object.assign(patch, { x: fed, lastX: fed });
      } else if (v.x !== v.lastX) {
        fed = v.x;
        patch.lastX = v.x;
      }
      if (fed === null) return patch;
      return { ...patch, fed, tried: v.tried.includes(fed) ? v.tried : [...v.tried, fed] };
    },
    view: VIEW,
    drag: { card: ([x, y], v, v0, t) => ({ at: [clamp(x, 20, 700), clamp(y, 20, 350)], held: Number(t) }) },
    draw: (v) => {
      const A = { a2: 1, a0: v.c };
      const B = { a1: v.b };
      const has = v.fed !== null;
      const [ra, rb] = has ? [valueAt(A, v.fed), valueAt(B, v.fed)] : [null, null];
      const same = has && ra === rb;
      const machine = (m, name, r) =>
        `<rect x="${m.x}" y="${m.y}" width="${m.w}" height="${m.h}" rx="18" fill="#eef3ff" stroke="${BLUE}" stroke-width="3"/>
        ${textSvg(m.x + m.w / 2, m.y + 32, name, { size: 22 })}
        <rect x="${m.x + 40}" y="${m.y + 52}" width="${m.w - 80}" height="64" rx="10" fill="#fff" stroke="#c9d4f2" stroke-width="2"/>
        ${textSvg(m.x + m.w / 2, m.y + 96, r === null ? '…' : plain(r), { size: 30, cls: r === null ? 'is-soft' : 'is-blue' })}`;
      let svg = `<path d="M ${HOP[0] - 46} ${HOP[1] - 40} L ${HOP[0] + 46} ${HOP[1] - 40} L ${HOP[0] + 14} ${HOP[1] + 6} L ${HOP[0] - 14} ${HOP[1] + 6} Z" fill="#fff" stroke="${BLUE}" stroke-width="2.5"/>
        <path d="M ${HOP[0] - 10} ${HOP[1] + 6} L ${M[0].x + M[0].w / 2} ${M[0].y} M ${HOP[0] + 10} ${HOP[1] + 6} L ${M[1].x + M[1].w / 2} ${M[1].y}" stroke="#9aa6c4" stroke-width="3" stroke-dasharray="6 5" fill="none"/>
        ${has ? textSvg(HOP[0], HOP[1] - 10, plain(v.fed), { size: 22, cls: 'is-blue' }) : textSvg(HOP[0], HOP[1] - 10, '?', { size: 20, cls: 'is-soft' })}
        ${machine(M[0], polyText(A), ra)}${machine(M[1], polyText(B), rb)}
        ${has ? `${textSvg(360, 196, '=', { size: 44, cls: same ? 'is-soft' : 'is-no' })}${same ? '' : '<path d="M 372 160 L 348 204" stroke="#c0392b" stroke-width="4" stroke-linecap="round"/>'}` : ''}`;
      // the strip of number cards
      for (let t = 0; t < 10; t += 1) {
        if (v.at && v.held === t) continue;
        const [cx, cy] = stripAt(t);
        const tried = v.tried.includes(t);
        const agree = valueAt(A, t) === valueAt(B, t);
        const fill = !tried ? '#fff' : agree ? '#fde9cf' : '#dff3e4';
        const stroke = !tried ? BLUE : agree ? '#f4a259' : '#2e9d5b';
        svg += `<g data-drag="card:${t}" style="cursor:grab"><rect x="${cx - 22}" y="${cy - 28}" width="44" height="56" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="2.5"/>${textSvg(cx, cy + 9, String(t), { size: 24 })}</g>`;
      }
      if (v.at)
        svg += `<g><rect x="${v.at[0] - 22}" y="${v.at[1] - 28}" width="44" height="56" rx="7" fill="#fff" stroke="${BLUE}" stroke-width="3.5"/>${textSvg(v.at[0], v.at[1] + 9, String(v.held), { size: 24 })}</g>`;
      svg += textSvg(360, 364, 'glisse une carte vers l’entonnoir', { size: 14, cls: 'is-soft' });
      const claim = `$${polyTex(A)} = ${polyTex(B)}$`;
      const triedLine = v.tried.length
        ? `Essayés : ${v.tried.map((t) => `$${t}$ (${valueAt(A, t) === valueAt(B, t) ? 'd’accord' : 'différents'})`).join(', ')}.`
        : '';
      if (!has)
        return {
          formula: `L’affirmation : ${claim} pour tout nombre $x$ ?`,
          tone: '',
          svg,
          lines: ['Glisse une carte dans l’entonnoir, ou tape un nombre : les deux machines calculent.'],
        };
      const f = n$(v.fed);
      const row = `$x = ${v.fed}$ : $${f}^2 + ${v.c} = ${ra}$ ${same ? 'et' : 'mais'} $${v.b} \\times ${f} = ${rb}$`;
      return {
        formula: row,
        tone: same ? '' : 'ok',
        svg,
        lines: [
          same
            ? `Avec $${v.fed}$, les deux machines sont d’accord : ce nombre ne prouve rien.`
            : `Les machines diffèrent : $${v.fed}$ est un contre-exemple, l’affirmation n’est pas vraie.`,
          same
            ? 'Il suffit d’un seul nombre où elles diffèrent : essaie-en un autre.'
            : 'Un seul nombre suffit ; des nombres où elles sont d’accord ne prouvent rien.',
          ...(triedLine ? [triedLine] : []),
        ],
      };
    },
  };
}

/** Neighbouring seats n, n + 1, n + 2…: their cards shared until every seat holds the same. */
function entiersBench() {
  const LETTERS = ['n', 'm', 'p', 'q', 'r'];
  const geo = (s) => {
    const gap = 720 / s;
    const w = Math.min(150, gap - 16);
    return { gap, w, cx: (i) => gap * (i + 0.5) };
  };
  return {
    tag: 'Partage les cartes entre les sièges',
    first: { n: 4, s: 3, cards: [0, 1, 2], letters: false, at: null, held: -1 },
    vars: [
      { id: 'n', before: 'le premier siège : $n =$', min: 0, max: 20, size: 2, hook: 'data-ts-lab-x' },
      { id: 's', before: 'nombre de sièges', min: 2, max: 5, size: 1 },
    ],
    cases: [
      { label: '$n + (n + 1)$', set: { s: 2, cards: [0, 1], letters: false } },
      { label: 'le piège : $n + m + p$', set: { s: 3, cards: [0, 1, 2], letters: true } },
      { label: '↺ rasseoir', set: (v) => ({ cards: range(v.s), letters: false }) },
    ],
    quests: [
      {
        ask: 'Partage les cartes : que les trois sièges aient la même chose.',
        ok: (v) => !v.letters && v.s === 3 && v.cards.every((c) => c === v.cards[0]),
      },
      {
        ask: 'Avec cinq sièges, montre que la somme est un multiple de $5$.',
        ok: (v) => !v.letters && v.s === 5 && v.cards.every((c) => c === v.cards[0]),
      },
    ],
    settle: (v) => {
      if (v.cards.length !== v.s) return { cards: range(v.s), at: null, held: -1 };
      if (!v.at) return {};
      const { gap } = geo(v.s);
      const j = clamp(Math.floor(v.at[0] / gap), 0, v.s - 1);
      const moved =
        j !== v.held && v.cards[v.held] > 0 ? v.cards.map((c, i) => c + (i === j) - (i === v.held)) : v.cards;
      return { cards: moved, at: null, held: -1 };
    },
    view: VIEW,
    drag: { card: ([x, y], v, v0, i) => ({ at: [clamp(x, 10, 710), clamp(y, 20, 350)], held: Number(i) }) },
    draw: (v) => {
      const { s, n } = v;
      const { w, cx } = geo(s);
      const sum = seatsSum(s);
      const T = sum.a0;
      const equal = !v.letters && v.cards.every((c) => c === v.cards[0]);
      const spread = Math.max(...v.cards) - Math.min(...v.cards);
      let svg = '';
      for (let i = 0; i < s; i += 1) {
        const x = cx(i);
        const plate = v.letters ? LETTERS[i] : i ? `n + ${i}` : 'n';
        svg += `<rect x="${x - w / 2}" y="58" width="${w}" height="132" rx="22" class="ts-seat__back"/>
          <rect x="${x - w / 2 - 6}" y="176" width="${w + 12}" height="52" rx="16" class="ts-seat"/>
          <path d="M ${x - w / 2 + 14} 228 v 24 M ${x + w / 2 - 14} 228 v 24" stroke="#d8b9b9" stroke-width="8" stroke-linecap="round"/>
          <rect x="${x - 42}" y="10" width="84" height="34" rx="8" fill="#fff" stroke="#c9d4f2" stroke-width="2"/>${textSvg(x, 34, plate, { size: 18 })}
          ${envelopeSvg(x, 116, { letter: v.letters ? LETTERS[i] : 'n' })}`;
        const c = v.letters ? 0 : v.cards[i];
        const shown = v.at && v.held === i ? c - 1 : c;
        if (shown > 0) {
          const step = Math.min(34, (w - 34) / Math.max(1, shown - 1));
          svg += `<g data-drag="card:${i}" style="cursor:grab"><rect x="${x - w / 2}" y="176" width="${w}" height="52" fill="transparent"/>${cardsRow(x - ((shown - 1) * step) / 2, 202, shown, { step })}</g>`;
        }
        if (!v.letters)
          svg += `${textSvg(x, 284, c ? `n + ${c}` : 'n', { size: 20, cls: 'is-blue' })}${textSvg(x, 310, `${c} carte${c > 1 ? 's' : ''}`, { size: 14, cls: 'is-soft' })}`;
      }
      if (v.at) svg += cardSvg(v.at[0], v.at[1], { cls: '' });
      const terms = range(s)
        .map((i) => (i ? `(n + ${i})` : 'n'))
        .join(' + ');
      const nums = range(s).map((i) => n + i);
      const total = nums.reduce((a, b) => a + b, 0);
      const check = `Avec $n = ${n}$ : $${nums.join(' + ')} = ${total}$${equal ? ` $= ${s} \\times ${n + T / s}$` : ''}.`;
      if (v.letters)
        return {
          formula: `$${LETTERS.slice(0, s).join(' + ')}$ ?`,
          tone: 'no',
          svg,
          lines: [
            `${s} lettres : rien ne dit que $m = n + 1$ et $p = n + 2$, les sièges peuvent être n’importe où.`,
            'Aucune carte à partager : on ne peut rien prouver. Une seule lettre, $n$, pour tous les sièges.',
          ],
        };
      if (equal)
        return {
          formula: `$${terms} = ${polyTex(sum, 'n')} = ${s}(n + ${T / s})$`,
          tone: 'ok',
          svg,
          lines: [`Chaque siège a $n + ${T / s}$ : la somme est $${s}$ fois un entier, un multiple de $${s}$.`, check],
        };
      if (spread <= 1 && s % 2 === 0)
        return {
          formula: `$${terms} = ${polyTex(sum, 'n')}$`,
          tone: '',
          svg,
          lines: [
            s === 2
              ? 'Une carte reste seule : $2n + 1$, un nombre pair plus $1$, est impair.'
              : `Les cartes ne se partagent pas également : $${polyTex(sum, 'n')}$ n’est pas $${s}$ fois un entier.`,
            check,
          ],
        };
      return {
        formula: `$${terms} = ${polyTex(sum, 'n')}$`,
        tone: '',
        svg,
        lines: ['Glisse des cartes d’un siège à l’autre, jusqu’à ce que tous aient la même chose.', check],
      };
    },
  };
}

const BENCHES = { machine: machineBench, preuve: preuveBench, 'contre-exemple': contreBench, entiers: entiersBench };

/** The bench of a window (PURE): its spec for kit2d's `bench`. */
export function benchOf(lab) {
  const kind = BENCHES[lab?.kind] ? lab.kind : 'machine';
  return { prefix: 'ts', kind, ...BENCHES[kind]() };
}

export const labOf = (box, lab, key, kit) => bench(box, benchOf(lab), kit);
