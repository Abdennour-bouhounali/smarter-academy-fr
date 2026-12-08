/**
 * « L’ATELIER DES MACHINES » — the workbench's tool of its lesson (`tools.js`) (id `free-kiosk`). A function is a MACHINE:
 * he builds a line of 1 to 3 modules (dragged from the tray, reordered, removed; their order shows on the formula),
 * picks a real situation of his week (or « À moi »), feeds numbers (stepper, slider, tokens dragged into the entry,
 * five at once) and SEES each run three ways at once, linked: the table, the points, the sentences. « Comparer » puts a
 * second machine g beside f, fed the same number; « Mystère » hides the modules behind a curtain he lifts when he
 * wants. Nothing is asked, judged, counted or kept: `state` lives while the lab is open; what is playing is local.
 * The mathematics and the words: `../machineAtelier.js`. The hooks of a walk: the root carries the state
 * (`data-lab-situation`, `data-lab-mods`, `data-lab-x`, `data-lab-out`, `data-lab-runs`, `data-lab-stage`,
 * `data-lab-view`, `data-lab-compare`, `data-lab-mystery`), every control its own `data-lab-…`.
 *
 * TWO MODES, ONE COMPONENT (owner, 2026-12-03: « use A and Some from C »). Without `mission` it is the lab's atelier,
 * exactly as above. With `mission = { stop, api, onDone, play }` (a stop of a lesson opened it, `numberGallery/
 * missionHost.jsx`) the same machine, run, drags, table and graph play a MISSION: no wall of situations, no modes, no
 * tabs; Zéro's band on top with the four moments; the views the stop has earned; the flow is `../machineMission.js`
 * and its parts `./MachineMission.jsx`. The root then carries `data-lab-mission`, `data-lab-moment`, `data-lab-order`…
 */
