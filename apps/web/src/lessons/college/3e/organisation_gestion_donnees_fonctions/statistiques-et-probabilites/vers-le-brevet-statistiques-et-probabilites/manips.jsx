import { useState } from 'react';
import { Key, Rich } from '../../../../../../features/versLeBrevet/parts';
import { frAll } from '../../../../../../features/versLeBrevet/text';
import { curveOf, percentOf, wheel } from '../../../../../common/gameworld/tunable/trials/trials';
import './brevet.css';

/**
 * « Vers le brevet — Statistiques et probabilités » — what the unit DRAWS: its five twenty-second manipulations, one
 * per lesson, in the picture of the unit's story, the school fair (a ribbon stretched over a team's scores, the bar of
 * a class of throws, a wheel whose parts he colours, the table of two spinners, a launcher of a thousand throws), and
 * the pictures of its two solved exercises. `brevet.js` hands each lesson its `Manip`; the feature
 * (`features/versLeBrevet`) mounts them and names none of them.
 * A manipulation is not an exercise: nothing is counted. `tell` gives the robot its sentence (its face, a sound), `win`
 * is the moment the rule shows itself. What he sets is what the board shows, and it stays; after a wrong claim the
 * board says what is wrong with HIS setting and never states the right one (the launcher RUNS his announcement, then
 * another wheel is dealt). Own numbers, no money; computed by the PURE functions below, which `brevet.test.js`
 * re-computes independently.
 */
const T = frAll({
  again: 'Encore',
  check: 'Valider',
  // the ribbon of the range
  rGoal: (s) => `${s.say} : ${s.values.map((v) => `$${v}$`).join(', ')}. Tends le ruban du plus petit au plus grand.`,
  rOut: (n) =>
    n > 1 ? `$${n}$ valeurs restent hors de ton ruban.` : 'Une valeur reste hors de ton ruban : cherche-la sur l’axe.',
  rOver: 'Ton ruban dépasse : à l’un de ses bouts, il n’y a aucune valeur.',
  rWin: (lo, hi) =>
    `Étendue : $${hi} - ${lo} = ${hi - lo}$. C’est l’écart entre la plus grande valeur et la plus petite.`,
  // the bar of a class
  bGoal: (h) =>
    `${h.say} : ${h.values.map((v) => `$${num(v)}$`).join(', ')}. Monte la barre de la classe $${classTex(h)}$ à son effectif.`,
  bEdge: (h) =>
    `Tu as compté $${h.edges[h.ask + 1]}$ ${h.unit} dans cette classe : sa borne de droite n’en fait pas partie.`,
  bLow: (h) => `$${h.edges[h.ask]}$ ${h.unit} appartient à cette classe : sa borne de gauche en fait partie.`,
  bOff: (h, his) =>
    `Ta barre annonce $${his}$ ${his > 1 ? 'valeurs' : 'valeur'} dans cette classe. Compte de nouveau, de $${h.edges[h.ask]}$ à moins de $${h.edges[h.ask + 1]}$.`,
  bWin: (h, n) =>
    `$${n}$ valeurs de $${h.edges[h.ask]}$ à moins de $${h.edges[h.ask + 1]}$ : la hauteur de la barre est l’effectif de la classe.`,
  bY: 'effectif',
  // the wheel he colours
  wGoal: (w) =>
    `Cette roue a $${w.n}$ parts égales. Colorie des parts en vert pour que la probabilité du vert soit $\\dfrac{${w.p[0]}}{${w.p[1]}}$.`,
  wOff: (w, k) =>
    `Avec ${k > 1 ? `tes $${k}$ parts vertes` : k === 1 ? 'ta seule part verte' : 'aucune part verte'} sur $${w.n}$, la probabilité du vert est $\\dfrac{${k}}{${w.n}}$ : c’est ${k * w.p[1] > w.p[0] * w.n ? 'plus' : 'moins'} que $\\dfrac{${w.p[0]}}{${w.p[1]}}$.`,
  wWin: (w, k) =>
    `$\\dfrac{${k}}{${w.n}} = \\dfrac{${w.p[0]}}{${w.p[1]}}$ : $${k}$ parts vertes sur $${w.n}$ parts égales.`,
  // the table of two spinners
  tGoal: (t) =>
    `Deux roues numérotées de $1$ à $${t.n}$ : chaque case est une issue. Touche toutes les cases où la somme vaut $${t.sum}$.`,
  tNone: (t) => `Aucune case n’est cochée : touche celles où la somme vaut $${t.sum}$.`,
  tWrong: (t) => `Une de tes cases au moins n’a pas pour somme $${t.sum}$. Touche-la de nouveau pour la retirer.`,
  tMissing: (t) => `Toutes tes cases conviennent, mais il en reste dont la somme vaut $${t.sum}$.`,
  tWin: (t, k) =>
    `$${k}$ cases sur $${t.n * t.n}$ : $p(\\text{somme} = ${t.sum}) = ${fracTex(k, t.n * t.n)}$. On compte les cases favorables, puis toutes les cases.`,
  // the launcher
  lGoal: (w) =>
    `Une roue a $${w.k}$ ${w.k > 1 ? 'parts rouges' : 'part rouge'} sur $${w.n}$ parts égales. Place ta ligne là où la fréquence du rouge va se stabiliser, puis lance.`,
  lRun: 'Lancer 1\u202f000 fois',
  lOff: (his) =>
    `Ta ligne est à $${his}\\,\\%$ : au bout de $1\\,000$ lancers, la fréquence du rouge s’est posée ailleurs. Une autre roue t’attend.`,
  lWin: (w, p) =>
    `La fréquence du rouge se pose près de $${p}\\,\\%$, soit $\\dfrac{${w.k}}{${w.n}}$ : c’est la probabilité du rouge.`,
  lOther: 'Une autre roue',
  lX: 'nombre de lancers',
  lY: 'fréquence du rouge (%)',
  pGiven: 'la série donnée',
  pSorted: 'la série rangée',
});

