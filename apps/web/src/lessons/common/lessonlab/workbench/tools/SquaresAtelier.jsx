/**
 * « L’ATELIER DES DEUX CARRÉS » — the workbench's tool of its lesson (`tools.js`) (id `squares-atelier`).
 * (a + b)(a − b) = a² − b², seen five ways, each a tab of the kit:
 *   cut     « Couper, recoller »: a square, its corner cut away, the band cut, slid and turned by HIS hand (buttons, a
 *           slider, or the band itself dragged) into a rectangle a + b by a − b; numbers or letters; a and b on sliders
 *   slabs   « Les dalles »: the four products of (kx + c)(kx − c), (kx + c)² or (kx − c)² laid step by step, in either
 *           direction (développer / factoriser); the two cross slabs cancel, or add; any x checks both forms
 *   spot    « Reconnaître »: he composes two terms and a sign from chips; each term is drawn — a square or not
 *   mental  « Calcul mental »: two numbers around a middle, or two squares; the rectangle and the square minus a corner
 *   odds    « Les impairs »: n² − (n − g)², the band of the big square unfolding into a bar
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. The mathematics and the words:
 * `../squaresAtelier.js`; the drawings: `./squaresPictures.jsx`. Hooks: the root carries the state (`data-lab-*`, see
 * the `data` of <Atelier>), every control its own `data-lab-…`.
 */
import { useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { Atelier, Chips, Go, Panel, Situations, Slider, Stepper, Tabs, Tex } from './labKit';
import { PairArt, SituationIcon, SlabCount, TermArt } from './squaresPictures';
import {
  D_RANGE,
  LAST_STEP,
  M_RANGE,
  N_RANGE,
  PAIRS,
  SA_RANGE,
  SITUATIONS,
  SQUARE_PAIRS,
  TERMS_N,
  TERMS_X,
  boardOf,
  cellSize,
  cellsShown,
  clamp,
  cutFormula,
  cutLabels,
  cutSay,
  cutWords,
  extentOf,
  gridStep,
  lineOf,
  lineTicks,
  mentalFormula,
  mentalOf,
  numTex,
  oddCells,
  oddOf,
  oddRows,
  oddSum,
  oddWords,
  phaseOf,
  poseOf,
  rangesOf,
  settleAB,
  sidesShown,
  situationOf,
  slabCheck,
  slabFormula,
  slabWords,
  spotKey,
  spotOf,
  squaresOf,
  termOf,
  termTex,
} from '../squaresAtelier';
import './squaresAtelier.css';

const NB = ' ';
const LAWN = situationOf('lawn');
// the atelier opens ALIVE: the lawn, its band already turned into the rectangle (and, on arrival, the whole cut plays)
const START = {
  sit: 'lawn',
  cutFrom: 'lawn',
  view: 'cut',
  a: LAWN.a,
  b: LAWN.b,
  letters: false,
  cut: 2,
  p: 100,
  k: 2,
  c: 5,
  form: 'diff',
  dir: 'dev',
  st: LAST_STEP,
  x: 3,
  t1: '4x2',
  sg: '-',
  t2: '9',
  swap: false,
  mm: 'prod',
  m: 50,
  d: 3,
  sa: 25,
  sb: 24,
  n: 6,
  g: 1,
  open: false,
};
const VIEWS = [
  { id: 'cut', label: 'Couper' },
  { id: 'slabs', label: 'Dalles' },
  { id: 'spot', label: 'Reconnaître' },
  { id: 'mental', label: 'De tête' },
  { id: 'odds', label: 'Impairs' },
];
const FORM_CHIPS = [
  { id: 'diff', label: <Tex>{'(a + b)(a - b)'}</Tex> },
  { id: 'plus', label: <Tex>{'(a + b)^2'}</Tex> },
  { id: 'minus', label: <Tex>{'(a - b)^2'}</Tex> },
];
const DIR_CHIPS = [
  { id: 'dev', label: 'Développer' },
  { id: 'fac', label: 'Factoriser' },
];
const UNIT_WORD = { m: 'mètres', cm: 'centimètres' };
/** A long equality on two lines: its first member, then the rest. */
const cutAtEquals = (t) => {
  const [h, ...r] = t.split(' = ');
  return [h, `= ${r.join(' = ')}`];
};
const reduced = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function useSize(ref, fallback) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) =>
      setSize({
        w: Math.max(200, Math.round(e.contentRect.width)),
        h: Math.max(120, Math.round(e.contentRect.height)),
      }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// ───────────────────────── « Couper, recoller » ─────────────────────────

function CutFigure({ a, b, cut, p, letters, unit, onHand, moving }) {
  const box = useRef(null);
  const { w: W, h: H } = useSize(box, { w: 540, h: 300 });
  const ext = extentOf(a, b);
  // room around the drawing for the labels of its sides (« a - b » on the left is the widest)
  const MX = 62;
  const MY = 36;
  const u = Math.min((W - 2 * MX) / ext.w, (H - 2 * MY) / ext.h);
  const ox = MX + (W - 2 * MX - ext.w * u) / 2 - ext.x0 * u;
  const oy = MY + (H - 2 * MY - ext.h * u) / 2 - ext.y0 * u;
  const X = (x) => ox + x * u;
  const Y = (y) => oy + y * u;
  const pose = poseOf(a, b, p);
  const ph = phaseOf(cut, p);
  const gs = gridStep(a);
  const split = cut >= 2;
  const lines = (w, h, x0 = 0, y0 = 0) => {
    const out = [];
    for (let v = gs; v < w - 1e-9; v += gs)
      out.push(<line key={`v${v}`} x1={x0 + v * u} x2={x0 + v * u} y1={y0} y2={y0 + h * u} />);
    for (let v = gs; v < h - 1e-9; v += gs)
      out.push(<line key={`h${v}`} x1={x0} x2={x0 + w * u} y1={y0 + v * u} y2={y0 + v * u} />);
    return out;
  };

  // the band follows the pointer the whole way: its x on screen moves the hand along the path
  const drag = useRef(null);
  const down = (e) => {
    if (e.button > 0) return;
    e.preventDefault();
    drag.current = { sx: e.clientX, sy: e.clientY, p0: split ? p : 0 };
    const move = (ev) => {
      const d = drag.current;
      if (!d) return;
      const along = (ev.clientX - d.sx) / (u * a) - (ev.clientY - d.sy) / (u * a);
      onHand(clamp(Math.round(d.p0 + along * 100), 0, 100));
    };
    const up = () => {
      drag.current = null;
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
  };
  const key = (e) => {
    const d = { ArrowRight: 5, ArrowUp: 5, ArrowLeft: -5, ArrowDown: -5 }[e.key];
    if (!d) return;
    e.preventDefault();
    onHand(clamp((split ? p : 0) + d, 0, 100));
  };

  const bandW = pose.angle < 45 ? pose.w : pose.h;
  const bandH = pose.angle < 45 ? pose.h : pose.w;
  const fits = (wu, hu) => wu * u >= 78 && hu * u >= 30;
  const labels = cutLabels(a, b, cut, p, letters).filter((l) =>
    l.id === 'in-top' ? fits(a, a - b) : l.id === 'in-band' ? fits(bandW, bandH) : true,
  );

  return (
    <div className={`sq-fig is-${ph}${moving ? ' is-moving' : ''}`} ref={box} data-lab-figure={ph}>
      <svg width={W} height={H} role="img" aria-label="Le carré, son coin et la bande">
        {/* the corner: part of the square, then cut away (its place stays, dashed) */}
        <rect
          className="sq-fig__hole"
          x={X(a - b)}
          y={Y(a - b)}
          width={b * u}
          height={b * u}
          style={{ opacity: cut >= 1 && ph !== 'done' ? 1 : 0 }}
        />
        <g className="sq-fig__top">
          <rect x={X(0)} y={Y(0)} width={a * u} height={(a - b) * u} />
          <g className="sq-fig__grid">{lines(a, a - b, X(0), Y(0))}</g>
        </g>
        <g
          className={`sq-fig__band${split ? ' is-free' : ''}`}
          transform={`translate(${X(pose.cx)} ${Y(pose.cy)}) rotate(${pose.angle})`}
          tabIndex={0}
          role="slider"
          aria-label="La bande du bas"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={split ? p : 0}
          onPointerDown={down}
          onKeyDown={key}
          data-lab-drag="band"
        >
          <rect x={(-pose.w / 2) * u} y={(-pose.h / 2) * u} width={pose.w * u} height={pose.h * u} />
          <g className="sq-fig__grid">{lines(pose.w, pose.h, (-pose.w / 2) * u, (-pose.h / 2) * u)}</g>
        </g>
        <rect
          className={`sq-fig__corner${cut >= 1 ? ' is-out' : ''}`}
          x={X(a - b)}
          y={Y(a - b)}
          width={b * u}
          height={b * u}
        />
        {split && p === 0 ? (
          <line className="sq-fig__cutline" x1={X(0)} x2={X(a - b)} y1={Y(a - b)} y2={Y(a - b)} />
        ) : null}
        {ph === 'done' ? (
          <rect className="sq-fig__frame" x={X(0)} y={Y(0)} width={(a + b) * u} height={(a - b) * u} />
        ) : null}
      </svg>
      {labels.map((l) => (
        <span
          key={l.id}
          className={`sq-lab sq-lab--${l.at}${l.id.startsWith('band') || l.id === 'in-band' ? ' is-band' : ''}`}
          style={{ left: X(l.x), top: Y(l.y) }}
          data-lab-label={l.id}
        >
          <Tex>{l.tex}</Tex>
        </span>
      ))}
      {!letters ? <span className="sq-fig__unit">{`Longueurs en ${UNIT_WORD[unit] ?? unit}`}</span> : null}
    </div>
  );
}

// ───────────────────────── « Les dalles » ─────────────────────────

function SlabBoard({ k, c, form, dir, st }) {
  const bd = boardOf(k, c, form);
  const shown = cellsShown(dir, st);
  const sides = sidesShown(dir, st);
  const met = (dir === 'dev' && st >= 4) || (dir === 'fac' && st >= 3);
  const cell = (id, row, col) => {
    const ce = bd.cells.find((x) => x.id === id);
    const on = shown.includes(id);
    const cross = id === 'r' || id === 'l';
    const fate = cross && met ? (bd.cancel ? ' is-gone' : ' is-merge') : '';
    return (
      <div
        key={id}
        className={`sq-cell sq-cell--${ce.kind}${on ? ' is-on' : ''}${fate}`}
        style={{ gridRow: row, gridColumn: col }}
        data-lab-cell={`${id}:${on ? ce.n : 'off'}`}
      >
        {on ? (
          <>
            <b>
              <Tex>{ce.tex}</Tex>
            </b>
            <SlabCount kind={ce.kind} n={ce.n} />
          </>
        ) : (
          <span className="sq-cell__q">?</span>
        )}
      </div>
    );
  };
  const head = (t, row, col, key) => (
    <div key={key} className={`sq-head${sides ? ' is-on' : ''}`} style={{ gridRow: row, gridColumn: col }}>
      {sides ? <Tex>{t}</Tex> : <span className="sq-cell__q">?</span>}
    </div>
  );
  return (
    <div className="sq-board" data-lab-board={`${bd.product}`}>
      <div className="sq-head sq-head--corner" style={{ gridRow: 1, gridColumn: 1 }}>
        <Tex>\times</Tex>
      </div>
      {head(bd.cols[0], 1, 2, 'c0')}
      {head(bd.cols[1], 1, 3, 'c1')}
      {head(bd.rows[0], 2, 1, 'r0')}
      {head(bd.rows[1], 3, 1, 'r1')}
      {cell('sq', 2, 2)}
      {cell('r', 2, 3)}
      {cell('l', 3, 2)}
      {cell('u', 3, 3)}
    </div>
  );
}

// ───────────────────────── « Calcul mental » ─────────────────────────

function NumberLine({ m, d }) {
  const box = useRef(null);
  const { w } = useSize(box, { w: 540, h: 84 });
  const L = 22;
  const X = (v) => L + ((v - (m - 10)) / 20) * (w - 2 * L);
  const ticks = lineTicks(m, d);
  return (
    <div className="sq-nline" ref={box} data-lab-nline={`${m - d}:${m}:${m + d}`}>
      <svg width={w} height={84} aria-hidden="true">
        <line x1={L - 8} x2={w - L + 8} y1={52} y2={52} className="sq-nline__axis" />
        {ticks.map((t) => (
          <g key={t.v}>
            <line x1={X(t.v)} x2={X(t.v)} y1={t.major ? 44 : 48} y2={t.major ? 60 : 56} className="sq-nline__tick" />
            {t.major ? (
              <text x={X(t.v)} y={78} textAnchor="middle" className="sq-nline__num">
                {t.v}
              </text>
            ) : null}
          </g>
        ))}
        <path
          className="sq-nline__arc"
          d={`M${X(m)} 44 Q${(X(m) + X(m - d)) / 2} ${26 - d} ${X(m - d)} 44 M${X(m)} 44 Q${(X(m) + X(m + d)) / 2} ${26 - d} ${X(m + d)} 44`}
        />
        <circle cx={X(m - d)} cy={52} r={8} className="sq-nline__dot" />
        <circle cx={X(m + d)} cy={52} r={8} className="sq-nline__dot" />
        <path d={`M${X(m) - 8} 64 L${X(m) + 8} 64 L${X(m)} 52 Z`} className="sq-nline__mid" />
      </svg>
      <span className="sq-nline__d" style={{ left: (X(m) + X(m - d)) / 2, top: 6 }}>
        <Tex>{`-${d}`}</Tex>
      </span>
      <span className="sq-nline__d" style={{ left: (X(m) + X(m + d)) / 2, top: 6 }}>
        <Tex>{`+${d}`}</Tex>
      </span>
    </div>
  );
}

// ───────────────────────── « Les impairs » ─────────────────────────

function OddSquare({ n, g, open }) {
  const box = useRef(null);
  const { w, h } = useSize(box, { w: 540, h: 290 });
  const cs = cellSize(n, g, w - 8, h - 8);
  const cells = oddCells(n, g, open);
  // centred: the square while shut, the bar once open (the whole drawing glides with the unfolding)
  const ox = Math.max(4, (w - (open ? 2 * n - g : n) * cs) / 2);
  const oy = Math.max(4, (h - n * cs) / 2);
  return (
    <div className="sq-odds" ref={box} data-lab-odds={`${n}:${g}:${open ? 'open' : 'shut'}`}>
      <svg width={w} height={h} role="img" aria-label="Le carré et son équerre">
        <g className="sq-odds__all" style={{ transform: `translate(${ox}px, ${oy}px)` }}>
          {cells.map((c) => (
            <rect
              key={c.id}
              className={`sq-oc${c.band ? ' is-band' : c.layer % 2 ? ' is-odd' : ''}`}
              width={cs}
              height={cs}
              style={{ transform: `translate(${c.j * cs}px, ${c.i * cs}px)` }}
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function SquaresAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const sit = situationOf(s.sit);
  // the cut keeps the last cut situation (its ranges, its unit) while another view's situation is chosen
  const cutSit = situationOf(s.cutFrom);
  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));

  // —— the hand on the band: a glide of p (local while it moves), a whole sequence on arrival or on « Rejouer » ——
  const [live, setLive] = useState(null);
  const [busy, setBusy] = useState(false);
  const timers = useRef([]);
  const frame = useRef(0);
  const stop = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (frame.current) cancelAnimationFrame(frame.current);
    frame.current = 0;
    setLive(null);
    setBusy(false);
  };
  const glide = (from, to, ms = 1200) => {
    if (reduced() || from === to) {
      setLive(null);
      setBusy(false);
      put({ cut: 2, p: to });
      return;
    }
    setBusy(true);
    const t0 = performance.now();
    const dur = (ms * Math.abs(to - from)) / 100 + 250;
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / dur);
      const v = from + (to - from) * t;
      if (t < 1) {
        setLive(v);
        frame.current = requestAnimationFrame(tick);
      } else {
        frame.current = 0;
        setLive(null);
        setBusy(false);
        put({ cut: 2, p: to });
      }
    };
    put({ cut: 2 });
    frame.current = requestAnimationFrame(tick);
  };
  // the whole cut, played: the corner goes, the cut line, then the band glides and turns
  const sequence = (patch, gap) => {
    stop();
    if (reduced()) {
      put({ ...patch, cut: 2, p: 100 });
      return;
    }
    put({ ...patch, cut: 0, p: 0 });
    setBusy(true);
    timers.current = [
      setTimeout(() => put({ cut: 1 }), gap),
      setTimeout(() => put({ cut: 2 }), 2 * gap),
      setTimeout(() => glide(0, 100, 1500), 3 * gap),
    ];
  };
  const playAll = () => sequence({ view: 'cut' }, 800);
  useEffect(() => {
    if (state == null) playAll();
    return () => {
      timers.current.forEach(clearTimeout);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, []);
  const p = live ?? s.p;
  const moving = live != null || busy;

  const pick = (id) => {
    stop();
    const n = situationOf(id);
    if (n.view === 'cut') sequence({ sit: id, cutFrom: id, view: 'cut', a: n.a, b: n.b }, 500);
    else if (n.view === 'slabs') put({ sit: id, view: 'slabs', k: n.k, c: n.c, form: n.form, dir: n.dir, st: 0 });
    else if (n.view === 'mental') put({ sit: id, view: 'mental', mm: n.mm, m: n.m, d: n.d });
    else put({ sit: id, view: 'odds', n: n.n, g: n.g, open: false });
  };

  // —— the cut ——
  const setAB = (patch) => {
    put(settleAB(cutSit, patch.a ?? s.a, patch.b ?? s.b));
  };
  const rg = rangesOf(cutSit, s.a);
  const unitName = cutSit.unit;
  const ph = phaseOf(s.cut, p);
  const sideTex = (tex, n) => (s.letters ? tex : numTex(n));

  // —— the slabs ——
  const stepTo = (st) => put({ st: clamp(st, 0, LAST_STEP) });
  // —— spot ——
  const spot = spotOf(s.t1, s.sg, s.t2, s.swap);
  const mix = () => {
    const r = (arr) => arr[Math.floor(Math.random() * arr.length)];
    put({ t1: r(TERMS_X).id, t2: r(TERMS_N).id, sg: Math.random() < 0.75 ? '-' : '+', swap: Math.random() < 0.25 });
  };
  // —— mental ——
  const men = mentalOf(s.m, s.d);
  const sqs = squaresOf(s.sa, s.sb);
  const mRes = s.mm === 'sq' ? sqs.res : men.res;

  // —— the formula line, live ——
  let formula;
  if (s.view === 'cut') {
    const [id, nums] = cutFormula(s.a, s.b, s.letters);
    formula = (
      <span className="sq-formula">
        <Tex>{id}</Tex>
        {nums ? (
          <>
            <i className="sq-formula__sep" />
            <Tex>{nums}</Tex>
          </>
        ) : null}
      </span>
    );
  } else if (s.view === 'slabs') formula = <Tex>{slabFormula(s.k, s.c, s.form, s.dir)}</Tex>;
  else if (s.view === 'spot') formula = <Tex>{spot.chain}</Tex>;
  else if (s.view === 'mental') formula = <Tex>{mentalFormula(s.mm, s.m, s.d, s.sa, s.sb)}</Tex>;
  else {
    const o = oddOf(s.n, s.g);
    formula = (
      <span className="sq-formula">
        <Tex>{o.rule}</Tex>
        <i className="sq-formula__sep" />
        <Tex>{o.tex}</Tex>
      </span>
    );
  }

  // —— the side panel: in words, what is on screen ——
  const sayOf = () => {
    if (s.view === 'cut') return cutSay(cutSit, s.a, s.b);
    if (sit.view !== s.view) return null;
    // a terrace's sentence holds its own numbers: it shows while the board is that terrace
    if (sit.view === 'slabs') return s.k === sit.k && s.c === sit.c && s.form === sit.form ? sit.say : null;
    if (sit.view === 'mental') return s.mm === 'prod' ? sit.say(men.lo, men.hi, men.res) : null;
    return sit.say(s.n, s.g);
  };
  const say = sayOf();
  const real = say ? (
    <Panel title="Dans la vraie vie" className="sq-real" data-lab-say>
      <p>
        <MathText>{say}</MathText>
      </p>
    </Panel>
  ) : null;

  let side;
  if (s.view === 'cut') {
    const r = s.a * s.a - s.b * s.b;
    side = (
      <>
        <Panel title="Ce que tu vois" className="sq-see" data-lab-see>
          <p key={`${ph}${s.a}${s.b}`} className="sq-pop">
            <MathText>{cutWords(s.a, s.b, s.cut, p, s.letters)}</MathText>
          </p>
        </Panel>
        <Panel title="Les aires" className="sq-areas" data-lab-areas>
          <div className="sq-areas__row">
            <i className="sq-sw sq-sw--top" />
            <span>le grand carré</span>
            <Tex>{s.letters ? 'a^2' : `${numTex(s.a)}^2 = ${numTex(s.a * s.a)}`}</Tex>
          </div>
          <div className="sq-areas__row">
            <i className="sq-sw sq-sw--corner" />
            <span>le coin</span>
            <Tex>{s.letters ? 'b^2' : `${numTex(s.b)}^2 = ${numTex(s.b * s.b)}`}</Tex>
          </div>
          <div className="sq-areas__row">
            <i className="sq-sw sq-sw--rest" />
            <span>il reste</span>
            <Tex>{s.letters ? 'a^2 - b^2' : numTex(r)}</Tex>
          </div>
          <div className={`sq-areas__row${ph === 'done' ? ' is-lit' : ''}`}>
            <i className="sq-sw sq-sw--frame" />
            <span>le rectangle</span>
            <Tex>
              {s.letters ? '(a + b)(a - b)' : `${numTex(s.a + s.b)} \\times ${numTex(s.a - s.b)} = ${numTex(r)}`}
            </Tex>
          </div>
        </Panel>
        {real}
      </>
    );
  } else if (s.view === 'slabs') {
    const chk = slabCheck(s.k, s.c, s.form, s.x);
    side = (
      <>
        <Panel title="Ce que tu vois" className="sq-see" data-lab-see>
          <p key={`${s.st}${s.dir}${s.form}${s.k}${s.c}`} className="sq-pop">
            <MathText>{slabWords(s.k, s.c, s.form, s.dir, s.st)}</MathText>
          </p>
        </Panel>
        <Panel title="Avec un nombre" className="sq-check" data-lab-check={chk.value}>
          <Stepper
            name="x"
            label={<Tex>{`x = ${numTex(s.x)}`}</Tex>}
            value={s.x}
            show={<Tex>{numTex(s.x)}</Tex>}
            min={-5}
            max={9}
            onStep={(x) => put({ x })}
          />
          {[...cutAtEquals(chk.left), ...cutAtEquals(chk.right)].map((t, i) => (
            <p key={`${i}${t}`} className="sq-check__line">
              <Tex>{t}</Tex>
            </p>
          ))}
        </Panel>
        {real}
      </>
    );
  } else if (s.view === 'spot') {
    side = (
      <Panel title="Ce que tu vois" className="sq-see sq-see--list" data-lab-see>
        {spot.words.map((t) => (
          <p key={t} className="sq-pop">
            <MathText>{t}</MathText>
          </p>
        ))}
      </Panel>
    );
  } else if (s.view === 'mental') {
    side = (
      <>
        <Panel title="Ce que tu vois" className="sq-see" data-lab-see>
          <p className="sq-pop" key={`${s.mm}${s.m}${s.d}${s.sa}${s.sb}`}>
            <MathText>
              {s.mm === 'prod'
                ? `$${numTex(men.lo)}$ et $${numTex(men.hi)}$ sont à $${s.d}$ du milieu $${numTex(s.m)}$${NB}: leur produit est le carré du milieu, moins le carré de l’écart.`
                : `Deux carrés, un $-$ entre eux${NB}: le produit de leur somme $${numTex(s.sa + s.sb)}$ par leur différence $${numTex(s.sa - s.sb)}$.`}
            </MathText>
          </p>
        </Panel>
        <Panel title="L’autre chemin" className="sq-other" data-lab-other>
          {(s.mm === 'prod' ? men.other : sqs.other).split(' = ').map((t, i) => (
            <p key={`${i}${t}`}>
              <Tex>{i ? `= ${t}` : t}</Tex>
            </p>
          ))}
        </Panel>
        {real}
      </>
    );
  } else {
    side = (
      <>
        <Panel title="Ce que tu vois" className="sq-see" data-lab-see>
          <p className="sq-pop" key={`${s.n}${s.g}${s.open}`}>
            <MathText>{oddWords(s.n, s.g, s.open)}</MathText>
          </p>
        </Panel>
        <Panel title="Le tableau" className="sq-rows" data-lab-rows>
          {oddRows(s.n, s.g).map((r) => (
            <p key={r.k} className={r.k === s.n ? 'is-last' : ''}>
              <Tex>{r.tex}</Tex>
            </p>
          ))}
        </Panel>
        {real}
      </>
    );
  }

  // —— the stage of each view ——
  const cutStage = () => {
    const seq = [
      { id: 'cut', label: 'Couper le coin', done: s.cut >= 1, run: () => put({ cut: 1, p: 0 }) },
      { id: 'split', label: 'Découper', done: s.cut >= 2, run: () => put({ cut: 2, p: 0 }) },
      { id: 'slide', label: 'Glisser', done: s.cut >= 2 && p >= 50, run: () => glide(s.cut >= 2 ? p : 0, 50) },
      { id: 'turn', label: 'Tourner', done: ph === 'done', run: () => glide(s.cut >= 2 ? p : 0, 100) },
    ];
    return (
      <>
        <CutFigure
          a={s.a}
          b={s.b}
          cut={s.cut}
          p={p}
          letters={s.letters}
          unit={unitName}
          moving={moving}
          onHand={(v) => {
            stop();
            put({ cut: 2, p: v });
          }}
        />
        <div className="sq-seq" data-lab-seq={ph}>
          {seq.map((q, i) => (
            <button
              key={q.id}
              type="button"
              className={`sq-seq__step${q.done ? ' is-done' : ''}`}
              onClick={() => {
                stop();
                q.run();
              }}
              data-lab-go={q.id}
            >
              <i>{i + 1}</i>
              {q.label}
            </button>
          ))}
          <Go quiet onClick={playAll} data-lab-go="replay">
            Rejouer tout
          </Go>
          <button
            type="button"
            className="sq-mini"
            onClick={() => {
              stop();
              put({ cut: 0, p: 0 });
            }}
            data-lab-go="reset"
          >
            Recoller le coin
          </button>
        </div>
        <div className="sq-controls">
          <div className="sq-controls__hand">
            <Slider
              name="p"
              label="Ta main"
              value={s.cut >= 2 ? Math.round(p) : 0}
              show={`${Math.round(s.cut >= 2 ? p : 0)}${NB}%`}
              min={0}
              max={100}
              onChange={(v) => {
                stop();
                put({ cut: 2, p: v });
              }}
            />
          </div>
          <Slider
            name="a"
            label={<Tex>a</Tex>}
            value={s.a}
            show={<Tex>{sideTex('a', s.a)}</Tex>}
            min={rg.a[0]}
            max={rg.a[1]}
            step={rg.a[2]}
            onChange={(a) => setAB({ a })}
          />
          <Slider
            name="b"
            label={<Tex>b</Tex>}
            value={s.b}
            show={<Tex>{sideTex('b', s.b)}</Tex>}
            min={rg.b[0]}
            max={rg.b[1]}
            step={rg.b[2]}
            onChange={(b) => setAB({ b })}
          />
          <Chips
            name="write"
            items={[
              { id: 'num', label: 'Nombres' },
              { id: 'let', label: 'Lettres' },
            ]}
            on={s.letters ? 'let' : 'num'}
            onPick={(id) => put({ letters: id === 'let' })}
          />
        </div>
      </>
    );
  };

  const slabStage = () => (
    <>
      <div className="sq-row">
        <Chips name="form" items={FORM_CHIPS} on={s.form} onPick={(form) => put({ form, st: 0 })} />
        <Chips name="dir" items={DIR_CHIPS} on={s.dir} onPick={(dir) => put({ dir, st: 0 })} />
      </div>
      <div className="sq-row">
        <Stepper
          name="k"
          label={
            <>
              devant <Tex>x</Tex>
            </>
          }
          value={s.k}
          min={1}
          max={3}
          onStep={(k) => put({ k })}
        />
        <Stepper name="c" label="le nombre" value={s.c} min={1} max={6} onStep={(c) => put({ c })} />
        <div className="sq-dots" role="group" aria-label="Les étapes">
          {Array.from({ length: LAST_STEP + 1 }, (_, i) => (
            <button
              key={i}
              type="button"
              className={`sq-dot${i <= s.st ? ' is-on' : ''}`}
              onClick={() => stepTo(i)}
              aria-label={`Étape ${i}`}
              data-lab-st={i}
            />
          ))}
        </div>
      </div>
      <div className="sq-slabwrap">
        <SlabBoard k={s.k} c={s.c} form={s.form} dir={s.dir} st={s.st} />
      </div>
      <p className="sq-line" key={`${s.st}${s.dir}`} data-lab-line={s.st}>
        <Tex>{lineOf(s.k, s.c, s.form, s.dir, s.st)}</Tex>
      </p>
      <div className="sq-row sq-row--go">
        <Go quiet onClick={() => stepTo(s.st - 1)} disabled={s.st <= 0} data-lab-go="back">
          ◂ Retour
        </Go>
        <Go onClick={() => stepTo(s.st + 1)} disabled={s.st >= LAST_STEP} data-lab-go="next">
          Étape suivante ▸
        </Go>
        <Go quiet onClick={() => stepTo(0)} data-lab-go="restart">
          Recommencer
        </Go>
      </div>
    </>
  );

  const spotStage = () => {
    const A = termOf(s.swap ? s.t2 : s.t1);
    const B = termOf(s.swap ? s.t1 : s.t2);
    const tile = (t, r, which) => (
      <div className={`sq-term${r ? ' is-square' : ''}`} data-lab-term={`${which}:${t.id}:${r ? 'square' : 'not'}`}>
        <TermArt term={t} />
        <b>
          <Tex>{termTex(t)}</Tex>
        </b>
        <small>
          {r ? <Tex>{`= ${r.p > 0 && r.k !== 1 ? `(${r.tex})` : r.tex}^2`}</Tex> : 'pas écrit comme un carré'}
        </small>
      </div>
    );
    return (
      <>
        <Chips
          name="t1"
          label="Premier terme"
          items={TERMS_X.map((t) => ({ id: t.id, label: <Tex>{termTex(t)}</Tex> }))}
          on={s.t1}
          onPick={(t1) => put({ t1 })}
        />
        <Chips
          name="sg"
          label="Le signe"
          items={[
            { id: '-', label: <Tex>-</Tex> },
            { id: '+', label: <Tex>+</Tex> },
          ]}
          on={s.sg}
          onPick={(sg) => put({ sg })}
        />
        <Chips
          name="t2"
          label="Second terme"
          items={TERMS_N.map((t) => ({ id: t.id, label: <Tex>{termTex(t)}</Tex> }))}
          on={s.t2}
          onPick={(t2) => put({ t2 })}
        />
        <div className={`sq-bench is-${spot.kind}`} data-lab-bench={spot.kind}>
          {tile(A, spot.ra, 'first')}
          <span className="sq-bench__sign">
            <Tex>{s.sg}</Tex>
          </span>
          {tile(B, spot.rb, 'second')}
        </div>
        <p className={`sq-verdict is-${spot.kind}`} key={spotKey(s.t1, s.sg, s.t2, s.swap)}>
          {spot.prod ? (
            <Tex>{`${spot.tex} = ${spot.prod}`}</Tex>
          ) : (
            <MathText>{`$${spot.tex}$${NB}: ${spot.kind === 'sum' ? 'deux carrés séparés par un $+$' : 'pas deux carrés'}`}</MathText>
          )}
        </p>
        <div className="sq-row sq-row--go">
          <Go quiet onClick={() => put({ swap: !s.swap })} data-lab-go="swap">
            ⇄ Échanger
          </Go>
          <Go onClick={mix} data-lab-go="mix">
            Un autre mélange
          </Go>
        </div>
      </>
    );
  };

  const mentalStage = () => {
    const prod = s.mm === 'prod';
    const lines = prod ? men.lines : sqs.lines;
    const a = prod ? s.m : s.sa;
    const b = prod ? s.d : s.sb;
    return (
      <>
        <div className="sq-row">
          <Chips
            name="pair"
            items={
              prod
                ? PAIRS.map((q) => ({ id: q.id, label: <Tex>{`${q.m - q.d} \\times ${q.m + q.d}`}</Tex> }))
                : SQUARE_PAIRS.map((q) => ({ id: q.id, label: <Tex>{`${q.sa}^2 - ${q.sb}^2`}</Tex> }))
            }
            on={
              prod
                ? PAIRS.find((q) => q.m === s.m && q.d === s.d)?.id
                : SQUARE_PAIRS.find((q) => q.sa === s.sa && q.sb === s.sb)?.id
            }
            onPick={(id) => {
              if (prod) {
                const { m, d } = PAIRS.find((q) => q.id === id);
                put({ m, d });
              } else {
                const { sa, sb } = SQUARE_PAIRS.find((q) => q.id === id);
                put({ sa, sb });
              }
            }}
          />
        </div>
        <div className="sq-row">
          <Chips
            name="mm"
            items={[
              { id: 'prod', label: 'Un produit' },
              { id: 'sq', label: 'Deux carrés' },
            ]}
            on={s.mm}
            onPick={(mm) => put({ mm })}
          />
          {prod ? (
            <>
              <Stepper
                name="m"
                label="le milieu"
                value={s.m}
                min={M_RANGE[0]}
                max={M_RANGE[1]}
                onStep={(m) => put({ m })}
              />
              <Stepper
                name="d"
                label="l’écart"
                value={s.d}
                min={D_RANGE[0]}
                max={D_RANGE[1]}
                onStep={(d) => put({ d })}
              />
            </>
          ) : (
            <>
              <Stepper
                name="sa"
                label="le grand"
                value={s.sa}
                min={SA_RANGE[0]}
                max={SA_RANGE[1]}
                onStep={(sa) => put({ sa, sb: Math.min(s.sb, sa - 1) })}
              />
              <Stepper name="sb" label="le petit" value={s.sb} min={1} max={s.sa - 1} onStep={(sb) => put({ sb })} />
            </>
          )}
        </div>
        {prod ? <NumberLine m={s.m} d={s.d} /> : null}
        <div className="sq-mental">
          <div className="sq-mental__art">
            <figure>
              <PairArt a={a} b={b} s={prod ? 92 : 124} rect />
              <figcaption>
                <Tex>{`${numTex(a + b)} \\times ${numTex(a - b)}`}</Tex>
              </figcaption>
            </figure>
            <span className="sq-mental__eq">
              <Tex>=</Tex>
            </span>
            <figure>
              <PairArt a={a} b={b} s={prod ? 92 : 124} />
              <figcaption>
                <Tex>{`${numTex(a)}^2 - ${numTex(b)}^2`}</Tex>
              </figcaption>
            </figure>
          </div>
          <ol className="sq-steps" key={`${s.mm}${a}${b}`} data-lab-res={mRes}>
            {lines.map((t, i) => (
              <li key={t} style={{ '--i': i }}>
                <Tex>{t}</Tex>
              </li>
            ))}
          </ol>
        </div>
      </>
    );
  };

  const oddStage = () => (
    <>
      <div className="sq-row">
        <Stepper name="n" label="le côté" value={s.n} min={N_RANGE[0]} max={N_RANGE[1]} onStep={(n) => put({ n })} />
        <Chips
          name="gap"
          items={[
            { id: 1, label: 'Écart 1' },
            { id: 2, label: 'Écart 2' },
          ]}
          on={s.g}
          onPick={(g) => put({ g, n: Math.max(s.n, g + 1) })}
        />
        <Go onClick={() => put({ open: !s.open })} data-lab-go="unfold">
          {s.open ? 'Replier l’équerre' : 'Déplier l’équerre'}
        </Go>
      </div>
      <OddSquare n={s.n} g={s.g} open={s.open} />
      <p className="sq-line" data-lab-sum>
        <Tex>{s.g === 1 ? oddSum(s.n) : `${numTex(s.n)}^2 - ${numTex(s.n - 2)}^2 = 4 \\times ${numTex(s.n - 1)}`}</Tex>
      </p>
    </>
  );

  const stages = { cut: cutStage, slabs: slabStage, spot: spotStage, mental: mentalStage, odds: oddStage };
  const items = SITUATIONS.map((x) => ({ id: x.id, icon: <SituationIcon id={x.id} />, name: x.name, line: x.line }));

  return (
    <Atelier
      id="squares-atelier"
      formula={formula}
      situations={<Situations items={items} on={s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-situation': s.sit,
        'data-lab-view': s.view,
        'data-lab-a': String(s.a),
        'data-lab-b': String(s.b),
        'data-lab-phase': ph,
        'data-lab-p': String(Math.round(p)),
        'data-lab-letters': s.letters ? 'on' : 'off',
        'data-lab-product': `${s.form}:${s.k}:${s.c}`,
        'data-lab-dir': s.dir,
        'data-lab-step-now': String(s.st),
        'data-lab-expr': spotKey(s.t1, s.sg, s.t2, s.swap),
        'data-lab-spot': spot.kind,
        'data-lab-mental': s.mm === 'prod' ? `${s.m - s.d}x${s.m + s.d}` : `${s.sa}^2-${s.sb}^2`,
        'data-lab-result': String(mRes),
        'data-lab-n': `${s.n}:${s.g}`,
        'data-lab-open': s.open ? 'on' : 'off',
        'data-lab-stage': moving ? 'run' : 'idle',
      }}
    >
      <div className={`sq-stage sq-stage--${s.view}`}>
        <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />
        {stages[s.view]()}
      </div>
    </Atelier>
  );
}
