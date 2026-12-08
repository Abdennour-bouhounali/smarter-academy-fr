/**
 * « L’ATELIER DE THALÈS » — the workbench's tool of its lesson (`tools.js`) (id `thales-atelier`). Two lines
 * cross at A; he DRAGS M and N along them (pointer, arrows, steppers) and sees, three ways at once, the three ratios
 * AM/AB, AN/AC, MN/BC: as fractions on the formula line, as bars, as words — they take ONE colour when they are equal.
 * The lock keeps (MN) ∥ (BC) (N follows M); free, he tilts (MN) and watches the ratios part. « Emboîtés ↔ Papillon »
 * slides the small triangle through A (animated). Four views: « La figure », « Mesurer » (what cannot be reached: the
 * tree, the tower, the river, the pinhole…, thirteen real situations), « Le tableau » (the ratio table and its cross
 * product), « Le testeur » (the converse: four lengths and the order of the points). Nothing is asked, judged, counted
 * or kept. The mathematics and the words: `../thalesAtelier.js`; the drawings: `./thalesPictures.jsx`.
 * The hooks of a walk: the root carries `data-lab-situation`, `data-lab-view`, `data-lab-m`, `data-lab-n`,
 * `data-lab-lock`, `data-lab-kind`, `data-lab-parallel`, `data-lab-unknown`, `data-lab-result`, `data-lab-hide`,
 * `data-lab-test`, `data-lab-anim`; every control its own `data-lab-…`.
 */
import { useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { approx, magnitude, minus, read, write } from '../../../gameworld/kit/exact';
import { Atelier, Chips, Go, Panel, Situations, Stepper, Tabs, Tex } from './labKit';
import { Icon, Scene } from './thalesPictures';
import {
  FIG,
  HIDE,
  SITUATIONS,
  VIEWS,
  benchOf,
  figureFrame,
  figureTex,
  figureWords,
  frameOf,
  groupsOf,
  linesOf,
  moved,
  nFollowing,
  nTex,
  nText,
  pointsOf,
  ratiosOf,
  roundTex,
  settle,
  situationOf,
  snapAlong,
  startOf,
  stepAlong,
  tableOf,
  testOf,
  testPoints,
  valueTex,
} from '../thalesAtelier';
import './thalesAtelier.css';

const NB = ' ';
const KEYS = ['s1', 'b1', 's2', 'b2'];
const KINDS = [
  { id: 'nested', label: 'Emboîtés' },
  { id: 'papillon', label: 'Papillon' },
];
const SIDES = [
  {
    id: 'same',
    label: (
      <>
        Du même côté que <Tex>M</Tex>
      </>
    ),
  },
  { id: 'other', label: 'De l’autre côté' },
];
const num = (x) => approx(read(x));
const toPx = (fr) => (p) => [fr.ox + p[0] * fr.s, fr.oy + p[1] * fr.s];
const ln = (p, q, { key, ...props } = {}) => <line key={key} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} {...props} />;
const reduced = () =>
  typeof window === 'undefined' || !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/** Where the pointer is, in the SVG's own coordinates. */
function svgPoint(el, e) {
  const m = el?.getScreenCTM?.();
  if (!m) return null;
  const pt = el.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  return pt.matrixTransform(m.inverse());
}

/**
 * A displayed (m, n) that glides to its new place, with the frame's fit (0 nested, 1 papillon) gliding along:
 * `run(from, to, ms, done, fit)`; null when at rest.
 */
function useGlide() {
  const [shown, setShown] = useState(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  const run = (from, to, ms, done, fit = [0, 0]) => {
    cancelAnimationFrame(frame.current);
    if (reduced()) {
      setShown(null);
      done?.();
      return;
    }
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / ms);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      setShown({
        m: from.m + (to.m - from.m) * e,
        n: from.n + (to.n - from.n) * e,
        fit: fit[0] + (fit[1] - fit[0]) * e,
      });
      if (k < 1) frame.current = requestAnimationFrame(tick);
      else {
        setShown(null);
        done?.();
      }
    };
    frame.current = requestAnimationFrame(tick);
  };
  return [shown, run];
}