// ───────────────────────── PURE: the numbers of the five manipulations ─────────────────────────

/** A number in TeX: a decimal comma. */
export function num(v) {
  return String(Math.round(v * 100) / 100).replace('.', '{,}');
}
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
/** « a/b », then its irreducible form when it has one. */
export function fracTex(a, b) {
  const g = gcd(a, b);
  const raw = `\\dfrac{${a}}{${b}}`;
  return g > 1 ? `${raw} = \\dfrac{${a / g}}{${b / g}}` : raw;
}

/** The series a ribbon is stretched over (whole numbers between 0 and AXIS). */
export const SERIES = [
  { say: 'Les scores d’une équipe au stand de basket', values: [7, 12, 5, 9, 14, 9] },
  { say: 'Les durées de cinq courses en sac, en secondes', values: [18, 11, 16, 23, 14] },
];
export const AXIS = 25;
export const RIBBON = [8, 10];
/** His ribbon [a ; b] against the series: values left out first, then an end with no value. */
export function rangeVerdict(values, a, b) {
  const out = values.filter((v) => v < a || v > b).length;
  if (out) return { kind: 'out', n: out };
  if (a < Math.min(...values) || b > Math.max(...values)) return { kind: 'over' };
  return { kind: 'right' };
}

/** The histograms: the values, the edges of the classes, the class whose bar is his (`ask`). */
export const HISTOS = [
  {
    say: 'Dix lancers au stand du lancer, en mètres',
    unit: 'm',
    values: [4.5, 6, 3, 5.5, 2.5, 7, 4, 6, 3.5, 5],
    edges: [2, 4, 6, 8],
    ask: 1,
  },
  {
    say: 'Dix courses en sac, en secondes',
    unit: 's',
    values: [12, 20, 8, 17, 26, 10, 23, 9, 20, 15],
    edges: [0, 10, 20, 30],
    ask: 1,
  },
];
export const BAR_MAX = 8;
/** How many values a class holds: its left edge is in, its right edge is out. */
export const countIn = (values, lo, hi) => values.filter((v) => v >= lo && v < hi).length;
const classTex = (h) => `[${h.edges[h.ask]}\\,;${h.edges[h.ask + 1]}[`;
/** His bar against the class: right, the right edge counted in, the left edge left out, or another number. */
export function barVerdict(h, his) {
  const [lo, hi] = [h.edges[h.ask], h.edges[h.ask + 1]];
  const n = countIn(h.values, lo, hi);
  const onHi = h.values.filter((v) => v === hi).length;
  const onLo = h.values.filter((v) => v === lo).length;
  if (his === n) return { kind: 'right', n };
  if (onHi && his === n + onHi) return { kind: 'edge' };
  if (onLo && his === n - onLo) return { kind: 'low' };
  return { kind: 'off' };
}