import { Fragment, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MathText from '../../../components/MathText';
import { frTex, frText } from '../../../gameworld/numberGallery/rules';
import { nTex } from '../../../gameworld/numberGallery/functions';
import { Atelier, Chips, Go, Panel, Situations, Slider, Stepper, Tabs, Tex } from './labKit';
import {
  KINDS,
  MAX_MODS,
  MYSTERY,
  MYSTERY_RANGE,
  SITUATIONS,
  addRun,
  axesOf,
  axisOf,
  calcTex,
  chainParts,
  clampStep,
  compareWords,
  exprTex,
  firstRuns,
  fiveOf,
  kindOf,
  ladderStep,
  modTex,
  modsKey,
  moneyTex,
  MYSTERY_X0,
  outOf,
  parseMods,
  programWords,
  runMods,
  runWords,
  sameWords,
  situationOf,
} from '../machineAtelier';
import {
  canLaunch,
  formulaOf,
  launchX,
  lay,
  missionData,
  next as nextOrder,
  pickExpr,
  placeWord,
  ran as ranOrder,
  rebuild,
  screenOf,
  seal as sealRule,
  sealed as sealDone,
  setX,
  ticketsOf,
  WORDS,
  writeIn,
} from '../machineMission';
import { Beside, MissionBand, MissionDeck, MissionSide, ScreenView } from './MachineMission';
import { MissionScene } from './missionScenes';
import './machineAtelier.css';

const MENUS = situationOf('menus');
// the atelier opens ALIVE: the lesson's own kiosk, three numbers already through it (and a fourth run plays)
const START = {
  sit: 'menus',
  mods: parseMods(MENUS.mods, 'a'),
  modsB: parseMods(MENUS.rival.mods, 'b'),
  preset: 'rival',
  x: MENUS.x0,
  runs: firstRuns(MENUS.x, MENUS.x0),
  last: MENUS.x0,
  view: 'table',
  mode: 'one',
  myst: 0,
  curtain: 'hidden',
};
const MODES = [
  { id: 'one', label: 'Une machine' },
  { id: 'compare', label: 'Comparer' },
  { id: 'mystery', label: 'Mystère' },
];
const VIEWS = [
  { id: 'table', label: 'Le tableau' },
  { id: 'graph', label: 'Le graphique' },
  { id: 'words', label: 'Les phrases' },
];
const NB = ' ';
const STEP_MS = 430;
const FAST_MS = 240;
let uid = 0;
const newId = () => `n${Date.now().toString(36)}${(uid += 1)}`;
const inside = (el, px, py, pad = 16) => {
  const r = el?.getBoundingClientRect?.();
  return !!r && px >= r.left - pad && px <= r.right + pad && py >= r.top - pad && py <= r.bottom + pad;
};

// ───────────────────────── the drawings of the situations ─────────────────────────

const ART = {
  free: (
    <>
      <circle cx="40" cy="38" r="20" fill="#eef3ff" stroke="#3b6fd4" strokeWidth="3" strokeDasharray="7 5" />
      <circle cx="40" cy="38" r="8" fill="#fff" stroke="#3b6fd4" strokeWidth="3" />
      <path d="M62 58 L82 18 L88 21 L68 61 L61 64 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
      <path d="M82 18 L88 21" stroke="#e0524f" strokeWidth="5" />
    </>
  ),
  menus: (
    <>
      <path d="M18 34 Q46 6 74 34 Z" fill="#f2b84b" stroke="#a8501f" strokeWidth="2" />
      <path
        d="M16 38 q6 -6 12 0 q6 6 12 0 q6 -6 12 0 q6 6 12 0 q6 -6 12 0"
        fill="none"
        stroke="#2fae6b"
        strokeWidth="4"
      />
      <rect x="17" y="41" width="58" height="9" rx="4" fill="#8a4b2a" />
      <rect x="18" y="52" width="56" height="9" rx="4" fill="#f2b84b" stroke="#a8501f" strokeWidth="2" />
      <circle cx="35" cy="22" r="1.6" fill="#fff" />
      <circle cx="50" cy="18" r="1.6" fill="#fff" />
      <path d="M80 30 h12 v30 h-12 Z" fill="#fff" stroke="#e0524f" strokeWidth="2" />
      <path d="M83 30 v-5 h6 v5" fill="none" stroke="#e0524f" strokeWidth="2" />
    </>
  ),
  bowling: (
    <>
      <path
        d="M30 10 q-7 10 -3 22 q-8 12 -4 28 h14 q4 -16 -4 -28 q4 -12 -3 -22 Z"
        fill="#fff"
        stroke="#52608a"
        strokeWidth="2"
      />
      <path d="M24 29 h12 M23 33 h14" stroke="#e0524f" strokeWidth="3" />
      <circle cx="66" cy="44" r="18" fill="#3b6fd4" stroke="#2a54a8" strokeWidth="2" />
      <circle cx="60" cy="38" r="2.6" fill="#16203d" />
      <circle cx="68" cy="35" r="2.6" fill="#16203d" />
      <circle cx="66" cy="44" r="2.6" fill="#16203d" />
    </>
  ),
  parking: (
    <>
      <rect x="22" y="8" width="50" height="50" rx="10" fill="#3b6fd4" stroke="#2a54a8" strokeWidth="2" />
      <path d="M38 48 V18 h12 a9 9 0 0 1 0 18 h-12" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
      <rect x="44" y="58" width="6" height="12" fill="#9aa6c4" />
    </>
  ),
  taxi: (
    <>
      <path
        d="M10 50 v-10 q0 -6 6 -7 l10 -12 h36 l12 12 q8 1 8 7 v10 Z"
        fill="#f2b84b"
        stroke="#8d6a22"
        strokeWidth="2"
      />
      <path d="M30 24 h12 v10 h-18 Z M46 24 h12 l9 10 h-21 Z" fill="#eef3ff" stroke="#8d6a22" strokeWidth="1.5" />
      <rect x="38" y="13" width="16" height="7" rx="2" fill="#16203d" />
      <circle cx="26" cy="52" r="7" fill="#16203d" />
      <circle cx="64" cy="52" r="7" fill="#16203d" />
      <circle cx="26" cy="52" r="2.5" fill="#dbe2f3" />
      <circle cx="64" cy="52" r="2.5" fill="#dbe2f3" />
    </>
  ),
  phone: (
    <>
      <rect x="30" y="4" width="36" height="64" rx="7" fill="#16203d" />
      <rect x="34" y="11" width="28" height="48" rx="3" fill="#eef3ff" />
      <rect x="38" y="44" width="4" height="10" fill="#3b6fd4" />
      <rect x="44" y="37" width="4" height="17" fill="#3b6fd4" />
      <rect x="50" y="30" width="4" height="24" fill="#3b6fd4" />
      <rect x="56" y="22" width="4" height="32" fill="#e0524f" />
      <circle cx="48" cy="63" r="2" fill="#dbe2f3" />
    </>
  ),
  gym: (
    <>
      <rect x="26" y="33" width="44" height="6" rx="3" fill="#9aa6c4" />
      <rect x="14" y="20" width="10" height="32" rx="3" fill="#e0524f" stroke="#a8501f" strokeWidth="2" />
      <rect x="72" y="20" width="10" height="32" rx="3" fill="#e0524f" stroke="#a8501f" strokeWidth="2" />
      <rect x="6" y="26" width="8" height="20" rx="3" fill="#3b6fd4" />
      <rect x="82" y="26" width="8" height="20" rx="3" fill="#3b6fd4" />
    </>
  ),
  photos: (
    <>
      <rect
        x="14"
        y="16"
        width="46"
        height="38"
        rx="3"
        fill="#fff"
        stroke="#9aa6c4"
        strokeWidth="2"
        transform="rotate(-8 37 35)"
      />
      <rect x="34" y="14" width="48" height="40" rx="3" fill="#fff" stroke="#52608a" strokeWidth="2" />
      <rect x="38" y="18" width="40" height="28" fill="#cfe4ff" />
      <path d="M38 46 l12 -14 l9 9 l6 -6 l13 11 Z" fill="#2fae6b" />
      <circle cx="70" cy="25" r="4" fill="#f2b84b" />
    </>
  ),
  degrees: (
    <>
      <rect x="40" y="6" width="14" height="46" rx="7" fill="#fff" stroke="#52608a" strokeWidth="2" />
      <circle cx="47" cy="58" r="10" fill="#e0524f" stroke="#a8501f" strokeWidth="2" />
      <rect x="44" y="24" width="6" height="32" fill="#e0524f" />
      <path d="M57 14 h8 M57 24 h8 M57 34 h8 M57 44 h8" stroke="#52608a" strokeWidth="2" />
      <path d="M22 18 a6 6 0 1 0 0.1 0" fill="none" stroke="#f2b84b" strokeWidth="3" />
    </>
  ),
  sales: (
    <>
      <path
        d="M14 30 L36 8 H76 V50 H36 Z"
        fill="#e0524f"
        stroke="#a8501f"
        strokeWidth="2"
        transform="rotate(10 46 30)"
      />
      <circle cx="30" cy="31" r="4" fill="#fff" />
      <circle cx="52" cy="24" r="4.5" fill="none" stroke="#fff" strokeWidth="2.5" />
      <circle cx="66" cy="40" r="4.5" fill="none" stroke="#fff" strokeWidth="2.5" />
      <path d="M68 20 L50 44" stroke="#fff" strokeWidth="3" />
    </>
  ),
  concert: (
    <>
      <rect x="26" y="10" width="20" height="28" rx="10" fill="#52608a" stroke="#16203d" strokeWidth="2" />
      <path d="M22 30 q14 18 28 0 M36 44 v14 M28 60 h16" fill="none" stroke="#16203d" strokeWidth="3" />
      <path d="M62 44 V18 l18 -4 v24" fill="none" stroke="#3b6fd4" strokeWidth="3" />
      <ellipse cx="58" cy="45" rx="5" ry="4" fill="#3b6fd4" />
      <ellipse cx="76" cy="39" rx="5" ry="4" fill="#3b6fd4" />
    </>
  ),
  savings: (
    <>
      <ellipse cx="46" cy="40" rx="30" ry="20" fill="#f7b6c8" stroke="#c0607d" strokeWidth="2" />
      <path d="M30 24 l4 -10 l8 8" fill="#f7b6c8" stroke="#c0607d" strokeWidth="2" />
      <rect x="72" y="35" width="10" height="10" rx="4" fill="#f7b6c8" stroke="#c0607d" strokeWidth="2" />
      <path d="M30 58 v8 M58 58 v8" stroke="#c0607d" strokeWidth="5" strokeLinecap="round" />
      <circle cx="62" cy="34" r="2.2" fill="#16203d" />
      <rect x="38" y="22" width="16" height="3" rx="1.5" fill="#c0607d" />
      <circle cx="46" cy="9" r="7" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
    </>
  ),
  square: (
    <>
      <rect x="22" y="12" width="48" height="48" fill="#cfe0ff" stroke="#3b6fd4" strokeWidth="3" />
      <path d="M22 66 h48 M22 63 v6 M70 63 v6 M76 12 v48 M73 12 h6 M73 60 h6" stroke="#e0524f" strokeWidth="2" />
      <path d="M22 24 h48 M22 36 h48 M22 48 h48 M34 12 v48 M46 12 v48 M58 12 v48" stroke="#3b6fd4" strokeOpacity=".3" />
    </>
  ),
  playlist: (
    <>
      <path d="M20 44 V36 a28 28 0 0 1 56 0 v8" fill="none" stroke="#16203d" strokeWidth="5" />
      <rect x="14" y="40" width="14" height="22" rx="6" fill="#3b6fd4" />
      <rect x="68" y="40" width="14" height="22" rx="6" fill="#3b6fd4" />
      <path d="M40 30 v18 M46 24 v30 M52 32 v14 M58 28 v22" stroke="#e0524f" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  mystery: (
    <>
      <rect x="16" y="14" width="64" height="48" rx="6" fill="#3b2a5c" />
      <path d="M16 14 h64 v8 q-8 6 -16 0 q-8 6 -16 0 q-8 6 -16 0 q-8 6 -16 0 Z" fill="#e0524f" />
      <path
        d="M40 34 q0 -8 8 -8 q8 0 8 7 q0 5 -6 7 v5"
        fill="none"
        stroke="#f2b84b"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="50" cy="54" r="2.6" fill="#f2b84b" />
    </>
  ),
};
const Art = ({ id, beat }) => (
  <svg key={beat} className="mx-art__svg" viewBox="0 0 96 72" aria-hidden="true">
    {ART[id] ?? ART.free}
  </svg>
);

// ───────────────────────── the machine's line ─────────────────────────

function ModCard({ m, j, line, count, v, lit, onDown, act }) {
  const d = kindOf(m.k);
  const id = `${line}${j}`;
  const key = (e) => {
    const map = { ArrowLeft: ['move', -1], ArrowRight: ['move', 1], ArrowUp: ['step', 1], ArrowDown: ['step', -1] };
    if (map[e.key]) act(map[e.key][0], j, map[e.key][1]);
    else if (e.key === 'Delete' || e.key === 'Backspace') act('remove', j);
    else return;
    e.preventDefault();
  };
  return (
    <div
      className={`mx-mod mx-mod--${m.k}`}
      tabIndex={0}
      role="group"
      aria-label={`Module ${j + 1}${NB}: ${d.word}`}
      onKeyDown={key}
      onPointerDown={(e) => !e.target.closest('button') && onDown(e)}
      data-mx-mod={m.id}
      data-lab-mod={id}
      data-lab-mod-kind={m.k}
    >
      <div className="mx-mod__bar">
        <button
          type="button"
          disabled={j === 0}
          onClick={() => act('move', j, -1)}
          aria-label="Plus tôt"
          data-lab-mod-move={`${id}<`}
        >
          ◂
        </button>
        <span className="mx-mod__grip" aria-hidden="true">
          ⠿
        </span>
        <button
          type="button"
          disabled={j === count - 1}
          onClick={() => act('move', j, 1)}
          aria-label="Plus tard"
          data-lab-mod-move={`${id}>`}
        >
          ▸
        </button>
        <button
          type="button"
          className="mx-mod__x"
          onClick={() => act('remove', j)}
          aria-label="Enlever"
          data-lab-mod-remove={id}
        >
          ✕
        </button>
      </div>
      <div className="mx-mod__face">
        {m.n == null ? (
          <span className="mx-mod__word">{d.word}</span>
        ) : (
          <>
            <button type="button" onClick={() => act('step', j, -1)} aria-label="Moins" data-lab-mod-step={`${id}-`}>
              −
            </button>
            <b className="mx-mod__op">
              <Tex>{`${d.face}\\,${frTex(m.n)}`}</Tex>
            </b>
            <button type="button" onClick={() => act('step', j, 1)} aria-label="Plus" data-lab-mod-step={`${id}+`}>
              +
            </button>
          </>
        )}
      </div>
      <div className={`mx-mod__out${lit ? ' is-lit' : ''}`} data-lab-mod-out={id}>
        {lit ? <Tex>{nTex(v)}</Tex> : null}
      </div>
    </div>
  );
}

function Line({
  which,
  name,
  title,
  extra,
  mods,
  entry,
  vals,
  k,
  run,
  hidden,
  lineRef,
  drag,
  onDown,
  act,
  fmt,
  locked = false,
  beside = null,
  leaving = null,
}) {
  const lifted = drag?.live && drag.src === 'mod' && drag.line === which ? drag.id : null;
  const shown = mods.filter((m) => m.id !== lifted);
  const at = drag?.live && drag.over === which && drag.src !== 'num' ? drag.at : null;
  const full = at != null && drag.src === 'tray' && mods.length >= MAX_MODS;
  const outLit = run && k >= mods.length + 1;
  const items = [];
  shown.forEach((m, j) => {
    if (at === j && !full) items.push(<i key="slot" className="mx-slot" />);
    const idx = mods.indexOf(m);
    items.push(
      <Fragment key={m.id}>
        <i className={`mx-pipe${run && k > idx ? ' is-on' : ''}${run && k === idx + 1 ? ' is-flow' : ''}`} />
        <ModCard
          m={m}
          j={idx}
          line={which}
          count={mods.length}
          v={vals[idx + 1]}
          lit={run && k >= idx + 1}
          onDown={(e) => onDown({ src: 'mod', line: which, id: m.id, k: m.k, n: m.n }, e)}
          act={act}
        />
      </Fragment>,
    );
  });
  if (at != null && at >= shown.length && !full) items.push(<i key="slot" className="mx-slot" />);
  // a mission's rule: the machine's modules LEAVE it, one after the other, before he rebuilds it
  if (!items.length && leaving?.length)
    leaving.forEach((m, j) =>
      items.push(
        <div
          key={`left${m.id}`}
          className={`mx-mod mx-mod--${m.k} is-leaving`}
          style={{ '--j': j }}
          aria-hidden="true"
          data-lab-leaving
        >
          <div className="mx-mod__bar" />
          <div className="mx-mod__face">
            <b className="mx-mod__op">
              <Tex>{`${kindOf(m.k).face}\\,${frTex(m.n)}`}</Tex>
            </b>
          </div>
          <div className="mx-mod__out" />
        </div>,
      ),
    );
  return (
    <div className={`mx-linebox mx-linebox--${which}${locked ? ' is-locked' : ''}${beside ? ' has-beside' : ''}`}>
      <div className="mx-linebox__head">
        <em className="mx-line__name">
          <Tex>{name}</Tex>
        </em>
        <span className="mx-linebox__title">{title}</span>
        {extra}
      </div>
      <div
        className={`mx-line${full ? ' is-full' : ''}${at != null && !full ? ' is-over' : ''}`}
        ref={lineRef}
        data-lab-line={which}
      >
        <div className={`mx-entry${run ? ' is-lit' : ''}`} data-lab-entry={which}>
          <small>entre</small>
          <b>
            <Tex>{nTex(entry)}</Tex>
          </b>
        </div>
        <div className="mx-track">
          {hidden ? (
            <div className={`mx-curtain${hidden === 'shown' ? ' is-up' : ''}`} data-lab-curtain-state={hidden}>
              <span>
                <Tex>?</Tex> Machine cachée
              </span>
            </div>
          ) : null}
          {items.length ? items : <span className="mx-empty">Glisse un module ici</span>}
          <i className={`mx-pipe${outLit ? ' is-on' : ''}${run && k === mods.length + 1 ? ' is-flow' : ''}`} />
        </div>
        <div className={`mx-exit${outLit ? ' is-lit' : ''}`} data-lab-exit={which}>
          <small>sort</small>
          <b>{outLit ? <Tex>{fmt(vals.at(-1))}</Tex> : <span className="mx-dot">?</span>}</b>
        </div>
        {beside}
      </div>
    </div>
  );
}

// ───────────────────────── the graph ─────────────────────────

function useSize(ref, fallback) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) =>
      setSize({ w: Math.max(200, Math.round(e.contentRect.width)), h: Math.max(90, Math.round(e.contentRect.height)) }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

function Graph({ range, machines, runs, hx, setHx, last, names, level = null }) {
  const box = useRef(null);
  const { w, h } = useSize(box, { w: 540, h: 190 });
  const ax0 = axesOf(
    range,
    machines.map((mc) => mc.mods),
  );
  // a mission's price known: its level line is always inside the graph
  const ax = level != null && level > ax0.y.hi ? { ...ax0, y: axisOf(ax0.y.lo, level) } : ax0;
  const L = 46;
  const R = 14;
  const T = 10;
  const B = 24;
  const X = (v) => L + ((v - ax.x.lo) / (ax.x.hi - ax.x.lo)) * (w - L - R);
  const Y = (v) => T + ((ax.y.hi - v) / (ax.y.hi - ax.y.lo)) * (h - T - B);
  const pts = machines.flatMap((mc) =>
    runs.map((r) => ({ who: mc.name, x: r.x, y: outOf(mc.mods, r.x), cls: mc.cls })),
  );
  const hot = pts.filter((p) => hx != null && p.x === hx);
  return (
    <div className="mx-graph" ref={box} data-lab-graph>
      <svg width={w} height={h} role="img" aria-label="Les points des passages">
        {ax.x.ticks.map((t) => (
          <g key={`x${t}`}>
            <line x1={X(t)} x2={X(t)} y1={T} y2={h - B} className={t === 0 ? 'mx-axis' : 'mx-grid'} />
            <text x={X(t)} y={h - B + 16} textAnchor="middle" className="mx-tick">
              {frText(t)}
            </text>
          </g>
        ))}
        {ax.y.ticks.map((t) => (
          <g key={`y${t}`}>
            <line x1={L} x2={w - R} y1={Y(t)} y2={Y(t)} className={t === 0 ? 'mx-axis' : 'mx-grid'} />
            <text x={L - 6} y={Y(t) + 4} textAnchor="end" className="mx-tick">
              {frText(t)}
            </text>
          </g>
        ))}
        {level != null ? (
          <g className="mx-level" data-lab-level={level}>
            <line x1={L} x2={w - R} y1={Y(level)} y2={Y(level)} />
          </g>
        ) : null}
        {hot.map((p) => (
          <g key={`g${p.who}`} className="mx-guide">
            <line x1={X(p.x)} x2={X(p.x)} y1={Y(p.y)} y2={Y(0)} />
            <line x1={X(0)} x2={X(p.x)} y1={Y(p.y)} y2={Y(p.y)} />
          </g>
        ))}
        {pts.map((p) => (
          <circle
            key={`${p.who}${p.x}`}
            cx={X(p.x)}
            cy={Y(p.y)}
            r={hx === p.x ? 8 : 6}
            className={`mx-pt ${p.cls}${p.x === last ? ' is-new' : ''}`}
            onPointerEnter={() => setHx(p.x)}
            onPointerLeave={() => setHx(null)}
            data-lab-point={`${p.who}:${p.x}:${p.y}`}
          />
        ))}
      </svg>
      {hot.map((p) => (
        <span
          key={`l${p.who}`}
          className={`mx-graph__tag ${p.cls}`}
          style={{ left: Math.min(w - 110, X(p.x) + 10), top: Math.max(0, Y(p.y) - 30) }}
        >
          <Tex>{`(${nTex(p.x)}\\,;\\,${nTex(p.y)})`}</Tex>
        </span>
      ))}
      <span className="mx-graph__ax mx-graph__ax--y">{names[1]}</span>
      <span className="mx-graph__ax mx-graph__ax--x">{names[0]}</span>
      {!runs.length ? <p className="mx-graph__empty">Chaque nombre lancé pose ici son point.</p> : null}
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function MachineAtelier({ state, setState, mission = null }) {
  const s = { ...START, ...(state ?? {}) };
  const sit = situationOf(s.sit);
  // the mission mode: a stop of a lesson set the situation; its flow is `s.m` (`../machineMission.js`)
  const stop = mission?.stop ?? null;
  const M = stop ? s.m : null;
  const mystery = !stop && s.mode === 'mystery';
  const compare = !stop && s.mode === 'compare';
  const hidden = mystery && s.curtain === 'hidden';
  const active = mystery ? parseMods(MYSTERY[s.myst % MYSTERY.length], 'q') : s.mods;
  const range = mystery ? MYSTERY_RANGE : sit.x;
  const money = !mystery && sit.money;
  const fmt = (v) => (money ? moneyTex(v) : nTex(v));
  // in a mission the table and the graph show the KIOSK's machine, whatever he is rebuilding on the line
  const machines = stop
    ? [{ name: M.order.name, mods: M.order.mods, cls: 'is-a' }]
    : [{ name: 'f', mods: active, cls: 'is-a' }, ...(compare ? [{ name: 'g', mods: s.modsB, cls: 'is-b' }] : [])];
  const truth = machines[0].mods;

  const [anim, setAnim] = useState(null);
  const [hx, setHx] = useState(null);
  const [drag, setDrag] = useState(null);
  const [pickId, setPickId] = useState(null);
  const lineA = useRef(null);
  const lineB = useRef(null);
  const tray = useRef(null);
  const stageRef = useRef(null);
  const missionRef = useRef(null);

  const put = (patch) => {
    setAnim(null);
    setState((w) => ({ ...START, ...(w ?? {}), ...patch }));
  };
  const record = (x) =>
    setState((w) => ({ ...START, ...(w ?? {}), runs: addRun({ ...START, ...(w ?? {}) }.runs, x), last: x }));

  // —— the run: a number goes through the line(s), one module at a time ——
  const lastK = Math.max(active.length, compare ? s.modsB.length : 0) + 1;
  useEffect(() => {
    if (!anim || anim.done) return undefined;
    const t = setTimeout(
      () => {
        if (anim.k < lastK) {
          setAnim({ ...anim, k: anim.k + 1 });
          if (anim.k + 1 === lastK && !anim.quiet) record(anim.xs[anim.i]);
        } else if (anim.i + 1 < anim.xs.length) setAnim({ ...anim, i: anim.i + 1, k: 0 });
        else {
          setAnim({ ...anim, done: true });
          if (anim.tag) missionRef.current?.ran(anim.tag);
        }
      },
      anim.fast ? FAST_MS : STEP_MS,
    );
    return () => clearTimeout(t);
  }, [anim, lastK]);
  const launch = (xs, fast = false, more = {}) => setAnim({ xs, i: 0, k: 0, fast, done: false, ...more });
  const feed = (v) => {
    setState((w) => ({ ...START, ...(w ?? {}), x: v }));
    launch([v]);
  };
  const running = !!anim && !anim.done;
  const cx = anim ? anim.xs[anim.i] : s.x;
  const valsA = runMods(active, cx);
  const valsB = runMods(s.modsB, cx);
  // at rest, the line keeps showing the last run while its number is still the one set: never a dead machine
  const still =
    !anim && s.last != null && Math.abs(s.last - s.x) < 1e-9 && !(M && M.moment === 'predict' && stop.mode !== 'find');
  const lineK = anim ? anim.k : still ? MAX_MODS + 1 : -1;
  const lineRun = !!anim || still;
  const names = mystery ? ['nombre', 'nombre'] : [sit.inName, sit.outName];
  // on arrival, a number goes through the kiosk: the atelier is seen working before he touches anything
  useEffect(() => {
    if (state == null && !stop) launch([START.x]);
  }, []);

  // —— editing a line ——
  const keyOf = (line) => (line === 'b' ? 'modsB' : 'mods');
  const edit = (line, fn) => {
    if (mystery && line === 'a') return;
    if (M && !(M.moment === 'rule' && stop.mode === 'ticket')) return;
    setAnim(null);
    setState((w) => {
      const cur = { ...START, ...(w ?? {}) };
      const next = fn(cur[keyOf(line)]);
      return { ...cur, [keyOf(line)]: next, ...(line === 'b' ? { preset: 'own' } : {}) };
    });
  };
  const act = (line) => (what, j, d) =>
    edit(line, (mods) => {
      if (what === 'remove') return mods.filter((_, i) => i !== j);
      if (what === 'step') return mods.map((m, i) => (i === j && m.n != null ? { ...m, n: ladderStep(m.n, d) } : m));
      const t = j + d;
      if (t < 0 || t >= mods.length) return mods;
      const out = [...mods];
      [out[j], out[t]] = [out[t], out[j]];
      return out;
    });
  const insert = (line, k, at) =>
    edit(line, (mods) =>
      mods.length >= MAX_MODS ? mods : [...mods.slice(0, at), { id: newId(), k, n: kindOf(k).n }, ...mods.slice(at)],
    );
  const relocate = (d, to, at) => {
    if (to === d.line) {
      edit(to, (mods) => {
        const m = mods.find((x) => x.id === d.id);
        const rest = mods.filter((x) => x.id !== d.id);
        return m ? [...rest.slice(0, at), m, ...rest.slice(at)] : mods;
      });
      return;
    }
    const from = to === 'a' ? s.modsB : s.mods;
    const target = to === 'a' ? s.mods : s.modsB;
    const m = from.find((x) => x.id === d.id);
    if (!m || target.length >= MAX_MODS) return;
    edit(d.line, (mods) => mods.filter((x) => x.id !== d.id));
    edit(to, (mods) => [...mods.slice(0, at), m, ...mods.slice(at)]);
  };

  // —— dragging: a module of the tray, a module of a line, a number token ——
  const lineRef = (l) => (l === 'b' ? lineB : lineA);
  const zoneAt = (px, py) =>
    [...(stageRef.current?.querySelectorAll('[data-mx-drop]') ?? [])].find((el) => inside(el, px, py, 6))?.dataset
      .mxDrop ?? null;
  const overOf = (d, px, py) => {
    if (d.src === 'chip') return zoneAt(px, py);
    const lines = compare ? ['a', 'b'] : ['a'];
    const hit = lines.find((l) => inside(lineRef(l).current, px, py));
    if (hit) return hit;
    return d.src === 'mod' && inside(tray.current, px, py) ? 'tray' : null;
  };
  const atOf = (d, line, px) => {
    const els = [...(lineRef(line).current?.querySelectorAll('[data-mx-mod]') ?? [])].filter(
      (el) => el.getAttribute('data-mx-mod') !== d.id,
    );
    return els.filter((el) => {
      const r = el.getBoundingClientRect();
      return r.left + r.width / 2 < px;
    }).length;
  };
  const finish = (d) => {
    if (d.src === 'chip') {
      if (!d.live) MS?.tap(d);
      else if (d.over) MS?.drop(d, d.over);
      return;
    }
    // in a mission, a number laid on the entry is set, not run: « Lancer » sits beside it
    if (d.src === 'num' && M) {
      if (!d.live || d.over === 'a') MS.feed(d.v);
      return;
    }
    if (!d.live) {
      if (d.src === 'tray') insert('a', d.k, s.mods.length);
      if (d.src === 'num') feed(d.v);
      return;
    }
    if (!d.over) return;
    if (d.src === 'num') {
      if (d.over !== 'tray') feed(d.v);
    } else if (d.src === 'tray') insert(d.over, d.k, d.at);
    else if (d.over === 'tray') edit(d.line, (mods) => mods.filter((x) => x.id !== d.id));
    else relocate(d, d.over, d.at);
  };
  const live = useRef({});
  live.current = { finish, overOf, atOf, drag };
  const begin = (src, e) => {
    if (e.button > 0 || running || (mystery && src.src !== 'num')) return;
    if (M && ['tray', 'mod'].includes(src.src) && !(M.moment === 'rule' && stop.mode === 'ticket')) return;
    e.preventDefault();
    setDrag({ ...src, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, live: false, over: null, at: 0 });
  };
  const dragging = drag != null;
  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) => {
      const { overOf: ov, atOf: atf } = live.current;
      setDrag((d) => {
        if (!d) return d;
        const moved = d.live || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 5;
        const over = moved ? ov(d, e.clientX, e.clientY) : null;
        const at = over && over !== 'tray' ? atf(d, over, e.clientX) : 0;
        return { ...d, px: e.clientX, py: e.clientY, live: moved, over, at };
      });
    };
    const up = () => {
      const d = live.current.drag;
      setDrag(null);
      if (d) live.current.finish(d);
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
  const keyClick = (fn) => (e) => {
    if (e.detail === 0) fn();
  };

  // —— the mission: each gesture is a function of `../machineMission.js`; the run is the atelier's own ——
  const step = (fn) => {
    setAnim(null);
    setPickId(null);
    setState((w) => fn({ ...START, ...(w ?? {}) }));
  };
  const zoneOf = (p) => ({ ticket: 'his', expr: 'gap:expr' })[p.kind] ?? null;
  const MS = stop
    ? {
        tap: (p) => {
          const z = zoneOf(p);
          if (z) MS.drop(p, z);
          else setPickId((cur) => (cur === p.id ? null : p.id));
        },
        drop: (p, zone) => {
          if (p.kind === 'ticket' && zone === 'his') step((w) => lay(w, Number(p.id)));
          else if (p.kind === 'token' && zone.startsWith('gap:')) step((w) => writeIn(w, zone.slice(4), p.id));
          else if (p.kind === 'expr' && zone === 'gap:expr') step((w) => pickExpr(w, p.id));
          else if (p.kind === 'word' && zone.startsWith('cell:')) step((w) => placeWord(w, p.id, zone.slice(5)));
        },
        zone: (zone) => pickId && MS.drop({ id: pickId, kind: pieceKind(pickId) }, zone),
        feed: (v) => step((w) => setX(w, clampStep(v, w.m.order.range))),
        launch: () => {
          if (running || !canLaunch(s, stop)) return;
          setPickId(null);
          launch([launchX(s, stop)], false, { tag: 'predict' });
        },
        next: () => step((w) => nextOrder(w, stop)),
        seal: () => {
          if (running) return;
          const w2 = sealRule(s, stop);
          if (w2 === s) return;
          setPickId(null);
          setState({ ...w2, x: w2.m.seal.x });
          // the test run: HIS machine on the line (ticket), the kiosk elsewhere; only « find » adds a column
          launch([w2.m.seal.x], false, { tag: 'seal', quiet: stop.mode !== 'find' });
        },
        rebuild: () => step(rebuild),
        done: () => mission.onDone?.(s.m.miss),
      }
    : null;
  const pieceKind = () => (stop?.mode === 'find' ? 'word' : 'token');
  // the run is over: the flow goes on, and the bench hears what happened
  missionRef.current = stop
    ? {
        ran: (tag) => {
          if (tag === 'predict') {
            mission.play?.(ranOrder(s, stop).m.match ? 'found' : 'fit', 2);
            setState((w) => ranOrder({ ...START, ...(w ?? {}) }, stop));
          } else {
            mission.play?.(s.m.seal?.ok ? 'crown' : 'undo', 1);
            setState((w) => {
              const v = sealDone({ ...START, ...(w ?? {}) });
              return { ...v, last: v.m.seal.x };
            });
          }
          setAnim(null);
        },
      }
    : null;
  // « Démo ▸ » (and a walk's fallback): the current moment played right, by the same gestures as his hands
  const solveRef = useRef(null);
  solveRef.current = { s, MS, running };
  useEffect(() => {
    if (!mission?.api) return undefined;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const now = () => solveRef.current;
    mission.api.current = {
      solve: async () => {
        const { s: w, MS: A, running: busy } = now();
        if (!A || busy) return;
        const m = w.m;
        if (m.moment === 'predict') {
          if (stop.mode === 'ticket')
            A.drop({ id: String(ticketsOf(m.order.mods, m.order.x).right), kind: 'ticket' }, 'his');
          else if (stop.mode === 'write') {
            const S = screenOf(m.order);
            A.drop({ id: S.gaps.in, kind: 'token' }, 'gap:in');
            await wait(250);
            now().MS.drop({ id: S.gaps.out, kind: 'token' }, 'gap:out');
          } else A.feed(m.order.x);
          await wait(350);
          now().MS.launch();
        } else if (m.moment === 'ran') A.next();
        else if (m.moment === 'rule') {
          if (stop.mode === 'ticket')
            setState((v) => ({
              ...START,
              ...(v ?? {}),
              mods: m.order.mods.map((x, i) => ({ ...x, id: `d${i}${newId()}` })),
            }));
          else if (stop.mode === 'write') A.drop({ id: 'expr', kind: 'expr' }, 'gap:expr');
          else {
            A.drop({ id: 'ant', kind: 'word' }, `cell:x:${m.col}`);
            await wait(250);
            now().MS.drop({ id: 'img', kind: 'word' }, `cell:y:${m.col}`);
          }
          await wait(350);
          now().MS.seal();
        } else if (m.moment === 'seal' && m.seal.shown) A.rebuild();
        else if (m.moment === 'sealed') A.done();
      },
    };
    return () => {
      mission.api.current = null;
    };
  }, [mission]);
  // the modules leave the machine when the rule begins (ticket): shown once per rule
  const [leaving, setLeaving] = useState(null);
  const leftKey = M?.moment === 'rule' && stop.mode === 'ticket' && M.left ? `${M.stop}:${M.k}` : null;
  const leftSeen = useRef(null);
  useEffect(() => {
    if (!leftKey || leftSeen.current === leftKey) return undefined;
    leftSeen.current = leftKey;
    setLeaving(M.left);
    mission.play?.('undo', 1);
    const t = setTimeout(() => setLeaving(null), 1300);
    return () => clearTimeout(t);
  }, [leftKey]);

  // —— the situations, the modes, the curtain ——
  const pick = (id) => {
    const n = situationOf(id);
    put({
      sit: id,
      mods: parseMods(n.mods, 'a'),
      modsB: parseMods(n.rival.mods, 'b'),
      preset: 'rival',
      x: n.x0,
      runs: firstRuns(n.x, n.x0),
      last: n.x0,
      mode: mystery ? 'one' : s.mode,
    });
    launch([n.x0]);
  };
  // a new machine (a mode that changes the machine, another mystery) opens with its first runs, like a situation
  const fresh = (mystic) =>
    mystic
      ? { runs: firstRuns(MYSTERY_RANGE, MYSTERY_X0), last: MYSTERY_X0, x: MYSTERY_X0, curtain: 'hidden' }
      : { runs: firstRuns(sit.x, sit.x0), last: sit.x0, x: sit.x0, curtain: 'hidden' };
  const setMode = (mode) => {
    if (mode === s.mode) return;
    put({ mode, ...(mode === 'mystery' || mystery ? fresh(mode === 'mystery') : {}) });
  };
  const preset = (p) =>
    put({
      preset: p,
      modsB: p === 'rival' ? parseMods(sit.rival.mods, 'b') : s.mods.map((m, i) => ({ ...m, id: `c${i}${newId()}` })),
    });

  // —— what the screen reads ——
  const five = fiveOf(range);
  const lastRun = s.runs.find((r) => r.x === s.last);
  const yOf = (mods, x) => outOf(mods, x);
  const E = hidden ? '\\,?' : exprTex(active);
  const EB = exprTex(s.modsB);
  const outAttr = s.last != null ? String(yOf(active, s.last)) : '';
  const beat = `${s.runs.reduce((t, r) => t + r.n, 0)}`;

  const formula = (
    <span className={`mx-formula${compare ? ' is-two' : ''}`}>
      <Tex>{`f(x) = ${E}`}</Tex>
      <em>ou</em>
      <Tex>{`f : x \\mapsto ${E}`}</Tex>
      {compare ? (
        <>
          <i className="mx-formula__sep" />
          <Tex>{`g(x) = ${EB}`}</Tex>
          <em>ou</em>
          <Tex>{`g : x \\mapsto ${EB}`}</Tex>
        </>
      ) : null}
    </span>
  );

  const items = SITUATIONS.map((x) => ({ id: x.id, icon: x.icon, name: x.name, line: x.line }));

  const side = (
    <>
      <div className="mx-modes">
        <Chips name="mode" items={MODES} on={s.mode} onPick={setMode} />
      </div>
      <Panel title="Programme de calcul" className="mx-program" data-lab-program>
        {hidden ? (
          <p className="mx-soft">Derrière le rideau, un programme de calcul que tu ne vois pas. Fais-le travailler.</p>
        ) : (
          <p>
            <MathText>{programWords(active)}</MathText>
          </p>
        )}
        {compare ? (
          <p className="mx-program__b">
            <MathText>{`Pour $g$${NB}: ${programWords(s.modsB).replace(/^J/, 'j')}`}</MathText>
          </p>
        ) : null}
      </Panel>
      <Panel title="Même entrée, une seule sortie" className="mx-same" data-lab-same>
        {lastRun ? (
          <>
            <div className="mx-same__strip" aria-hidden="true">
              <b className="mx-same__in">
                <Tex>{nTex(lastRun.x)}</Tex>
              </b>
              <i className="mx-same__arrow" />
              <span className="mx-same__box">{hidden ? '?' : 'f'}</span>
              <i className="mx-same__arrow" />
              <span className="mx-same__stack">
                {Array.from({ length: Math.min(lastRun.n, 5) }, (_, i) => (
                  <b key={i} className="mx-same__ticket" style={{ '--i': i }}>
                    <Tex>{nTex(yOf(active, lastRun.x))}</Tex>
                  </b>
                ))}
              </span>
            </div>
            <p>
              <MathText>{sameWords(lastRun.x, yOf(active, lastRun.x), lastRun.n)}</MathText>
            </p>
          </>
        ) : (
          <p className="mx-soft">{`Lance deux fois le même nombre${NB}: regarde ce qui sort.`}</p>
        )}
      </Panel>
      {compare && s.last != null ? (
        <Panel title="Les deux machines" className="mx-versus" data-lab-versus>
          <p>
            <MathText>{compareWords(s.last, yOf(active, s.last), yOf(s.modsB, s.last))}</MathText>
          </p>
        </Panel>
      ) : null}
      {!compare && !mystery && lastRun ? (
        <Panel title="Le ticket" className="mx-ticket" data-lab-ticket>
          <div className="mx-ticket__row">
            <span>entrée</span>
            <b>
              <MathText>{`$${nTex(lastRun.x)}$ ${sit.inName}`}</MathText>
            </b>
          </div>
          {active.map((m, i) => (
            <div key={m.id} className="mx-ticket__row">
              <span>
                <Tex>{modTex(m)}</Tex>
              </span>
              <b>
                <Tex>{fmt(runMods(active, lastRun.x)[i + 1])}</Tex>
              </b>
            </div>
          ))}
          <p className="mx-ticket__total">
            <MathText>
              {sit.say ? sit.say(lastRun.x, yOf(active, lastRun.x)) : `$${calcTex('f', active, lastRun.x)}$`}
            </MathText>
          </p>
        </Panel>
      ) : null}
      {mystery ? (
        <div className="mx-tools">
          <Go quiet onClick={() => put({ curtain: hidden ? 'shown' : 'hidden' })} data-lab-curtain>
            {hidden ? 'Lever le rideau' : 'Baisser le rideau'}
          </Go>
          <Go quiet onClick={() => put({ myst: (s.myst + 1) % MYSTERY.length, ...fresh(true) })} data-lab-mystery-next>
            Une autre machine
          </Go>
        </div>
      ) : null}
    </>
  );

  const head = (name, mods, x) =>
    hidden && name === 'f' ? `f(${nTex(x)}) = ${nTex(outOf(mods, x))}` : calcTex(name, mods, x);
  const words = () => {
    if (!lastRun) return <p className="mx-soft">{`Lance un nombre${NB}: ses phrases s’écrivent ici.`}</p>;
    const x = lastRun.x;
    const y = yOf(active, x);
    const older = [...s.runs]
      .reverse()
      .filter((r) => r.x !== x)
      .slice(0, compare ? 1 : 3);
    return (
      <div className="mx-words" data-lab-words>
        <p className="mx-words__calc">
          <Tex>{head('f', active, x)}</Tex>
          {!hidden ? (
            <span className="mx-words__chain">
              {chainParts(active, x).map((t, i) => (
                <Tex key={`${i}${t}`}>{t}</Tex>
              ))}
            </span>
          ) : null}
        </p>
        {runWords('f', x, y).map((t) => (
          <p key={t}>
            <MathText>{t}</MathText>
          </p>
        ))}
        {!mystery && sit.say ? (
          <p className="mx-words__real" data-lab-say>
            <MathText>{sit.say(x, y)}</MathText>
          </p>
        ) : null}
        {compare ? (
          <p className="mx-words__b">
            <Tex>{head('g', s.modsB, x)}</Tex>
          </p>
        ) : null}
        {older.map((r) => (
          <p
            key={r.x}
            className={`mx-words__old${hx === r.x ? ' is-hot' : ''}`}
            onPointerEnter={() => setHx(r.x)}
            onPointerLeave={() => setHx(null)}
          >
            <MathText>{runWords('f', r.x, yOf(active, r.x))[0]}</MathText>
            {!mystery && sit.say ? (
              <span className="mx-words__oldsay">
                <MathText>{sit.say(r.x, yOf(active, r.x))}</MathText>
              </span>
            ) : null}
          </p>
        ))}
      </div>
    );
  };

  // a mission's words, laid on the cells of a column (« find »): what he laid, and the zones where he may lay them
  const near = (a, b) => a != null && b != null && Math.abs(a - b) < 1e-9;
  const wordOn = (row, x) => {
    if (!M || stop.mode !== 'find' || !M.words) return null;
    if (near(x, M.col)) return M.words[`${row}:${x}`] ?? null;
    if (M.seal?.shown && near(x, M.seal.x)) return row === 'x' ? M.seal.rule.onX : M.seal.rule.onY;
    return null;
  };
  const zoneOn = (row, x) =>
    M?.moment === 'rule' && stop.mode === 'find' && near(x, M.col) ? `cell:${row}:${x}` : null;
  const cellMore = (row, x) => {
    const zone = zoneOn(row, x);
    const word = wordOn(row, x);
    return {
      cls: `${zone ? ' is-zone' : ''}${zone && drag?.over === zone ? ' is-over' : ''}${word ? ' has-word' : ''}`,
      attrs: zone ? { 'data-mx-drop': zone, 'data-lab-zone': zone, onClick: () => MS.zone(zone) } : {},
      tag: word ? (
        <em className="mx-cellword" data-lab-word={word}>
          {WORDS[word]}
        </em>
      ) : null,
    };
  };
  const table = () =>
    s.runs.length ? (
      <>
        <table
          className="mx-table"
          data-lab-table
          // in a mission, columns of one width that ADD from left to right (never one stretched over the panel)
          style={stop ? { '--cw': `${Math.min(64, Math.floor(940 / Math.max(1, s.runs.length)))}px` } : undefined}
        >
          <tbody>
            <tr>
              <th>
                <Tex>x</Tex>
                <small>{mystery ? 'nombre' : sit.inName}</small>
              </th>
              {s.runs.map((r) => {
                const c = cellMore('x', r.x);
                return (
                  <td
                    key={r.x}
                    className={`${hx === r.x ? 'is-hot' : ''}${r.x === s.last ? ' is-last' : ''}${c.cls}`}
                    onPointerEnter={() => setHx(r.x)}
                    onPointerLeave={() => setHx(null)}
                    data-lab-run={`${r.x}:${yOf(truth, r.x)}`}
                    {...c.attrs}
                  >
                    <Tex>{nTex(r.x)}</Tex>
                    {c.tag}
                  </td>
                );
              })}
            </tr>
            {machines.map((mc) => (
              <tr key={mc.name} className={mc.cls}>
                <th>
                  <Tex>{`${mc.name}(x)`}</Tex>
                  <small>{mystery ? 'nombre' : sit.outName}</small>
                </th>
                {s.runs.map((r) => {
                  const y = yOf(mc.mods, r.x);
                  const meet = compare && Math.abs(yOf(active, r.x) - yOf(s.modsB, r.x)) < 1e-7;
                  const c = cellMore('y', r.x);
                  return (
                    <td
                      key={`${r.x}${y}`}
                      className={`mx-cell${hx === r.x ? ' is-hot' : ''}${meet ? ' is-meet' : ''}${c.cls}`}
                      onPointerEnter={() => setHx(r.x)}
                      onPointerLeave={() => setHx(null)}
                      data-lab-meet={meet ? r.x : undefined}
                      {...c.attrs}
                    >
                      <Tex>{fmt(y)}</Tex>
                      {c.tag}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
        {stop ? null : compare ? (
          // the legend only when a green frame is on screen: there is nothing to explain otherwise
          s.runs.some((r) => Math.abs(yOf(active, r.x) - yOf(s.modsB, r.x)) < 1e-7) ? (
            <p className="mx-table__legend">
              <MathText>{`Cadre vert${NB}: $f$ et $g$ donnent la même sortie.`}</MathText>
            </p>
          ) : null
        ) : (
          <div className="mx-mini">
            <Graph range={range} machines={machines} runs={s.runs} hx={hx} setHx={setHx} last={s.last} names={names} />
          </div>
        )}
      </>
    ) : (
      <p className="mx-soft mx-table__empty">{`Lance un nombre${NB}: il s’inscrit ici, avec ce qui est sorti.`}</p>
    );

  const ghost =
    drag?.live && typeof document !== 'undefined'
      ? createPortal(
          <div className={`mx-ghost mx-mod--${drag.k ?? 'num'}`} style={{ left: drag.px, top: drag.py }}>
            {drag.src === 'chip' ? (
              drag.tex != null ? (
                <Tex>{drag.tex}</Tex>
              ) : (
                drag.text
              )
            ) : drag.src === 'num' ? (
              <Tex>{nTex(drag.v)}</Tex>
            ) : kindOf(drag.k).n == null ? (
              kindOf(drag.k).word
            ) : (
              <Tex>{`${kindOf(drag.k).face}\\,${frTex(drag.n ?? kindOf(drag.k).n)}`}</Tex>
            )}
          </div>,
          document.body,
        )
      : null;

  const labData = {
    'data-lab-situation': mystery ? 'mystery' : s.sit,
    'data-lab-mods': modsKey(active),
    'data-lab-mods-b': compare ? modsKey(s.modsB) : undefined,
    'data-lab-x': String(s.x),
    'data-lab-out': outAttr,
    'data-lab-out-b': compare && s.last != null ? String(yOf(s.modsB, s.last)) : undefined,
    'data-lab-runs': s.runs.length,
    'data-lab-stage': anim ? (anim.done ? 'done' : 'run') : 'idle',
    'data-lab-view': s.view,
    'data-lab-compare': compare ? 'on' : 'off',
    'data-lab-mystery': mystery ? s.curtain : 'off',
    'data-lab-drag-state': drag?.live ? drag.src : 'none',
  };
  const trayEl = (
    <div className={`mx-tray${mystery ? ' is-off' : ''}`} ref={tray} data-lab-tray>
      <span className="mx-tray__cap">
        {drag?.over === 'tray' ? `Lâche${NB}: il s’en va` : 'Modules'}
        <small>{drag?.over === 'tray' ? '' : 'à glisser'}</small>
      </span>
      {KINDS.map((d) => (
        <button
          key={d.k}
          type="button"
          className={`mx-chip mx-mod--${d.k}`}
          disabled={mystery}
          onPointerDown={(e) => begin({ src: 'tray', k: d.k }, e)}
          onClick={keyClick(() => insert('a', d.k, s.mods.length))}
          aria-label={`Ajouter le module ${d.word}`}
          data-lab-drag={`tray:${d.k}`}
          data-lab-add={d.k}
        >
          <Tex>{d.face}</Tex>
          <small>{d.word}</small>
        </button>
      ))}
    </div>
  );

  // —— THE MISSION MODE: the same machine, run, drags, table and graph, with Zéro's band and the views earned ——
  if (stop) {
    const o = M.order;
    const build = M.moment === 'rule' && stop.mode === 'ticket';
    const formulaTex = formulaOf(s, stop, running);
    // the real-life scene draws the number of the order (his number while he searches, the seal's at the seal) and
    // what came out only once the machine has run
    const sealShown = M.moment === 'seal' && M.seal?.shown && !running;
    const sceneX =
      M.moment === 'seal'
        ? M.seal.x
        : M.moment === 'predict' || M.moment === 'ran'
          ? launchX(s, stop)
          : stop.mode === 'find'
            ? M.col
            : null;
    const sceneOut =
      M.moment === 'ran' && !running
        ? M.out
        : sealShown
          ? M.seal.truth
          : stop.mode === 'find' && M.moment === 'rule'
            ? outOf(o.mods, M.col)
            : null;
    const feedRow =
      stop.mode === 'find' ? (
        <div className="mx-deck__feed">
          <Stepper
            name="x"
            label={o.inName}
            value={s.x}
            show={<Tex>{nTex(s.x)}</Tex>}
            min={range[0]}
            max={range[1]}
            step={range[2]}
            onStep={(v) => MS.feed(v)}
          />
          <div className="mx-tokens" data-lab-tokens>
            <span className="mx-tokens__cap">{`Ou glisse${NB}:`}</span>
            {five.map((v) => (
              <button
                key={v}
                type="button"
                className="mx-token"
                disabled={running}
                onPointerDown={(e) => begin({ src: 'num', v }, e)}
                onClick={keyClick(() => MS.feed(v))}
                aria-label={`Faire entrer ${frText(v)}`}
                data-lab-drag={`x:${v}`}
              >
                <Tex>{nTex(v)}</Tex>
              </button>
            ))}
          </div>
        </div>
      ) : null;
    return (
      <div className="mx-mission" data-lab-mission-root={stop.id}>
        <MissionBand stop={stop} w={s} running={running} />
        <Atelier
          id="free-kiosk"
          formula={
            <span className="mx-formula" data-lab-formula-tex={formulaTex}>
              <Tex>{formulaTex}</Tex>
            </span>
          }
          situations={null}
          side={<MissionSide stop={stop} w={s} />}
          data={{ ...labData, ...missionData(s, stop, running) }}
        >
          <div className={`mx-stage is-mission is-${stop.mode}${build ? ' is-build' : ''}`} ref={stageRef}>
            {build ? trayEl : null}
            <Line
              which="a"
              name={o.name}
              title={`${o.icon} ${o.title}`}
              extra={
                <span className="mx-linebox__extra">
                  <small>{o.line}</small>
                </span>
              }
              mods={active}
              entry={cx}
              vals={valsA}
              k={lineK}
              run={lineRun}
              hidden={null}
              lineRef={lineA}
              drag={drag}
              onDown={begin}
              act={act('a')}
              fmt={fmt}
              locked={!build}
              beside={<Beside stop={stop} w={s} running={running} over={drag?.over} onZone={MS.zone} />}
              leaving={build ? leaving : null}
            />
            <MissionDeck stop={stop} w={s} running={running} act={MS} grab={begin} pick={pickId} feedRow={feedRow} />
            <div className={`mx-mviews is-${stop.views.length}`}>
              <div className="mx-view mx-view--table" data-lab-view-on="table">
                <h4 className="lk-cap">Le tableau de tes lancers</h4>
                {table()}
              </div>
              <div className="mx-mrow">
                <MissionScene
                  o={o}
                  x={sceneX}
                  out={sceneOut}
                  wanted={stop.mode === 'find' && M.moment === 'predict' ? o.target : null}
                  compact={stop.views.length > 1}
                  narrow={stop.views.length > 2}
                />
                {stop.views.includes('screen') ? (
                  <ScreenView
                    stop={stop}
                    w={s}
                    running={running}
                    over={drag?.over}
                    onZone={MS.zone}
                    earned={stop.earned?.includes('screen')}
                  />
                ) : null}
                {stop.views.includes('graph') ? (
                  <div
                    className={`mx-view mx-view--graph${stop.earned?.includes('graph') ? ' is-earned' : ''}`}
                    data-lab-view-on="graph"
                  >
                    <Graph
                      range={range}
                      machines={machines}
                      runs={s.runs}
                      hx={hx}
                      setHx={setHx}
                      last={s.last}
                      names={names}
                      level={stop.mode === 'find' && M.moment === 'predict' ? o.target : null}
                    />
                  </div>
                ) : null}
              </div>
            </div>
          </div>
          {ghost}
        </Atelier>
      </div>
    );
  }

  return (
    <Atelier
      id="free-kiosk"
      formula={formula}
      situations={<Situations items={items} on={mystery ? null : s.sit} onPick={pick} />}
      side={side}
      data={labData}
    >
      <div className={`mx-stage${compare ? ' is-two' : ''}${mystery ? ' is-mystery' : ''}`}>
        {trayEl}

        <Line
          which="a"
          name="f"
          title={mystery ? 'La machine mystère' : sit.id === 'free' ? 'Ta machine' : sit.name}
          extra={
            mystery ? null : (
              <span className="mx-linebox__extra">
                <small>L’ordre compte</small>
                <button
                  type="button"
                  className="mx-mini-btn"
                  disabled={s.mods.length < 2}
                  onClick={() => edit('a', (mods) => [...mods].reverse())}
                  data-lab-reverse
                >
                  ⇄ Inverser
                </button>
              </span>
            )
          }
          mods={active}
          entry={cx}
          vals={valsA}
          k={lineK}
          run={lineRun}
          hidden={mystery ? s.curtain : null}
          lineRef={lineA}
          drag={drag}
          onDown={begin}
          act={act('a')}
          fmt={fmt}
        />
        {compare ? (
          <Line
            which="b"
            name="g"
            title={s.preset === 'rival' ? sit.rival.name : s.preset === 'copy' ? 'La même, à modifier' : 'Ta machine'}
            extra={
              <span className="mx-preset">
                <Chips
                  name="b"
                  items={[
                    { id: 'rival', label: 'L’autre' },
                    { id: 'copy', label: <MathText>{'Copie de $f$'}</MathText> },
                  ]}
                  on={s.preset}
                  onPick={preset}
                />
              </span>
            }
            mods={s.modsB}
            entry={cx}
            vals={valsB}
            k={lineK}
            run={lineRun}
            lineRef={lineB}
            drag={drag}
            onDown={begin}
            act={act('b')}
            fmt={fmt}
          />
        ) : null}

        <div className="mx-feed">
          <div className="mx-art">
            <Art id={mystery ? 'mystery' : s.sit} beat={beat} />
            <span className="mx-art__tag">
              <MathText>{`$${nTex(s.x)}$ ${mystery ? '' : sit.inName}`}</MathText>
            </span>
          </div>
          <Stepper
            name="x"
            label="Ce qui entre"
            value={s.x}
            show={<Tex>{nTex(s.x)}</Tex>}
            min={range[0]}
            max={range[1]}
            step={range[2]}
            onStep={(v) => put({ x: clampStep(v, range) })}
          />
          <div className="mx-feed__slide">
            <Slider
              name="x"
              label={mystery ? 'nombre' : sit.inName}
              value={s.x}
              show={<Tex>{nTex(s.x)}</Tex>}
              min={range[0]}
              max={range[1]}
              step={range[2]}
              onChange={(v) => put({ x: clampStep(v, range) })}
            />
          </div>
          <div className="mx-feed__go">
            <Go onClick={() => launch([s.x])} disabled={running} data-lab-go="one">
              {running ? 'En route…' : <MathText>{`Lancer $${nTex(s.x)}$ ▸`}</MathText>}
            </Go>
            <Go quiet onClick={() => launch(five, true)} disabled={running} data-lab-go="five">
              5 d’un coup ▸
            </Go>
          </div>
          <div className="mx-tokens" data-lab-tokens>
            <span className="mx-tokens__cap">{`Ou glisse${NB}:`}</span>
            {five.map((v) => (
              <button
                key={v}
                type="button"
                className="mx-token"
                disabled={running}
                onPointerDown={(e) => begin({ src: 'num', v }, e)}
                onClick={keyClick(() => feed(v))}
                aria-label={`Faire entrer ${frText(v)}`}
                data-lab-drag={`x:${v}`}
              >
                <Tex>{nTex(v)}</Tex>
              </button>
            ))}
          </div>
        </div>

        <div className="mx-views">
          <div className="mx-views__bar">
            <Tabs items={VIEWS} on={s.view} onPick={(view) => setState((w) => ({ ...START, ...(w ?? {}), view }))} />
            <button
              type="button"
              className="mx-mini-btn"
              disabled={!s.runs.length}
              onClick={() => put({ runs: [], last: null })}
              data-lab-clear
            >
              Vider le tableau
            </button>
          </div>
          <div className="mx-view" data-lab-view-on={s.view}>
            {s.view === 'table' ? table() : null}
            {s.view === 'graph' ? (
              <Graph
                range={range}
                machines={machines}
                runs={s.runs}
                hx={hx}
                setHx={setHx}
                last={s.last}
                names={names}
              />
            ) : null}
            {s.view === 'words' ? words() : null}
          </div>
        </div>
      </div>
      {ghost}
    </Atelier>
  );
}
