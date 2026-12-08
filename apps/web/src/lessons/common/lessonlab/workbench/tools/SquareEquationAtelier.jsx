/**
 * « LES NOMBRES QUI ONT LE MÊME CARRÉ » — the workbench's tool of its lesson (`tools.js`) (id
 * `square-equation-atelier`). He sets a (or the real number of a situation of his week: an area, a height, a stopping
 * distance, an energy…) and SEES x² = a five ways, all linked to the same a:
 *   Miroir    a point he drags on the number line and its mirror twin, both sending an arrow to the same square
 *   Parabole  y = x² cut by the line y = a he raises and lowers: two crossings, one, none
 *   Tableau   x and x² on both sides of the mirror, and a magnifier that frames √a, decimal after decimal
 *   Facteurs  x² − k² cut and glued again into (x − k)(x + k): a product that is 0
 *   Vraie vie the situation drawn to scale, its equation, both solutions — a filter greys the one that cannot be
 * « Plus loin » (« À moi »): (x − 3)² = a, (x + 2)² = a. Nothing is asked, judged, counted or kept.
 * The mathematics and the words: `../squareEquationAtelier.js`; the drawings: `./squareEquationPictures.jsx`.
 * Hooks of a walk: the root carries `data-lab-situation`, `-p`, `-a`, `-h`, `-x`, `-count`, `-roots`, `-view`,
 * `-real`, `-digits`, `-cut`, `-land`; every control its own `data-lab-…` (see the report of the atelier).
 */