/** The wheels he colours: `n` equal parts, the probability `p = [a, b]` the green must take. */
export const WHEELS = [
  { n: 8, p: [1, 4] },
  { n: 10, p: [3, 5] },
];
export function wheelVerdict(w, k) {
  return k * w.p[1] === w.p[0] * w.n ? { kind: 'right' } : { kind: 'off' };
}

/** Two spinners numbered 1 … n, and the sum whose cells he ticks. */
export const TABLES = [
  { n: 4, sum: 5 },
  { n: 4, sum: 6 },
];
/** His ticked cells (`'row,column'`) against the sum: none, a cell that does not fit, cells still missing, right. */
export function tableVerdict(t, ticked) {
  if (!ticked.length) return { kind: 'none' };
  const fits = (cell) => cell.split(',').reduce((s, v) => s + Number(v), 0) === t.sum;
  if (!ticked.every(fits)) return { kind: 'wrong' };
  let all = 0;
  for (let r = 1; r <= t.n; r += 1) for (let c = 1; c <= t.n; c += 1) if (r + c === t.sum) all += 1;
  return ticked.length < all ? { kind: 'missing' } : { kind: 'right', n: all };
}

/** The wheels of the launcher: k red parts out of n, and the seed of its thousand throws. */
export const LAUNCHES = [
  { n: 5, k: 2, seed: 13 },
  { n: 4, k: 1, seed: 6 },
  { n: 10, k: 7, seed: 13 },
];
export const LINE = { start: 50, step: 5, min: 5, max: 95 };
/** The frequency of the red (in percent) every ten throws of the wheel's seeded series. */
export const curveFor = (w) => curveOf(wheel(w.n, w.k, 0), w.seed);
export function settleVerdict(w, his) {
  return his === percentOf(wheel(w.n, w.k, 0)) ? { kind: 'right' } : { kind: 'off' };
}

/** The books of the first solved exercise, as its text gives them; and the experiment of the second. */
export const BOOKS = [3, 8, 1, 6, 10, 4, 3, 6, 4];
export const CLASS = [4, 8];
export const DUO = { sides: ['pile', 'face'], colours: ['rouge', 'vert', 'bleu'], runs: 600, hits: 108 };

