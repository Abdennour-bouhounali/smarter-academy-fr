/**
 * « L’ATELIER DES RENDEZ-VOUS » — the workbench's tool of its lesson (`tools.js`) (id `multiple-atelier`). Two
 * numbers are two RHYTHMS; one clock `t` runs for all of them and every view shows it at once: two jumpers on number
 * lines (he drags their first landing), two meshed wheels with a marked tooth (he turns the crank), two blinking lamps
 * of the situation over its timeline (he drags the cursor), a hundred-square where the common multiples light; and
 * apart from the clock, two rows of bricks he lengthens until they end together, and the twin benches « partager ou se
 * retrouver ? » where the same two numbers make an equal sharing (a common divisor) and a meeting (a common multiple).
 * Fourteen real situations (or « À moi »). Nothing is asked, judged, counted or kept: `state` lives while the lab is open.
 * The mathematics and the words: `../multipleAtelier.js`; the drawings: `multiplePictures.jsx`. The hooks of a walk:
 * the root carries the state (`data-lab-situation`, `-a`, `-b`, `-lcm`, `-gcd`, `-t`, `-together`, `-view`, `-stage`,
 * `-ka`, `-kb`, `-page`, `-packed`, `-ask`, `-drag-state`), every control its own `data-lab-…`.
 */
import { useEffect, useRef, useState } from 'react';
import { formatFr } from '@smarter-academy/core';
import MathText from '../../../components/MathText';
import { Atelier, Go, Panel, Situations, Slider, Stepper, Tabs, Tex } from './labKit';
import { Glyph, Jumper, gearPath } from './multiplePictures';
import {
  CLOCK_VIEWS,
  MAX,
  MAX_BRICKS,
  MAX_PAGE,
  MIN,
  QUESTIONS,
  SITUATIONS,
  VIEWS,
  addShorter,
  benchWords,
  bricksToMeet,
  brickWords,
  cellKind,
  clampN,
  commonOf,
  factorsOf,
  firstTex,
  gcd,
  hopOf,
  hopWords,
  lcm,
  liveTex,
  meetWords,
  multiplesOf,
  nextEvent,
  nextMeet,
  pageCells,
  pageOf,
  rowsMeet,
  sharePlan,
  situationOf,
  spanOf,
  turnWords,
  tx,
  whenOf,
} from '../multipleAtelier';
import './multipleAtelier.css';

/** The bricks of a pair when it is set: already at their first common end (the atelier is never empty). */
const bricksOf = (a, b) => {
  const M = lcm(a, b);
  return M / a <= MAX_BRICKS && M / b <= MAX_BRICKS ? { ka: M / a, kb: M / b } : { ka: 1, kb: 1 };
};
const BUS = situationOf('bus');
// the atelier opens ALIVE: the two bus lines, already met at 36 (and the run to 36 plays on arrival)
const START = {
  sit: 'bus',
  a: BUS.a,
  b: BUS.b,
  t: lcm(BUS.a, BUS.b),
  view: 'hops',
  ...bricksOf(BUS.a, BUS.b),
  page: null,
  packed: true,
  ask: null,
};
const NB = ' ';
const BEAT_MS = 2600; // one meeting interval of the clock, played
const BRICK_MS = 240;
const reduced = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true;

/** The size of the box `ref` holds; `key` names the view, so a new view's box is measured anew. */
function useSize(ref, fallback, key) {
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
  }, [ref, key]);
  return size;
}
/** A graduation step that writes at most `n` labels on 0 … span. */
function tickStep(span, n = 8) {
  for (const k of [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000])
    if (span / k <= n) return k;
  return 20000;
}
const arrows = (fn) => (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') fn(-1);
  else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') fn(1);
  else return;
  e.preventDefault();
};

// ───────────────────────── view 1: the jumpers ─────────────────────────

