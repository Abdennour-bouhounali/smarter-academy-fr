/**
 * « L’ATELIER DES ÉQUATIONS » — the workbench's tool of its lesson (`tools.js`) (id `equation-atelier`), on the
 * island of the riddles (`gameworld/riddleIsle`: crates of x, gold weights, the bridge that is a balance). A wall of
 * true problems of his week (or « À moi », his own equation) and five views of the SAME equation:
 *   Traduire     the statement cut in pieces: he taps (or drags) the unknown, each datum into its member, what does not
 *                serve into the bin — the equation writes itself on top
 *   La balance   crates and weights on two pans: a gesture on both sides keeps it level, on one side it tilts (drag a
 *                piece off, drag one on, or choose an operation and a side); the equation follows, until x stands alone
 *   Essayer      numbers tried in both members: the table, the line where the comparison flips, the check, the sense
 *   Deux offres  the two members as two lines, crossing at the solution, a cursor he drags
 *   Les barres   two bars cut in x-pieces and numbers, equal when x is the solution; the common part shaded
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. The mathematics and every sentence:
 * `../equationAtelier.js`. Hooks: the root carries the state (`data-lab-*`, see `data` below), every control its own.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MathText from '../../../components/MathText';
import { nTex } from '../../../gameworld/numberGallery/functions';
import { frText } from '../../../gameworld/numberGallery/rules';
import { axisOf } from '../machineAtelier';
import { Atelier, Chips, Go, Panel, Situations, Slider, Stepper, Tabs, Tex } from './labKit';
import { SitPicture } from './equationPictures';
import {
  AMOUNTS,
  FREE,
  FREE_FIRST,
  SITUATIONS,
  addTry,
  amountStep,
  applyGesture,
  balanceWords,
  barsOf,
  barsWords,
  benchDone,
  checkWords,
  crateOf,
  crossOf,
  dataOf,
  eqOf,
  eqTex,
  exprAt,
  firstTries,
  fiveOf,
  freeClamp,
  gestureTex,
  linTex,
  memberOfPiece,
  memberTex,
  mirrorOf,
  offerWords,
  onGrid,
  panOf,
  piecesOf,
  readOff,
  relAt,
  restOf,
  senseWords,
  sideAt,
  situationOf,
  solutionOf,
  takeOff,
  termsOf,
  tiltOf,
  unknownWords,
  writtenTex,
} from '../equationAtelier';
import './equationAtelier.css';

const NB = ' ';
const CL = '#3b6fd4'; // the left member, everywhere
const CR = '#e0763a'; // the right member
const VIEWS = [
  { id: 'bench', label: 'Traduire' },
  { id: 'balance', label: 'La balance' },
  { id: 'try', label: 'Essayer' },
  { id: 'offers', label: 'Deux offres' },
  { id: 'bars', label: 'Les barres' },
];
const OPS = [
  { id: 'sub', label: '−' },
  { id: 'add', label: '+' },
  { id: 'mul', label: '×' },
  { id: 'div', label: '÷' },
];
const TRAY = [
  { id: 'x', isX: true, k: 1 },
  { id: '1', isX: false, k: 1 },
  { id: '5', isX: false, k: 5 },
  { id: '10', isX: false, k: 10 },
];
const BAL_H = 316; // the scale's height
const PIVOT = 64; // where the beam turns
const PAN_H = 176; // a pan, from the beam to its plate
const FILL_MS = 650;

/** Everything a situation opens with: an empty bench, its equation on the balance, three tries, the cursors. */
function freshFor(id, coef) {
  const sit = situationOf(id, coef);
  return {
    sit: id,
    who: null,
    used: [],
    bin: [],
    note: null,
    bal: eqOf(sit),
    hist: [],
    pending: null,
    tries: firstTries(sit),
    tx: sit.x0,
    ox: sit.x0,
    bx: sit.x0,
    common: false,
  };
}
// the atelier opens ALIVE: the cinema card, the unknown already named, one datum in place, the rest flying in
const START = {
  ...freshFor('cinema', FREE_FIRST),
  view: 'bench',
  coef: FREE_FIRST,
  who: 'w',
  used: ['p'],
  op: 'sub',
  k: 6,
  isX: true,
};

const cTex = (color, t) => `\\color{${color}}{${t}}`;
const lc = (s) => (/^.\p{Ll}/u.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

function useSize(ref, fallback) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) =>
      setSize({
        w: Math.max(240, Math.round(e.contentRect.width)),
        h: Math.max(120, Math.round(e.contentRect.height)),
      }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

/** − value + for one coefficient of « À moi » (keyboard: ← →). */
function Coef({ name, value, onStep }) {
  const [lo, hi] = FREE[name];
  const move = (d) => onStep(freeClamp(name, value + d));
  const key = (e) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') move(-1);
    else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') move(1);
    else return;
    e.preventDefault();
  };
  return (
    <div className="eq-coef" role="group" aria-label={`Le nombre ${name}`} onKeyDown={key}>
      <span className="eq-coef__name">
        <Tex>{name}</Tex>
      </span>
      <button
        type="button"
        disabled={value <= lo}
        onClick={() => move(-1)}
        aria-label="Moins"
        data-lab-step={`${name}-`}
      >
        −
      </button>
      <output data-lab-value={name}>
        <Tex>{String(value)}</Tex>
      </output>
      <button type="button" disabled={value >= hi} onClick={() => move(1)} aria-label="Plus" data-lab-step={`${name}+`}>
        +
      </button>
    </div>
  );
}

/** One thing on a pan: a crate of x, a weight, or a balloon (a negative amount). */
function PanPiece({ p, i, side, onDown, onTake, lifted }) {
  const label = p.kind === 'x' ? (p.v === 1 ? 'x' : `${nTex(p.v)}x`) : nTex(p.v);
  const cls = `eq-piece eq-piece--${p.kind}${p.neg ? ' is-neg' : ''}${p.v !== 1 ? ' is-wide' : ''}${lifted ? ' is-lifted' : ''}`;
  return (
    <button
      type="button"
      className={cls}
      style={{ '--i': i }}
      onPointerDown={onDown}
      onClick={(e) => e.detail === 0 && onTake()}
      aria-label={`Retirer ${p.neg ? 'le ballon' : p.kind === 'x' ? 'la caisse' : 'le poids'} ${frText(p.v)}`}
      data-lab-drag={`pan:${side}:${i}`}
      data-lab-piece-kind={p.kind}
    >
      <Tex>{p.neg ? `-${label}` : label}</Tex>
    </button>
  );
}