// ───────────────────────── the ribbon: the range is the gap between the two ends ─────────────────────────
const AX = { x0: 30, step: 20, y: 150 };
const ax = (v) => AX.x0 + v * AX.step;
export function RangeManip({ tell, win }) {
  const [r, setR] = useState(0);
  const s = SERIES[r % SERIES.length];
  const [[a, b], setEnds] = useState(RIBBON);
  const [verdict, setVerdict] = useState(null);
  const move = (end, d) => {
    const next = end === 0 ? [Math.max(0, Math.min(b - 1, a + d)), b] : [a, Math.max(a + 1, Math.min(AXIS, b + d))];
    if (next[0] === a && next[1] === b) return;
    setEnds(next);
    setVerdict(null);
  };
  const check = () => {
    const v = rangeVerdict(s.values, a, b);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.rWin(a, b));
    else tell(v.kind === 'out' ? T.rOut(v.n) : T.rOver, 'oops', 'bad');
  };
  const again = () => {
    setR(r + 1);
    setEnds(RIBBON);
    setVerdict(null);
    tell(T.rGoal(SERIES[(r + 1) % SERIES.length]));
  };
  const done = verdict === 'right';
  // equal values are stacked
  const seen = {};
  const dots = s.values.map((v) => {
    seen[v] = (seen[v] ?? 0) + 1;
    return { v, level: seen[v] - 1 };
  });
  return (
    <div className="vb-manip sp-board" data-sp-board="range">
      <p className="sp-sign">
        <Rich>{`$${b} - ${a} = ${b - a}$`}</Rich>
      </p>
      <p className="sp-goal">
        <Rich>{T.rGoal(s)}</Rich>
      </p>
      <svg
        className="sp-draw"
        viewBox="0 0 560 210"
        role="img"
        aria-label="les valeurs sur un axe et ton ruban"
        data-sp-ends={`${a},${b}`}
        data-sp-verdict={verdict ?? ''}
      >
        <rect
          className={`sp-ribbon${done ? ' is-ok' : ''}`}
          x={ax(a)}
          y={AX.y + 14}
          width={ax(b) - ax(a)}
          height="16"
          rx="6"
        />
        <path className="sp-end" d={`M${ax(a)} ${AX.y + 34}V40M${ax(b)} ${AX.y + 34}V40`} />
        <line className="sp-axis" x1={ax(0) - 10} x2={ax(AXIS) + 10} y1={AX.y} y2={AX.y} />
        {Array.from({ length: AXIS + 1 }, (_, v) => v).map((v) => (
          <g key={v}>
            <line className="sp-axis" x1={ax(v)} x2={ax(v)} y1={AX.y - (v % 5 ? 4 : 8)} y2={AX.y + (v % 5 ? 4 : 8)} />
            {v % 5 === 0 && (
              <text className="sp-tick" x={ax(v)} y={AX.y + 54} textAnchor="middle">
                {v}
              </text>
            )}
          </g>
        ))}
        {dots.map((d, i) => (
          <circle
            // eslint-disable-next-line react/no-array-index-key -- a series may hold equal values
            key={i}
            className={`sp-dot${verdict === 'out' && (d.v < a || d.v > b) ? ' is-out' : ''}${done ? ' is-ok' : ''}`}
            cx={ax(d.v)}
            cy={AX.y - 22 - d.level * 24}
            r="10"
          />
        ))}
      </svg>
      <div className="vb-keys sp-keys--row">
        {done ? (
          <Key kind="go" data-sp-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key
              kind="mini"
              data-sp-key="a-less"
              aria-label="le bout gauche vers la gauche"
              onClick={() => move(0, -1)}
            >
              ◀
            </Key>
            <span className="sp-count">
              <Rich>{`$${a}$`}</Rich>
            </span>
            <Key kind="mini" data-sp-key="a-more" aria-label="le bout gauche vers la droite" onClick={() => move(0, 1)}>
              ▶
            </Key>
            <Key kind="mini" data-sp-key="b-less" aria-label="le bout droit vers la gauche" onClick={() => move(1, -1)}>
              ◀
            </Key>
            <span className="sp-count">
              <Rich>{`$${b}$`}</Rich>
            </span>
            <Key kind="mini" data-sp-key="b-more" aria-label="le bout droit vers la droite" onClick={() => move(1, 1)}>
              ▶
            </Key>
            <Key kind="go" data-sp-key="check" onClick={check}>
              {T.check}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the histogram: the bar of a class is its count ─────────────────────────
const HG = { x0: 70, w: 140, y: 190, unit: 20 };
export function BarManip({ tell, win }) {
  const [r, setR] = useState(0);
  const h = HISTOS[r % HISTOS.length];
  const [his, setHis] = useState(0);
  const [verdict, setVerdict] = useState(null);
  const step = (d) => {
    const v = Math.max(0, Math.min(BAR_MAX, his + d));
    if (v === his) return;
    setHis(v);
    setVerdict(null);
  };
  const check = () => {
    const v = barVerdict(h, his);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.bWin(h, v.n));
    else tell(v.kind === 'edge' ? T.bEdge(h) : v.kind === 'low' ? T.bLow(h) : T.bOff(h, his), 'oops', 'bad');
  };
  const again = () => {
    setR(r + 1);
    setHis(0);
    setVerdict(null);
    tell(T.bGoal(HISTOS[(r + 1) % HISTOS.length]));
  };
  const done = verdict === 'right';
  const bands = h.edges.slice(0, -1).map((lo, i) => ({ i, n: countIn(h.values, lo, h.edges[i + 1]) }));
  return (
    <div className="vb-manip sp-board" data-sp-board="bar">
      <p className="sp-sign">
        <Rich>{`$${h.edges[h.ask]} \\leqslant x < ${h.edges[h.ask + 1]} \\qquad \\text{effectif} = ${his}$`}</Rich>
      </p>
      <p className="sp-goal">
        <Rich>{T.bGoal(h)}</Rich>
      </p>
      <svg
        className="sp-draw"
        viewBox="0 0 560 240"
        role="img"
        aria-label="l’histogramme et ta barre"
        data-sp-his={his}
        data-sp-verdict={verdict ?? ''}
      >
        {Array.from({ length: BAR_MAX / 2 + 1 }, (_, i) => i * 2).map((v) => (
          <g key={v}>
            <line
              className="sp-grid"
              x1={HG.x0}
              x2={HG.x0 + 3 * HG.w}
              y1={HG.y - v * HG.unit}
              y2={HG.y - v * HG.unit}
            />
            <text className="sp-tick" x={HG.x0 - 10} y={HG.y - v * HG.unit + 5} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {bands.map((band) =>
          band.i === h.ask ? (
            <rect
              key={band.i}
              className={`sp-bar sp-bar--his${done ? ' is-ok' : ''}${verdict && !done ? ' is-off' : ''}`}
              x={HG.x0 + band.i * HG.w}
              y={HG.y - his * HG.unit}
              width={HG.w}
              height={his * HG.unit}
            />
          ) : (
            <rect
              key={band.i}
              className="sp-bar"
              x={HG.x0 + band.i * HG.w}
              y={HG.y - band.n * HG.unit}
              width={HG.w}
              height={band.n * HG.unit}
            />
          ),
        )}
        <line className="sp-axis" x1={HG.x0} x2={HG.x0 + 3 * HG.w + 12} y1={HG.y} y2={HG.y} />
        <line className="sp-axis" x1={HG.x0} x2={HG.x0} y1={HG.y} y2={HG.y - BAR_MAX * HG.unit - 10} />
        {h.edges.map((e, i) => (
          <text key={e} className="sp-tick" x={HG.x0 + i * HG.w} y={HG.y + 22} textAnchor="middle">
            {e}
          </text>
        ))}
        <text className="sp-axis__name" x={HG.x0 + 3 * HG.w + 14} y={HG.y + 42} textAnchor="end">
          {h.unit}
        </text>
        <text className="sp-axis__name" x={HG.x0 + 10} y={HG.y - BAR_MAX * HG.unit - 12}>
          {T.bY}
        </text>
      </svg>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-sp-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key kind="mini" data-sp-key="less" aria-label="une barre plus basse" onClick={() => step(-1)}>
              −
            </Key>
            <span className="sp-count">
              <Rich>{`$${his}$`}</Rich>
            </span>
            <Key kind="mini" data-sp-key="more" aria-label="une barre plus haute" onClick={() => step(1)}>
              +
            </Key>
            <Key kind="go" data-sp-key="check" onClick={check}>
              {T.check}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the wheel: a probability is a share of equal parts ─────────────────────────
const WH = { cx: 280, cy: 112, r: 96 };
const sector = (i, n) => {
  const at = (k) => {
    const t = (2 * Math.PI * k) / n - Math.PI / 2;
    return `${(WH.cx + WH.r * Math.cos(t)).toFixed(2)} ${(WH.cy + WH.r * Math.sin(t)).toFixed(2)}`;
  };
  return `M${WH.cx} ${WH.cy}L${at(i)}A${WH.r} ${WH.r} 0 0 1 ${at(i + 1)}Z`;
};
export function WheelManip({ tell, win }) {
  const [r, setR] = useState(0);
  const w = WHEELS[r % WHEELS.length];
  const [k, setK] = useState(0);
  const [verdict, setVerdict] = useState(null);
  const step = (d) => {
    const v = Math.max(0, Math.min(w.n, k + d));
    if (v === k) return;
    setK(v);
    setVerdict(null);
  };
  const check = () => {
    const v = wheelVerdict(w, k);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.wWin(w, k));
    else tell(T.wOff(w, k), 'oops', 'bad');
  };
  const again = () => {
    setR(r + 1);
    setK(0);
    setVerdict(null);
    tell(T.wGoal(WHEELS[(r + 1) % WHEELS.length]));
  };
  const done = verdict === 'right';
  return (
    <div className="vb-manip sp-board" data-sp-board="wheel">
      <p className="sp-sign">
        <Rich>{`$p(\\text{vert}) = \\dfrac{${k}}{${w.n}}$`}</Rich>
      </p>
      <p className="sp-goal">
        <Rich>{T.wGoal(w)}</Rich>
      </p>
      <svg
        className="sp-draw"
        viewBox="0 0 560 224"
        role="img"
        aria-label="la roue et ses parts vertes"
        data-sp-green={k}
        data-sp-verdict={verdict ?? ''}
      >
        {Array.from({ length: w.n }, (_, i) => (
          <path key={i} className={`sp-part${i < k ? ' is-green' : ''}`} d={sector(i, w.n)} />
        ))}
        <circle className={`sp-rim${done ? ' is-ok' : ''}`} cx={WH.cx} cy={WH.cy} r={WH.r} />
        <circle className="sp-hub" cx={WH.cx} cy={WH.cy} r="9" />
        <path className="sp-pointer" d={`M${WH.cx - 11} 2H${WH.cx + 11}L${WH.cx} 22Z`} />
      </svg>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-sp-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <>
            <Key kind="mini" data-sp-key="less" aria-label="une part verte de moins" onClick={() => step(-1)}>
              −
            </Key>
            <span className="sp-count">
              <Rich>{`$${k}$`}</Rich>
            </span>
            <Key kind="mini" data-sp-key="more" aria-label="une part verte de plus" onClick={() => step(1)}>
              +
            </Key>
            <Key kind="go" data-sp-key="check" onClick={check}>
              {T.check}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the table: two experiments, every cell an outcome ─────────────────────────
export function TableManip({ tell, win }) {
  const [r, setR] = useState(0);
  const t = TABLES[r % TABLES.length];
  const [ticked, setTicked] = useState([]);
  const [verdict, setVerdict] = useState(null);
  const toggle = (cell) => {
    setTicked((list) => (list.includes(cell) ? list.filter((c) => c !== cell) : [...list, cell]));
    setVerdict(null);
  };
  const check = () => {
    const v = tableVerdict(t, ticked);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.tWin(t, v.n));
    else tell(v.kind === 'none' ? T.tNone(t) : v.kind === 'wrong' ? T.tWrong(t) : T.tMissing(t), 'oops', 'bad');
  };
  const again = () => {
    setR(r + 1);
    setTicked([]);
    setVerdict(null);
    tell(T.tGoal(TABLES[(r + 1) % TABLES.length]));
  };
  const done = verdict === 'right';
  const side = Array.from({ length: t.n }, (_, i) => i + 1);
  return (
    <div className="vb-manip sp-board" data-sp-board="table" data-sp-verdict={verdict ?? ''}>
      <p className="sp-sign">
        <Rich>{`$p(\\text{somme} = ${t.sum}) = \\dfrac{${ticked.length}}{${t.n * t.n}}$`}</Rich>
      </p>
      <p className="sp-goal">
        <Rich>{T.tGoal(t)}</Rich>
      </p>
      <div className="sp-table" style={{ '--sp-n': t.n }} data-sp-ticked={ticked.length}>
        <span className="sp-head sp-head--corner">+</span>
        {side.map((c) => (
          <span key={`c${c}`} className="sp-head sp-head--col">
            {c}
          </span>
        ))}
        {side.map((row) => [
          <span key={`r${row}`} className="sp-head sp-head--row">
            {row}
          </span>,
          ...side.map((c) => {
            const cell = `${row},${c}`;
            const on = ticked.includes(cell);
            return (
              <button
                type="button"
                key={cell}
                className={`sp-cell${on ? ' is-on' : ''}${on && done ? ' is-ok' : ''}`}
                data-sp-cell={cell}
                aria-pressed={on}
                aria-label={`ligne ${row}, colonne ${c}`}
                disabled={done}
                onClick={() => toggle(cell)}
              >
                {on ? row + c : ''}
              </button>
            );
          }),
        ])}
      </div>
      <div className="vb-keys">
        {done ? (
          <Key kind="go" data-sp-key="again" onClick={again}>
            {T.again}
          </Key>
        ) : (
          <Key kind="go" data-sp-key="check" onClick={check}>
            {T.check}
          </Key>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the launcher: a frequency settles near the probability ─────────────────────────
const LG = { x0: 62, y0: 196, w: 450, h: 170 };
const lx = (t) => LG.x0 + (t * LG.w) / 1000;
const ly = (f) => LG.y0 - (f * LG.h) / 100;
export function LaunchManip({ tell, win }) {
  const [r, setR] = useState(0);
  const w = LAUNCHES[r % LAUNCHES.length];
  const [his, setHis] = useState(LINE.start);
  const [verdict, setVerdict] = useState(null); // once launched: 'right' or 'off'
  const step = (d) => setHis((v) => Math.max(LINE.min, Math.min(LINE.max, v + d * LINE.step)));
  const run = () => {
    const v = settleVerdict(w, his);
    setVerdict(v.kind);
    if (v.kind === 'right') win(T.lWin(w, his));
    else tell(T.lOff(his), 'oops', 'bad');
  };
  const again = () => {
    setR(r + 1);
    setHis(LINE.start);
    setVerdict(null);
    tell(T.lGoal(LAUNCHES[(r + 1) % LAUNCHES.length]));
  };
  const done = verdict === 'right';
  const curve = verdict
    ? curveFor(w)
        .map(([t, f], i) => `${i ? 'L' : 'M'}${lx(t).toFixed(1)} ${ly(f).toFixed(1)}`)
        .join('')
    : '';
  return (
    <div className="vb-manip sp-board" data-sp-board="launch" data-sp-wheel={`${w.k}/${w.n}`}>
      <p className="sp-sign">
        <Rich>{`$\\text{ta ligne} = ${his}\\,\\%$`}</Rich>
      </p>
      <p className="sp-goal">
        <Rich>{T.lGoal(w)}</Rich>
      </p>
      <svg
        className="sp-draw"
        viewBox="0 0 560 240"
        role="img"
        aria-label="la fréquence du rouge au fil des lancers et ta ligne"
        data-sp-his={his}
        data-sp-verdict={verdict ?? ''}
      >
        {[0, 20, 40, 60, 80, 100].map((f) => (
          <g key={f}>
            <line className="sp-grid" x1={LG.x0} x2={lx(1000)} y1={ly(f)} y2={ly(f)} />
            <text className="sp-tick" x={LG.x0 - 8} y={ly(f) + 5} textAnchor="end">
              {f}
            </text>
          </g>
        ))}
        {[0, 200, 400, 600, 800, 1000].map((t) => (
          <text key={t} className="sp-tick" x={lx(t)} y={LG.y0 + 20} textAnchor="middle">
            {t === 1000 ? '1\u202f000' : t}
          </text>
        ))}
        <line className="sp-axis" x1={LG.x0} x2={lx(1000) + 12} y1={LG.y0} y2={LG.y0} />
        <line className="sp-axis" x1={LG.x0} x2={LG.x0} y1={LG.y0} y2={ly(100) - 8} />
        <text className="sp-axis__name" x={lx(1000) + 12} y={LG.y0 + 40} textAnchor="end">
          {T.lX}
        </text>
        <text className="sp-axis__name" x={LG.x0 + 8} y={ly(100) - 10}>
          {T.lY}
        </text>
        <line className={`sp-his${done ? ' is-ok' : ''}`} x1={LG.x0} x2={lx(1000)} y1={ly(his)} y2={ly(his)} />
        {curve && <path key={r} className="sp-curve" d={curve} pathLength="1" data-sp-curve="" />}
      </svg>
      <div className="vb-keys">
        {verdict ? (
          <Key kind="go" data-sp-key="again" onClick={again}>
            {done ? T.again : T.lOther}
          </Key>
        ) : (
          <>
            <Key kind="mini" data-sp-key="less" aria-label="une ligne plus basse" onClick={() => step(-1)}>
              −
            </Key>
            <span className="sp-count">
              <Rich>{`$${his}\\,\\%$`}</Rich>
            </span>
            <Key kind="mini" data-sp-key="more" aria-label="une ligne plus haute" onClick={() => step(1)}>
              +
            </Key>
            <Key kind="go" data-sp-key="run" onClick={run}>
              {T.lRun}
            </Key>
          </>
        )}
      </div>
    </div>
  );
}

// ───────────────────────── the pictures of the solved exercises ─────────────────────────
/**
 * The nine pupils' books. What is drawn follows the lines written (`shown`): 1 — the smallest and the greatest value
 * are ringed where the text gives them, and the range; 2 — the sum and the mean; 3 — the cards are RANGED (not before:
 * ranging is the step the median asks for) and the middle one is marked; 4 — the cards of the class.
 */
export function BooksPicture({ shown }) {
  const sorted = [...BOOKS].sort((u, v) => u - v);
  const cards = shown >= 3 ? sorted : BOOKS;
  const sum = sorted.reduce((s, v) => s + v, 0);
  const mid = (sorted.length - 1) / 2;
  const last = sorted[sorted.length - 1];
  const inClass = (v) => v >= CLASS[0] && v < CLASS[1];
  return (
    <div className="sp-books" data-sp-shown={shown}>
      <p className="sp-books__name">{shown >= 3 ? T.pSorted : T.pGiven}</p>
      <div className="sp-cards">
        {cards.map((v, i) => (
          <span
            // eslint-disable-next-line react/no-array-index-key -- a series may hold equal values
            key={i}
            className={`sp-card${shown >= 1 && (v === sorted[0] || v === last) ? ' is-end' : ''}${shown >= 3 && i === mid ? ' is-mid' : ''}${shown >= 4 && inClass(v) ? ' is-class' : ''}`}
          >
            {v}
          </span>
        ))}
      </div>
      <ul className="sp-notes">
        {shown >= 1 && (
          <li>
            <Rich>{`$${last} - ${sorted[0]} = ${last - sorted[0]}$`}</Rich>
          </li>
        )}
        {shown >= 2 && (
          <li>
            <Rich>{`$${sum} \\div ${sorted.length} = ${num(sum / sorted.length)}$`}</Rich>
          </li>
        )}
        {shown >= 3 && (
          <li>
            <Rich>{`$${mid + 1}^{\\text{e}} \\text{ valeur} = ${sorted[mid]}$`}</Rich>
          </li>
        )}
        {shown >= 4 && (
          <li>
            <Rich>{`$${CLASS[0]} \\leqslant x < ${CLASS[1]} \\quad\\longrightarrow\\quad ${sorted.filter(inClass).length}$`}</Rich>
          </li>
        )}
      </ul>
    </div>
  );
}

/**
 * The coin and the wheel of three colours in a double-entry table. What is drawn follows the lines written (`shown`):
 * 1 — the six cells are numbered; 2 — the cell (pile ; rouge) is ringed; 3 — the cells without red are tinted;
 * 4 — the frequency of the simulation.
 */
export function DuoPicture({ shown }) {
  return (
    <div className="sp-duo" data-sp-shown={shown}>
      <div className="sp-table sp-table--duo" style={{ '--sp-n': DUO.colours.length }}>
        <span className="sp-head sp-head--corner" />
        {DUO.colours.map((c) => (
          <span key={c} className="sp-head sp-head--col">
            {c}
          </span>
        ))}
        {DUO.sides.map((s, i) => [
          <span key={s} className="sp-head sp-head--row">
            {s}
          </span>,
          ...DUO.colours.map((c, j) => (
            <span
              key={`${s}-${c}`}
              className={`sp-cell sp-cell--still${shown >= 2 && i === 0 && j === 0 ? ' is-on' : ''}${shown >= 3 && j > 0 ? ' is-tint' : ''}`}
            >
              {shown >= 1 ? i * DUO.colours.length + j + 1 : ''}
            </span>
          )),
        ])}
      </div>
      {shown >= 4 && (
        <p className="sp-duo__freq">
          <Rich>{`$\\dfrac{${DUO.hits}}{${DUO.runs}} = ${num(DUO.hits / DUO.runs)}$`}</Rich>
        </p>
      )}
    </div>
  );
}