function Hops({ a, b, t, span, boxRef, size, begin, nudge, dragKind }) {
  const { w, h } = size;
  const L = 26;
  const R = 26;
  const W = w - L - R;
  const X = (v) => L + (v / span) * W;
  const yA = Math.round(h * 0.4);
  const yB = Math.round(h * 0.8);
  const lift = (step, room) => Math.min(room, (step / span) * W * 0.55 + 14);
  const arcs = (step, y, room) => {
    const n = Math.min(Math.floor(t / step + 1e-9), 400);
    const hh = lift(step, room);
    let d = '';
    for (let i = 1; i <= n; i += 1) {
      const x0 = X((i - 1) * step);
      const x1 = X(i * step);
      d += `M${x0.toFixed(1)} ${y} Q${((x0 + x1) / 2).toFixed(1)} ${(y - 2 * hh).toFixed(1)} ${x1.toFixed(1)} ${y} `;
    }
    return d;
  };
  const marks = (step, y) => {
    let d = '';
    for (const v of multiplesOf(step, span)) d += `M${X(v).toFixed(1)} ${y - 6} v12 `;
    return d;
  };
  const meets = commonOf(a, b, span);
  const ticks = Array.from({ length: Math.floor(span / tickStep(span)) + 1 }, (_, i) => i * tickStep(span));
  const A = hopOf(a, t);
  const B = hopOf(b, t);
  const roomA = yA - 46;
  const roomB = yB - yA - 40;
  const jumperAt = (step, H, y, room) => ({
    x: X(Math.min(t, span)),
    y: y - 4 * lift(step, room) * H.f * (1 - H.f), // on its arc: the apex of a jump is `lift` above the line
  });
  const ja = jumperAt(a, A, yA, roomA);
  const jb = jumperAt(b, B, yB, roomB);
  const knob = (which, step, y) => (
    <g
      className={`ma-knob ma-knob--${which}${dragKind === which ? ' is-held' : ''}`}
      tabIndex={0}
      role="slider"
      aria-label={which === 'a' ? 'Longueur du premier saut' : 'Longueur du second saut'}
      aria-valuenow={step}
      aria-valuemin={MIN}
      aria-valuemax={MAX}
      onPointerDown={(e) => begin(which, e)}
      onKeyDown={arrows((d) => nudge(which, d))}
      data-lab-drag={which}
    >
      <circle cx={X(step)} cy={y} r="18" fill="transparent" />
      <circle cx={X(step)} cy={y} r="9" className="ma-knob__dot" />
      <path
        d={`M${X(step) - 16} ${y + 20} h-6 l6 -5 Z M${X(step) + 16} ${y + 20} h6 l-6 -5 Z`}
        className="ma-knob__dot"
      />
    </g>
  );
  return (
    <div className="ma-col" data-lab-hops>
      <div className="ma-fit" ref={boxRef}>
        <svg width={w} height={h} role="img" aria-label="Deux sauteurs sur la droite graduée">
          {meets.map((m) => (
            <g key={m} className={`ma-meet${t >= m - 1e-6 ? ' is-hit' : ''}`} data-lab-meet={m}>
              <line x1={X(m)} x2={X(m)} y1={yA - roomA - 8} y2={yB + 4} />
              <rect x={X(m) - 24} y={6} width="48" height="22" rx="11" />
              <text x={X(m)} y={22} textAnchor="middle" className="ma-meet__n">
                {formatFr(m)}
              </text>
            </g>
          ))}
          <line x1={L - 8} x2={w - R + 10} y1={yA} y2={yA} className="ma-axis ma-axis--a" />
          <line x1={L - 8} x2={w - R + 10} y1={yB} y2={yB} className="ma-axis ma-axis--b" />
          <path d={marks(a, yA)} className="ma-mark ma-mark--a" />
          <path d={marks(b, yB)} className="ma-mark ma-mark--b" />
          <path d={arcs(a, yA, roomA)} className="ma-arc ma-arc--a" />
          <path d={arcs(b, yB, roomB)} className="ma-arc ma-arc--b" />
          {ticks.map((v) => (
            <text key={v} x={X(v)} y={yB + 24} textAnchor="middle" className="ma-tick">
              {formatFr(v)}
            </text>
          ))}
          <text x={X(a)} y={yA + 26} textAnchor="middle" className="ma-tick ma-tick--a">
            {a}
          </text>
          {knob('a', a, yA)}
          {knob('b', b, yB)}
          <g transform={`translate(${ja.x.toFixed(1)} ${ja.y.toFixed(1)})`}>
            <Jumper cls="is-a" />
          </g>
          <g transform={`translate(${jb.x.toFixed(1)} ${jb.y.toFixed(1)})`}>
            <Jumper cls="is-b" />
          </g>
        </svg>
      </div>
      <p className="ma-caption" data-lab-caption>
        {hopWords(a, b, Math.floor(t + 1e-9))}
      </p>
    </div>
  );
}

// ───────────────────────── view 2: the wheels ─────────────────────────