/** Two little arrows on a segment, pointing along `dir`: the mark of parallel lines. */
function Chevrons({ p, q, dir, cls }) {
  const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
  const L = Math.hypot(dir[0], dir[1]) || 1;
  const [ux, uy] = [dir[0] / L, dir[1] / L];
  const arrow = (o) => {
    const c = [m[0] + ux * o, m[1] + uy * o];
    const back = [c[0] - ux * 8, c[1] - uy * 8];
    return `M${back[0] - uy * 6} ${back[1] + ux * 6} L${c[0]} ${c[1]} L${back[0] + uy * 6} ${back[1] - ux * 6}`;
  };
  return <path d={`${arrow(-4)} ${arrow(5)}`} className={`th-chev ${cls}`} />;
}

/** A point's letter, set outward from the other line (italic, the size of a figure's letter). */
const Letter = ({ at, from, c, d = 18 }) => {
  const L = Math.hypot(at[0] - from[0], at[1] - from[1]) || 1;
  const x = at[0] + ((at[0] - from[0]) / L) * d;
  const y = at[1] + ((at[1] - from[1]) / L) * d;
  return (
    <text x={x} y={y + 6} textAnchor="middle" className="th-letter">
      {c}
    </text>
  );
};

// ───────────────────────── view 1: the figure he drags ─────────────────────────

/** The size of a box on screen (the SVG takes it whole: its text is never scaled down). */
function useSize(ref, fallback) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) =>
      setSize({
        w: Math.max(240, Math.round(e.contentRect.width)),
        h: Math.max(160, Math.round(e.contentRect.height)),
      }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}
const lerp = (a, b, f) => ({ s: a.s + (b.s - a.s) * f, ox: a.ox + (b.ox - a.ox) * f, oy: a.oy + (b.oy - a.oy) * f });