import { useEffect, useId, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { frTex } from '../../../gameworld/numberGallery/rules';
import { Atelier, Chips, Go, Panel, Situations, Slider, Stepper, Tabs, Tex } from './labKit';
import { Scene, SitIcon } from './squareEquationPictures';
import {
  COUNT_NAMES,
  DIGITS,
  FACTOR_KS,
  FACTOR_SPAN,
  SHIFTS,
  SITUATIONS,
  TONES,
  VIEWS,
  aOf,
  aTexOf,
  approxOf,
  countWords,
  decimalsOf,
  factorK,
  factorOf,
  fineOf,
  formulaOf,
  frameOf,
  keptIn,
  lands,
  lhsTex,
  mirrorWords,
  numTex,
  paramOf,
  parabolaWords,
  plotOf,
  productTex,
  reachOf,
  relTex,
  rootTex,
  rootsOf,
  round,
  snapX,
  squareAt,
  startX,
  situationOf,
  tableOf,
  tableWords,
  tickText,
  ticksOf,
  twinOf,
} from '../squareEquationAtelier';
import './squareEquationAtelier.css';

const NB = ' ';
const NN = ' ';
const TERRACE = situationOf('terrace');
// the atelier opens ALIVE: the lesson's own terrace of 49 m², a point at 5 and its twin at −5, their arrows on 25
const START = {
  sit: 'terrace',
  p: TERRACE.p.first,
  x: startX(reachOf(TERRACE)),
  h: 0,
  view: 'mirror',
  real: 'all',
  d: 2,
  cut: 'L',
  fk: 4,
  fx: 7,
};
const REAL = [
  { id: 'all', label: 'Toutes' },
  { id: 'life', label: 'Vraie vie' },
];

// ───────────────────────── small helpers of the screen ─────────────────────────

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

/** A drag that follows the pointer the whole way: `map(e)` turns each move into a value; pointerup always releases. */
function useDrag() {
  const [on, setOn] = useState(null);
  const map = useRef(null);
  useEffect(() => {
    if (!on) return undefined;
    const move = (e) => map.current?.(e);
    const up = () => setOn(null);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [on]);
  const start = (kind, fn) => (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    map.current = fn;
    fn(e);
    setOn(kind);
  };
  return [on, start];
}

/** A value that glides to its target (ease out), or jumps there when he asked for less motion. */
function useGlide() {
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (from, to, set) => {
    cancelAnimationFrame(raf.current);
    const still = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (still) {
      set(to);
      return;
    }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 650);
      set(k < 1 ? round(from + (to - from) * (1 - (1 - k) ** 3), 9) : to);
      if (k < 1) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  };
}

const Tag = ({ x, y, className = '', children, ...rest }) => (
  <span className={`xq-tag ${className}`} style={{ left: x, top: y }} {...rest}>
    {children}
  </span>
);

// ───────────────────────── Miroir ─────────────────────────

function MirrorView({ L, x, a, aT, h, R, kept, onX, glide }) {
  const box = useRef(null);
  const { w, h: H } = useSize(box, { w: 554, h: 330 });
  const [drag, start] = useDrag();
  const uid = useId().replace(/:/g, '');
  const pad = 30;
  const sLo = -0.25 * R * R;
  const sHi = R * R;
  const SX = (s) => pad + ((Math.max(sLo, Math.min(sHi, s)) - sLo) / (sHi - sLo)) * (w - 2 * pad);
  const X = (v) => pad + ((v - (h - R)) / (2 * R)) * (w - 2 * pad);
  const top = 64;
  const bot = H - 62;
  const d = decimalsOf(R);
  const tw = twinOf(x, h);
  const sq = squareAt(x, h);
  const land = lands(x, a, h, R);
  const valueAt = (e, twin) => {
    const r = box.current.getBoundingClientRect();
    const v = h - R + ((e.clientX - r.left - pad) / (w - 2 * pad)) * 2 * R;
    const s = snapX(v, R, h);
    return twin ? twinOf(s, h) : s;
  };
  const key = (twin) => (e) => {
    const dir = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    onX(snapX(x + (twin ? -dir : dir) * 10 * fineOf(R), R, h));
  };
  const arrow = (from, cls) => {
    const x1 = X(from);
    const x2 = SX(sq);
    return (
      <path
        className={`xq-arrow ${cls}`}
        d={`M${x1} ${bot - 14} Q${(x1 + x2) / 2} ${(top + bot) / 2 + 10} ${x2} ${top + 14}`}
        markerEnd={`url(#${uid}${cls})`}
      />
    );
  };
  const point = (v, twin) => (
    <g
      className={`xq-pt ${twin ? 'is-twin' : 'is-main'}${land ? ' is-land' : ''}${kept(v) ? '' : ' is-out'}${drag === (twin ? 'twin' : 'main') ? ' is-drag' : ''}`}
      transform={`translate(${X(v)} ${bot})`}
      tabIndex={0}
      role="slider"
      aria-label={twin ? 'Le jumeau' : 'Le point'}
      aria-valuenow={v}
      onKeyDown={key(twin)}
      onPointerDown={start(twin ? 'twin' : 'main', (e) => onX(valueAt(e, twin)))}
      data-lab-drag={twin ? 'twin' : 'point'}
    >
      <circle r="20" className="xq-pt__hit" />
      <circle r="11" />
    </g>
  );
  return (
    <div className="xq-mirror">
      <div className="xq-plot" ref={box} data-lab-mirror>
        <svg width={w} height={H} aria-hidden="true">
          <defs>
            {['is-main', 'is-twin'].map((c) => (
              <marker
                key={c}
                id={`${uid}${c}`}
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="7"
                markerHeight="7"
                orient="auto-start-reverse"
              >
                <path d="M0 0 L10 5 L0 10 Z" className={`xq-head ${c}`} />
              </marker>
            ))}
          </defs>
          <rect x={SX(sLo)} y={top - 9} width={SX(0) - SX(sLo)} height="18" rx="4" className="xq-nozone" />
          <line x1={SX(sLo)} x2={SX(sHi)} y1={top} y2={top} className="xq-line" />
          {ticksOf(0, sHi, 6).map((t) => (
            <g key={`s${t}`}>
              <line x1={SX(t)} x2={SX(t)} y1={top - 6} y2={top + 6} className="xq-tick" />
              <text x={SX(t)} y={top + 24} textAnchor="middle" className="xq-num">
                {tickText(t)}
              </text>
            </g>
          ))}
          <line x1={X(h)} x2={X(h)} y1={bot + 18} y2={top + 40} className="xq-axis-mirror" />
          <line x1={X(h - R)} x2={X(h + R)} y1={bot} y2={bot} className="xq-line" />
          {ticksOf(h - R, h + R, 12).map((t) => (
            <g key={`x${t}`}>
              <line x1={X(t)} x2={X(t)} y1={bot - 6} y2={bot + 6} className="xq-tick" />
              <text x={X(t)} y={bot + 26} textAnchor="middle" className="xq-num">
                {tickText(t)}
              </text>
            </g>
          ))}
          <g className="xq-flag" transform={`translate(${SX(a)} ${top})`}>
            <path d="M0 -26 V10" />
            <path d="M0 -26 L14 -20 L0 -14 Z" />
          </g>
          {arrow(x, 'is-main')}
          {tw !== x ? arrow(tw, 'is-twin') : null}
          <circle cx={SX(sq)} cy={top} r={land ? 9 : 7} className={`xq-hit${land ? ' is-land' : ''}`} />
          {point(tw, true)}
          {point(x, false)}
        </svg>
        <Tag x={Math.min(w - 120, Math.max(0, SX(a) + 6))} y={top - 52} className="xq-tag--a">
          <Tex>{`a = ${aT}`}</Tex>
        </Tag>
        {SX(0) - SX(sLo) > 60 ? (
          <Tag x={SX(sLo) + 4} y={top + 30} className="xq-tag--soft">
            aucun carré ici
          </Tag>
        ) : null}
        <Tag
          x={Math.min(w - 90, Math.max(0, SX(sq) - 34))}
          y={top - 30}
          className={`xq-tag--sq${land ? ' is-land' : ''}`}
          data-lab-square={sq}
        >
          <Tex>{`${lhsTex(L, h)} ${relTex(sq, 2 * d)} ${numTex(sq, 2 * d)}`}</Tex>
        </Tag>
        <Tag x={X(h) + 6} y={top + 44} className="xq-tag--soft">
          miroir
        </Tag>
        <Tag x={Math.max(0, Math.min(w - 80, X(x) - 30))} y={bot - 50} className="xq-tag--main">
          <Tex>{`${relTex(x, d) === '=' ? '' : '\\approx '}${numTex(x, d)}`}</Tex>
        </Tag>
        {tw !== x ? (
          <Tag x={Math.max(0, Math.min(w - 80, X(tw) - 30))} y={bot - 50} className="xq-tag--twin">
            <Tex>{`${relTex(tw, d) === '=' ? '' : '\\approx '}${numTex(tw, d)}`}</Tex>
          </Tag>
        ) : null}
      </div>
      <div className="xq-row">
        <button
          type="button"
          className="xq-btn"
          onClick={() => onX(snapX(x - 10 * fineOf(R), R, h))}
          data-lab-nudge="-"
          aria-label="Vers la gauche"
        >
          ◂
        </button>
        <button
          type="button"
          className="xq-btn"
          onClick={() => onX(snapX(x + 10 * fineOf(R), R, h))}
          data-lab-nudge="+"
          aria-label="Vers la droite"
        >
          ▸
        </button>
        <Go
          quiet
          disabled={a < 0}
          onClick={() => glide(x, x < h ? h - Math.sqrt(a) : h + Math.sqrt(a), onX)}
          data-lab-go="aim"
        >
          {a < 0 ? 'Aucun point n’y arrive' : 'Viser a ▸'}
        </Go>
        <Go quiet onClick={() => glide(x, h, onX)} data-lab-go="mirror">
          Sur le miroir
        </Go>
        <Go quiet onClick={() => onX(tw)} data-lab-go="swap">
          ⇄ Échanger
        </Go>
      </div>
    </div>
  );
}

// ───────────────────────── Parabole ─────────────────────────

function ParabolaView({ L, a, aT, h, R, roots, kept, onA, stepA, count }) {
  const box = useRef(null);
  const { w, h: H } = useSize(box, { w: 554, h: 380 });
  const [drag, start] = useDrag();
  const win = plotOf(R, h);
  const l = 50;
  const r = 20;
  const t = 12;
  const b = 28;
  const X = (v) => l + ((v - win.x0) / (win.x1 - win.x0)) * (w - l - r);
  const Y = (v) => t + ((win.y1 - Math.max(win.y0, Math.min(win.y1, v))) / (win.y1 - win.y0)) * (H - t - b);
  const pts = Array.from({ length: 121 }, (_, i) => {
    const v = win.x0 + (i / 120) * (win.x1 - win.x0);
    return `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y((v - h) ** 2).toFixed(1)}`;
  }).join(' ');
  const aAt = (e) => {
    const rc = box.current.getBoundingClientRect();
    return win.y1 - ((e.clientY - rc.top - t) / (H - t - b)) * (win.y1 - win.y0);
  };
  const key = (e) => {
    const dir = { ArrowDown: -1, ArrowLeft: -1, ArrowUp: 1, ArrowRight: 1 }[e.key];
    if (!dir) return;
    e.preventDefault();
    stepA(dir);
  };
  const ya = Y(a);
  return (
    <div className="xq-plot xq-plot--tall" ref={box} data-lab-parabola>
      <svg width={w} height={H} aria-hidden="true">
        {ticksOf(win.x0, win.x1, 10).map((v) => (
          <g key={`x${v}`}>
            <line x1={X(v)} x2={X(v)} y1={t} y2={H - b} className={v === 0 ? 'xq-axis' : 'xq-grid'} />
            <text x={X(v)} y={H - b + 18} textAnchor="middle" className="xq-num">
              {tickText(v)}
            </text>
          </g>
        ))}
        {ticksOf(0, win.y1, 5).map((v) => (
          <g key={`y${v}`}>
            <line x1={l} x2={w - r} y1={Y(v)} y2={Y(v)} className={v === 0 ? 'xq-axis' : 'xq-grid'} />
            <text x={l - 6} y={Y(v) + 4} textAnchor="end" className="xq-num">
              {tickText(v)}
            </text>
          </g>
        ))}
        {h ? <line x1={X(h)} x2={X(h)} y1={t} y2={H - b} className="xq-axis-mirror" /> : null}
        <path d={pts} className="xq-curve" />
        <g
          className={`xq-level xq-${TONES[count]}${drag ? ' is-drag' : ''}`}
          onPointerDown={start('level', (e) => onA(aAt(e)))}
          data-lab-drag="level"
        >
          <line x1={l} x2={w - r} y1={ya} y2={ya} className="xq-level__hit" />
          <line x1={l} x2={w - r} y1={ya} y2={ya} className="xq-level__line" />
          <g
            className="xq-level__knob"
            transform={`translate(${w - r - 14} ${ya})`}
            tabIndex={0}
            role="slider"
            aria-label="La hauteur de la droite"
            aria-valuenow={a}
            onKeyDown={key}
          >
            <circle r="12" />
            <path d="M-4 -3 L0 -8 L4 -3 M-4 3 L0 8 L4 3" />
          </g>
        </g>
        {roots.map((v) => (
          <g key={v} className={`xq-cross${kept(v) ? '' : ' is-out'}`} data-lab-cross={round(v, 6)}>
            <line x1={X(v)} x2={X(v)} y1={ya} y2={Y(0)} />
            <circle cx={X(v)} cy={ya} r="8" />
            <circle cx={X(v)} cy={Y(0)} r="5" />
          </g>
        ))}
      </svg>
      <Tag x={Math.max(l, w - r - 150)} y={Math.max(0, Math.min(H - 60, ya - 40))} className="xq-tag--a">
        <Tex>{`y = ${aT}`}</Tex>
      </Tag>
      {roots.map((v, i) => (
        <Tag
          key={v}
          x={Math.max(0, Math.min(w - 110, X(v) - (i ? 96 : -8)))}
          y={Math.min(H - b - 34, Y(0) + (count === 1 ? -40 : 6))}
          className={`xq-tag--root${kept(v) ? '' : ' is-out'}`}
        >
          <Tex>{`${L} ${relTex(v)} ${numTex(v)}`}</Tex>
        </Tag>
      ))}
      <div className={`xq-badge xq-${TONES[count]}`} data-lab-badge={count}>
        <b>{count}</b>
        <small>{count > 1 ? 'points communs' : 'point commun'}</small>
      </div>
    </div>
  );
}

// ───────────────────────── Tableau ─────────────────────────

function TableView({ L, a, h, R, kept, d, setD }) {
  const [hot, setHot] = useState(null);
  const cols = tableOf(a, h, R);
  const dx = Math.min(3, decimalsOf(R) + 1);
  const aN = Math.abs(a - round(a, 3)) < 1e-9 ? frTex(a) : `${numTex(a, 2)}\\ldots`;
  const fr = frameOf(a, d);
  const tex = (v, k = d) => frTex(round(v, k));
  return (
    <div className="xq-tableview">
      <table className="xq-table" data-lab-table>
        <tbody>
          <tr>
            <th>
              <Tex>{L}</Tex>
            </th>
            {cols.map((c) => (
              <td
                key={c.x}
                className={`is-p${c.pair}${hot === c.pair && c.pair ? ' is-hot' : ''}${kept(c.x) ? '' : ' is-out'}`}
                onPointerEnter={() => setHot(c.pair)}
                onPointerLeave={() => setHot(null)}
                data-lab-col={`${round(c.x, 6)}:${round(c.sq, 6)}`}
              >
                <Tex>{numTex(c.x, dx)}</Tex>
              </td>
            ))}
          </tr>
          <tr>
            <th>
              <Tex>{lhsTex(L, h)}</Tex>
            </th>
            {cols.map((c) => (
              <td
                key={c.x}
                className={`xq-sq is-p${c.pair}${hot === c.pair && c.pair ? ' is-hot' : ''}${c.vs === '=' ? ' is-eq' : ''}`}
                onPointerEnter={() => setHot(c.pair)}
                onPointerLeave={() => setHot(null)}
              >
                <Tex>{numTex(c.sq, 2 * dx)}</Tex>
              </td>
            ))}
          </tr>
          <tr className="xq-vs">
            <th>
              <small>face à</small> <Tex>{aN}</Tex>
            </th>
            {cols.map((c) => (
              <td key={c.x} className={c.vs === '=' ? 'is-eq' : ''}>
                <Tex>{c.vs}</Tex>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <div className="xq-loupe" data-lab-loupe>
        <div className="xq-loupe__head">
          <h4 className="lk-cap">
            La loupe sur <Tex>{'\\sqrt{a}'}</Tex>
          </h4>
          <Chips name="loupe" items={DIGITS} on={d} onPick={setD} />
        </div>
        {fr == null ? (
          <p className="xq-soft">
            <MathText>{`Pas de racine carrée d’un nombre négatif${NB}: rien à encadrer, ni à droite ni à gauche de $0$.`}</MathText>
          </p>
        ) : fr.exact ? (
          <>
            <p className="xq-loupe__row is-eq">
              <Tex>{`${tex(fr.lo)}^2 = ${aN} \\quad\\text{et}\\quad (-${tex(fr.lo)})^2 = ${aN}`}</Tex>
            </p>
            <p className="xq-soft">
              <MathText>{`Pile${NB}: $\\sqrt{a} = ${tex(fr.lo)}$ est une valeur exacte, sans arrondi.`}</MathText>
            </p>
          </>
        ) : (
          <>
            <p className="xq-loupe__row">
              <Tex>{`${tex(fr.lo)}^2 = ${tex(fr.lo2, 2 * d)} < ${aN} < ${tex(fr.hi)}^2 = ${tex(fr.hi2, 2 * d)}`}</Tex>
            </p>
            <p className="xq-loupe__row is-twin">
              <Tex>{`(-${tex(fr.hi)})^2 = ${tex(fr.hi2, 2 * d)} > ${aN} > (-${tex(fr.lo)})^2 = ${tex(fr.lo2, 2 * d)}`}</Tex>
            </p>
            <p className="xq-loupe__then">
              <Tex>{`${tex(fr.lo)} < \\sqrt{a} < ${tex(fr.hi)} \\qquad -${tex(fr.hi)} < -\\sqrt{a} < -${tex(fr.lo)}`}</Tex>
            </p>
          </>
        )}
        <div className="xq-loupe__zoom">
          <button type="button" className="xq-btn" disabled={d <= 0} onClick={() => setD(d - 1)} data-lab-zoom="-">
            − Dézoomer
          </button>
          <button type="button" className="xq-btn" disabled={d >= 3} onClick={() => setD(d + 1)} data-lab-zoom="+">
            + Zoomer
          </button>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── Facteurs ─────────────────────────

function FactorsView({ L, a, aT, h, s, put }) {
  const box = useRef(null);
  const { w, h: H } = useSize(box, { w: 300, h: 250 });
  const own = factorK(a);
  const k = own ?? s.fk;
  const X = Math.max(k + 1, Math.min(k + FACTOR_SPAN, s.fx));
  const f = factorOf(k, X);
  const cut = s.cut === 'rect';
  // small enough that the strip, while it turns, never leaves its box
  const u = Math.max(4, Math.min((w - 70) / (X + k), (H - 40) / (1.3 * X)));
  const x0 = 30;
  const y0 = 26;
  const big = X * u;
  const kk = k * u;
  const moved = cut
    ? { transform: `translate(${x0 + big + kk}px, ${y0}px) rotate(90deg)` }
    : { transform: `translate(${x0}px, ${y0 + big - kk}px) rotate(0deg)` };
  const P = productTex(L, k, h);
  return (
    <div className="xq-factors">
      <div className="xq-factors__bar">
        {own == null ? (
          <Chips
            name="k"
            label="carré parfait"
            items={FACTOR_KS.map((v) => ({ id: v, label: <Tex>{`${v * v}`}</Tex> }))}
            on={k}
            onPick={(v) => put({ fk: v, fx: Math.max(v + 1, Math.min(v + FACTOR_SPAN, s.fx)) })}
          />
        ) : (
          <span className="xq-soft">
            <MathText>{`$${aT} = ${k}^2$${NB}: un carré parfait.`}</MathText>
          </span>
        )}
        <Stepper
          name="fx"
          label={<Tex>{L}</Tex>}
          value={X}
          min={k + 1}
          max={k + FACTOR_SPAN}
          onStep={(v) => put({ fx: v })}
        />
      </div>
      <div className="xq-factors__body">
        <div className="xq-plot xq-factors__pic" ref={box} data-lab-cut-state={s.cut}>
          <svg width={w} height={H} aria-hidden="true">
            <rect x={x0} y={y0} width={big} height={big - kk} className="xq-piece is-top" />
            {Array.from({ length: X - 1 }, (_, i) => (
              <path key={i} d={`M${x0 + (i + 1) * u} ${y0} V${y0 + big - kk}`} className="xq-cell" />
            ))}
            <rect
              x={x0 + big - kk}
              y={y0 + big - kk}
              width={kk}
              height={kk}
              className={`xq-piece is-hole${cut ? ' is-gone' : ''}`}
            />
            <g className="xq-moved" style={moved}>
              <rect x="0" y="0" width={big - kk} height={kk} className="xq-piece is-moved" />
            </g>
          </svg>
          <Tag x={x0 + big / 2 - 12} y={2} className="xq-tag--main">
            <Tex>{`${X}`}</Tex>
          </Tag>
          {cut ? (
            <>
              <Tag x={x0 + (big + kk) / 2 - 24} y={y0 + big - kk + 4} className="xq-tag--twin">
                <Tex>{`${X} + ${k}`}</Tex>
              </Tag>
              <Tag x={x0 + big + kk + 4} y={y0 + (big - kk) / 2 - 12} className="xq-tag--twin">
                <Tex>{`${X} - ${k}`}</Tex>
              </Tag>
            </>
          ) : (
            <Tag x={x0 + big - kk / 2 - 10} y={y0 + big - kk / 2 - 12} className="xq-tag--a">
              <Tex>{`${k}`}</Tex>
            </Tag>
          )}
        </div>
        <div className="xq-factors__calc" data-lab-factors={`${k}:${X}`}>
          <Go quiet onClick={() => put({ cut: cut ? 'L' : 'rect' })} data-lab-go="cut">
            {cut ? '↺ Remettre' : '✂ Découper, recoller'}
          </Go>
          <p>
            <Tex>{`${X}^2 - ${k}^2 = ${f.sq} - ${f.k2} = ${f.diff}`}</Tex>
          </p>
          <p className={cut ? 'is-on' : ''}>
            <Tex>{`(${X} - ${k})(${X} + ${k}) = ${f.f1} \\times ${f.f2} = ${f.diff}`}</Tex>
          </p>
          <p className="xq-soft">{cut ? 'Même aire, en rectangle.' : 'Le grand carré, moins le petit.'}</p>
          <hr />
          <p>
            <Tex>{P.diff}</Tex>
          </p>
          <p>
            <Tex>{`${lhsTex(L, h)} = ${k * k} \\iff ${P.zero}`}</Tex>
          </p>
          <p className="is-on">
            <Tex>{`\\iff ${P.sols}`}</Tex>
          </p>
          <p className="xq-soft">Un produit est nul si l’un de ses facteurs est nul.</p>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── Vraie vie ─────────────────────────

function LifeView({ sit, p, a, aT, L, roots, real, kept }) {
  const F = formulaOf(L, a, aT);
  const pos = roots.length ? roots[0] : null;
  return (
    <div className="xq-life">
      <div className="xq-life__art">
        <Scene sit={sit} p={p} a={a} r={pos} />
      </div>
      <div className="xq-life__text">
        <p className="xq-life__story">
          <MathText>{sit.story(p)}</MathText>
        </p>
        <div className="xq-life__steps">
          {[...sit.steps(p), F.eq, ...F.steps].map((tx) => (
            <p key={tx}>
              <Tex>{tx}</Tex>
            </p>
          ))}
          {!F.count ? <p className="xq-soft">aucune solution</p> : null}
        </div>
        <div className="xq-life__roots">
          {roots.map((v) => (
            <div
              key={v}
              className={`xq-rootcard${kept(v) ? '' : ' is-out'}${v < 0 ? ' is-neg' : ''}`}
              data-lab-root={round(v, 6)}
              data-lab-kept={kept(v) ? 'yes' : 'no'}
            >
              <Tex>{`${L} ${relTex(v)} ${numTex(v)}${sit.unit && kept(v) && sit.kind ? `\\text{ ${sit.unit}}` : ''}`}</Tex>
              <small>{kept(v) ? (sit.kind && v >= 0 ? 'convient' : 'en maths') : 'pas ici'}</small>
            </div>
          ))}
        </div>
        {pos != null && sit.say ? (
          <p className="xq-life__say" data-lab-say>
            <MathText>{sit.say(pos)}</MathText>
          </p>
        ) : null}
        {real === 'life' || !sit.kind ? (
          <p className="xq-soft" data-lab-why>
            <MathText>{sit.why}</MathText>
          </p>
        ) : null}
      </div>
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function SquareEquationAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const sit = situationOf(s.sit);
  const p = paramOf(sit, s.p);
  const a = aOf(sit, p);
  const aT = aTexOf(sit, p);
  const h = sit.id === 'own' ? s.h : 0;
  const R = reachOf(sit);
  const L = sit.letter;
  const x = Math.max(h - R, Math.min(h + R, s.x));
  const roots = rootsOf(a, h);
  const count = roots.length;
  const kept = (v) => keptIn(sit, s.real, v);
  const glide = useGlide();

  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));
  const setX = (v) => put({ x: v });
  const setP = (v) => put({ p: paramOf(sit, v) });
  const pick = (id) => {
    const n = situationOf(id);
    put({ sit: id, p: n.p.first, h: 0, x: startX(reachOf(n)) });
  };
  const shift = (v) => {
    const own = situationOf('own');
    put({ sit: 'own', h: v, p: paramOf(own, Math.round(a)), x: startX(reachOf(own), v) });
  };

  // —— the formula line ——
  const F = formulaOf(L, a, aT, h);
  const pieces = [...sit.steps(p), F.eq, ...F.steps];
  const life = s.real === 'life' && sit.kind && count > 0;
  const formula = (
    <span className={`xq-formula${pieces.length > 3 || life ? ' is-long' : ''}`}>
      {pieces.map((tx, i) => (
        <span key={tx} className="xq-formula__bit">
          {i ? <Tex>{'\\Longrightarrow'}</Tex> : null}
          <Tex>{tx}</Tex>
        </span>
      ))}
      {!count ? <em>aucune solution</em> : null}
      {life ? (
        <>
          <em>ici</em>
          <b className="xq-formula__here">
            <Tex>{`${L} ${relTex(roots[0])} ${numTex(roots[0])}\\text{ ${sit.unit}}`}</Tex>
          </b>
        </>
      ) : null}
    </span>
  );

  // —— the side panel: how many, exact or approached, what is on screen ——
  const ap = approxOf(a, s.d);
  const rT = rootTex(a, aT);
  const says = {
    mirror: mirrorWords(L, x, a, aT, h, R),
    parabola: [parabolaWords(L, a, aT, h)],
    table: [tableWords(a, aT, h)],
    factors: [
      `Le carré de côté $${L}$ moins le carré de côté $k$${NB}: découpe la bande, tourne-la, recolle-la. Le rectangle a pour côtés $${L} - k$ et $${L} + k$.`,
    ],
    life: [sit.kind ? sit.why : sit.story(p)],
  }[s.view];
  const side = (
    <>
      <Panel title={`Combien de solutions${NN}?`} className={`xq-count xq-${TONES[count]}`} data-lab-count-panel>
        <div className="xq-count__top">
          <b className="xq-count__n" key={count}>
            {count}
          </b>
          <span>{COUNT_NAMES[count]}</span>
        </div>
        <div className="xq-signs" aria-hidden="true">
          {[
            ['a < 0', 0],
            ['a = 0', 1],
            ['a > 0', 2],
          ].map(([tx, n]) => (
            <span key={tx} className={`xq-sign xq-${TONES[n]}${n === count ? ' is-on' : ''}`}>
              <Tex>{tx}</Tex>
            </span>
          ))}
        </div>
        <p>
          <MathText>{countWords(L, a, aT)}</MathText>
        </p>
      </Panel>
      <Panel title="Exacte ou approchée" className="xq-exact" data-lab-exact>
        {ap == null ? (
          <p className="xq-soft">
            <MathText>{`$\\sqrt{${aT}}$ n’existe pas${NB}: on ne prend pas la racine carrée d’un nombre négatif.`}</MathText>
          </p>
        ) : (
          <>
            <p className="xq-exact__big">
              <Tex>{`\\sqrt{${aT}} ${rT.startsWith('\\sqrt') ? ap.rel : '='} ${rT.startsWith('\\sqrt') ? frTex(ap.v) : rT}`}</Tex>
            </p>
            <Chips name="digits" items={DIGITS} on={s.d} onPick={(v) => put({ d: v })} />
            <p className={`xq-exact__check${ap.exact ? ' is-eq' : ''}`} data-lab-check={ap.exact ? 'exact' : 'approx'}>
              <Tex>{`${frTex(ap.v)}^2 = ${frTex(ap.sq)}`}</Tex>
            </p>
            <p className="xq-soft">
              <MathText>
                {ap.exact
                  ? `C’est pile $${aT}$${NB}: valeur exacte.`
                  : `Presque $${aT}$, pas tout à fait${NB}: une valeur approchée. La valeur exacte s’écrit $${rT}$.`}
              </MathText>
            </p>
          </>
        )}
      </Panel>
      <Panel title="Ce que tu vois" className="xq-says" data-lab-says>
        {says.map((t) => (
          <p key={t}>
            <MathText>{t}</MathText>
          </p>
        ))}
      </Panel>
    </>
  );

  const items = SITUATIONS.map((x) => ({
    id: x.id,
    icon: <SitIcon id={x.art} />,
    name: x.name,
    line: <MathText>{x.line}</MathText>,
  }));
  const stepA = (dir) => setP(p + dir * sit.p.step);
  const onA = (v) => setP(sit.toP(v));
  const pShow = <Tex>{`${frTex(p)}${sit.p.unitTex}`}</Tex>;

  return (
    <Atelier
      id="square-equation-atelier"
      formula={formula}
      situations={<Situations items={items} on={s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-situation': s.sit,
        'data-lab-p': String(p),
        'data-lab-a': String(a),
        'data-lab-h': String(h),
        'data-lab-x': String(round(x, 6)),
        'data-lab-count': String(count),
        'data-lab-roots': roots.map((v) => round(v, 6)).join('|'),
        'data-lab-view': s.view,
        'data-lab-real': s.real,
        'data-lab-digits': String(s.d),
        'data-lab-cut': s.cut,
        'data-lab-land': lands(x, a, h, R) ? 'yes' : 'no',
      }}
    >
      <div className="xq-stage">
        <div className="xq-top">
          <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />
          <span className="xq-top__sit">{sit.id === 'own' ? 'Ton équation' : sit.name}</span>
        </div>
        <div className="xq-view" data-lab-view-on={s.view} key={s.view}>
          {s.view === 'mirror' ? (
            <MirrorView L={L} x={x} a={a} aT={aT} h={h} R={R} kept={kept} onX={setX} glide={glide} />
          ) : null}
          {s.view === 'parabola' ? (
            <ParabolaView
              L={L}
              a={a}
              aT={aT}
              h={h}
              R={R}
              roots={roots}
              kept={kept}
              onA={onA}
              stepA={stepA}
              count={count}
            />
          ) : null}
          {s.view === 'table' ? (
            <TableView L={L} a={a} h={h} R={R} kept={kept} d={s.d} setD={(v) => put({ d: v })} />
          ) : null}
          {s.view === 'factors' ? <FactorsView L={L} a={a} aT={aT} h={h} s={s} put={put} /> : null}
          {s.view === 'life' ? (
            <LifeView sit={sit} p={p} a={a} aT={aT} L={L} roots={roots} real={s.real} kept={kept} />
          ) : null}
        </div>
        <div className="xq-controls">
          <Stepper
            name="p"
            label={sit.id === 'own' ? <Tex>a</Tex> : sit.p.label}
            value={p}
            show={pShow}
            min={sit.p.min}
            max={sit.p.max}
            step={sit.p.step}
            onStep={setP}
          />
          <div className="xq-controls__slide">
            <Slider
              name="p"
              label={
                sit.id === 'own' ? (
                  <>
                    fais glisser <Tex>a</Tex>
                  </>
                ) : (
                  `fais glisser ${sit.p.label === 'aire' ? 'l’aire' : 'la valeur'}`
                )
              }
              value={p}
              show={pShow}
              min={sit.p.min}
              max={sit.p.max}
              step={sit.p.step}
              onChange={setP}
            />
          </div>
          {sit.id === 'own' ? (
            <Chips
              name="shift"
              label="Plus loin"
              items={SHIFTS.map((v) => ({ id: v, label: <Tex>{lhsTex('x', v)}</Tex> }))}
              on={h}
              onPick={shift}
            />
          ) : (
            <Chips name="real" label="Solutions" items={REAL} on={s.real} onPick={(v) => put({ real: v })} />
          )}
        </div>
      </div>
    </Atelier>
  );
}