function Gears({ a, b, t, boxRef, size, begin, nudge, dragKind }) {
  const { w, h } = size;
  const k = Math.min((w - 60) / (2 * (a + b)), (h - 50) / (2 * Math.max(a, b)));
  const tooth = Math.max(4, Math.min(12, k * 2.4));
  const rA = a * k;
  const rB = b * k;
  const cy = Math.round(h / 2) + 8;
  const cxA = Math.round((w - 2 * (rA + rB)) / 2 + rA);
  const cxB = cxA + rA + rB;
  const M = lcm(a, b);
  const n = Math.floor(t + 1e-9);
  const met = n > 0 && n % M === 0 && Math.abs(t - n) < 1e-6;
  const rotA = (t / a) * 360;
  const rotB = 180 + 180 / b - (t / b) * 360;
  const turns = (x) => Math.floor(t / x + 1e-9);
  const rest = (x) => n - turns(x) * x;
  return (
    <div className="ma-col" data-lab-gears>
      <div className="ma-fit" ref={boxRef}>
        <svg width={w} height={h} role="img" aria-label="Deux roues dentées qui tournent ensemble">
          <circle cx={cxA + rA} cy={cy} r={met ? 22 : 0} className="ma-spark" key={met ? `m${n}` : 'off'} />
          <g
            className={`ma-gear ma-gear--a${dragKind === 'crank' ? ' is-held' : ''}`}
            tabIndex={0}
            role="slider"
            aria-label="La manivelle : fais tourner la première roue"
            aria-valuenow={n}
            onPointerDown={(e) => begin('crank', e, { cx: cxA, cy })}
            onKeyDown={arrows((d) => nudge('t', d))}
            data-lab-drag="crank"
          >
            <g transform={`rotate(${rotA.toFixed(2)} ${cxA} ${cy})`}>
              <path d={gearPath(a, rA - tooth / 2, rA + tooth / 2, cxA, cy)} />
              <circle cx={cxA} cy={cy} r={Math.max(4, rA * 0.32)} className="ma-gear__hub" />
              <line x1={cxA} x2={cxA + rA * 0.62} y1={cy} y2={cy} className="ma-gear__spoke" />
              <circle cx={cxA + rA - tooth * 0.2} cy={cy} r={Math.max(3, tooth * 0.45)} className="ma-gear__mark" />
              <circle cx={cxA + rA * 0.62} cy={cy} r={Math.max(4, rA * 0.12)} className="ma-gear__crank" />
            </g>
          </g>
          <g className="ma-gear ma-gear--b">
            <g transform={`rotate(${rotB.toFixed(2)} ${cxB} ${cy})`}>
              <path d={gearPath(b, rB - tooth / 2, rB + tooth / 2, cxB, cy)} />
              <circle cx={cxB} cy={cy} r={Math.max(4, rB * 0.32)} className="ma-gear__hub" />
              <circle cx={cxB + rB - tooth * 0.2} cy={cy} r={Math.max(3, tooth * 0.45)} className="ma-gear__mark" />
            </g>
          </g>
          <path d={`M${cxA + rA} ${cy - Math.max(rA, rB) - tooth} l-7 -10 h14 Z`} className="ma-pointer" />
        </svg>
      </div>
      <div className="ma-gearcount">
        <span className="is-a" data-lab-turns-a={turns(a)}>
          <b>{`Roue de ${a}`}</b>
          {` ${turns(a)}${NB}tour${turns(a) > 1 ? 's' : ''}${rest(a) ? ` + ${rest(a)}${NB}dent${rest(a) > 1 ? 's' : ''}` : ''}`}
        </span>
        <span className={`ma-gearcount__mid${met ? ' is-met' : ''}`}>
          <Tex>{`${tx(n)}\\text{ dents}`}</Tex>
        </span>
        <span className="is-b" data-lab-turns-b={turns(b)}>
          <b>{`Roue de ${b}`}</b>
          {` ${turns(b)}${NB}tour${turns(b) > 1 ? 's' : ''}${rest(b) ? ` + ${rest(b)}${NB}dent${rest(b) > 1 ? 's' : ''}` : ''}`}
        </span>
      </div>
      <p className="ma-caption" data-lab-caption>
        {turnWords(a, b, n)}
      </p>
    </div>
  );
}

// ───────────────────────── view 3: the lamps over the timeline ─────────────────────────

function Lamps({ sit, a, b, t, span, boxRef, size, begin, nudge, dragKind }) {
  const { w } = size;
  const L = 24;
  const R = 24;
  const W = w - L - R;
  const X = (v) => L + (v / span) * W;
  const glow = Math.max(0.6, Math.min(a, b) * 0.18);
  const lit = (x) => t > 1e-6 && t % x < glow;
  const litA = lit(a);
  const litB = lit(b);
  const both = litA && litB;
  const n = Math.floor(t + 1e-9);
  const icons = (step) => multiplesOf(step, span);
  const big = (step) => span / step <= 26;
  const meets = commonOf(a, b, span);
  const row = (step, y, cls) =>
    icons(step).map((v) =>
      big(step) ? (
        <g
          key={v}
          transform={`translate(${(X(v) - 9).toFixed(1)} ${y - 9})`}
          className={`ma-ico ${cls}${v <= n ? ' is-past' : ''}`}
        >
          <svg width="18" height="18" viewBox="0 0 40 40" aria-hidden="true">
            <circle cx="20" cy="20" r="18" className="ma-ico__disc" />
            <circle cx="20" cy="20" r="9" fill="currentColor" />
          </svg>
        </g>
      ) : (
        <circle key={v} cx={X(v)} cy={y} r="3" className={`ma-ico ${cls}${v <= n ? ' is-past' : ''}`} />
      ),
    );
  const lamp = (which, step, on, name) => (
    <div className={`ma-lamp ma-lamp--${which}${on ? ' is-on' : ''}${both ? ' is-both' : ''}`} data-lab-lamp={which}>
      <span className="ma-lamp__bulb">
        <Glyph id={sit.glyph} size={46} />
      </span>
      <span className="ma-lamp__name">{name}</span>
      <small>
        {`toutes les ${step}`}
        {sit.axis ? `${NB}${sit.axis}` : ''}
      </small>
    </div>
  );
  return (
    <div className="ma-lamps" data-lab-lamps>
      <div className="ma-lamps__top">
        {lamp('a', a, litA, sit.la)}
        <div className={`ma-lamps__clock${both ? ' is-both' : ''}`} data-lab-clock>
          <small>{sit.unit.kind === 'clock' ? 'Il est' : 'Où on en est'}</small>
          <b>{whenOf(sit, n)}</b>
          <em>{both ? 'Ensemble' : ' '}</em>
        </div>
        {lamp('b', b, litB, sit.lb)}
      </div>
      <div className="ma-wide" ref={boxRef}>
        <svg
          width={w}
          height="150"
          className={`ma-frise${dragKind === 'cursor' ? ' is-held' : ''}`}
          role="img"
          aria-label="La frise du temps"
          onPointerDown={(e) => begin('cursor', e, { L, W })}
        >
          {meets.map((m, i) => (
            <g key={m} className={`ma-band${t >= m - 1e-6 ? ' is-hit' : ''}`}>
              <rect x={X(m) - 7} y="8" width="14" height="86" rx="7" />
              <text x={X(m)} y={i % 2 ? 140 : 124} textAnchor="middle" className="ma-band__t">
                {whenOf(sit, m)}
              </text>
            </g>
          ))}
          <line x1={L} x2={w - R} y1="30" y2="30" className="ma-axis ma-axis--a" />
          <line x1={L} x2={w - R} y1="72" y2="72" className="ma-axis ma-axis--b" />
          {row(a, 30, 'is-a')}
          {row(b, 72, 'is-b')}
          <text x={L} y="108" className="ma-tick">
            {whenOf(sit, 0)}
          </text>
          <g
            className="ma-cursor"
            tabIndex={0}
            role="slider"
            aria-label="Le curseur du temps"
            aria-valuenow={n}
            onKeyDown={arrows((d) => nudge('t', d))}
            data-lab-drag="cursor"
          >
            <rect x={X(Math.min(t, span)) - 14} y="0" width="28" height="100" fill="transparent" />
            <line x1={X(Math.min(t, span))} x2={X(Math.min(t, span))} y1="4" y2="96" />
            <circle cx={X(Math.min(t, span))} cy="98" r="7" />
          </g>
        </svg>
      </div>
    </div>
  );
}

