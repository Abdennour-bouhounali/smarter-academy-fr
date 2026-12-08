/**
 * « LE PRODUIT NUL » — the workbench's tool of its lesson (`tools.js`) (id `zero-product-atelier`). Two factors
 * (ax + b) and (cx + d), one x that he slides, steps, drags or sweeps, and the SAME product seen six ways:
 *   Aire        two gauges and the rectangle of signed area that collapses to a line when a side is 0; two switches
 *               in series, the lamp out when one is open
 *   Signes      the table of signs filled as x walks through it, the number line under it (its cursor dragged)
 *   Courbe      the curve of the product, the two factors' lines crossing 0 at the same x (the point dragged)
 *   = 6 ?       many pairs make 6, every pair that makes 0 has a 0; the « each factor = 6 » shortcut tried
 *   Factoriser  x² − 5x, x² − 9… turned into a product step by step, beside tiles that are the same areas
 *   Vérifier    numbers dropped into the equation: the computation written out, 0 or not
 * Twelve situations of real life on the wall (« À moi » first; his coefficients make it « À moi »). Nothing is asked,
 * judged, counted or kept: `state` lives while the lab is open. The mathematics and the words: `../zeroProductAtelier.js`.
 * Hooks of a walk: the root carries the state (`data-lab-situation`, `-view`, `-x`, `-u`, `-w`, `-product`, `-zero`,
 * `-zeros`, `-factors`, `-seen`, `-found`, `-k`, `-trick`, `-expr`, `-fstep`, `-fx`, `-tries`, `-sweep`,
 * `-drag-state`); every control its own `data-lab-…`.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MathText from '../../../components/MathText';
import { nTex } from '../../../gameworld/numberGallery/functions';
import { Atelier, Chips, Go, Panel, Situations, Slider, Stepper, Tabs, Tex } from './labKit';
import { Circuit, Pic } from './zeroProductPictures';
import {
  EXPRS,
  FKINDS,
  NB,
  SIGN,
  SITUATIONS,
  candidatesOf,
  colOf,
  colsUpTo,
  editFactors,
  eqTex,
  exprOf,
  facTex,
  factorMax,
  factorWords,
  factorsOf,
  moveTo,
  nudge,
  pTex,
  pairsFor,
  planOf,
  prodTex,
  productAt,
  signWords,
  sixWords,
  snapX,
  solveFor,
  stepsTex,
  sweepPath,
  tickText,
  ticksOf,
  tilesAt,
  trickOf,
  tryOf,
  addTry,
  xAttr,
  yWindow,
  zeroAt,
} from '../zeroProductAtelier';
import './zeroProductAtelier.css';

// the atelier opens ALIVE: the kicked ball, x sweeping up to 1 s on arrival, the factorising half done, two tries
const START = {
  sit: 'kick',
  A: null,
  B: null,
  x: 1,
  view: 'area',
  seen: null,
  found: [],
  tries: null,
  cand: 2,
  lines: 'all',
  k: 6,
  expr: 'f-5x',
  fkind: 'common',
  fk: 4,
  fs: 2,
  fx: 3,
  trap: false,
};
const VIEWS = [
  { id: 'area', label: 'Aire' },
  { id: 'signs', label: 'Signes' },
  { id: 'curve', label: 'Courbe' },
  { id: 'six', label: '= 6 ?' },
  { id: 'factor', label: 'Factoriser' },
  { id: 'check', label: 'Vérifier' },
];
const X_VIEWS = ['area', 'signs', 'curve'];
const NNB = ' '; // before « ? »
const FX_RANGE = [0, 8, 0.5];
const COL_A = '#3b6fd4';
const COL_B = '#e0763a';
const tA = (t) => `\\textcolor{${COL_A}}{${t}}`;
const tB = (t) => `\\textcolor{${COL_B}}{${t}}`;
const inside = (el, px, py, pad = 14) => {
  const r = el?.getBoundingClientRect?.();
  return !!r && px >= r.left - pad && px <= r.right + pad && py >= r.top - pad && py <= r.bottom + pad;
};
const keyClick = (fn) => (e) => {
  if (e.detail === 0) fn();
};

function useSize(ref, fallback) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: Math.max(160, Math.round(e.contentRect.width)), h: Math.max(90, Math.round(e.contentRect.height)) }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// ───────────────────────── Aire: the gauges, the rectangle, the circuit ─────────────────────────

function Gauge({ which, tex, value, max }) {
  const H = 214;
  const mid = H / 2;
  const len = (Math.min(1, Math.abs(value) / max) * (mid - 8)) | 0;
  return (
    <div className={`zp-gauge zp-gauge--${which}${value === 0 ? ' is-zero' : ''}`} data-lab-gauge={which}>
      <span className="zp-gauge__name">
        <Tex>{tex}</Tex>
      </span>
      <svg width="56" height={H} aria-hidden="true">
        <rect x="14" y="2" width="28" height={H - 4} rx="14" className="zp-gauge__tube" />
        <rect
          x="18"
          width="20"
          rx="5"
          y={value >= 0 ? mid - len : mid}
          height={Math.max(0, len)}
          className={`zp-gauge__fill${value < 0 ? ' is-neg' : ''}`}
        />
        <line x1="8" x2="48" y1={mid} y2={mid} className="zp-gauge__zero" />
        <text x="4" y={mid + 4} className="zp-tick" textAnchor="start">
          0
        </text>
      </svg>
      <b className="zp-gauge__val">
        <Tex>{nTex(value)}</Tex>
      </b>
    </div>
  );
}

function AreaView({ A, B, v, x, range }) {
  const box = useRef(null);
  const { w, h } = useSize(box, { w: 380, h: 330 });
  const [u, ww, p] = productAt(A, B, x);
  const [ma, mb] = factorMax(A, B, range);
  const cx = w / 2;
  const cy = h / 2;
  const sx = (w / 2 - 30) / ma;
  const sy = (h / 2 - 26) / mb;
  const x1 = cx + u * sx;
  const y1 = cy - ww * sy;
  const flat = p === 0;
  const big = Math.abs(u * sx) > 70 && Math.abs(ww * sy) > 34;
  const z = zeroAt(A, B, x);
  return (
    <div className="zp-area">
      <div className="zp-gauges">
        <Gauge which="first" tex={tA(facTex(A, v))} value={u} max={ma} />
        <Gauge which="second" tex={tB(facTex(B, v))} value={ww} max={mb} />
      </div>
      <div
        className={`zp-rect${flat ? ' is-flat' : ''}`}
        ref={box}
        data-lab-rect={flat ? 'flat' : p > 0 ? 'pos' : 'neg'}
      >
        <svg width={w} height={h} aria-hidden="true">
          <line x1="8" x2={w - 8} y1={cy} y2={cy} className="zp-axis" />
          <line x1={cx} x2={cx} y1="6" y2={h - 6} className="zp-axis" />
          <rect
            x="0"
            y="0"
            width="1"
            height="1"
            vectorEffect="non-scaling-stroke"
            className={`zp-rect__fill${p < 0 ? ' is-neg' : ''}`}
            style={{ transform: `translate(${cx}px, ${cy}px) scale(${u * sx || 0.0001}, ${-ww * sy || 0.0001})` }}
          />
          <line x1={cx} x2={x1} y1={cy} y2={cy} className="zp-rect__side zp-rect__side--a" />
          <line x1={cx} x2={cx} y1={cy} y2={y1} className="zp-rect__side zp-rect__side--b" />
          {flat ? <circle cx={cx} cy={cy} r="7" className="zp-rect__zero" /> : null}
        </svg>
        <span className="zp-tag zp-tag--a" style={{ left: (cx + x1) / 2, top: cy + (ww >= 0 ? 16 : -16) }}>
          <Tex>{tA(nTex(u))}</Tex>
        </span>
        <span className="zp-tag zp-tag--b" style={{ left: cx + (u >= 0 ? -22 : 22), top: (cy + y1) / 2 }}>
          <Tex>{tB(nTex(ww))}</Tex>
        </span>
        <span
          className={`zp-tag zp-tag--area${flat ? ' is-zero' : ''}`}
          style={
            big
              ? { left: (cx + x1) / 2, top: (cy + y1) / 2 }
              : {
                  left: Math.min(w - 70, Math.max(70, x1 + (u >= 0 ? 60 : -60))),
                  top: Math.min(h - 18, Math.max(18, y1 + (ww >= 0 ? -16 : 16))),
                }
          }
          data-lab-area={xAttr(p)}
        >
          <MathText>{`aire $= ${nTex(p)}$`}</MathText>
        </span>
        <span className="zp-rect__cap">
          {flat ? `Un côté vaut zéro${NB}: le rectangle s’aplatit.` : `Ses côtés${NB}: les deux facteurs.`}
        </span>
      </div>
      <div className="zp-strip">
        <div className="zp-mult" key={z} data-lab-mult={z}>
          <b className={`zp-num zp-num--a${u === 0 ? ' is-zero' : ''}`}>
            <Tex>{nTex(u)}</Tex>
          </b>
          <Tex>\times</Tex>
          <b className={`zp-num zp-num--b${ww === 0 ? ' is-zero' : ''}`}>
            <Tex>{nTex(ww)}</Tex>
          </b>
          <Tex>=</Tex>
          <b className={`zp-num zp-num--p${p === 0 ? ' is-zero' : ''}`}>
            <Tex>{nTex(p)}</Tex>
          </b>
        </div>
        <div className="zp-wire" data-lab-lamp={p === 0 ? 'off' : 'on'}>
          <Circuit open={[u === 0, ww === 0]} on={p !== 0} />
          <small>
            {p === 0
              ? `Un interrupteur ouvert suffit${NB}: la lampe s’éteint.`
              : `Deux interrupteurs fermés${NB}: la lampe brille.`}
          </small>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── Courbe: the plot (also under « = 6 ? ») ─────────────────────────

function Plot({ A, B, v, range, x, k = null, lines = false, marks = [], onDown, onKey, small = false }) {
  const box = useRef(null);
  const { w, h } = useSize(box, small ? { w: 270, h: 170 } : { w: 540, h: 360 });
  const [lo, hi] = range;
  let [ylo, yhi] = yWindow(A, B, range);
  if (k != null) {
    ylo = Math.min(ylo, k - 1);
    yhi = Math.max(yhi, k + 1);
  }
  const L = 42;
  const R = 12;
  const T = 10;
  const Bt = 22;
  const X = (t) => L + ((t - lo) / (hi - lo)) * (w - L - R);
  const Y = (t) => T + ((yhi - t) / (yhi - ylo)) * (h - T - Bt);
  const path = (f) =>
    Array.from({ length: 121 }, (_, i) => {
      const t = lo + ((hi - lo) * i) / 120;
      return `${i ? 'L' : 'M'}${X(t).toFixed(1)} ${Y(f(t)).toFixed(1)}`;
    }).join(' ');
  const xt = ticksOf(lo, hi, Math.max(3, Math.floor(w / 64))).ticks;
  const yt = ticksOf(ylo, yhi, Math.max(3, Math.floor(h / 46))).ticks;
  const [u, ww, p] = productAt(A, B, x);
  const zeros = [A, B].map(([a, b]) => -b / a).filter((z) => z >= lo && z <= hi);
  const toVal = (clientX) => {
    const r = box.current?.getBoundingClientRect?.();
    return r ? lo + ((clientX - r.left - L) / (w - L - R)) * (hi - lo) : x;
  };
  const clip = `zp-clip-${small ? 's' : 'b'}`;
  return (
    <div className={`zp-plot${small ? ' is-small' : ''}`} ref={box}>
      <svg
        width={w}
        height={h}
        {...(onDown
          ? {
              role: 'slider',
              tabIndex: 0,
              'aria-label': 'Déplacer le point sur la courbe',
              'aria-valuenow': x,
              onPointerDown: (e) => onDown(e, toVal),
              onKeyDown: onKey,
              'data-lab-drag': 'curve',
            }
          : { 'aria-hidden': true })}
      >
        <defs>
          <clipPath id={clip}>
            <rect x={L} y={T} width={w - L - R} height={h - T - Bt} />
          </clipPath>
        </defs>
        {xt.map((t) => (
          <g key={`x${t}`}>
            <line x1={X(t)} x2={X(t)} y1={T} y2={h - Bt} className={t === 0 ? 'zp-axis' : 'zp-grid'} />
            <text x={X(t)} y={h - Bt + 16} textAnchor="middle" className="zp-tick">
              {tickText(t)}
            </text>
          </g>
        ))}
        {yt.map((t) => (
          <g key={`y${t}`}>
            <line x1={L} x2={w - R} y1={Y(t)} y2={Y(t)} className={t === 0 ? 'zp-axis' : 'zp-grid'} />
            <text x={L - 6} y={Y(t) + 4} textAnchor="end" className="zp-tick">
              {tickText(t)}
            </text>
          </g>
        ))}
        <line x1={L} x2={w - R} y1={Y(0)} y2={Y(0)} className="zp-axis zp-axis--zero" />
        <g clipPath={`url(#${clip})`}>
          {lines ? (
            <>
              <path d={path((t) => A[0] * t + A[1])} className="zp-line zp-line--a" />
              <path d={path((t) => B[0] * t + B[1])} className="zp-line zp-line--b" />
            </>
          ) : null}
          {k != null && k !== 0 ? <line x1={L} x2={w - R} y1={Y(k)} y2={Y(k)} className="zp-kline" /> : null}
          <path d={path((t) => (A[0] * t + A[1]) * (B[0] * t + B[1]))} className="zp-curve" />
          <line x1={X(x)} x2={X(x)} y1={T} y2={h - Bt} className="zp-cursor" />
          {lines ? (
            <>
              <circle cx={X(x)} cy={Y(u)} r="5" className="zp-dot zp-dot--a" />
              <circle cx={X(x)} cy={Y(ww)} r="5" className="zp-dot zp-dot--b" />
            </>
          ) : null}
          {marks.map((m) => (
            <circle key={`m${m.x}${m.cls}`} cx={X(m.x)} cy={Y(m.y)} r="7" className={`zp-mark ${m.cls}`} />
          ))}
          {zeros.map((z) => (
            <circle key={`z${z}`} cx={X(z)} cy={Y(0)} r="7" className="zp-zero" data-lab-cross={xAttr(z)} />
          ))}
          <circle cx={X(x)} cy={Y(p)} r={p === 0 ? 9 : 7} className={`zp-dot zp-dot--p${p === 0 ? ' is-zero' : ''}`} />
        </g>
      </svg>
      {small ? null : (
        <span
          className={`zp-tag zp-tag--pt${p === 0 ? ' is-zero' : ''}`}
          style={{ left: Math.min(w - 80, Math.max(90, X(x))), top: Math.min(h - 40, Math.max(16, Y(p) - 22)) }}
        >
          <Tex>{`(${nTex(x)}\\,;\\,${nTex(p)})`}</Tex>
        </span>
      )}
      {small ? null : <span className="zp-plot__ax">{v === 'x' ? 'x' : v}</span>}
    </div>
  );
}

// ───────────────────────── Signes ─────────────────────────

function SignsView({ A, B, v, x, range, table, seen, onDown, onKey }) {
  const box = useRef(null);
  const { w } = useSize(box, { w: 540, h: 70 });
  const at = colOf(table, x);
  const [lo, hi] = range;
  const L = 24;
  const R = 24;
  const X = (t) => L + ((t - lo) / (hi - lo)) * (w - L - R);
  const cur = table[at];
  const [u, ww, p] = productAt(A, B, x);
  const sg = (n) => `(${SIGN[n]})`;
  const toVal = (clientX) => {
    const r = box.current?.getBoundingClientRect?.();
    return r ? lo + ((clientX - r.left - L) / (w - L - R)) * (hi - lo) : x;
  };
  const cell = (c, i, key) => {
    const known = seen.includes(i);
    const n = c[key];
    return (
      <td
        key={i}
        className={`zp-sg${c.kind === 'zero' ? ' is-z' : ''}${i === at ? ' is-at' : ''}${known ? ' is-known' : ''}${n === 0 ? ' is-zero' : n > 0 ? ' is-pos' : ' is-neg'}`}
        data-lab-cell={`${key}:${i}`}
      >
        {known ? <Tex>{c.kind === 'zero' && n !== 0 ? '\\big|' : SIGN[n]}</Tex> : <span className="zp-sg__q">?</span>}
      </td>
    );
  };
  return (
    <div className="zp-signs">
      <table className="zp-table" data-lab-table>
        <tbody>
          <tr className="zp-table__x">
            <th>
              <Tex>{v}</Tex>
            </th>
            {table.map((c, i) => (
              <td key={i} className={`${c.kind === 'zero' ? 'is-z' : ''}${i === at ? ' is-at' : ''}`}>
                {c.kind === 'zero' ? (
                  <Tex>{nTex(c.x)}</Tex>
                ) : (
                  <span className="zp-table__gap">
                    {i === 0 ? <Tex>{nTex(c.lo)}</Tex> : null}
                    {i === table.length - 1 ? <Tex>{nTex(c.hi)}</Tex> : null}
                  </span>
                )}
              </td>
            ))}
          </tr>
          <tr className="zp-row--a">
            <th>
              <Tex>{tA(facTex(A, v))}</Tex>
            </th>
            {table.map((c, i) => cell(c, i, 'a'))}
          </tr>
          <tr className="zp-row--b">
            <th>
              <Tex>{tB(facTex(B, v))}</Tex>
            </th>
            {table.map((c, i) => cell(c, i, 'b'))}
          </tr>
          <tr className="zp-row--p">
            <th>produit</th>
            {table.map((c, i) => cell(c, i, 'p'))}
          </tr>
        </tbody>
      </table>
      <div className="zp-nline" ref={box}>
        <svg
          width={w}
          height="70"
          role="slider"
          tabIndex={0}
          aria-label="Déplacer le nombre sur la droite"
          aria-valuenow={x}
          onPointerDown={(e) => onDown(e, toVal)}
          onKeyDown={onKey}
          data-lab-drag="line"
        >
          <line x1={L - 10} x2={w - R + 10} y1="34" y2="34" className="zp-nline__axis" />
          {table.map((c, i) =>
            c.kind === 'gap' ? (
              <line
                key={i}
                x1={X(c.lo)}
                x2={X(c.hi)}
                y1="34"
                y2="34"
                className={`zp-nline__gap ${c.p > 0 ? 'is-pos' : 'is-neg'}${seen.includes(i) ? ' is-known' : ''}`}
              />
            ) : null,
          )}
          {ticksOf(lo, hi, Math.max(4, Math.floor(w / 60))).ticks.map((t) => (
            <g key={t}>
              <line x1={X(t)} x2={X(t)} y1="29" y2="39" className="zp-nline__tick" />
              <text x={X(t)} y="60" textAnchor="middle" className="zp-tick">
                {tickText(t)}
              </text>
            </g>
          ))}
          {table
            .filter((c) => c.kind === 'zero')
            .map((c) => (
              <circle key={c.x} cx={X(c.x)} cy="34" r="6" className="zp-zero" />
            ))}
          <g className="zp-nline__knob" style={{ transform: `translateX(${X(x)}px)` }}>
            <path d="M0 26 l-9 -14 h18 Z" className={p === 0 ? 'is-zero' : ''} />
            <circle cx="0" cy="34" r="5" />
          </g>
        </svg>
      </div>
      <div className="zp-now" data-lab-col={at}>
        <span className="zp-now__rule">
          <Tex>{`${tA(sg(cur.a))} \\times ${tB(sg(cur.b))} = ${sg(cur.p)}`}</Tex>
        </span>
        <span className="zp-now__vals">
          <Tex>{`${tA(pTex(u))} \\times ${tB(pTex(ww))} = ${nTex(p)}`}</Tex>
        </span>
      </div>
      <p className="zp-now__words">
        <MathText>{signWords(cur)}</MathText>
      </p>
    </div>
  );
}

// ───────────────────────── « = 6 ? » ─────────────────────────

function PairTile({ a, b, k }) {
  const S = 9;
  const w = Math.min(56, Math.abs(a) * S);
  const hh = Math.min(40, Math.abs(b) * S);
  const zero = a === 0 || b === 0;
  return (
    <div className={`zp-pair${zero ? ' is-zero' : ''}`} data-lab-pair={`${a}x${b}`}>
      <svg width="64" height="46" aria-hidden="true">
        {zero ? (
          <line x1="6" x2={6 + Math.max(w, 2)} y1={40 - Math.max(hh, 0)} y2="40" className="zp-pair__flat" />
        ) : (
          <rect x="6" y={42 - hh} width={w} height={hh} className={`zp-pair__rect${k < 0 ? ' is-neg' : ''}`} />
        )}
      </svg>
      <Tex>{`${pTex(a)} \\times ${pTex(b)}`}</Tex>
    </div>
  );
}

function SixView({ A, B, v, k, range, onK }) {
  const t = trickOf(A, B, k);
  const real = solveFor(A, B, k);
  const marks = [
    ...t.tries.map((q) => ({ x: q.x, y: q.p, cls: 'is-trick' })),
    ...real.map((q) => ({ x: q, y: k, cls: 'is-real' })),
  ].filter((m) => m.x >= range[0] && m.x <= range[1]);
  return (
    <div className="zp-six">
      <div className="zp-six__bar">
        <Stepper name="k" value={k} show={<Tex>{nTex(k)}</Tex>} min={-10} max={20} onStep={onK} />
        <span className="zp-six__ask">
          <MathText>{`Le produit doit valoir $${nTex(k)}$`}</MathText>
        </span>
        <Chips
          name="k"
          items={[
            { id: 0, label: <Tex>0</Tex> },
            { id: 6, label: <Tex>6</Tex> },
          ]}
          on={k}
          onPick={onK}
        />
      </div>
      <div className="zp-six__body">
        <section className="zp-six__pairs">
          <h4 className="lk-cap">
            <MathText>{`Des produits égaux à $${nTex(k)}$`}</MathText>
          </h4>
          <div className="zp-pairs" key={k}>
            {pairsFor(k).map(([a, b]) => (
              <PairTile key={`${a}x${b}`} a={a} b={b} k={k} />
            ))}
          </div>
        </section>
        <section className="zp-six__trick" data-lab-trick-card={t.works ? 'works' : 'fails'}>
          <h4 className="lk-cap">
            <MathText>{`Chaque facteur égal à $${nTex(k)}$${NB}?`}</MathText>
          </h4>
          {[A, B].map((f, i) => (
            <p key={i} className={`zp-try${t.tries[i].p === k ? ' is-ok' : ' is-off'}`}>
              <Tex>{`${(i ? tB : tA)(facTex(f, v))} = ${nTex(k)} \\Rightarrow ${eqTex(v, t.tries[i].x)}`}</Tex>
              <small>
                <MathText>{`produit${NB}: $${nTex(t.tries[i].p)}$`}</MathText>
              </small>
            </p>
          ))}
          <Plot A={A} B={B} v={v} range={range} x={real[0] ?? range[0]} k={k} marks={marks} small />
        </section>
      </div>
    </div>
  );
}

// ───────────────────────── Factoriser ─────────────────────────

function Tiles({ e, x }) {
  const plan = planOf(e);
  const T = tilesAt(e, x);
  const W = 268;
  const H = 150;
  const common = e.kind === 'common';
  const k = common ? -e.q : 0;
  const s = common ? 1 : e.s;
  const big = s * FX_RANGE[1];
  const extra = common ? Math.abs(k) : e.r;
  const unit = Math.min((W - 34) / (big + extra + 1), (H - 8) / (common ? big : big + extra), (W - 8) / (big + extra));
  const side = s * x * unit;
  const [u, w] = T.sides;
  const rw = Math.abs(w) * unit;
  const rh = u * unit;
  const op = side + 16;
  return (
    <div className="zp-tiles" data-lab-tiles={xAttr(T.area)}>
      <svg width={W} height={H} className="zp-tiles__before" aria-hidden="true">
        <rect x="4" y={H - 4 - side} width={side} height={side} className="zp-tile zp-tile--sq" />
        {common ? (
          Array.from({ length: Math.abs(k) }, (_, i) => (
            <rect
              key={i}
              x={side + 28 + i * unit}
              y={H - 4 - x * unit}
              width={unit}
              height={x * unit}
              className={`zp-tile ${k > 0 ? 'zp-tile--minus' : 'zp-tile--plus'}`}
            />
          ))
        ) : (
          <rect
            x={side + 28}
            y={H - 4 - e.r * unit}
            width={e.r * unit}
            height={e.r * unit}
            className="zp-tile zp-tile--minus"
          />
        )}
        <path
          d={common && k < 0 ? `M${op - 6} ${H - 14} h12 M${op} ${H - 20} v12` : `M${op - 6} ${H - 14} h12`}
          className="zp-tiles__op"
        />
      </svg>
      <svg width={W} height={H} className="zp-tiles__after" aria-hidden="true">
        {T.zero ? (
          <line x1="4" y1={H - 4} x2={4 + Math.max(rw, 2)} y2={H - 4 - rh} className="zp-tile__flat" />
        ) : (
          <rect
            x="4"
            y={H - 4 - rh}
            width={rw}
            height={rh}
            className={`zp-tile ${T.area < 0 ? 'zp-tile--neg' : 'zp-tile--rect'}`}
          />
        )}
      </svg>
      <span className="zp-tiles__lab zp-tiles__lab--before">
        <Tex>{plan.steps[e.moved ? 1 : 0].replace(/ = 0$/, '')}</Tex>
      </span>
      <span className="zp-tiles__lab zp-tiles__lab--after">
        <Tex>{`${tA(pTex(u))} \\times ${tB(pTex(w))} = ${nTex(T.area)}`}</Tex>
      </span>
    </div>
  );
}

function FactorView({ s, e, plan, onNext, onAll, onAgain, onTrap, onKind, onK, xbar }) {
  const moi = e.id === 'f-moi';
  const last = plan.steps.length - 1;
  return (
    <div className="zp-factor">
      {xbar}
      <div className="zp-factor__body">
        <section className="zp-steps" data-lab-steps={s.fs}>
          {moi ? (
            <div className="zp-steps__moi">
              <Chips
                name="kind"
                items={FKINDS.map((f) => ({
                  id: f.id,
                  label: <Tex>{f.id === 'common' ? 'x^2 - kx' : 'x^2 - k^2'}</Tex>,
                }))}
                on={s.fkind}
                onPick={onKind}
              />
              <Stepper name="fk" value={s.fk} show={<Tex>{`k = ${s.fk}`}</Tex>} min={1} max={9} onStep={onK} />
            </div>
          ) : null}
          <ol className="zp-steps__list">
            {plan.steps.slice(0, s.fs + 1).map((t, i) => (
              <li key={`${e.id}${i}${t}`} className={i === s.fs ? 'is-new' : ''} data-lab-line={i}>
                {i ? <Tex>\iff</Tex> : null}
                <Tex>{t}</Tex>
              </li>
            ))}
          </ol>
          <div className="zp-steps__go">
            {s.fs < last ? (
              <>
                <Go onClick={onNext} data-lab-go="next">
                  Étape suivante ▸
                </Go>
                <Go quiet onClick={onAll} data-lab-go="all">
                  Tout ▸
                </Go>
              </>
            ) : (
              <Go quiet onClick={onAgain} data-lab-go="again">
                Recommencer
              </Go>
            )}
            {plan.trap ? (
              <Go quiet onClick={onTrap} data-lab-trap={s.trap ? 'on' : 'off'}>
                {s.trap ? 'Cacher le raccourci' : `Et le raccourci${NNB}?`}
              </Go>
            ) : null}
          </div>
        </section>
        <Tiles e={e} x={s.fx} />
      </div>
    </div>
  );
}

// ───────────────────────── Vérifier ─────────────────────────

function CheckView({ A, B, v, tries, cand, range, slotRef, drag, onToken, onTry, onCand }) {
  const over = drag?.kind === 'token' && drag.live && drag.over;
  const sq = '\\,\\square\\,';
  const show = over ? `(${subFor(A, drag.v)})(${subFor(B, drag.v)})` : prodTex(A, B, sq);
  return (
    <div className="zp-check">
      <div className={`zp-eq${over ? ' is-over' : ''}`} ref={slotRef} data-lab-slot>
        <Tex>{`${show} = 0\\ ?`}</Tex>
        <small>
          {over ? `Lâche${NB}: il remplace la lettre.` : `Glisse un nombre ici${NB}: il remplace la lettre.`}
        </small>
      </div>
      <div className="zp-tokens">
        {candidatesOf(A, B).map((c) => (
          <button
            key={c}
            type="button"
            className="zp-token"
            onPointerDown={(e) => onToken(e, c)}
            onClick={keyClick(() => onTry(c))}
            aria-label={`Remplacer par ${String(c).replace('.', ',')}`}
            data-lab-drag={`try:${xAttr(c)}`}
          >
            <Tex>{nTex(c)}</Tex>
          </button>
        ))}
      </div>
      <div className="zp-check__own">
        <span className="zp-check__or">{`Ou un autre${NB}:`}</span>
        <Stepper
          name="cand"
          value={cand}
          show={<Tex>{nTex(cand)}</Tex>}
          min={range[0]}
          max={range[1]}
          step={range[2]}
          onStep={onCand}
        />
        <Go quiet onClick={() => onTry(cand)} data-lab-go="try">
          <MathText>{`Remplacer par $${nTex(cand)}$ ▸`}</MathText>
        </Go>
      </div>
      <ol className="zp-tries">
        {tries.map((x, i) => {
          const t = tryOf(A, B, x);
          return (
            <li
              key={xAttr(x)}
              className={`${t.zero ? 'is-zero' : ''}${i === 0 ? ' is-new' : ''}`}
              data-lab-try={`${xAttr(x)}:${xAttr(t.p)}`}
            >
              <b>
                <Tex>{`${v} = ${nTex(x)}`}</Tex>
              </b>
              <span>
                <Tex>{t.tex}</Tex>
              </span>
              <em>{t.zero ? 'solution' : 'pas 0'}</em>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
/** A factor with a number in the place of its letter, the number coloured (the drop preview). */
const subFor = (f, x) => facTex(f, `(\\textcolor{#c08a1e}{${nTex(x)}})`).replace(/(\d)\(/g, '$1 \\times (');

// ───────────────────────── the atelier ─────────────────────────

export function ZeroProductAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const { sit, A, B, zeros, range, table } = factorsOf(s);
  const v = sit.v;
  const x = Math.min(range[1], Math.max(range[0], s.x));
  const seen = s.seen ?? colsUpTo(table, x);
  const tries = s.tries ?? [...new Set([sit.x0, -zeros.at(-1) + 0])];
  const e = exprOf(s.expr, s.fkind, s.fk);
  const plan = planOf(e);
  const fs = Math.min(s.fs, plan.steps.length - 1);
  const [u, w, p] = productAt(A, B, x);

  const [sweep, setSweep] = useState(null);
  const [drag, setDrag] = useState(null);
  const slotRef = useRef(null);

  const merge = (fn) => setState((st) => fn({ ...START, ...(st ?? {}) }));
  const put = (patch) => merge((cur) => ({ ...cur, ...patch }));
  const user = (patch) => {
    setSweep(null);
    put(patch);
  };
  const moveX = (val) => merge((cur) => moveTo(cur, val));
  const moveFx = (val) => put({ fx: val });
  const setX = (val) => {
    setSweep(null);
    moveX(snapX(val, range, zeros));
  };
  const fxZeros = plan.zeros.filter((z) => z >= 0);
  const setFx = (val) => {
    setSweep(null);
    moveFx(snapX(val, FX_RANGE, fxZeros));
  };
  const tryX = (val) => merge((cur) => ({ ...cur, tries: addTry(cur.tries ?? tries, val) }));

  // —— the sweep: x (or the tiles' x, or the steps) walks on by itself ——
  useEffect(() => {
    if (!sweep) return undefined;
    const prev = sweep.pts[sweep.i - 1];
    const wait =
      sweep.i === 0 ? 0 : sweep.key === 'fs' ? 650 : sweep.zs.some((z) => Math.abs(z - prev) < 1e-9) ? 420 : 55;
    const t = setTimeout(() => {
      const val = sweep.pts[sweep.i];
      if (sweep.key === 'x') moveX(val);
      else if (sweep.key === 'fx') moveFx(val);
      else put({ fs: val });
      setSweep(sweep.i + 1 < sweep.pts.length ? { ...sweep, i: sweep.i + 1 } : null);
    }, wait);
    return () => clearTimeout(t);
  }, [sweep]);
  const sweepX = (from = range[0], to = range[1]) =>
    setSweep({ key: 'x', pts: sweepPath([range[0], to, range[2]], zeros, from), zs: zeros, i: 0 });
  // on arrival, x walks from the start of the range to its place: the atelier is seen working before he touches it
  useEffect(() => {
    if (state == null) sweepX(range[0], START.x);
  }, []);

  // —— dragging: the point of the curve, the knob of the number line, a number into the equation ——
  const live = useRef({});
  live.current = { drag, setX, setFx, tryX };
  const dragging = drag != null;
  useEffect(() => {
    if (!dragging) return undefined;
    const move = (ev) => {
      const d = live.current.drag;
      if (!d) return;
      if (d.kind === 'token') {
        const moved = d.live || Math.hypot(ev.clientX - d.sx, ev.clientY - d.sy) > 5;
        setDrag({
          ...d,
          px: ev.clientX,
          py: ev.clientY,
          live: moved,
          over: moved && inside(slotRef.current, ev.clientX, ev.clientY),
        });
      } else live.current.setX(d.toVal(ev.clientX));
    };
    const up = () => {
      const d = live.current.drag;
      setDrag(null);
      if (d?.kind === 'token' && (!d.live || d.over)) live.current.tryX(d.v);
    };
    const cancel = () => setDrag(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
    };
  }, [dragging]);
  const grabX = (ev, toVal) => {
    if (ev.button > 0) return;
    ev.preventDefault();
    ev.currentTarget.focus?.();
    setX(toVal(ev.clientX));
    setDrag({ kind: 'x', toVal });
  };
  const grabToken = (ev, val) => {
    if (ev.button > 0) return;
    ev.preventDefault();
    setDrag({
      kind: 'token',
      v: val,
      sx: ev.clientX,
      sy: ev.clientY,
      px: ev.clientX,
      py: ev.clientY,
      live: false,
      over: false,
    });
  };
  const keyX = (ev) => {
    const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[ev.key];
    if (!d) return;
    ev.preventDefault();
    setSweep(null);
    moveX(nudge(x, d, range, zeros));
  };

  // —— choosing ——
  const pick = (id) => {
    const n = SITUATIONS.find((q) => q.id === id);
    put({ sit: id, A: null, B: null, x: n.x0, seen: null, found: [], tries: null });
    if (X_VIEWS.includes(s.view)) {
      const f = factorsOf({ sit: id });
      setSweep({ key: 'x', pts: sweepPath([f.range[0], n.x0, f.range[2]], f.zeros, f.range[0]), zs: f.zeros, i: 0 });
    } else setSweep(null);
  };
  const pickExpr = (id) => user({ expr: id, fs: 0, trap: false });
  const edit = (which, key, d) => user(editFactors(s, which, key, d));

  // —— what the screen reads ——
  const z = zeroAt(A, B, x);
  const fn = sit.fn;
  const isFactor = s.view === 'factor';
  const formula = (() => {
    if (isFactor)
      return (
        <span className="zp-formula">
          <Tex>{plan.steps[0]}</Tex>
          {fs ? (
            <>
              <em>
                <Tex>\iff</Tex>
              </em>
              <Tex>{plan.steps[fs]}</Tex>
            </>
          ) : null}
        </span>
      );
    if (s.view === 'six')
      return (
        <span className="zp-formula">
          <Tex>{`${tA(`(${facTex(A, v)})`)}${tB(`(${facTex(B, v)})`)} = ${nTex(s.k)}`}</Tex>
        </span>
      );
    const shownX = s.view === 'check' ? tries[0] : x;
    return (
      <span className="zp-formula">
        <Tex>{`${prodTex(A, B, v)} = 0`}</Tex>
        <i className="zp-formula__sep" />
        <Tex>{`${fn}(${nTex(shownX)}) = ${stepsTex(A, B, shownX)}`}</Tex>
      </span>
    );
  })();

  const rail = isFactor ? (
    <Situations
      title="Équations à factoriser"
      items={EXPRS.map((q) => ({
        id: q.id,
        icon: <Pic id={q.id === 'f-moi' ? 'free' : q.kind} />,
        name: q.name,
        line: q.line,
      }))}
      on={s.expr}
      onPick={pickExpr}
    />
  ) : (
    <Situations
      items={SITUATIONS.map((q) => ({ id: q.id, icon: <Pic id={q.id} />, name: q.name, line: q.line }))}
      on={s.sit}
      onPick={pick}
    />
  );

  const coef = (which, f, col) => (
    <div className={`zp-edit__row zp-edit__row--${which}`} data-lab-factor={which}>
      <span className="zp-edit__tex">
        <Tex>{`\\textcolor{${col}}{${facTex(f, v)}}`}</Tex>
      </span>
      {['a', 'b'].map((key) => {
        const id = which === 'A' ? key : { a: 'c', b: 'd' }[key];
        const val = key === 'a' ? f[0] : f[1];
        return (
          <span key={key} className="zp-mini">
            <button type="button" onClick={() => edit(which, key, -1)} aria-label="Moins" data-lab-step={`${id}-`}>
              −
            </button>
            <output data-lab-value={id}>
              <Tex>{`${id} = ${nTex(val)}`}</Tex>
            </output>
            <button type="button" onClick={() => edit(which, key, 1)} aria-label="Plus" data-lab-step={`${id}+`}>
              +
            </button>
          </span>
        );
      })}
    </div>
  );
  const editor = (
    <Panel title="Tes deux facteurs" className="zp-edit">
      {coef('A', A, COL_A)}
      {coef('B', B, COL_B)}
    </Panel>
  );
  const sayLine = sit.say && x >= sit.range[0] && x <= sit.range[1] ? sit.say(x, p, u, w) : null;
  const side = isFactor ? (
    <>
      <Panel title="Les carreaux" className="zp-words">
        <p>
          <MathText>{tilesAt(e, s.fx).words}</MathText>
        </p>
      </Panel>
      <Panel title="Cette étape" className="zp-words" data-lab-note={fs}>
        <p>
          <MathText>{plan.notes[fs]}</MathText>
        </p>
      </Panel>
      {plan.trap && s.trap ? (
        <Panel title="Le raccourci" className="zp-trap" data-lab-trap-card>
          <p>
            <Tex>{plan.trap.tex}</Tex>
          </p>
          <p>
            <MathText>{plan.trap.words}</MathText>
          </p>
        </Panel>
      ) : null}
    </>
  ) : (
    <>
      {editor}
      <Panel title="Ce que tu vois" className="zp-words" data-lab-words>
        {(s.view === 'six' ? sixWords(A, B, s.k, v) : factorWords(A, B, s.view === 'check' ? tries[0] : x, v)).map(
          (t) => (
            <p key={t}>
              <MathText>{t}</MathText>
            </p>
          ),
        )}
        {sayLine && X_VIEWS.includes(s.view) ? (
          <p className="zp-words__real" data-lab-say>
            <MathText>{sayLine}</MathText>
          </p>
        ) : null}
      </Panel>
      {s.view === 'six' ? null : (
        <Panel title="Les 0 rencontrés" className="zp-found">
          {s.found.length ? (
            <div className="zp-found__list">
              {s.found.map((q) => (
                <button
                  key={q}
                  type="button"
                  className="zp-found__chip"
                  onClick={() => setX(q)}
                  data-lab-found-jump={xAttr(q)}
                >
                  <Tex>{`${v} = ${nTex(q)}`}</Tex>
                </button>
              ))}
            </div>
          ) : (
            <p className="zp-soft">
              <MathText>{`Fais passer un facteur par $0$${NB}: le nombre s’inscrit ici.`}</MathText>
            </p>
          )}
        </Panel>
      )}
    </>
  );

  const xbar = (key) => {
    const isFx = key === 'fx';
    const rg = isFx ? FX_RANGE : range;
    const val = isFx ? s.fx : x;
    const zs = isFx ? fxZeros : zeros;
    return (
      <div className="zp-xbar">
        <Stepper
          name={key}
          value={val}
          show={<Tex>{nTex(val)}</Tex>}
          min={rg[0]}
          max={rg[1]}
          step={rg[2]}
          onStep={(nv) => {
            setSweep(null);
            const next = nudge(val, nv > val ? 1 : -1, rg, zs);
            if (isFx) moveFx(next);
            else moveX(next);
          }}
        />
        <Slider
          name={key}
          label={isFx ? 'la longueur' : sit.xName}
          value={val}
          show={<Tex>{`${isFx ? 'x' : v} = ${nTex(val)}`}</Tex>}
          min={rg[0]}
          max={rg[1]}
          step={rg[2]}
          onChange={isFx ? setFx : setX}
        />
        <Go
          quiet
          onClick={() =>
            isFx ? setSweep({ key: 'fx', pts: sweepPath(FX_RANGE, fxZeros), zs: fxZeros, i: 0 }) : sweepX()
          }
          data-lab-go="sweep"
        >
          Balayer ▸
        </Go>
      </div>
    );
  };

  const ghost =
    drag?.kind === 'token' && drag.live && typeof document !== 'undefined'
      ? createPortal(
          <div className="zp-ghost" style={{ left: drag.px, top: drag.py }}>
            <Tex>{nTex(drag.v)}</Tex>
          </div>,
          document.body,
        )
      : null;

  const t6 = trickOf(A, B, s.k);
  return (
    <Atelier
      id="zero-product-atelier"
      formula={formula}
      situations={rail}
      side={side}
      data={{
        'data-lab-situation': s.sit,
        'data-lab-view': s.view,
        'data-lab-x': xAttr(x),
        'data-lab-u': xAttr(u),
        'data-lab-w': xAttr(w),
        'data-lab-product': xAttr(p),
        'data-lab-zero': z,
        'data-lab-zeros': zeros.map(xAttr).join(';'),
        'data-lab-factors': `${A.join(',')}|${B.join(',')}`,
        'data-lab-seen': `${seen.length}/${table.length}`,
        'data-lab-found': s.found.map(xAttr).join(';'),
        'data-lab-k': String(s.k),
        'data-lab-trick': t6.works ? 'works' : 'fails',
        'data-lab-expr': e.id,
        'data-lab-fstep': String(fs),
        'data-lab-fx': xAttr(s.fx),
        'data-lab-tries': tries.map(xAttr).join(';'),
        'data-lab-sweep': sweep ? sweep.key : 'off',
        'data-lab-drag-state': drag ? (drag.kind === 'token' ? (drag.live ? 'token' : 'none') : drag.kind) : 'none',
      }}
    >
      <div className="zp-stage" data-lab-view-on={s.view}>
        <Tabs items={VIEWS} on={s.view} onPick={(id) => user({ view: id })} />
        {X_VIEWS.includes(s.view) ? xbar('x') : null}
        <div className={`zp-view zp-view--${s.view}`}>
          {s.view === 'area' ? <AreaView A={A} B={B} v={v} x={x} range={range} /> : null}
          {s.view === 'signs' ? (
            <SignsView A={A} B={B} v={v} x={x} range={range} table={table} seen={seen} onDown={grabX} onKey={keyX} />
          ) : null}
          {s.view === 'curve' ? (
            <div className="zp-curveview">
              <Chips
                name="lines"
                label="Montrer"
                items={[
                  { id: 'all', label: 'le produit et ses deux facteurs' },
                  { id: 'product', label: 'le produit seul' },
                ]}
                on={s.lines}
                onPick={(id) => user({ lines: id })}
              />
              <Plot A={A} B={B} v={v} range={range} x={x} lines={s.lines === 'all'} onDown={grabX} onKey={keyX} />
            </div>
          ) : null}
          {s.view === 'six' ? <SixView A={A} B={B} v={v} k={s.k} range={range} onK={(k) => user({ k })} /> : null}
          {isFactor ? (
            <FactorView
              s={{ ...s, fs }}
              e={e}
              plan={plan}
              xbar={xbar('fx')}
              onNext={() => user({ fs: fs + 1 })}
              onAll={() =>
                setSweep({
                  key: 'fs',
                  pts: Array.from({ length: plan.steps.length - 1 - fs }, (_, i) => fs + 1 + i),
                  zs: [],
                  i: 0,
                })
              }
              onAgain={() => user({ fs: 0, trap: false })}
              onTrap={() => user({ trap: !s.trap })}
              onKind={(id) => user({ fkind: id, fs: 0 })}
              onK={(k) => user({ fk: k, fs: 0 })}
            />
          ) : null}
          {s.view === 'check' ? (
            <CheckView
              A={A}
              B={B}
              v={v}
              tries={tries}
              cand={Math.min(range[1], Math.max(range[0], s.cand))}
              range={range}
              slotRef={slotRef}
              drag={drag}
              onToken={grabToken}
              onTry={(c) => {
                setSweep(null);
                tryX(c);
              }}
              onCand={(c) => user({ cand: c })}
            />
          ) : null}
        </div>
      </div>
      {ghost}
    </Atelier>
  );
}