function FigureView({ s, shown, set, glide }) {
  const box = useRef(null);
  const { w, h } = useSize(box, { w: 540, h: 300 });
  const svg = useRef(null);
  const [held, setHeld] = useState(null);
  // nested: the triangle fills the whole box; papillon: room for both wings — the frame glides from one to the other
  const papillon = num(s.m) < 0 || num(s.n) < 0;
  const fit = shown ? shown.fit : papillon ? 1 : 0;
  const fr = lerp(figureFrame(FIG, w, h, 36, false), figureFrame(FIG, w, h, 36, true), fit);
  const X = toPx(fr);
  const { u, v } = linesOf(FIG);
  const dm = shown ? shown.m : num(s.m);
  const dn = shown ? shown.n : num(s.n);
  const P = Object.fromEntries(Object.entries(pointsOf(FIG, dm, dn)).map(([k, p]) => [k, X(p)]));
  const ab = num(FIG.AB);
  const ac = num(FIG.AC);
  const far = pointsOf(FIG, -ab * 1.1, -ac * 1.1);
  const near = pointsOf(FIG, ab * 1.1, ac * 1.1);
  const r = ratiosOf(FIG, s.m, s.n);
  const g = groupsOf(r);

  const live = useRef(null);
  live.current = { s, fr };
  useEffect(() => {
    if (!held) return undefined;
    const move = (e) => {
      const p = svgPoint(svg.current, e);
      if (!p) return;
      const { fr: f, s: cur } = live.current;
      const x = (p.x - f.ox) / f.s;
      const y = (p.y - f.oy) / f.s;
      const d = held === 'm' ? u : v;
      set(held, snapAlong(FIG, held, x * d[0] + y * d[1], held === 'm' ? cur.m : cur.n));
    };
    const up = () => setHeld(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [held]); // eslint-disable-line react-hooks/exhaustive-deps

  const key = (which) => (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    set(which, stepAlong(FIG, which, which === 'm' ? s.m : s.n, d));
  };
  const handle = (which, c) => (
    <g
      className={`th-handle${held === which ? ' is-held' : ''}`}
      tabIndex={0}
      role="slider"
      aria-label={`Le point ${c}`}
      aria-valuenow={num(which === 'm' ? s.m : s.n)}
      onPointerDown={(e) => {
        e.preventDefault();
        setHeld(which);
      }}
      onKeyDown={key(which)}
      data-lab-drag={c}
    >
      <circle cx={P[c][0]} cy={P[c][1]} r="22" className="th-handle__halo" />
      <circle cx={P[c][0]} cy={P[c][1]} r="10" className="th-handle__dot" />
    </g>
  );
  const bars = [
    { id: 'm', top: 'AM', bot: 'AB', a: magnitude(read(s.m)), b: FIG.AB, v: num(r.rM), exact: r.rM },
    { id: 'n', top: 'AN', bot: 'AC', a: magnitude(read(s.n)), b: FIG.AC, v: num(r.rN), exact: r.rN },
    { id: 'mn', top: 'MN', bot: 'BC', a: r.MN, b: FIG.BC, v: r.rMN, exact: r.parallel ? r.rM : null },
  ];
  const tilt = () => {
    const n2 = stepAlong(FIG, 'n', s.n, 1);
    set('n', n2 === s.n ? stepAlong(FIG, 'n', s.n, -1) : n2, { lock: false });
  };
  const bcDir = [P.C[0] - P.B[0], P.C[1] - P.B[1]];
  return (
    <div className="th-view th-figure" data-lab-view-on="figure">
      <div className="th-box" ref={box}>
        <svg
          ref={svg}
          className={`th-svg th-svg--fill${held ? ' is-dragging' : ''}`}
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label="La figure de Thalès"
          data-lab-fit={papillon ? 'papillon' : 'nested'}
        >
          {ln(X(far.B), X(near.B), { className: 'th-axis' })}
          {ln(X(far.C), X(near.C), { className: 'th-axis' })}
          <polygon points={[P.A, P.B, P.C].map((p) => p.join(',')).join(' ')} className="th-tri is-big" />
          <polygon
            points={[P.A, P.M, P.N].map((p) => p.join(',')).join(' ')}
            className={`th-tri is-small${r.parallel ? ' is-ok' : ''}`}
          />
          {ln(P.B, P.C, { className: 'th-seg is-bc' })}
          {ln(P.M, P.N, {
            className: `th-seg is-mn${r.parallel ? ' is-ok' : ''}`,
            'data-lab-mn': r.parallel ? 'parallel' : 'tilted',
          })}
          {r.parallel && !shown ? (
            <>
              <Chevrons p={P.B} q={P.C} dir={bcDir} cls="is-bc" />
              <Chevrons p={P.M} q={P.N} dir={bcDir} cls="is-mn" />
            </>
          ) : null}
          <circle cx={P.A[0]} cy={P.A[1]} r="5" className="th-dot is-a" />
          {['B', 'C'].map((c) => (
            <circle key={c} cx={P[c][0]} cy={P[c][1]} r="5" className="th-dot" />
          ))}
          <text x={P.A[0]} y={P.A[1] - 14} textAnchor="middle" className="th-letter">
            A
          </text>
          <Letter at={P.B} from={P.C} c="B" />
          <Letter at={P.C} from={P.B} c="C" />
          {handle('m', 'M')}
          {handle('n', 'N')}
          <Letter at={P.M} from={P.N} c="M" d={24} />
          <Letter at={P.N} from={P.M} c="N" d={24} />
        </svg>
      </div>
      <div className="th-cards" data-lab-bars>
        {bars.map((b) => (
          <div key={b.id} className={`th-card is-${g[b.id]}`} data-lab-ratio={b.id} data-lab-group={g[b.id]}>
            <span className="th-card__frac">
              <Tex>{`\\dfrac{${b.top}}{${b.bot}}${b.a ? `=\\dfrac{${nTex(b.a)}}{${nTex(b.b)}}` : ''}`}</Tex>
              <b>
                <Tex>{b.exact ? `=${valueTex(b.exact)}` : `\\approx ${roundTex(b.v)}`}</Tex>
              </b>
            </span>
            <span className="th-card__track">
              <i style={{ width: `${Math.min(1, b.v) * 100}%` }} />
            </span>
          </div>
        ))}
      </div>
      <div className="th-row">
        <Chips name="kind" items={KINDS} on={r.kind} onPick={(k) => k !== r.kind && glide.swap()} />
        <button
          type="button"
          className={`th-toggle${s.lock ? ' is-on' : ''}`}
          aria-pressed={s.lock}
          onClick={() => set(null, null, { lock: !s.lock })}
          data-lab-lock={s.lock ? 'on' : 'off'}
        >
          <i aria-hidden="true" />
          <Tex>{'(MN)\\parallel(BC)'}</Tex>
        </button>
        <Go quiet onClick={tilt} data-lab-tilt>
          Pencher
        </Go>
        <Go quiet disabled={r.parallel} onClick={() => set('n', nFollowing(FIG, s.m))} data-lab-straighten>
          Redresser
        </Go>
      </div>
    </div>
  );
}

// ───────────────────────── view 2: measure what you cannot reach ─────────────────────────

function MeasureView({ sit, s, put }) {
  const M = sit.meas;
  const b = benchOf(sit, s.meas, s.unknown);
  const texts = Object.fromEntries(
    KEYS.map((k) => [k, k === s.unknown ? nText(Math.round(num(b.x) * 100) / 100) : nText(b.all[k])]),
  );
  const setVal = (k, v) => put({ meas: { ...s.meas, [k]: v } });
  const pickUnknown = (k) => {
    if (k === s.unknown) return;
    put({ unknown: k, meas: { ...s.meas, [s.unknown]: Math.round(num(b.x) * 1000) / 1000 } });
  };
  return (
    <div className="th-view th-measure" data-lab-view-on="measure">
      <Scene sit={sit} all={b.all} texts={texts} unknown={s.unknown} beat={write(b.x)} />
      <div className="th-cross" data-lab-cross>
        <Tex>{b.cross}</Tex>
      </div>
      <div className="th-knowns">
        {KEYS.filter((k) => k !== s.unknown).map((k) => (
          <Stepper
            key={k}
            name={`meas-${M[k].name}`}
            label={
              <>
                <Tex>{M[k].name}</Tex> {M[k].word}
              </>
            }
            value={s.meas[k]}
            show={<Tex>{`${nTex(s.meas[k])}\\text{${NB}${M.unit}}`}</Tex>}
            min={M[k].range[0]}
            max={M[k].range[1]}
            step={M[k].range[2]}
            onStep={(v) => setVal(k, v)}
          />
        ))}
      </div>
      <Chips
        name="unknown"
        label="Je cherche"
        items={KEYS.map((k) => ({ id: k, label: <Tex>{M[k].name}</Tex> }))}
        on={s.unknown}
        onPick={pickUnknown}
      />
    </div>
  );
}

// ───────────────────────── view 3: the ratio table ─────────────────────────

function TableView({ sit, s, put }) {
  const { fig } = sit;
  const T = tableOf(fig, s.tm, s.hide);
  const kind = num(s.tm) < 0 ? -1 : 1;
  const k = num(T.k);
  const fr = frameOf(Object.values(pointsOf(fig, kind * k * num(fig.AB), kind * k * num(fig.AC))), 230, 160, 24);
  const X = toPx(fr);
  const P = Object.fromEntries(
    Object.entries(pointsOf(fig, kind * k * num(fig.AB), kind * k * num(fig.AC))).map(([c, p]) => [c, X(p)]),
  );
  const cls = (c) =>
    `th-cell${c === s.hide ? ' is-hidden' : ''}${T.diagonals[0].includes(c) ? ' is-d1' : ''}${T.diagonals[1].includes(c) ? ' is-d2' : ''}`;
  const row = (cells, title) => (
    <tr>
      <th>{title}</th>
      {cells.map((c) => (
        <td key={c}>
          <button type="button" className={cls(c)} onClick={() => put({ hide: c })} data-lab-cell={c}>
            <small>
              <Tex>{c}</Tex>
            </small>
            {c === s.hide ? (
              <b key={`${c}${s.tm}`} className="th-cell__q">
                <span className="th-cell__mark">?</span>
                <span className="th-cell__val">
                  <Tex>{valueTex(T.cells[c])}</Tex>
                </span>
              </b>
            ) : (
              <b>
                <Tex>{nTex(T.cells[c])}</Tex>
              </b>
            )}
          </button>
        </td>
      ))}
    </tr>
  );
  return (
    <div className="th-view th-table" data-lab-view-on="table">
      <div className="th-table__wrap">
        <table className="th-grid" data-lab-table>
          <tbody>
            {row(
              T.top,
              <>
                Le petit triangle <Tex>AMN</Tex>
              </>,
            )}
            {row(
              T.bottom,
              <>
                Le grand triangle <Tex>ABC</Tex>
              </>,
            )}
          </tbody>
        </table>
        <div className="th-k" aria-hidden="true">
          <span>
            <Tex>{`\\times ${valueTex(T.k)}`}</Tex>
          </span>
          <i />
        </div>
      </div>
      <p className="th-hint">{`Touche une case${NB}: elle devient l’inconnue, le produit en croix la retrouve.`}</p>
      <div className="th-table__low">
        <svg className="th-mini" viewBox="0 0 230 160" width="230" height="160" role="img" aria-label="La figure">
          <polygon points={[P.A, P.B, P.C].map((p) => p.join(',')).join(' ')} className="th-tri is-big" />
          <polygon points={[P.A, P.M, P.N].map((p) => p.join(',')).join(' ')} className="th-tri is-small is-ok" />
          {HIDE.map((c) =>
            ln(P[c[0]], P[c[1]], { key: c, className: `th-mini__seg${c === s.hide ? ' is-hidden' : ''}` }),
          )}
          {['A', 'M', 'N', 'B', 'C'].map((c) => (
            <Letter
              key={c}
              at={P[c]}
              from={c === 'A' ? [(P.B[0] + P.C[0]) / 2, (P.B[1] + P.C[1]) / 2] : P.A}
              c={c}
              d={13}
            />
          ))}
        </svg>
        <Panel title="Le produit en croix" className="th-crossbox" data-lab-products>
          <p>
            <Tex>{T.crossLetters}</Tex>
          </p>
          <p className="th-crossbox__num">
            <Tex>{T.crossNumbers}</Tex>
          </p>
          <p className="th-crossbox__eq">
            <Tex>{T.products}</Tex>
          </p>
        </Panel>
      </div>
    </div>
  );
}

// ───────────────────────── view 4: the parallel tester (the converse) ─────────────────────────

function TesterView({ s }) {
  const box = useRef(null);
  const { w, h } = useSize(box, { w: 540, h: 240 });
  const t = s.test;
  const R = testOf(t);
  const U = testPoints(t);
  const { u, v } = linesOf(FIG);
  const L1 = 1.12 * Math.max(t.ab, t.am);
  const L2 = 1.12 * Math.max(t.ac, t.an);
  const ends = [
    [-u[0] * L1, -u[1] * L1],
    [u[0] * L1, u[1] * L1],
    [-v[0] * L2, -v[1] * L2],
    [v[0] * L2, v[1] * L2],
  ];
  const fr = frameOf(ends, w, h, 30);
  const X = toPx(fr);
  const P = Object.fromEntries(Object.entries(U).map(([c, p]) => [c, X(p)]));
  const order = (pts) =>
    pts
      .sort((a, b) => a[1] - b[1])
      .map((p) => p[0])
      .join(',\\ ');
  const n = t.side === 'other' ? -t.an : t.an;
  return (
    <div className="th-view th-tester" data-lab-view-on="tester">
      <div className="th-box" ref={box}>
        <svg
          className="th-svg th-svg--fill"
          width={w}
          height={h}
          viewBox={`0 0 ${w} ${h}`}
          role="img"
          aria-label="La figure du testeur"
        >
          {ln(X(ends[0]), X(ends[1]), { className: 'th-axis' })}
          {ln(X(ends[2]), X(ends[3]), { className: 'th-axis' })}
          <polygon points={[P.A, P.B, P.C].map((p) => p.join(',')).join(' ')} className="th-tri is-big" />
          <polygon
            points={[P.A, P.M, P.N].map((p) => p.join(',')).join(' ')}
            className={`th-tri is-small${R.parallel ? ' is-ok' : ''}`}
          />
          {ln(P.B, P.C, { className: 'th-seg is-bc' })}
          {ln(P.M, P.N, { className: `th-seg is-mn${R.parallel ? ' is-ok' : ''}` })}
          {R.parallel ? (
            <>
              <Chevrons p={P.B} q={P.C} dir={[P.C[0] - P.B[0], P.C[1] - P.B[1]]} cls="is-bc" />
              <Chevrons p={P.M} q={P.N} dir={[P.C[0] - P.B[0], P.C[1] - P.B[1]]} cls="is-mn" />
            </>
          ) : null}
          {['A', 'M', 'N', 'B', 'C'].map((c) => (
            <circle
              key={c}
              cx={P[c][0]}
              cy={P[c][1]}
              r="5"
              className={`th-dot${c === 'M' || c === 'N' ? ' is-gold' : ''}`}
            />
          ))}
          <text x={P.A[0]} y={P.A[1] - 14} textAnchor="middle" className="th-letter">
            A
          </text>
          <Letter at={P.B} from={P.C} c="B" />
          <Letter at={P.C} from={P.B} c="C" />
          <Letter at={P.M} from={P.N} c="M" />
          <Letter at={P.N} from={P.M} c="N" />
        </svg>
      </div>
      <div className="th-order" data-lab-order={R.order ? 'same' : 'other'}>
        <span className="th-order__cap">L’ordre des points</span>
        <span className="th-order__line">
          <Tex>
            {order([
              ['A', 0],
              ['M', t.am],
              ['B', t.ab],
            ])}
          </Tex>
        </span>
        <span className="th-order__line">
          <Tex>
            {order([
              ['A', 0],
              ['N', n],
              ['C', t.ac],
            ])}
          </Tex>
        </span>
        <b className={R.order ? 'is-ok' : 'is-off'}>{R.order ? 'le même ordre' : 'pas le même ordre'}</b>
      </div>
      <div className={`th-test ${R.parallel ? 'is-ok' : 'is-off'}`} data-lab-verdict={R.parallel ? 'parallel' : 'not'}>
        <p>
          <Tex>{R.tex}</Tex>
        </p>
        <p className="th-test__cross">
          <Tex>{R.cross}</Tex>
        </p>
      </div>
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function ThalesAtelier({ state, setState }) {
  const s = settle(state);
  const sit = situationOf(s.sit);
  const { fig } = sit;
  const [shown, run] = useGlide();

  const put = (patch) => setState((w) => ({ ...settle(w), ...patch }));
  /** M or N moved to `value` (the lock decides the other), and/or a patch. */
  const set = (which, value, patch = {}) =>
    setState((w) => {
      const cur = { ...settle(w), ...patch };
      return which ? { ...cur, ...moved(FIG, cur, which, value) } : cur;
    });
  const fitOf = (m, n) => (num(m) < 0 || num(n) < 0 ? 1 : 0);
  const intro = (m, n) =>
    run({ m: num(m) * 0.25, n: num(n) * 0.25 }, { m: num(m), n: num(n) }, 1100, null, [fitOf(m, n), fitOf(m, n)]);
  const glide = {
    swap: () => {
      const to = { m: write(minus(0, s.m)), n: write(minus(0, s.n)) };
      run({ m: num(s.m), n: num(s.n) }, { m: num(to.m), n: num(to.n) }, 900, () => put(to), [
        fitOf(s.m, s.n),
        fitOf(to.m, to.n),
      ]);
    },
  };
  // the atelier opens ALIVE: the tree's figure, the small triangle growing from A to its place
  useEffect(() => {
    if (state == null) intro(s.m, s.n);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const pick = (id) => {
    const st = startOf(id);
    put({ ...st });
    intro(st.m, st.n);
  };
  const r = ratiosOf(FIG, s.m, s.n);
  const b = benchOf(sit, s.meas, s.unknown);
  const T = tableOf(fig, s.tm, s.hide);
  const R = testOf(s.test);
  const setTest = (k, v) => put({ test: { ...s.test, [k]: v } });

  const formula = {
    figure: <Tex>{figureTex(FIG, s.m, s.n)}</Tex>,
    measure: (
      <span className="th-formula">
        <Tex>{b.letters}</Tex>
        <em>donc</em>
        <Tex>{b.numbers}</Tex>
      </span>
    ),
    table: <Tex>{`\\dfrac{AM}{AB}=\\dfrac{AN}{AC}=\\dfrac{MN}{BC}=${valueTex(T.k)}`}</Tex>,
    tester: <Tex>{R.tex}</Tex>,
  }[s.view];

  const points = (
    <Panel title="Les points" className="th-points">
      {['A', 'M', 'N', 'B', 'C'].map((c) => (
        <p key={c}>
          <b>
            <Tex>{c}</Tex>
          </b>
          <span>
            <MathText>{sit.pts[c]}</MathText>
          </span>
        </p>
      ))}
    </Panel>
  );
  const stepperOf = (which, c, line) => (
    <Stepper
      name={c}
      label={
        <>
          <Tex>{c}</Tex> sur <Tex>{line}</Tex>
        </>
      }
      value={num(which === 'm' ? s.m : s.n)}
      show={<Tex>{`${c === 'M' ? 'AM' : 'AN'}=${nTex(magnitude(read(which === 'm' ? s.m : s.n)))}`}</Tex>}
      onStep={(v) =>
        set(which, stepAlong(FIG, which, which === 'm' ? s.m : s.n, v > num(which === 'm' ? s.m : s.n) ? 1 : -1))
      }
    />
  );
  const side = {
    figure: (
      <>
        <Panel title="Déplace" className="th-steps">
          {stepperOf('m', 'M', '(AB)')}
          {stepperOf('n', 'N', '(AC)')}
        </Panel>
        <Panel title="Ce que tu vois" className="th-say" data-lab-words>
          <p>
            <MathText>{figureWords(r)}</MathText>
          </p>
        </Panel>
        {points}
      </>
    ),
    measure: (
      <>
        <Panel title="Le résultat" className="th-say th-say--big" data-lab-say>
          <p key={write(b.x)} className="th-pop">
            <MathText>{b.say}</MathText>
          </p>
        </Panel>
        <Panel title="Pourquoi Thalès" className="th-say">
          <p>
            <MathText>{`$(MN) \\parallel (BC)$${NB}: ${sit.fig.m.startsWith('-') ? 'les deux triangles sont opposés par le sommet $A$ (un papillon)' : 'le petit triangle est emboîté dans le grand'}, leurs côtés sont proportionnels.`}</MathText>
          </p>
        </Panel>
        {points}
      </>
    ),
    table: (
      <>
        <Panel title="Le petit triangle" className="th-steps">
          <Stepper
            name="TM"
            label={
              <>
                <Tex>M</Tex> sur <Tex>(AB)</Tex>
              </>
            }
            value={num(s.tm)}
            show={<Tex>{`AM=${nTex(magnitude(read(s.tm)))}`}</Tex>}
            onStep={(v) => put({ tm: stepAlong(fig, 'm', s.tm, v > num(s.tm) ? 1 : -1) })}
          />
        </Panel>
        <Panel title="Le coefficient" className="th-say" data-lab-coef>
          <p>
            <MathText>{`Chaque longueur du grand triangle, multipliée par $k=${valueTex(T.k)}$, donne celle du petit.`}</MathText>
          </p>
          <p>
            <MathText>{`Dans le tableau${NB}: deux produits en croix égaux, $${T.products}$.`}</MathText>
          </p>
        </Panel>
        {points}
      </>
    ),
    tester: (
      <>
        <Panel title="Tes longueurs" className="th-steps th-steps--four">
          {[
            ['am', 'AM'],
            ['ab', 'AB'],
            ['an', 'AN'],
            ['ac', 'AC'],
          ].map(([k, name]) => (
            <Stepper
              key={k}
              name={`test-${k}`}
              label={<Tex>{name}</Tex>}
              value={s.test[k]}
              show={<Tex>{nTex(s.test[k])}</Tex>}
              min={0.5}
              max={k === 'am' || k === 'an' ? 20 : 24}
              step={0.5}
              onStep={(v) => setTest(k, v)}
            />
          ))}
          <Chips name="side" label="N est" items={SIDES} on={s.test.side} onPick={(v) => setTest('side', v)} />
        </Panel>
        <Panel title="Ce que tu vois" className="th-say" data-lab-words>
          <p>
            <MathText>{R.words}</MathText>
          </p>
        </Panel>
      </>
    ),
  }[s.view];

  const items = SITUATIONS.map((x) => ({ id: x.id, icon: <Icon id={x.icon} />, name: x.name, line: x.line }));
  return (
    <Atelier
      id="thales-atelier"
      formula={formula}
      situations={<Situations items={items} on={s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-situation': s.sit,
        'data-lab-view': s.view,
        'data-lab-m': s.m,
        'data-lab-n': s.n,
        'data-lab-tm': s.tm,
        'data-lab-lock': s.lock ? 'on' : 'off',
        'data-lab-kind': r.kind,
        'data-lab-parallel': r.parallel ? 'yes' : 'no',
        'data-lab-unknown': sit.meas[s.unknown].name,
        'data-lab-result': write(b.x),
        'data-lab-hide': s.hide,
        'data-lab-test': R.parallel ? 'parallel' : R.ratios ? 'ratios' : 'none',
        'data-lab-anim': shown ? 'run' : 'idle',
      }}
    >
      <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />
      {s.view === 'figure' ? <FigureView s={s} shown={shown} set={set} glide={glide} /> : null}
      {s.view === 'measure' ? <MeasureView sit={sit} s={s} put={put} /> : null}
      {s.view === 'table' ? <TableView sit={sit} s={s} put={put} /> : null}
      {s.view === 'tester' ? <TesterView s={s} /> : null}
    </Atelier>
  );
}