// ───────────────────────── view 4: the hundred-square ─────────────────────────

function Grid({ a, b, t, page, onPage, onCell }) {
  const n = Math.floor(t + 1e-9);
  const p = page ?? pageOf(Math.max(1, n));
  const M = lcm(a, b);
  return (
    <div className="ma-grid" data-lab-grid data-lab-grid-page={p}>
      <div className="ma-grid__bar">
        <button
          type="button"
          className="ma-mini"
          disabled={p === 0}
          onClick={() => onPage(p - 1)}
          data-lab-page-step="-"
        >
          ◂
        </button>
        <b>{`De ${formatFr(100 * p + 1)} à ${formatFr(100 * p + 100)}`}</b>
        <button
          type="button"
          className="ma-mini"
          disabled={p >= MAX_PAGE}
          onClick={() => onPage(p + 1)}
          data-lab-page-step="+"
        >
          ▸
        </button>
        <span className="ma-grid__legend">
          <i className="is-a" /> {`multiple de ${a}`}
          <i className="is-b" /> {`de ${b}`}
          <i className="is-both" /> des deux
        </span>
      </div>
      <div className="ma-grid__cells">
        {pageCells(p).map((v) => {
          const kind = cellKind(v, a, b);
          return (
            <button
              key={v}
              type="button"
              className={`ma-cell is-${kind}${v === n ? ' is-now' : ''}${v === M ? ' is-first' : ''}${v <= n ? ' is-past' : ''}`}
              onClick={() => onCell(v)}
              data-lab-cell={v}
              data-lab-cell-kind={kind}
            >
              {formatFr(v)}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ───────────────────────── view 5: the bricks ─────────────────────────

function Bricks({ sit, a, b, k, boxRef, size, setK }) {
  const { w } = size;
  const L = 16;
  const W = w - 2 * L;
  const la = k.ka * a;
  const lb = k.kb * b;
  const far = Math.max(la, lb, 1);
  const X = (v) => L + (v / far) * W;
  const meet = rowsMeet(k, a, b);
  const ticks = Array.from({ length: Math.floor(far / tickStep(far, 7)) + 1 }, (_, i) => i * tickStep(far, 7));
  const row = (which, step, count, y) => (
    <g
      className={`ma-row ma-row--${which}`}
      onClick={() =>
        setK(
          which === 'a' ? { ...k, ka: Math.min(MAX_BRICKS, k.ka + 1) } : { ...k, kb: Math.min(MAX_BRICKS, k.kb + 1) },
        )
      }
      data-lab-row={which}
    >
      <rect x={L} y={y - 4} width={W} height="52" className="ma-row__bed" />
      {Array.from({ length: count }, (_, i) => (
        <rect
          key={i}
          x={X(i * step) + 1}
          y={y}
          width={Math.max(2, X(step) - X(0) - 2)}
          height="44"
          rx="4"
          className="ma-brick"
        />
      ))}
    </g>
  );
  return (
    <div className="ma-bricks" data-lab-bricks>
      <div className="ma-bricks__head">
        <span className="is-a">
          <Stepper
            name="ka"
            label={`${sit.la}${NB}: briques de ${a}`}
            value={k.ka}
            min={1}
            max={MAX_BRICKS}
            onStep={(v) => setK({ ...k, ka: v })}
          />
        </span>
        <span className={`ma-bricks__end${meet ? ' is-meet' : ''}`} data-lab-bricks-meet={meet ? 'yes' : 'no'}>
          {meet ? `Ensemble à ${whenOf(sit, la)}` : 'Pas encore ensemble'}
        </span>
        <span className="is-b">
          <Stepper
            name="kb"
            label={`${sit.lb}${NB}: briques de ${b}`}
            value={k.kb}
            min={1}
            max={MAX_BRICKS}
            onStep={(v) => setK({ ...k, kb: v })}
          />
        </span>
      </div>
      <div className="ma-wide" ref={boxRef}>
        <svg width={w} height="186" role="img" aria-label="Deux rangées de briques">
          {row('a', a, k.ka, 14)}
          {row('b', b, k.kb, 82)}
          <line x1={X(la)} x2={X(la)} y1="6" y2="66" className="ma-end ma-end--a" />
          <line x1={X(lb)} x2={X(lb)} y1="74" y2="134" className="ma-end ma-end--b" />
          {meet ? <line x1={X(la)} x2={X(la)} y1="2" y2="140" className="ma-end ma-end--both" key={`m${la}`} /> : null}
          <line x1={L} x2={L + W} y1="150" y2="150" className="ma-axis" />
          {ticks.map((v) => (
            <g key={v}>
              <line x1={X(v)} x2={X(v)} y1="146" y2="154" className="ma-axis" />
              <text x={X(v)} y="172" textAnchor="middle" className="ma-tick">
                {formatFr(v)}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <p className="ma-caption" data-lab-caption>
        <MathText>{brickWords(k, a, b)}</MathText>
      </p>
      <p className="ma-soft">Clique sur une rangée pour y poser une brique.</p>
    </div>
  );
}

// ───────────────────────── view 6: share or meet? ─────────────────────────

function Share({ sit, a, b, packed, ask, onAsk }) {
  const { g, pa, pb } = sharePlan(a, b);
  const M = lcm(a, b);
  const side = QUESTIONS.find((q) => q.id === ask)?.side ?? null;
  const dots = (n, cls) => Array.from({ length: n }, (_, i) => <i key={i} className={`ma-bead ${cls}`} />);
  const cols = Math.ceil(Math.sqrt(g * 1.6));
  const dotSize = Math.max(4, Math.min(12, Math.floor(Math.sqrt(28000 / (a + b)) * 0.55)));
  const segs = (step) => Array.from({ length: M / step }, (_, i) => <i key={i} style={{ flex: step }} />);
  return (
    <div className="ma-share" data-lab-share style={{ '--bead': `${dotSize}px` }}>
      <div className="ma-benches">
        <section className={`ma-bench ma-bench--share${side === 'share' ? ' is-asked' : ''}`} data-lab-bench="share">
          <h5>Partager en parts égales</h5>
          <p className="ma-bench__q">{sit.shareQ(a, b)}</p>
          <div className="ma-bench__pic">
            {packed ? (
              <div
                className={`ma-bags${g > 12 ? ' is-many' : ''}`}
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
              >
                {Array.from({ length: g }, (_, i) => (
                  <span key={i} className="ma-bag" style={{ '--i': i }}>
                    {dots(pa, 'is-a')}
                    {dots(pb, 'is-b')}
                  </span>
                ))}
              </div>
            ) : (
              <div className="ma-heaps">
                <span className="ma-heap">{dots(a, 'is-a')}</span>
                <span className="ma-heap">{dots(b, 'is-b')}</span>
              </div>
            )}
          </div>
          <p className="ma-bench__say">
            <Tex>{`\\mathrm{PGCD}(${a} ; ${b}) = ${g}`}</Tex>
          </p>
          <p className="ma-bench__say">{sit.share(a, b)}</p>
        </section>
        <section className={`ma-bench ma-bench--meet${side === 'meet' ? ' is-asked' : ''}`} data-lab-bench="meet">
          <h5>Se retrouver</h5>
          <p className="ma-bench__q">{sit.meetQ(a, b)}</p>
          <div className="ma-bench__pic ma-strips">
            <span className="ma-strip is-a">{segs(a)}</span>
            <span className="ma-strip is-b">{segs(b)}</span>
            <span className="ma-strip__end">
              <Tex>{tx(M)}</Tex>
            </span>
          </div>
          <p className="ma-bench__say">
            <Tex>{firstTex(a, b)}</Tex>
          </p>
          <p className="ma-bench__say">{sit.say(a, b)}</p>
        </section>
      </div>
      <div className="ma-asks" role="group" aria-label="Des questions de tous les jours">
        {QUESTIONS.map((q) => (
          <button
            key={q.id}
            type="button"
            className={`ma-ask${ask === q.id ? ` is-on is-${q.side}` : ''}`}
            aria-pressed={ask === q.id}
            onClick={() => onAsk(ask === q.id ? null : q.id)}
            data-lab-ask={q.id}
          >
            {q.text}
          </button>
        ))}
      </div>
      {side ? (
        <p className={`ma-asked is-${side}`} data-lab-asked={side}>
          <MathText>{benchWords(side, a, b)}</MathText>
        </p>
      ) : null}
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function MultipleAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const sit = situationOf(s.sit);
  const { a, b } = s;
  const M = lcm(a, b);
  const g = gcd(a, b);
  const [anim, setAnim] = useState(null);
  const [live, setLive] = useState(null);
  const [drag, setDrag] = useState(null);
  const [brickRun, setBrickRun] = useState(false); // false, or the bricks it runs to
  const box = useRef(null);
  const size = useSize(box, { w: 530, h: 300 }, state?.view ?? START.view);
  const span = drag?.span ?? spanOf(a, b);
  const tv = anim && live != null ? live : s.t;
  const clockView = CLOCK_VIEWS.includes(s.view);

  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));

  // —— the clock: t runs from where it is to a target, at one meeting interval every BEAT_MS ——
  const play = (from, to, beat = M) => {
    if (reduced()) {
      setAnim(null);
      put({ t: to });
      return;
    }
    const dur = Math.max(450, Math.min(6000, (BEAT_MS * Math.abs(to - from)) / beat));
    setLive(from);
    setAnim({ from, to, dur, id: Date.now() });
  };
  useEffect(() => {
    if (!anim) return undefined;
    let raf = 0;
    let t0 = null;
    const step = (now) => {
      if (t0 == null) t0 = now;
      const k = Math.min(1, (now - t0) / anim.dur);
      setLive(anim.from + (anim.to - anim.from) * k);
      if (k < 1) raf = requestAnimationFrame(step);
      else {
        put({ t: anim.to });
        setAnim(null);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [anim]);
  const stop = () => {
    if (anim) put({ t: Math.round(tv) });
    setAnim(null);
  };
  // on arrival, the two rhythms run to their first meeting: the atelier is seen working before he touches anything
  useEffect(() => {
    if (state == null) play(0, START.t);
  }, []);

  // —— the bricks, run to their common end one at a time ——
  useEffect(() => {
    if (!brickRun) return undefined;
    const here = { ka: s.ka, kb: s.kb };
    // the goal is the next place where both rows end together: adding to the shorter row reaches it exactly
    if (here.ka >= brickRun.ka && here.kb >= brickRun.kb) {
      setBrickRun(false);
      return undefined;
    }
    const tm = setTimeout(() => put(addShorter(here, a, b)), BRICK_MS);
    return () => clearTimeout(tm);
  }, [brickRun, s.ka, s.kb, a, b]);

  // —— what he sets ——
  const setPair = (na, nb, animate = true) => {
    const A = clampN(na);
    const B = clampN(nb);
    setBrickRun(false);
    put({ a: A, b: B, t: animate ? 0 : lcm(A, B), page: null, ...bricksOf(A, B) });
    if (animate) play(0, lcm(A, B), lcm(A, B));
    else setAnim(null);
  };
  const pick = (id) => {
    const n = situationOf(id);
    setBrickRun(false);
    put({ sit: id, a: n.a, b: n.b, t: 0, page: null, ask: null, packed: true, ...bricksOf(n.a, n.b) });
    play(0, lcm(n.a, n.b), lcm(n.a, n.b));
  };
  const setT = (v) => {
    setAnim(null);
    put({ t: Math.max(0, Math.min(spanOf(a, b), v)) });
  };
  const nudge = (what, d) => {
    if (what === 'a') setPair(a + d, b, false);
    else if (what === 'b') setPair(a, b + d, false);
    else setT(Math.round(tv) + d);
  };
  const run = () => {
    const from = tv >= spanOf(a, b) - 1e-6 ? 0 : Math.round(tv);
    play(from, Math.min(spanOf(a, b), nextMeet(a, b, from)));
  };
  const stepOne = () => {
    stop();
    const from = Math.round(tv) >= spanOf(a, b) ? 0 : Math.round(tv);
    setT(nextEvent(a, b, from));
  };

  // —— dragging: a first landing (a, b), the crank, the cursor of time ——
  const begin = (kind, e, extra = {}) => {
    if (e.button > 0) return;
    e.preventDefault();
    stop();
    const rect = (box.current?.querySelector('svg') ?? box.current)?.getBoundingClientRect?.();
    if (!rect) return;
    const L = 26;
    setDrag({
      kind,
      rect: { left: rect.left, top: rect.top },
      span: spanOf(a, b),
      L: extra.L ?? L,
      W: extra.W ?? size.w - 2 * L,
      cx: extra.cx,
      cy: extra.cy,
      ang: null,
      t: tv,
    });
    if (kind === 'cursor') {
      const W = extra.W ?? size.w - 2 * L;
      setT(Math.round(((e.clientX - rect.left - (extra.L ?? L)) / W) * spanOf(a, b)));
    }
  };
  const liveRef = useRef({});
  liveRef.current = { drag, a, b, setPair, setT };
  const dragging = drag != null;
  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) => {
      const { drag: d, a: A, b: B, setPair: sp, setT: st } = liveRef.current;
      if (!d) return;
      const x = e.clientX - d.rect.left;
      if (d.kind === 'a' || d.kind === 'b') {
        const v = clampN(((x - d.L) / d.W) * d.span);
        if (d.kind === 'a' && v !== A) sp(v, B, false);
        if (d.kind === 'b' && v !== B) sp(A, v, false);
      } else if (d.kind === 'cursor') st(Math.round(((x - d.L) / d.W) * d.span));
      else if (d.kind === 'crank') {
        const ang = Math.atan2(e.clientY - d.rect.top - d.cy, x - d.cx);
        if (d.ang != null) {
          let da = ang - d.ang;
          if (da > Math.PI) da -= 2 * Math.PI;
          if (da < -Math.PI) da += 2 * Math.PI;
          const nt = Math.max(0, Math.min(spanOf(A, B), d.t + (da / (2 * Math.PI)) * A));
          st(nt);
          setDrag({ ...d, ang, t: nt });
        } else setDrag({ ...d, ang });
      }
    };
    const up = () => {
      const { drag: d, setT: st } = liveRef.current;
      setDrag(null);
      if (d?.kind === 'crank') st(Math.round(d.t));
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [dragging]);

  // —— what the screen reads ——
  const k = { ka: s.ka, kb: s.kb };
  const now = liveTex(a, b, tv);
  const bricksTex = () => {
    const la = k.ka * a;
    const lb = k.kb * b;
    return `${k.ka} \\times ${a} = ${tx(la)} ${la === lb ? '=' : '\\neq'} ${k.kb} \\times ${b} = ${tx(lb)}`;
  };
  const together = s.view === 'bricks' ? rowsMeet(k, a, b) : s.view === 'share' ? true : now.together;
  const formula = (
    <span className={`ma-formula${together ? ' is-together' : ''}`}>
      {s.view === 'share' ? (
        <>
          <Tex>{`\\mathrm{PGCD}(${a} ; ${b}) = ${g}`}</Tex>
          <i className="ma-formula__sep" />
        </>
      ) : (
        <>
          <b className="ma-formula__live">
            <Tex>{s.view === 'bricks' ? bricksTex() : now.tex}</Tex>
          </b>
          <i className="ma-formula__sep" />
        </>
      )}
      <em>{`plus petit multiple commun de ${a} et de ${b}${NB}:`}</em>
      <b className="ma-formula__first">
        <Tex>{tx(M)}</Tex>
      </b>
    </span>
  );

  const items = SITUATIONS.map((x) => ({ id: x.id, icon: x.icon, name: x.name, line: x.line }));
  const F = factorsOf(a, b);
  const showList = (step) => {
    const all = multiplesOf(step, M);
    const shown = all.length <= 5 ? all : [...all.slice(0, 3), null, M];
    return shown.map((v, i) =>
      v == null ? (
        <i key={`gap${i}`} className="ma-chip ma-chip--gap">
          …
        </i>
      ) : (
        <i key={v} className={`ma-chip${v === M ? ' is-meet' : ''}`}>
          <Tex>{tx(v)}</Tex>
        </i>
      ),
    );
  };
  const [w1, w2, w3] = meetWords(a, b);
  const side = (
    <>
      <Panel title="Dans la vraie vie" className="ma-real" data-lab-real>
        <div className="ma-real__row">
          <span className="ma-real__pic is-a">
            <Glyph id={sit.glyph} size={30} />
          </span>
          <p>{s.view === 'share' ? sit.share(a, b) : sit.say(a, b)}</p>
        </div>
      </Panel>
      <Panel title="Les multiples" className="ma-lists" data-lab-lists>
        <div className="ma-list is-a">
          <span className="ma-list__name">{a}</span>
          {showList(a)}
        </div>
        <div className="ma-list is-b">
          <span className="ma-list__name">{b}</span>
          {showList(b)}
        </div>
        <p>{w1}</p>
      </Panel>
      <Panel title="Le premier rendez-vous" className="ma-first" data-lab-first>
        <p className="ma-first__tex">
          <Tex>{firstTex(a, b)}</Tex>
        </p>
        <p>{w2}</p>
        <p className="ma-first__prod">
          <MathText>{w3}</MathText>
        </p>
        <p className="ma-first__pf">
          <Tex>{`${a} = ${F.a}`}</Tex>
          <Tex>{`${b} = ${F.b}`}</Tex>
          <Tex>{`${F.lcm} = ${tx(F.M)}`}</Tex>
        </p>
      </Panel>
    </>
  );

  const views = {
    hops: () => (
      <Hops a={a} b={b} t={tv} span={span} boxRef={box} size={size} begin={begin} nudge={nudge} dragKind={drag?.kind} />
    ),
    gears: () => (
      <Gears a={a} b={b} t={tv} boxRef={box} size={size} begin={begin} nudge={nudge} dragKind={drag?.kind} />
    ),
    lamps: () => (
      <Lamps
        sit={sit}
        a={a}
        b={b}
        t={tv}
        span={span}
        boxRef={box}
        size={size}
        begin={begin}
        nudge={nudge}
        dragKind={drag?.kind}
      />
    ),
    grid: () => <Grid a={a} b={b} t={tv} page={s.page} onPage={(p) => put({ page: p })} onCell={(v) => setT(v)} />,
    bricks: () => (
      <Bricks
        sit={sit}
        a={a}
        b={b}
        k={k}
        boxRef={box}
        size={size}
        setK={(nk) => {
          setBrickRun(false);
          put(nk);
        }}
      />
    ),
    share: () => <Share sit={sit} a={a} b={b} packed={s.packed} ask={s.ask} onAsk={(ask) => put({ ask })} />,
  };
  const running = !!anim;
  const unit = sit.axis ? ` (${sit.axis})` : '';

  return (
    <Atelier
      id="multiple-atelier"
      formula={formula}
      situations={<Situations items={items} on={s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-situation': s.sit,
        'data-lab-a': String(a),
        'data-lab-b': String(b),
        'data-lab-lcm': String(M),
        'data-lab-gcd': String(g),
        'data-lab-t': String(Math.floor(tv + 1e-9)),
        'data-lab-together': together ? 'yes' : 'no',
        'data-lab-view': s.view,
        'data-lab-stage': running || !!brickRun ? 'run' : 'idle',
        'data-lab-ka': String(s.ka),
        'data-lab-kb': String(s.kb),
        'data-lab-page': s.page == null ? 'auto' : String(s.page),
        'data-lab-packed': s.packed ? 'yes' : 'no',
        'data-lab-ask': s.ask ?? 'none',
        'data-lab-drag-state': drag?.kind ?? 'none',
      }}
    >
      <div className="ma-stage">
        <Tabs
          items={VIEWS}
          on={s.view}
          onPick={(view) => {
            setBrickRun(false);
            put({ view });
          }}
        />
        <div className={`ma-view ma-view--${s.view}`} data-lab-view-on={s.view}>
          {views[s.view]?.() ?? views.hops()}
        </div>
        {clockView ? (
          <div className="ma-scrub">
            <Slider
              name="t"
              label={sit.unit.kind === 'clock' ? 'Le temps qui passe' : 'Jusqu’où'}
              value={Math.round(tv)}
              show={whenOf(sit, Math.floor(tv + 1e-9))}
              min={0}
              max={spanOf(a, b)}
              onChange={setT}
            />
          </div>
        ) : null}
        <div className="ma-ctl">
          <span className="ma-ctl__n is-a">
            <Stepper name="a" label={`${sit.la}${unit}`} value={a} min={MIN} max={MAX} onStep={(v) => setPair(v, b)} />
          </span>
          <span className="ma-ctl__n is-b">
            <Stepper name="b" label={`${sit.lb}${unit}`} value={b} min={MIN} max={MAX} onStep={(v) => setPair(a, v)} />
          </span>
          {clockView ? (
            <span className="ma-ctl__go">
              <Go onClick={run} disabled={running} data-lab-go="run">
                {running ? 'En route…' : 'Lancer ▸'}
              </Go>
              <span className="ma-ctl__small">
                <button type="button" className="ma-mini" onClick={stepOne} data-lab-go="step">
                  Pas à pas
                </button>
                <button type="button" className="ma-mini" onClick={() => setT(0)} data-lab-go="zero">
                  ↺ Départ
                </button>
              </span>
            </span>
          ) : null}
          {s.view === 'bricks' ? (
            <span className="ma-ctl__go">
              <Go
                onClick={() => {
                  setBrickRun(false);
                  const nk = addShorter(k, a, b);
                  if (nk.ka <= MAX_BRICKS && nk.kb <= MAX_BRICKS) put(nk);
                }}
                data-lab-go="shorter"
              >
                + À la plus courte
              </Go>
              <span className="ma-ctl__small">
                <button
                  type="button"
                  className="ma-mini"
                  disabled={!!brickRun}
                  onClick={() => {
                    const goal = bricksToMeet(k, a, b);
                    if (goal.ka <= MAX_BRICKS && goal.kb <= MAX_BRICKS) setBrickRun(goal);
                  }}
                  data-lab-go="finish"
                >
                  Jusqu’au bout
                </button>
                <button
                  type="button"
                  className="ma-mini"
                  onClick={() => {
                    setBrickRun(false);
                    put({ ka: 1, kb: 1 });
                  }}
                  data-lab-go="reset-bricks"
                >
                  ↺ 1 et 1
                </button>
              </span>
            </span>
          ) : null}
          {s.view === 'share' ? (
            <span className="ma-ctl__go">
              <Go onClick={() => put({ packed: !s.packed })} data-lab-go="pack">
                {s.packed ? 'Tout renverser' : 'Ranger ▸'}
              </Go>
              <span className="ma-ctl__small">
                <button type="button" className="ma-mini" onClick={() => setPair(b, a, false)} data-lab-go="swap">
                  ⇄ Échanger
                </button>
              </span>
            </span>
          ) : null}
        </div>
      </div>
    </Atelier>
  );
}