function Pan({ side, e, tilt, drag, onDown, onTake, arm, panW, left }) {
  const pieces = panOf(side === 'L' ? e.a : e.c, side === 'L' ? e.b : e.d);
  const dy = (side === 'L' ? -1 : 1) * arm * Math.sin((tilt * Math.PI) / 180);
  const over = drag?.live && drag.over === `pan${side}`;
  const c = panW / 2;
  return (
    <div
      className={`eq-pan eq-pan--${side}${over ? ' is-over' : ''}`}
      style={{ left, width: panW, transform: `translateY(${dy.toFixed(1)}px)` }}
      data-eq-drop={`pan${side}`}
      data-lab-pan={side}
    >
      <svg className="eq-pan__strings" width={panW} height={PAN_H} viewBox={`0 0 ${panW} ${PAN_H}`} aria-hidden="true">
        <path
          d={`M${c} 2 L10 ${PAN_H - 12} M${c} 2 L${panW - 10} ${PAN_H - 12}`}
          stroke="#8d6a22"
          strokeWidth="2"
          fill="none"
        />
        <rect
          x="4"
          y={PAN_H - 14}
          width={panW - 8}
          height="10"
          rx="5"
          fill="#c9a256"
          stroke="#8d6a22"
          strokeWidth="2"
        />
      </svg>
      <div className="eq-pan__load">
        {pieces.map((p, i) => (
          <PanPiece
            key={`${p.kind}${i}${p.v}`}
            p={p}
            i={i}
            side={side}
            lifted={drag?.live && drag.src === 'pan' && drag.side === side && drag.i === i}
            onDown={(ev) => onDown({ src: 'pan', side, i, piece: p }, ev)}
            onTake={() => onTake(p, side)}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * The scale, as wide as the stage: the beam (its arm a third of the width), the two pans, the pillar on its island,
 * the sea. `children`: what floats over it (the sea's drop zone, the mirror button, the value found).
 */
function Scale({ bal, tilt, drag, onDown, onTake, children }) {
  const box = useRef(null);
  const { w } = useSize(box, { w: 554, h: BAL_H });
  const mid = w / 2;
  const panW = Math.round(Math.max(170, Math.min(260, w * 0.38)));
  // the arm reaches a third of the width, never so far that a pan leaves the stage
  const arm = Math.round(Math.min(w * 0.34, mid - panW / 2 - 6));
  const sea = BAL_H - 28;
  // waves of 120 px that stop inside the width, then a straight line to its edge: nothing is drawn beyond the svg
  const wave = Array.from({ length: Math.max(0, Math.floor(w / 120) - 1) }, () => 't120 0').join(' ');
  return (
    <div className={`eq-bal${tilt ? ' is-tilted' : ' is-level'}`} ref={box} data-lab-balance>
      <svg className="eq-bal__decor" width={w} height={BAL_H} aria-hidden="true">
        <path d={`M0 ${sea} q60 -10 120 0 ${wave} L${w} ${sea} V${BAL_H} H0 Z`} fill="#d7ecfb" />
        <path
          d={`M0 ${sea + 10} q60 -8 120 0 ${wave} L${w} ${sea + 10}`}
          fill="none"
          stroke="#b5dbf5"
          strokeWidth="2"
        />
        <ellipse cx={mid} cy={sea} rx="90" ry="14" fill="#f5e6c4" />
        <path
          d={`M${mid - 8} ${PIVOT} L${mid - 15} ${sea - 4} h30 L${mid + 8} ${PIVOT} Z`}
          fill="#c9a256"
          stroke="#8d6a22"
          strokeWidth="2"
        />
        <path d={`M${mid - 10} 130 h20 M${mid - 11} 180 h22 M${mid - 12} 230 h24`} stroke="#8d6a22" strokeWidth="1.5" />
      </svg>
      <div className="eq-beam" style={{ left: mid - arm, width: 2 * arm, transform: `rotate(${tilt}deg)` }}>
        <i className="eq-beam__pin" />
      </div>
      <span className={`eq-bal__sign${tilt ? ' is-off' : ''}`} style={{ left: mid - 20 }} data-lab-bal-sign>
        <Tex>{tilt ? '\\neq' : '='}</Tex>
      </span>
      {['L', 'R'].map((sd) => (
        <Pan
          key={sd}
          side={sd}
          e={bal}
          tilt={tilt}
          drag={drag}
          onDown={onDown}
          onTake={onTake}
          arm={arm}
          panW={panW}
          left={mid + (sd === 'L' ? -arm : arm) - panW / 2}
        />
      ))}
      {children}
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function EquationAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const sit = situationOf(s.sit, s.coef);
  const E = eqOf(sit);
  const sol = solutionOf(E);
  const w = crateOf(E);
  const tilt = tiltOf(s.bal, w);
  const read = readOff(s.bal);
  const [drag, setDrag] = useState(null);
  const [auto, setAuto] = useState(state == null);
  const [hot, setHot] = useState(null);

  const put = (patch) => {
    setAuto(false);
    setState((v) => ({ ...START, ...(v ?? {}), ...patch }));
  };

  // —— on arrival, the statement fills itself, one datum after the other, until the equation is written ——
  const done = benchDone(sit, s.used);
  useEffect(() => {
    if (!auto || s.view !== 'bench') return undefined;
    const next = dataOf(sit).find((p) => !s.used.includes(p.id));
    const junk = piecesOf(sit).find((p) => p.useless && !s.bin.includes(p.id));
    if (!next && !junk) {
      setAuto(false);
      return undefined;
    }
    const t = setTimeout(
      () =>
        setState((v) => {
          const c = { ...START, ...(v ?? {}) };
          return next
            ? { ...c, used: [...c.used, next.id], note: next.id }
            : { ...c, bin: [...c.bin, junk.id], note: junk.id };
        }),
      FILL_MS,
    );
    return () => clearTimeout(t);
  }, [auto, s.view, s.used.length, s.bin.length]);

  // —— the situations, the views, « À moi » ——
  const pick = (id) => put({ ...freshFor(id, s.coef), ...(id === 'free' ? { who: 'w' } : {}) });
  const setCoef = (k, v) => {
    const coef = { ...s.coef, [k]: v };
    put({ ...freshFor('free', coef), coef, who: 'w', view: s.view });
  };

  // —— the bench ——
  const tap = (p, target) => {
    if (p.who != null) {
      if (!target || target === 'who') put({ who: p.id, note: p.id });
      return;
    }
    if (p.useless) {
      if (!s.bin.includes(p.id)) put({ bin: [...s.bin, p.id], note: p.id });
      return;
    }
    const home = memberOfPiece(sit, p.id);
    if (target && target !== home && target !== 'who') {
      put({ note: `${p.id}:${target}` });
      return;
    }
    if (!s.used.includes(p.id)) put({ used: [...s.used, p.id], note: p.id });
  };
  const fillAll = () =>
    put({
      who: piecesOf(sit).find((p) => p.who === true)?.id ?? null,
      used: dataOf(sit).map((p) => p.id),
      bin: piecesOf(sit)
        .filter((p) => p.useless)
        .map((p) => p.id),
      note: null,
    });

  // —— the balance ——
  // a gesture made on one side stays « pending » while the balance tilts: the other side may still do the same
  const gesture = (g) => {
    const bal = applyGesture(s.bal, g);
    put({ bal, hist: [...s.hist, { g, before: s.bal }], pending: g.where === 'both' || !tiltOf(bal, w) ? null : g });
  };
  const undo = () => {
    const last = s.hist.at(-1);
    if (last) put({ bal: last.before, hist: s.hist.slice(0, -1), pending: null });
  };
  const resetBal = () => put({ bal: E, hist: [], pending: null });
  const g0 = { op: s.op, k: s.k, isX: (s.op === 'add' || s.op === 'sub') && s.isX };
  const toTry = (x) => put({ view: 'try', tx: x, tries: addTry(s.tries, x) });

  // —— dragging: a piece of the statement, a crate or a weight of the tray, a piece of a pan ——
  const finish = (d) => {
    if (!d.live) {
      if (d.src === 'piece') tap(d.p);
      if (d.src === 'tray') gesture({ op: 'add', k: d.t.k, isX: d.t.isX, where: 'both' });
      if (d.src === 'pan') gesture(takeOff(d.piece, d.side));
      return;
    }
    const over = d.over;
    if (d.src === 'piece') {
      if (over) tap(d.p, over);
    } else if (d.src === 'tray') {
      if (over === 'panL' || over === 'panR') gesture({ op: 'add', k: d.t.k, isX: d.t.isX, where: over.slice(3) });
    } else if (d.src === 'pan' && over !== `pan${d.side}`) gesture(takeOff(d.piece, d.side));
  };
  const live = useRef({});
  live.current = { finish, drag };
  const begin = (src, e) => {
    if (e.button > 0) return;
    e.preventDefault();
    setDrag({ ...src, sx: e.clientX, sy: e.clientY, px: e.clientX, py: e.clientY, live: false, over: null });
  };
  const dragging = drag != null;
  useEffect(() => {
    if (!dragging) return undefined;
    const move = (e) =>
      setDrag((d) => {
        if (!d) return d;
        const moved = d.live || Math.hypot(e.clientX - d.sx, e.clientY - d.sy) > 5;
        const el = moved ? document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-eq-drop]') : null;
        return { ...d, px: e.clientX, py: e.clientY, live: moved, over: el?.getAttribute('data-eq-drop') ?? null };
      });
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

  // ───────────────────────── the formula line ─────────────────────────
  const lTex = (t) => cTex(CL, t);
  const rTex = (t) => cTex(CR, t);
  let formula;
  if (s.view === 'bench') {
    const L = memberTex(sit.L.tpl, sit, s.used);
    const R = memberTex(sit.R.tpl, sit, s.used);
    const red = eqTex(E);
    formula = (
      <span className="eq-formula" data-lab-eq-written={done ? writtenTex(sit) : ''}>
        <Tex>{`${L} = ${R}`}</Tex>
        {done && red !== writtenTex(sit) ? (
          <>
            <em>soit</em>
            <Tex>{red}</Tex>
          </>
        ) : null}
      </span>
    );
  } else if (s.view === 'balance') {
    formula = (
      <span className="eq-formula">
        {s.hist.length ? (
          <span className="eq-formula__was">
            <Tex>{`${eqTex(E)} \\;\\Rightarrow`}</Tex>
          </span>
        ) : null}
        <span className={tilt ? 'eq-formula__off' : ''}>
          <Tex>{`${lTex(linTex(s.bal.a, s.bal.b))} ${tilt ? '\\neq' : '='} ${rTex(linTex(s.bal.c, s.bal.d))}`}</Tex>
        </span>
      </span>
    );
  } else if (s.view === 'try') {
    const rel = relAt(E, s.tx);
    formula = (
      <span className="eq-formula">
        <Tex>{`${lTex(`${exprAt(E.a, E.b, s.tx)} = ${nTex(sideAt(E.a, E.b, s.tx))}`)} \\;${rel}\\; ${rTex(`${nTex(sideAt(E.c, E.d, s.tx))} = ${exprAt(E.c, E.d, s.tx)}`)}`}</Tex>
      </span>
    );
  } else if (s.view === 'offers') {
    formula = (
      <span className="eq-formula">
        <Tex>{lTex(`y = ${linTex(E.a, E.b)}`)}</Tex>
        <em>et</em>
        <Tex>{rTex(`y = ${linTex(E.c, E.d)}`)}</Tex>
      </span>
    );
  } else {
    formula = (
      <span className="eq-formula">
        <Tex>{s.common ? eqTex(restOf(E)) : `${lTex(linTex(E.a, E.b))} = ${rTex(linTex(E.c, E.d))}`}</Tex>
        <em>avec</em>
        <Tex>{`x = ${nTex(s.bx)}`}</Tex>
      </span>
    );
  }

  // ───────────────────────── the side ─────────────────────────
  const solved = read != null || (sol.kind === 'one' && s.tries.some((t) => Math.abs(t - sol.x) < 1e-6));
  const problem = (
    <Panel title={sit.id === 'free' ? 'Ton équation' : 'Le problème'} className="eq-problem" data-lab-problem>
      {sit.id === 'free' ? (
        <>
          <p className="eq-problem__shape">
            <Tex>{'ax + b = cx + d'}</Tex>
          </p>
          <div className="eq-coefs">
            {['a', 'b', 'c', 'd'].map((k) => (
              <Coef key={k} name={k} value={s.coef[k]} onStep={(v) => setCoef(k, v)} />
            ))}
          </div>
        </>
      ) : (
        <p className="eq-problem__x">
          <MathText>{s.view === 'bench' ? unknownWords(sit, s.who) : `Soit $x$ ${sit.xName}.`}</MathText>
        </p>
      )}
      <p className="eq-member eq-member--L">
        <b>{sit.L.name}</b> {sit.L.words}
      </p>
      <p className="eq-member eq-member--R">
        <b>{sit.R.name}</b> {sit.R.words}
      </p>
    </Panel>
  );
  const benchNote = () => {
    if (!s.note) return `Touche un morceau de l’énoncé, ou glisse-le dans l’équation.`;
    const [id, wrong] = s.note.split(':');
    const p = piecesOf(sit).find((q) => q.id === id);
    if (!p) return '';
    if (wrong === 'bin') {
      const home = memberOfPiece(sit, id) === 'L' ? sit.L.name : sit.R.name;
      return `«${NB}${p.t}${NB}» sert${NB}: il entre dans «${NB}${home}${NB}».`;
    }
    if (wrong) {
      const home = memberOfPiece(sit, id) === 'L' ? sit.L.name : sit.R.name;
      return `«${NB}${p.t}${NB}» n’entre pas dans «${NB}${wrong === 'L' ? sit.L.name : sit.R.name}${NB}»${NB}: sa place est dans «${NB}${home}${NB}».`;
    }
    if (p.useless) return `«${NB}${p.t}${NB}»${NB}: ${lc(p.useless)}`;
    if (p.who != null) return unknownWords(sit, p.id);
    const home = memberOfPiece(sit, id) === 'L' ? sit.L.name : sit.R.name;
    return `«${NB}${p.t}${NB}» entre dans «${NB}${home}${NB}».`;
  };
  const journal = () => {
    const rows = [{ t: eqTex(E), g: null }];
    let e = E;
    for (const h of s.hist) {
      e = applyGesture(e, h.g);
      rows.push({ t: eqTex(e, tiltOf(e, w) ? '\\neq' : '='), g: h.g });
    }
    return rows.slice(-4).map((r, i) => (
      <li key={`${i}${r.t}`} className={r.g && r.g.where !== 'both' ? 'is-one' : ''}>
        {r.g ? (
          <span className="eq-journal__g">
            <Tex>{`${gestureTex(r.g)}${r.g.where === 'both' ? '' : r.g.where === 'L' ? '\\;\\text{à g.}' : '\\;\\text{à d.}'}`}</Tex>
          </span>
        ) : (
          <span className="eq-journal__g">départ</span>
        )}
        <Tex>{r.t}</Tex>
      </li>
    ));
  };
  const answer =
    solved && sol.kind === 'one' && sit.id !== 'free' ? (
      <Panel title="La réponse" className="eq-answer" data-lab-answer>
        <p>
          <MathText>{senseWords(sit, sol.x)}</MathText>
        </p>
        <p className="eq-answer__say">
          <MathText>{sit.answer(sol.x)}</MathText>
        </p>
      </Panel>
    ) : null;
  const viewPanel = {
    bench: (
      <Panel title="Ce que tu as fait" className="eq-note" data-lab-note>
        <p>
          <MathText>{benchNote()}</MathText>
        </p>
        {done ? (
          <p className="eq-note__done">
            <MathText>{`L’équation est écrite${NB}: $${writtenTex(sit)}$.`}</MathText>
          </p>
        ) : null}
      </Panel>
    ),
    balance: (
      <Panel title="Le journal" className="eq-journal" data-lab-journal>
        <ol>{journal()}</ol>
        <p className="eq-journal__say">
          <MathText>{balanceWords(s.bal, w, s.pending)}</MathText>
        </p>
      </Panel>
    ),
    try: (
      <Panel title="Vérifier" className="eq-check" data-lab-check>
        <p>
          <MathText>{checkWords(sit, s.tx)}</MathText>
        </p>
      </Panel>
    ),
    offers: (
      <Panel title="À ce nombre" className="eq-check" data-lab-check>
        <p>
          <MathText>{offerWords(sit, s.ox)}</MathText>
        </p>
      </Panel>
    ),
    bars: (
      <Panel title="Ce que disent les barres" className="eq-check" data-lab-check>
        <p>
          <MathText>{barsWords(sit, s.bx, s.common)}</MathText>
        </p>
      </Panel>
    ),
  }[s.view];
  const side = (
    <>
      {problem}
      {viewPanel}
      {s.view === 'bench' ? null : answer}
    </>
  );

  // ───────────────────────── the views ─────────────────────────

  const bench = () => {
    const pieces = piecesOf(sit);
    const over = (t) => (drag?.live && drag.src === 'piece' && drag.over === t ? ' is-over' : '');
    return (
      <div className="eq-bench" data-lab-bench>
        <div className="eq-statement">
          <SitPicture id={sit.id} className="eq-statement__art" />
          <p className="eq-statement__text">
            {sit.text.map((t, i) => {
              if (typeof t === 'string') return <MathText key={i}>{t}</MathText>;
              const state2 =
                t.who === true && s.who === t.id
                  ? ' is-who'
                  : t.who === false && s.who === t.id
                    ? ' is-decoy'
                    : s.used.includes(t.id)
                      ? ' is-used'
                      : s.bin.includes(t.id)
                        ? ' is-binned'
                        : '';
              return (
                <button
                  key={t.id}
                  type="button"
                  className={`eq-chunk${state2}${s.note?.split(':')[0] === t.id ? ' is-last' : ''}`}
                  onPointerDown={(e) => begin({ src: 'piece', p: t }, e)}
                  onClick={(e) => e.detail === 0 && tap(t)}
                  data-lab-piece={t.id}
                  data-lab-drag={`piece:${t.id}`}
                >
                  {t.t}
                </button>
              );
            })}
          </p>
        </div>
        <div className={`eq-who${over('who')}`} data-eq-drop="who" data-lab-unknown-line>
          <span className="eq-who__cap">Soit</span>
          <Tex>x</Tex>
          <span className="eq-who__what">
            {s.who ? (
              pieces.find((p) => p.id === s.who)?.who ? (
                sit.xName
              ) : (
                `«${NB}${pieces.find((p) => p.id === s.who)?.t}${NB}»`
              )
            ) : (
              <i>ce que l’on cherche…</i>
            )}
          </span>
        </div>
        <div className="eq-build">
          {['L', 'R'].map((m, j) => (
            <div key={m} className="eq-build__part">
              {j === 1 ? <b className="eq-build__eq">=</b> : null}
              <div className={`eq-memberbox eq-memberbox--${m}${over(m)}`} data-eq-drop={m} data-lab-member={m}>
                <small>{sit[m].name}</small>
                <span className="eq-memberbox__tex">
                  <Tex>{memberTex(sit[m].tpl, sit, s.used, m === 'L' ? CL : CR)}</Tex>
                </span>
                <em>{sit[m].words}</em>
              </div>
            </div>
          ))}
        </div>
        <div className="eq-bench__foot">
          <div className={`eq-bin${over('bin')}`} data-eq-drop="bin" data-lab-bin>
            <span className="eq-bin__cap">Ne sert pas</span>
            {s.bin.map((id) => (
              <span key={id} className="eq-bin__item">
                {pieces.find((p) => p.id === id)?.t}
              </span>
            ))}
          </div>
          <Go quiet onClick={fillAll} data-lab-go="fill">
            Tout poser
          </Go>
          <Go quiet onClick={() => put({ who: null, used: [], bin: [], note: null })} data-lab-go="clear">
            Effacer
          </Go>
          <Go
            onClick={() => put({ view: 'balance', bal: E, hist: [], pending: null })}
            disabled={!done}
            data-lab-go="to-balance"
          >
            Sur la balance ▸
          </Go>
        </div>
      </div>
    );
  };

  const balance = () => {
    const terms = termsOf(s.bal);
    const ghostFor = (t) => (drag?.live && drag.src === 'tray' && drag.t.id === t.id ? ' is-lifted' : '');
    return (
      <div className="eq-balview" data-lab-balance-view>
        <Scale bal={s.bal} tilt={tilt} drag={drag} onDown={begin} onTake={(p, sd) => gesture(takeOff(p, sd))}>
          <div
            className={`eq-sea${drag?.live && drag.src === 'pan' && drag.over === 'sea' ? ' is-over' : ''}`}
            data-eq-drop="sea"
            data-lab-sea
          >
            {drag?.live && drag.src === 'pan'
              ? `Lâche${NB}: il quitte le plateau`
              : 'Glisse une caisse ou un poids dans la mer pour l’enlever'}
          </div>
          {s.pending && tilt ? (
            <div className="eq-bal__float">
              <Go onClick={() => gesture(mirrorOf(s.pending))} data-lab-go="mirror">
                <MathText>{`$${gestureTex(s.pending)}$ ${s.pending.where === 'L' ? 'à droite aussi' : 'à gauche aussi'} ▸`}</MathText>
              </Go>
            </div>
          ) : null}
          {read != null && !tilt ? (
            <div className="eq-bal__float eq-bal__found" data-lab-found={String(read)}>
              <span>
                <Tex>{`x = ${nTex(read)}`}</Tex>
              </span>
              <Go quiet onClick={() => toTry(read)} data-lab-go="to-try">
                Vérifier ▸
              </Go>
            </div>
          ) : null}
        </Scale>
        <div className="eq-tray" data-lab-tray>
          <span className="eq-tray__cap">
            Ajoute<small>glisse sur un plateau, ou touche{NB}: les deux</small>
          </span>
          {TRAY.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`eq-piece eq-piece--${t.isX ? 'x' : 'u'} eq-tray__item${ghostFor(t)}`}
              onPointerDown={(e) => begin({ src: 'tray', t }, e)}
              onClick={(e) => e.detail === 0 && gesture({ op: 'add', k: t.k, isX: t.isX, where: 'both' })}
              onKeyDown={(e) => {
                if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
                e.preventDefault();
                gesture({ op: 'add', k: t.k, isX: t.isX, where: e.key === 'ArrowLeft' ? 'L' : 'R' });
              }}
              aria-label={`Ajouter ${t.isX ? 'une caisse' : `un poids de ${t.k}`} (← à gauche, → à droite)`}
              data-lab-drag={`tray:${t.id}`}
            >
              <Tex>{t.isX ? 'x' : String(t.k)}</Tex>
            </button>
          ))}
        </div>
        <div className="eq-gest" data-lab-gesture>
          <div className="eq-gest__row">
            <Chips name="op" items={OPS} on={s.op} onPick={(op) => put({ op })} />
            <Stepper
              name="k"
              value={s.k}
              show={<Tex>{g0.isX ? (s.k === 1 ? 'x' : `${nTex(s.k)}x`) : nTex(s.k)}</Tex>}
              min={AMOUNTS[0]}
              max={AMOUNTS.at(-1)}
              onStep={(v) => put({ k: amountStep(s.k, v > s.k ? 1 : -1) })}
            />
            {s.op === 'add' || s.op === 'sub' ? (
              <Chips
                name="kind"
                items={[
                  { id: 'n', label: 'un nombre' },
                  { id: 'x', label: <Tex>{'\\ldots x'}</Tex> },
                ]}
                on={s.isX ? 'x' : 'n'}
                onPick={(id) => put({ isX: id === 'x' })}
              />
            ) : null}
          </div>
          <div className="eq-gest__terms">
            <span>Sur la balance{NB}:</span>
            {terms.map((g) => (
              <button
                key={`${g.op}${g.k}${g.isX}`}
                type="button"
                className={`eq-term${g.op === s.op && g.k === s.k && g.isX === g0.isX ? ' is-on' : ''}`}
                onClick={() => put({ op: g.op, k: g.k, isX: g.isX })}
                data-lab-term={`${g.op}:${g.k}${g.isX ? 'x' : ''}`}
              >
                <Tex>{gestureTex(g)}</Tex>
              </button>
            ))}
          </div>
          <div className="eq-gest__row eq-gest__go">
            <Go quiet onClick={() => gesture({ ...g0, where: 'L' })} data-lab-go="left">
              ◂ Gauche
            </Go>
            <Go onClick={() => gesture({ ...g0, where: 'both' })} data-lab-go="both">
              <MathText>{`$${gestureTex(g0)}$ des deux côtés`}</MathText>
            </Go>
            <Go quiet onClick={() => gesture({ ...g0, where: 'R' })} data-lab-go="right">
              Droite ▸
            </Go>
            <Go quiet onClick={undo} disabled={!s.hist.length} data-lab-go="undo" aria-label="Annuler le dernier geste">
              ↶ Annuler
            </Go>
            <Go quiet onClick={resetBal} disabled={!s.hist.length} data-lab-go="reset" aria-label="Recommencer">
              ⟲ Départ
            </Go>
          </div>
        </div>
      </div>
    );
  };

  const range = sit.range;
  const tryView = () => <TryView sit={sit} E={E} s={s} put={put} hot={hot} setHot={setHot} range={range} />;
  const offers = () => <Offers sit={sit} E={E} x={s.ox} setX={(ox) => put({ ox })} />;
  const bars = () => <Bars sit={sit} E={E} s={s} put={put} />;

  const ghost =
    drag?.live && typeof document !== 'undefined'
      ? createPortal(
          <div
            className={`eq-ghost${drag.src === 'piece' ? ' eq-ghost--chunk' : ` eq-piece eq-piece--${drag.src === 'tray' ? (drag.t.isX ? 'x' : 'u') : drag.piece.kind}`}`}
            style={{ left: drag.px, top: drag.py }}
          >
            {drag.src === 'piece' ? (
              drag.p.t
            ) : drag.src === 'tray' ? (
              <Tex>{drag.t.isX ? 'x' : String(drag.t.k)}</Tex>
            ) : (
              <Tex>
                {drag.piece.kind === 'x' ? (drag.piece.v === 1 ? 'x' : `${nTex(drag.piece.v)}x`) : nTex(drag.piece.v)}
              </Tex>
            )}
          </div>,
          document.body,
        )
      : null;

  const items = SITUATIONS.map((x) => ({
    id: x.id,
    icon: <SitPicture id={x.id} w={30} h={23} />,
    name: x.name,
    line: x.line,
  }));
  const B = s.bal;
  return (
    <Atelier
      id="equation-atelier"
      formula={formula}
      situations={<Situations items={items} on={s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-situation': s.sit,
        'data-lab-view': s.view,
        'data-lab-eq': `${E.a}|${E.b}|${E.c}|${E.d}`,
        'data-lab-solution': sol.kind === 'one' ? String(sol.x) : sol.kind,
        'data-lab-unknown': s.who ?? '',
        'data-lab-filled': `${s.used.length}/${dataOf(sit).length}`,
        'data-lab-bal': `${B.a}|${B.b}|${B.c}|${B.d}`,
        'data-lab-tilt': tilt === 0 ? 'level' : tilt < 0 ? 'left' : 'right',
        'data-lab-steps': s.hist.length,
        'data-lab-pending': s.pending ? s.pending.where : 'none',
        'data-lab-read': read == null ? '' : String(read),
        'data-lab-tries': s.tries.length,
        'data-lab-try': String(s.tx),
        'data-lab-cursor': String(s.ox),
        'data-lab-bars-x': String(s.bx),
        'data-lab-common': s.common ? 'on' : 'off',
        'data-lab-auto': auto ? 'on' : 'off',
        'data-lab-drag-state': drag?.live ? drag.src : 'none',
      }}
    >
      <div className="eq-stage" data-lab-view-on={s.view}>
        <div className="eq-stage__bar">
          <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />
        </div>
        <div className="eq-view">
          {s.view === 'bench' ? bench() : null}
          {s.view === 'balance' ? balance() : null}
          {s.view === 'try' ? tryView() : null}
          {s.view === 'offers' ? offers() : null}
          {s.view === 'bars' ? bars() : null}
        </div>
      </div>
      {ghost}
    </Atelier>
  );
}

// ───────────────────────── Essayer: the table, the line of signs ─────────────────────────

function TryView({ sit, E, s, put, hot, setHot, range }) {
  const box = useRef(null);
  const { w } = useSize(box, { w: 540, h: 80 });
  const [lo, hi] = range;
  const ax = axisOf(lo, hi, 6);
  const X = (v) => 18 + ((v - ax.lo) / (ax.hi - ax.lo)) * (w - 36);
  const rels = s.tries.map((x) => relAt(E, x));
  const flips = s.tries
    .slice(1)
    .flatMap((x, i) => (rels[i] !== rels[i + 1] && rels[i] !== '=' && rels[i + 1] !== '=' ? [[s.tries[i], x]] : []));
  const five = fiveOf(range);
  return (
    <div className="eq-try" data-lab-try-view>
      <div className="eq-try__ctl">
        <Stepper
          name="x"
          label="Un nombre"
          value={s.tx}
          show={<Tex>{nTex(s.tx)}</Tex>}
          min={lo}
          max={hi}
          step={range[2]}
          onStep={(v) => put({ tx: onGrid(v, range) })}
        />
        <div className="eq-try__slide">
          <Slider
            name="x"
            label={<Tex>x</Tex>}
            value={s.tx}
            show={<Tex>{nTex(s.tx)}</Tex>}
            min={lo}
            max={hi}
            step={range[2]}
            onChange={(v) => put({ tx: onGrid(v, range) })}
          />
        </div>
        <Go onClick={() => put({ tries: addTry(s.tries, s.tx) })} data-lab-go="try">
          <MathText>{`Essayer $${nTex(s.tx)}$ ▸`}</MathText>
        </Go>
        <Go quiet onClick={() => put({ tries: five.reduce((t, v) => addTry(t, v), s.tries) })} data-lab-go="five">
          5 d’un coup
        </Go>
      </div>
      <table className="eq-table" data-lab-table>
        <tbody>
          <tr>
            <th>
              <Tex>x</Tex>
              <small>{sit.xName}</small>
            </th>
            {s.tries.map((x) => (
              <td
                key={x}
                className={`${hot === x ? 'is-hot' : ''}${x === s.tx ? ' is-last' : ''}`}
                onPointerEnter={() => setHot(x)}
                onPointerLeave={() => setHot(null)}
                onClick={() => put({ tx: x })}
              >
                <Tex>{nTex(x)}</Tex>
              </td>
            ))}
          </tr>
          {['L', 'R'].map((m) => (
            <tr key={m} className={`eq-table__${m}`}>
              <th>
                <Tex>{m === 'L' ? linTex(E.a, E.b) : linTex(E.c, E.d)}</Tex>
                <small>{sit[m].name}</small>
              </th>
              {s.tries.map((x, i) => (
                <td
                  key={x}
                  className={`${rels[i] === '=' ? 'is-eq' : ''}${hot === x ? ' is-hot' : ''}`}
                  onPointerEnter={() => setHot(x)}
                  onPointerLeave={() => setHot(null)}
                  data-lab-try-col={m === 'L' ? `${x}:${sideAt(E.a, E.b, x)}:${sideAt(E.c, E.d, x)}` : undefined}
                >
                  <Tex>{nTex(m === 'L' ? sideAt(E.a, E.b, x) : sideAt(E.c, E.d, x))}</Tex>
                </td>
              ))}
            </tr>
          ))}
          <tr className="eq-table__rel">
            <th>
              <small>comparer</small>
            </th>
            {s.tries.map((x, i) => (
              <td key={x} className={rels[i] === '=' ? 'is-eq' : ''} data-lab-rel={`${x}:${rels[i]}`}>
                <Tex>{rels[i]}</Tex>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <div className="eq-signs" ref={box} data-lab-signs>
        <svg width={w} height="74" role="img" aria-label="Les nombres essayés sur une droite">
          {flips.map(([a, b]) => (
            <rect key={`f${a}`} x={X(a)} y="12" width={X(b) - X(a)} height="26" rx="8" className="eq-signs__flip" />
          ))}
          <line x1="10" x2={w - 10} y1="25" y2="25" className="eq-signs__axis" />
          {ax.ticks.map((t) => (
            <g key={t}>
              <line x1={X(t)} x2={X(t)} y1="20" y2="30" className="eq-signs__axis" />
              <text x={X(t)} y="52" textAnchor="middle" className="eq-signs__tick">
                {frText(t)}
              </text>
            </g>
          ))}
          {s.tries.map((x, i) => (
            <circle
              key={x}
              cx={X(x)}
              cy="25"
              r={hot === x || x === s.tx ? 9 : 7}
              className={`eq-signs__dot is-${{ '=': 'eq', '<': 'lt', '>': 'gt' }[rels[i]]}`}
              onPointerEnter={() => setHot(x)}
              onPointerLeave={() => setHot(null)}
            />
          ))}
        </svg>
        <p className="eq-signs__say">
          {flips.length ? (
            <MathText>{`Entre $${nTex(flips[0][0])}$ et $${nTex(flips[0][1])}$, la comparaison change de sens${NB}: les deux membres se croisent par là.`}</MathText>
          ) : rels.includes('=') ? (
            <MathText>{`Le point vert${NB}: les deux membres sont égaux.`}</MathText>
          ) : (
            <MathText>{`Bleu${NB}: $<$, orange${NB}: $>$. Essaie d’autres nombres.`}</MathText>
          )}
        </p>
      </div>
      {relAt(E, s.tx) === '=' ? (
        <p className="eq-try__sense" data-lab-sense>
          <MathText>{senseWords(sit, s.tx)}</MathText>
        </p>
      ) : null}
    </div>
  );
}

// ───────────────────────── Deux offres: two lines that cross ─────────────────────────

function Offers({ sit, E, x, setX }) {
  const box = useRef(null);
  const { w, h } = useSize(box, { w: 540, h: 400 });
  const [lo, hi, step] = sit.range;
  const xs = [lo, hi];
  const ys = xs.flatMap((v) => [sideAt(E.a, E.b, v), sideAt(E.c, E.d, v)]);
  const ax = axisOf(Math.min(0, lo), hi, 6);
  const ay = axisOf(Math.min(0, ...ys), Math.max(...ys, 1), 6);
  const PL = 50;
  const PR = 16;
  const PT = 14;
  const PB = 28;
  const X = (v) => PL + ((v - ax.lo) / (ax.hi - ax.lo)) * (w - PL - PR);
  const Y = (v) => PT + ((ay.hi - v) / (ay.hi - ay.lo)) * (h - PT - PB);
  const vOf = (px) => onGrid(ax.lo + ((px - PL) / (w - PL - PR)) * (ax.hi - ax.lo), sit.range);
  const cross = crossOf(sit);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!held) return undefined;
    const move = (e) => {
      const r = box.current?.getBoundingClientRect();
      if (r) setX(vOf(e.clientX - r.left));
    };
    const up = () => setHeld(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [held]);
  const yl = sideAt(E.a, E.b, x);
  const yr = sideAt(E.c, E.d, x);
  const pts = (a, b) => `${X(lo)},${Y(sideAt(a, b, lo))} ${X(hi)},${Y(sideAt(a, b, hi))}`;
  // the band between the two lines, coloured by the lower one on each side of the crossing
  const band = (from, to) => {
    const mid = (from + to) / 2;
    const lower = sideAt(E.a, E.b, mid) < sideAt(E.c, E.d, mid) ? 'L' : 'R';
    const p = `${X(from)},${Y(sideAt(E.a, E.b, from))} ${X(to)},${Y(sideAt(E.a, E.b, to))} ${X(to)},${Y(sideAt(E.c, E.d, to))} ${X(from)},${Y(sideAt(E.c, E.d, from))}`;
    return <polygon key={`b${from}`} points={p} className={`eq-band eq-band--${lower}`} />;
  };
  const key = (e) => {
    if (e.key === 'ArrowLeft') setX(onGrid(x - step, sit.range));
    else if (e.key === 'ArrowRight') setX(onGrid(x + step, sit.range));
    else return;
    e.preventDefault();
  };
  return (
    <div className="eq-offers" data-lab-offers>
      <div className="eq-graph" ref={box}>
        <svg
          width={w}
          height={h}
          role="slider"
          tabIndex={0}
          aria-label="Le curseur sur le graphique"
          aria-valuenow={x}
          aria-valuemin={lo}
          aria-valuemax={hi}
          onKeyDown={key}
          onPointerDown={(e) => {
            e.preventDefault();
            const r = box.current.getBoundingClientRect();
            setX(vOf(e.clientX - r.left));
            setHeld(true);
          }}
          data-lab-drag="cursor"
        >
          {ax.ticks.map((t) => (
            <g key={`x${t}`}>
              <line x1={X(t)} x2={X(t)} y1={PT} y2={h - PB} className={t === 0 ? 'eq-axis' : 'eq-grid'} />
              <text x={X(t)} y={h - PB + 18} textAnchor="middle" className="eq-tick">
                {frText(t)}
              </text>
            </g>
          ))}
          {ay.ticks.map((t) => (
            <g key={`y${t}`}>
              <line x1={PL} x2={w - PR} y1={Y(t)} y2={Y(t)} className={t === 0 ? 'eq-axis' : 'eq-grid'} />
              <text x={PL - 6} y={Y(t) + 4} textAnchor="end" className="eq-tick">
                {frText(t)}
              </text>
            </g>
          ))}
          {cross ? [band(lo, cross.x), band(cross.x, hi)] : band(lo, hi)}
          <polyline points={pts(E.a, E.b)} className="eq-line eq-line--L" />
          <polyline points={pts(E.c, E.d)} className="eq-line eq-line--R" />
          {cross ? (
            <g className="eq-cross" data-lab-cross={`${cross.x}:${cross.y}`}>
              <line x1={X(cross.x)} x2={X(cross.x)} y1={Y(cross.y)} y2={Y(Math.max(0, ay.lo))} />
              <line x1={X(Math.max(0, ax.lo))} x2={X(cross.x)} y1={Y(cross.y)} y2={Y(cross.y)} />
              <circle cx={X(cross.x)} cy={Y(cross.y)} r="8" />
            </g>
          ) : null}
          <line x1={X(x)} x2={X(x)} y1={PT} y2={h - PB} className="eq-cursor" />
          <circle cx={X(x)} cy={Y(yl)} r="7" className="eq-dot eq-dot--L" />
          <circle cx={X(x)} cy={Y(yr)} r="7" className="eq-dot eq-dot--R" />
        </svg>
        <span className="eq-tag eq-tag--L" style={{ left: Math.min(w - 120, X(x) + 10), top: Math.max(0, Y(yl) - 14) }}>
          <Tex>{nTex(yl)}</Tex>
        </span>
        <span className="eq-tag eq-tag--R" style={{ left: Math.min(w - 120, X(x) + 10), top: Math.max(0, Y(yr) - 14) }}>
          <Tex>{nTex(yr)}</Tex>
        </span>
        {cross ? (
          <span
            className="eq-tag eq-tag--cross"
            style={{ left: Math.max(PL, X(cross.x) - 60), top: Math.max(0, Y(cross.y) - 40) }}
          >
            <Tex>{`(${nTex(cross.x)}\\,;\\,${nTex(cross.y)})`}</Tex>
          </span>
        ) : null}
      </div>
      <div className="eq-offers__foot">
        <div className="eq-offers__slide">
          <Slider
            name="cursor"
            label={<Tex>x</Tex>}
            value={x}
            show={<Tex>{nTex(x)}</Tex>}
            min={lo}
            max={hi}
            step={step}
            onChange={(v) => setX(onGrid(v, sit.range))}
          />
        </div>
        <span className="eq-legend eq-legend--L">{sit.L.name}</span>
        <span className="eq-legend eq-legend--R">{sit.R.name}</span>
        {cross ? (
          <Go quiet onClick={() => setX(onGrid(cross.x, sit.range))} data-lab-go="to-cross">
            Au croisement
          </Go>
        ) : null}
      </div>
    </div>
  );
}

// ───────────────────────── Les barres: two bars of the same length ─────────────────────────

function Bars({ sit, E, s, put }) {
  const box = useRef(null);
  const { w } = useSize(box, { w: 540, h: 300 });
  const [lo, hi, step] = sit.range;
  const top = Math.max(sideAt(E.a, E.b, hi), sideAt(E.c, E.d, hi), 1);
  const ax = axisOf(0, top, 6);
  const scale = (w - 20) / ax.hi;
  const bars = barsOf(E, s.common);
  const x = s.bx;
  const rel = relAt(E, x);
  const seg = (p, i, m) => {
    const v = p.kind === 'x' ? p.v * x : p.v;
    const width = Math.max(0, v * scale);
    const units = p.kind === 'x' && Number.isInteger(p.v) && p.v <= 12 && (x * scale >= 16 || p.v === 1);
    const label = p.kind === 'x' ? (p.v === 1 ? 'x' : `${nTex(p.v)}x`) : nTex(p.v);
    return (
      <span
        key={`${p.kind}${i}`}
        className={`eq-seg eq-seg--${p.kind}${p.common ? ' is-common' : ''}${units && p.v > 1 ? ' is-units' : ''}`}
        style={{ width, '--unit': `${x * scale}px`, '--c': m === 'L' ? CL : CR }}
        data-lab-seg={`${m}:${p.kind}:${p.v}${p.common ? ':common' : ''}`}
      >
        {width >= 30 ? <Tex>{units && p.v > 1 && x * scale >= 26 ? 'x' : label}</Tex> : null}
      </span>
    );
  };
  return (
    <div className="eq-bars" ref={box} data-lab-bars>
      <div className="eq-bars__ctl">
        <div className="eq-bars__slide">
          <Slider
            name="bars"
            label={<Tex>x</Tex>}
            value={x}
            show={<Tex>{nTex(x)}</Tex>}
            min={lo}
            max={hi}
            step={step}
            onChange={(v) => put({ bx: onGrid(v, sit.range) })}
          />
        </div>
        <Go quiet onClick={() => put({ common: !s.common })} data-lab-go="common">
          {s.common ? 'Toute la barre' : 'Ce qui est commun'}
        </Go>
      </div>
      {['L', 'R'].map((m) => {
        const val = m === 'L' ? sideAt(E.a, E.b, x) : sideAt(E.c, E.d, x);
        return (
          <div key={m} className={`eq-barrow eq-barrow--${m}`}>
            <span className="eq-barrow__name">
              {sit[m].name}
              <Tex>{`= ${m === 'L' ? linTex(E.a, E.b) : linTex(E.c, E.d)} = ${nTex(val)}`}</Tex>
            </span>
            <div className="eq-bar" data-lab-bar={`${m}:${val}`}>
              {bars[m].map((p, i) => seg(p, i, m))}
              <i className={`eq-bar__end${rel === '=' ? ' is-eq' : ''}`} style={{ left: val * scale }} />
            </div>
          </div>
        );
      })}
      <svg className="eq-ruler" width={w} height="34" aria-hidden="true">
        <line x1="0" x2={w - 20} y1="6" y2="6" className="eq-axis" />
        {ax.ticks.map((t) => (
          <g key={t}>
            <line x1={t * scale} x2={t * scale} y1="2" y2="11" className="eq-axis" />
            <text x={Math.min(w - 30, Math.max(8, t * scale))} y="28" textAnchor="middle" className="eq-tick">
              {frText(t)}
            </text>
          </g>
        ))}
      </svg>
      <p className={`eq-bars__say${rel === '=' ? ' is-eq' : ''}`}>
        <MathText>
          {rel === '='
            ? `Même longueur${NB}: $x = ${nTex(x)}$ rend les deux membres égaux.`
            : `Fais glisser $x$${NB}: quand les deux barres finissent au même endroit, les deux membres sont égaux.`}
        </MathText>
      </p>
      {s.common ? (
        <p className="eq-bars__rest" data-lab-rest>
          <MathText>{`Sans la partie commune (hachurée)${NB}: $${eqTex(restOf(E))}$.`}</MathText>
        </p>
      ) : null}
    </div>
  );
}
