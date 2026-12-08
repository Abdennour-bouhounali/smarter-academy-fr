/**
 * « L’ATELIER DES PARENTHÈSES » — the workbench's tool of its lesson (`tools.js`) (id `expand-atelier`), serving the
 * unit « Développer et factoriser ». Five views of the same mathematics, as tabs:
 *   La table        his expression as slabs: lay them (drag from the tray or click), drag one onto its opposite (the
 *                   pair cancels), drop one on « Tout retourner » (it flips), lay a bracket or its opposite;
 *   Le moins devant the factor in front of a bracket walks into it, term by term; the slabs of each lot turn over;
 *   Le rectangle    (ax + b)(cx + d) as a rectangle cut in four, its sides composed with arrows, its areas filling and
 *                   naming themselves, then the like terms merge;
 *   Le test         the two forms side by side for one x (a slider, a sweep): two bars, the same number — or not;
 *   Calcul mental   23 × 12 = (20 + 3)(10 + 2): the same rectangle, with numbers.
 * A wall of real situations opens one view with its numbers. Nothing is asked, judged, counted or kept: `state` lives
 * while the lab is open. The mathematics and the words: `../expandAtelier.js`; the drawings: `./expandPictures.jsx`.
 */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MathText from '../../../components/MathText';
import { reduce } from '../../../gameworld/slabYard/engine/poly';
import { frTex } from '../../../gameworld/numberGallery/rules';
import { Atelier, Chips, Go, Panel, Situations, Slider, Tabs, Tex } from './labKit';
import { Art } from './expandPictures';
import {
  FREE,
  MAX_SLABS,
  MINUS_LAST,
  RANGES,
  SITUATIONS,
  SWEEP,
  addTry,
  barMax,
  bracketSlabs,
  bracketTerms,
  cancels,
  drawnX,
  factorTex,
  formsOf,
  freeRectSay,
  gridLayout,
  likeCells,
  linTex,
  mentalCells,
  mentalFormula,
  mentalLast,
  minusCoef,
  minusFormula,
  minusProducts,
  minusReduced,
  minusRows,
  minusWords,
  moveSlab,
  nudge,
  onGrid,
  pairIds,
  rectCells,
  rectFormula,
  rectLast,
  rectReduced,
  rectRange,
  rectSides,
  reducedTex,
  shiftSlab,
  signTex,
  situationOf,
  slabTex,
  sortSlabs,
  splitOf,
  tableWords,
  testWords,
  trapWords,
  verdict,
  writtenTex,
} from '../expandAtelier';
import { BENCH_TOOLS } from '../tools';
import './expandAtelier.css';

const NB = ' ';
const STEP_MS = 650;
const SWEEP_MS = 420;
const POOF_MS = 480;
const FULL = 99;
const VIEWS = [
  { id: 'table', label: 'La table' },
  { id: 'minus', label: 'Le moins devant' },
  { id: 'rect', label: 'Le rectangle' },
  { id: 'test', label: 'Le test' },
  { id: 'mental', label: 'Calcul mental' },
];
const PALETTE = [
  { k: 'sq', neg: false },
  { k: 'strip', neg: false },
  { k: 'unit', neg: false },
  { k: 'sq', neg: true },
  { k: 'strip', neg: true },
  { k: 'unit', neg: true },
];
let uid = 0;
const newId = () => `d${(uid += 1)}`;
const seed = (list) => list.map((o, i) => ({ ...o, id: `t${i}` }));
const close = (a, b) => Math.abs(a - b) < 1e-9;
const keyClick = (fn) => (e) => {
  if (e.detail === 0) fn();
};

/** The lesson that introduces this atelier — its line of `tools.js`, never an id written here. */
const HOME = BENCH_TOOLS.find((t) => t.id === 'expand-atelier').lesson;

/** Where the atelier opens: on the slab table for the lesson that introduces it, on the rectangle further on. */
function startOf(lessonCode) {
  const m = situationOf('snack');
  const r = situationOf('jardin');
  return {
    view: !lessonCode || lessonCode === HOME ? 'table' : 'rect',
    sits: { table: 'retour', minus: 'snack', rect: 'jardin', mental: 'cinema' },
    slabs: seed(situationOf('retour').slabs),
    q1: 2,
    q0: 1,
    mp: m.mp,
    mx: m.x0,
    ms: MINUS_LAST,
    rs: r.rs,
    rx: r.x0,
    rf: FULL,
    tx: 2,
    tsrc: 'rect',
    trap: 'off',
    tries: [-1, 0, 2],
    mn: situationOf('cinema').mn,
    mf: FULL,
  };
}

function useSize(ref, fallback) {
  const [size, setSize] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(([e]) =>
      setSize({
        w: Math.max(220, Math.round(e.contentRect.width)),
        h: Math.max(140, Math.round(e.contentRect.height)),
      }),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

// ───────────────────────── a number set with arrows ─────────────────────────

function Num({ name, value, range, onSet, show, label }) {
  const go = (d) => {
    let v = value;
    for (let i = 0; i < Math.abs(d); i += 1) v = nudge(v, Math.sign(d), range);
    if (v !== value) onSet(v);
  };
  const key = (e) => {
    const d = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 10, PageDown: -10 }[e.key];
    if (!d) return;
    e.preventDefault();
    go(d);
  };
  return (
    <span className="xa-num" role="group" aria-label={label} tabIndex={0} onKeyDown={key}>
      <button
        type="button"
        tabIndex={-1}
        onClick={() => go(1)}
        disabled={nudge(value, 1, range) === value}
        aria-label="Plus"
        data-lab-step={`${name}+`}
      >
        ▲
      </button>
      <output data-lab-value={name}>
        <Tex>{show ?? frTex(value)}</Tex>
      </output>
      <button
        type="button"
        tabIndex={-1}
        onClick={() => go(-1)}
        disabled={nudge(value, -1, range) === value}
        aria-label="Moins"
        data-lab-step={`${name}-`}
      >
        ▼
      </button>
    </span>
  );
}
const Sym = ({ children }) => (
  <span className="xa-sym">
    <Tex>{children}</Tex>
  </span>
);

// ───────────────────────── the rectangle cut in parts ─────────────────────────

function Grid({ cols, rows, cells, fill, glow = [], names, scaled }) {
  const box = useRef(null);
  const { w, h } = useSize(box, { w: 530, h: 300 });
  const L = 62;
  const T = 34;
  const g = gridLayout(
    cols.map((c) => c.len),
    rows.map((r) => r.len),
    w - L - 10,
    h - T - 8,
  );
  const lines = (o, x, y, cw, ch) => {
    const out = [];
    const nc = cols[o.c].count;
    const nr = rows[o.r].count;
    if (nc > 1 && cw / nc >= 6)
      for (let i = 1; i < nc; i += 1)
        out.push(<line key={`v${i}`} x1={x + (i * cw) / nc} x2={x + (i * cw) / nc} y1={y} y2={y + ch} />);
    if (nr > 1 && ch / nr >= 6)
      for (let i = 1; i < nr; i += 1)
        out.push(<line key={`h${i}`} x1={x} x2={x + cw} y1={y + (i * ch) / nr} y2={y + (i * ch) / nr} />);
    return out;
  };
  const W = g.ws.reduce((t, v) => t + v, 0);
  const H = g.hs.reduce((t, v) => t + v, 0);
  return (
    <div className="xa-grid" ref={box} data-lab-grid>
      <svg width={w} height={h} aria-hidden="true">
        <defs>
          <pattern id="xa-hatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="10" height="10" fill="#fbd9d8" />
            <rect width="4" height="10" fill="#ef8f8d" />
          </pattern>
        </defs>
        {cells.map((o, i) => {
          const x = L + g.xs[o.c];
          const y = T + g.ys[o.r];
          const cw = g.ws[o.c];
          const ch = g.hs[o.r];
          const on = i < fill;
          return (
            <g
              key={`${o.c}${o.r}${on}`}
              className={`xa-cell xa-cell--${o.kind}${o.neg ? ' is-neg' : ''}${on ? ' is-in' : ''}${glow.includes(i) ? ' is-glow' : ''}`}
            >
              <rect x={x} y={y} width={cw} height={ch} className="xa-cell__bg" />
              {on ? <g className="xa-cell__lines">{lines(o, x, y, cw, ch)}</g> : null}
            </g>
          );
        })}
        <rect x={L} y={T} width={W} height={H} className="xa-grid__frame" />
        {cols.map((c, i) => (
          <line
            key={`c${i}`}
            x1={L + g.xs[i]}
            x2={L + g.xs[i] + g.ws[i]}
            y1={T - 6}
            y2={T - 6}
            className={`xa-grid__side${c.neg ? ' is-neg' : ''}`}
          />
        ))}
        {rows.map((r, i) => (
          <line
            key={`r${i}`}
            x1={L - 6}
            x2={L - 6}
            y1={T + g.ys[i]}
            y2={T + g.ys[i] + g.hs[i]}
            className={`xa-grid__side${r.neg ? ' is-neg' : ''}`}
          />
        ))}
      </svg>
      {cols.map((c, i) => (
        <span
          key={`lc${i}`}
          className={`xa-grid__lab${c.neg ? ' is-neg' : ''}`}
          style={{ left: L + g.xs[i] + g.ws[i] / 2, top: 2 }}
          data-lab-col={i}
        >
          <Tex>{c.tex}</Tex>
        </span>
      ))}
      {rows.map((r, i) => (
        <span
          key={`lr${i}`}
          className={`xa-grid__lab xa-grid__lab--row${r.neg ? ' is-neg' : ''}`}
          style={{ left: L / 2 - 6, top: T + g.ys[i] + g.hs[i] / 2 - 13 }}
          data-lab-row={i}
        >
          <Tex>{r.tex}</Tex>
        </span>
      ))}
      {cells.map((o, i) => (
        <span
          key={`n${o.c}${o.r}${i < fill}`}
          className={`xa-cell__name${i < fill ? ' is-in' : ''}${o.neg ? ' is-neg' : ''}`}
          style={{ left: L + g.xs[o.c] + g.ws[o.c] / 2, top: T + g.ys[o.r] + g.hs[o.r] / 2 }}
          data-lab-cell={`${o.c},${o.r}`}
          data-lab-cell-on={i < fill ? 'on' : 'off'}
        >
          {i < fill ? (
            <>
              <Tex>{o.tex}</Tex>
              {names?.[i] ? <small>{names[i]}</small> : null}
            </>
          ) : (
            <b className="xa-cell__q">{i + 1}</b>
          )}
        </span>
      ))}
      {scaled || !g.exact ? <em className="xa-grid__note">Dessin pas à l’échelle</em> : null}
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function ExpandAtelier({ state, setState, lessonCode }) {
  const start = startOf(lessonCode);
  const s = { ...start, ...(state ?? {}) };
  const [run, setRun] = useState(null);
  const [poof, setPoof] = useState([]);
  const [drag, setDrag] = useState(null);
  const timers = useRef([]);

  const set = (patch) =>
    setState((w) => {
      const cur = { ...start, ...(w ?? {}) };
      return { ...cur, ...(typeof patch === 'function' ? patch(cur) : patch) };
    });
  const put = (patch) => {
    setRun(null);
    set(patch);
  };
  const play = (key, from, to) => {
    set({ [key]: from });
    setRun({ key, to });
  };

  // —— the animations: a stage that climbs one step at a time; the sweep of the test ——
  const cur = run ? (run.key === 'sweep' ? run.i : s[run.key]) : null;
  useEffect(() => {
    if (!run) return undefined;
    const t = setTimeout(
      () => {
        if (run.key === 'sweep') {
          if (run.i >= SWEEP.length) return setRun(null);
          const x = SWEEP[run.i];
          set((w) => ({ tx: x, tries: addTry(w.tries, x) }));
          return setRun({ ...run, i: run.i + 1 });
        }
        if (cur >= run.to) return setRun(null);
        return set((w) => ({ [run.key]: w[run.key] + 1 }));
      },
      run.key === 'sweep' ? SWEEP_MS : STEP_MS,
    );
    return () => clearTimeout(t);
  }, [run, cur]);
  // ALIVE ON ARRIVAL: the rectangle fills itself again, the factor walks in again
  const replay = (view, w = s) => {
    if (view === 'rect') play('rf', 1, rectLast(w.rs));
    if (view === 'minus') play('ms', 0, MINUS_LAST);
    if (view === 'mental') play('mf', 1, mentalLast(w.mn));
  };
  useEffect(() => {
    if (state == null) replay(s.view);
    const list = timers.current;
    return () => list.forEach(clearTimeout);
  }, []);

  // —— the situations and the views ——
  const target = s.view === 'test' ? s.tsrc : s.view;
  const sitId = s.sits[target];
  const sit = situationOf(sitId);
  const pick = (id) => {
    const t = situationOf(id);
    const to = t.view ?? target;
    const p = t.view ? t : FREE[to];
    const view = t.view ?? s.view;
    const patch = { view, sits: { ...s.sits, [to]: id } };
    if (to === 'table') patch.slabs = seed(p.slabs);
    if (to === 'minus') Object.assign(patch, { mp: p.mp, mx: p.x0 ?? s.mx, ms: FULL });
    if (to === 'rect') Object.assign(patch, { rs: p.rs, rx: p.x0, rf: FULL });
    if (to === 'mental') Object.assign(patch, { mn: p.mn, mf: FULL });
    if (view === 'test') patch.tries = [];
    put(patch);
    if (view !== 'test') replay(view, { ...s, ...patch });
  };
  const setView = (view) => {
    if (view === s.view) return;
    put({ view });
    replay(view);
  };

  // —— the slab table ——
  const slabs = s.slabs;
  const slabsSet = (fn) => set((w) => ({ slabs: fn(w.slabs) }));
  const add = (k, neg, before = null) => {
    const o = { k, neg, id: newId() };
    slabsSet((list) => (list.length >= MAX_SLABS ? list : moveSlab([...list, o], o.id, before)));
    return o;
  };
  const flip = (id) => slabsSet((list) => list.map((o) => (o.id === id ? { ...o, neg: !o.neg } : o)));
  const vanish = (ids) => {
    if (!ids.length) return;
    setPoof((p) => [...p, ...ids]);
    timers.current.push(
      setTimeout(() => {
        slabsSet((list) => list.filter((o) => !ids.includes(o.id)));
        setPoof((p) => p.filter((i) => !ids.includes(i)));
      }, POOF_MS),
    );
  };
  const lay = (sign) =>
    slabsSet((list) =>
      [...list, ...bracketSlabs(s.q1, s.q0, sign).map((o) => ({ ...o, id: newId() }))].slice(0, MAX_SLABS),
    );
  const pairs = pairIds(slabs.filter((o) => !poof.includes(o.id)));

  // —— dragging a slab (from the tray or on the table): it follows the pointer the whole way ——
  const hit = (px, py) => {
    const el = typeof document !== 'undefined' ? document.elementFromPoint?.(px, py) : null;
    const slab = el?.closest?.('[data-sx-slab]');
    if (slab) return { slab: slab.getAttribute('data-sx-slab') };
    const zone = el?.closest?.('[data-sx-zone]');
    return zone ? { zone: zone.getAttribute('data-sx-zone') } : null;
  };
  const finish = (d) => {
    if (!d.live) {
      if (d.src === 'add') add(d.k, d.neg);
      else flip(d.id);
      return;
    }
    const o = d.over;
    if (!o) return;
    const onto = o.slab && o.slab !== d.id ? slabs.find((x) => x.id === o.slab && !poof.includes(x.id)) : null;
    if (d.src === 'add') {
      if (o.zone === 'bin' || slabs.length >= MAX_SLABS) return;
      const n = add(d.k, o.zone === 'flip' ? !d.neg : d.neg, onto?.id ?? null);
      if (cancels(n, onto)) vanish([n.id, onto.id]);
      return;
    }
    const me = slabs.find((x) => x.id === d.id);
    if (o.zone === 'bin') slabsSet((list) => list.filter((x) => x.id !== d.id));
    else if (o.zone === 'flip') flip(d.id);
    else if (onto && cancels(me, onto)) vanish([d.id, onto.id]);
    else if (onto) slabsSet((list) => moveSlab(list, d.id, onto.id));
    else if (o.zone === 'table') slabsSet((list) => moveSlab(list, d.id, null));
  };
  const live = useRef({});
  live.current = { finish, drag };
  const begin = (src, e) => {
    if (e.button > 0 || poof.includes(src.id)) return;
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
        return { ...d, px: e.clientX, py: e.clientY, live: moved, over: moved ? hit(e.clientX, e.clientY) : null };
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
  const lifted = drag?.live && drag.src === 'slab' ? drag.id : null;
  const overSlab = drag?.live ? drag.over?.slab : null;
  const overZone = drag?.live ? drag.over?.zone : null;
  const dragged = drag?.src === 'slab' ? slabs.find((o) => o.id === drag.id) : drag;
  const willCancel =
    overSlab &&
    overSlab !== drag?.id &&
    cancels(
      dragged,
      slabs.find((o) => o.id === overSlab),
    );

  // ───────── the views ─────────

  const tableView = () => (
    <div className="xa-table">
      <div
        className={`xa-tray${overZone === 'bin' && drag?.src === 'slab' ? ' is-bin' : ''}`}
        data-sx-zone="bin"
        data-lab-tray
      >
        <span className="xa-tray__cap">
          {overZone === 'bin' && drag?.src === 'slab' ? `Lâche${NB}: elle s’en va` : 'Dalles'}
          <small>{overZone === 'bin' && drag?.src === 'slab' ? '' : 'à glisser'}</small>
        </span>
        {PALETTE.map((p) => (
          <button
            key={`${p.k}${p.neg}`}
            type="button"
            className={`xa-slab xa-slab--${p.k}${p.neg ? ' is-neg' : ''} xa-slab--tray`}
            onPointerDown={(e) => begin({ src: 'add', k: p.k, neg: p.neg }, e)}
            onClick={keyClick(() => add(p.k, p.neg))}
            disabled={slabs.length >= MAX_SLABS}
            aria-label={`Ajouter une dalle ${slabTex(p)}`}
            data-lab-add={`${p.k}:${p.neg ? 'neg' : 'pos'}`}
            data-lab-drag={`add:${p.k}:${p.neg ? 'neg' : 'pos'}`}
          >
            <Tex>{slabTex(p)}</Tex>
          </button>
        ))}
      </div>
      <div className={`xa-board${overZone === 'table' ? ' is-over' : ''}`} data-sx-zone="table" data-lab-board>
        {slabs.length ? (
          slabs.map((o, i) => (
            <button
              key={`${o.id}${o.neg}`}
              type="button"
              className={`xa-slab xa-slab--${o.k}${o.neg ? ' is-neg' : ''}${lifted === o.id ? ' is-lifted' : ''}${overSlab === o.id && o.id !== drag?.id ? (willCancel ? ' is-pair' : ' is-target') : ''}${poof.includes(o.id) ? ' is-gone' : ''}`}
              style={{ '--i': Math.min(i, 20) }}
              onPointerDown={(e) => begin({ src: 'slab', id: o.id, k: o.k, neg: o.neg }, e)}
              onClick={keyClick(() => flip(o.id))}
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
                  e.preventDefault();
                  slabsSet((list) => shiftSlab(list, o.id, e.key === 'ArrowLeft' ? -1 : 1));
                } else if (e.key === 'Delete' || e.key === 'Backspace') {
                  e.preventDefault();
                  slabsSet((list) => list.filter((x) => x.id !== o.id));
                }
              }}
              aria-label={`Dalle ${slabTex(o)}${NB}: clic pour la retourner`}
              data-sx-slab={o.id}
              data-lab-slab={`${i}:${o.k}:${o.neg ? 'neg' : 'pos'}`}
              data-lab-drag={`slab:${i}`}
            >
              <Tex>{slabTex(o)}</Tex>
            </button>
          ))
        ) : (
          <p className="xa-soft xa-board__empty">Ta table est vide. Glisse une dalle ici.</p>
        )}
        {willCancel ? <span className="xa-board__hint">Lâche{NB}: la paire s’annule</span> : null}
      </div>
      <div className="xa-actions">
        <button
          type="button"
          className={`xa-act xa-act--flip${overZone === 'flip' ? ' is-over' : ''}`}
          data-sx-zone="flip"
          onClick={() => slabsSet((list) => list.map((o) => ({ ...o, neg: !o.neg })))}
          disabled={!slabs.length}
          data-lab-go="flip-all"
        >
          {overZone === 'flip' ? 'Lâche pour la retourner' : '⇅ Tout retourner'}
        </button>
        <button
          type="button"
          className="xa-act xa-act--pairs"
          onClick={() => vanish(pairs.flat())}
          disabled={!pairs.length}
          data-lab-go="cancel"
        >
          ✕ Annuler les paires ({pairs.length})
        </button>
        <button
          type="button"
          className="xa-act"
          onClick={() => slabsSet(sortSlabs)}
          disabled={slabs.length < 2}
          data-lab-go="sort"
        >
          Ranger
        </button>
        <button
          type="button"
          className="xa-act"
          onClick={() => slabsSet(() => [])}
          disabled={!slabs.length}
          data-lab-go="clear"
        >
          Vider
        </button>
      </div>
    </div>
  );

  const mp = s.mp;
  const msNow = Math.min(s.ms, MINUS_LAST);
  const minusView = () => {
    const P = mp.p1 || mp.p0 ? linTex(mp.p1, mp.p0) : '';
    const terms = bracketTerms(mp);
    const prods = minusProducts(mp);
    const rowsM = minusRows(mp, msNow);
    const edit = (key) => (v) => put({ mp: { ...mp, [key]: v }, ms: FULL, sits: { ...s.sits, minus: 'free' } });
    const lead = factorTex(mp.k, !P);
    const t1 = linTex(mp.k * mp.b1, 0);
    const opened = `${P ? `${P} ` : ''}\\textcolor{#c2410c}{${P && mp.k * mp.b1 > 0 ? '+ ' : ''}${t1}} \\textcolor{#c2410c}{${signTex(mp.k * mp.b0)}}`;
    const mini = (list, key) =>
      list.map((o, i) => (
        <i key={`${key}${i}${o.neg}`} className={`xa-mini xa-mini--${o.k}${o.neg ? ' is-neg' : ''}`} />
      ));
    return (
      <div className="xa-minus">
        <div className="xa-edit" data-lab-editor="minus">
          <Num name="p1" value={mp.p1} range={RANGES.p1} onSet={edit('p1')} label="Avant : le nombre de x" />
          <Sym>x</Sym>
          <Num
            name="p0"
            value={mp.p0}
            range={RANGES.p0}
            onSet={edit('p0')}
            show={signTex(mp.p0)}
            label="Avant : le nombre"
          />
          <span className="xa-edit__gap" />
          <Num name="k" value={mp.k} range={RANGES.k} onSet={edit('k')} show={signTex(mp.k)} label="Le facteur" />
          <Sym>(</Sym>
          <Num
            name="b1"
            value={mp.b1}
            range={RANGES.b1}
            onSet={edit('b1')}
            label="Dans la parenthèse : le nombre de x"
          />
          <Sym>x</Sym>
          <Num
            name="b0"
            value={mp.b0}
            range={RANGES.b0}
            onSet={edit('b0')}
            show={signTex(mp.b0)}
            label="Dans la parenthèse : le nombre"
          />
          <Sym>)</Sym>
        </div>
        <div className="xa-walk" data-lab-walk={msNow}>
          <div className="xa-line xa-line--0">
            {P ? (
              <span className="xa-tok">
                <Tex>{P}</Tex>
              </span>
            ) : null}
            {lead.trim() ? (
              <span className={`xa-tok xa-tok--k${msNow >= 1 && msNow < 3 ? ' is-away' : ''}`}>
                <Tex>{lead}</Tex>
              </span>
            ) : null}
            <span className="xa-tok">
              <Tex>(</Tex>
            </span>
            {terms.map((t, i) => (
              <span
                key={t + i}
                className={`xa-tok xa-tok--t${msNow === i + 1 ? ' is-hot' : ''}${msNow > i + 1 ? ' is-done' : ''}`}
              >
                {msNow === i + 1 ? (
                  <span className="xa-walker" key={`w${i}`}>
                    <Tex>{frTex(mp.k)}</Tex>
                  </span>
                ) : null}
                <Tex>{t}</Tex>
              </span>
            ))}
            <span className="xa-tok">
              <Tex>)</Tex>
            </span>
          </div>
          <div className="xa-prods">
            {prods.map((p, i) => (
              <span
                key={p.tex}
                className={`xa-prod${msNow >= i + 1 ? ' is-in' : ''}${msNow === i + 1 ? ' is-hot' : ''}`}
                data-lab-prod={i}
              >
                {msNow >= i + 1 ? (
                  <Tex>{`${p.tex} = ${p.res}`}</Tex>
                ) : (
                  <small>{i ? 'second terme' : 'premier terme'}</small>
                )}
              </span>
            ))}
          </div>
          <div className={`xa-line xa-line--1${msNow >= 3 ? ' is-in' : ''}`} data-lab-line="open">
            {msNow >= 3 ? <Tex>{`= ${opened}`}</Tex> : null}
          </div>
          <div className={`xa-line xa-line--2${msNow >= 4 ? ' is-in' : ''}`} data-lab-line="reduced">
            {msNow >= 4 ? <Tex>{`= ${minusReduced(mp)}`}</Tex> : null}
          </div>
        </div>
        <div className="xa-lots" data-lab-lots>
          <div className="xa-lots__row">
            <small>Devant</small>
            <span className="xa-lots__slabs">
              {rowsM.before.length ? mini(rowsM.before, 'b') : <em className="xa-soft">rien</em>}
            </span>
          </div>
          <div className="xa-lots__row">
            <small>
              <Tex>{`${frTex(mp.k)} \\times (\\ldots)`}</Tex>
            </small>
            <span className="xa-lots__slabs">
              {rowsM.lots.map((lot, i) => (
                <span key={i} className={`xa-lot${mp.k < 0 && msNow < 3 ? ' is-waiting' : ''}`}>
                  {mini(lot, `l${i}`)}
                </span>
              ))}
            </span>
          </div>
          <div className={`xa-lots__row${rowsM.after ? '' : ' is-off'}`}>
            <small>Il reste</small>
            <span className="xa-lots__slabs">
              {rowsM.after ? (
                rowsM.after.length ? (
                  mini(rowsM.after, 'a')
                ) : (
                  <Tex>0</Tex>
                )
              ) : (
                <em className="xa-soft">après le regroupement</em>
              )}
            </span>
          </div>
        </div>
        <div className="xa-gos">
          <Go onClick={() => play('ms', 0, MINUS_LAST)} disabled={run?.key === 'ms'} data-lab-go="walk">
            {run?.key === 'ms' ? 'Il entre…' : 'Faire entrer le facteur ▸'}
          </Go>
          <Go quiet onClick={() => put({ ms: msNow >= MINUS_LAST ? 0 : msNow + 1 })} data-lab-go="step">
            Pas à pas
          </Go>
        </div>
      </div>
    );
  };

  const rs = s.rs;
  const rLast = rectLast(rs);
  const rfNow = Math.min(s.rf, rLast);
  const range = rectRange(s.sits.rect);
  const rectView = () => {
    const { cols, rows } = rectSides(rs);
    const X = drawnX(s.rx);
    const len = (p) => (p.kind === 'x' ? p.count * X : p.count);
    const cells = rectCells(rs);
    const edit = (key) => (v) =>
      put({ rs: { ...rs, [key]: v }, rf: FULL, sits: { ...s.sits, rect: 'free' }, rx: onGrid(s.rx, FREE.rect.x) });
    return (
      <div className="xa-rect">
        <div className="xa-edit" data-lab-editor="rect">
          <Sym>(</Sym>
          <Num name="a" value={rs.a} range={RANGES.a} onSet={edit('a')} label="Premier facteur : le nombre de x" />
          <Sym>x</Sym>
          <Num
            name="b"
            value={rs.b}
            range={RANGES.b}
            onSet={edit('b')}
            show={signTex(rs.b)}
            label="Premier facteur : le nombre"
          />
          <Sym>)</Sym>
          <Sym>{'\\times'}</Sym>
          <Sym>(</Sym>
          <Num name="c" value={rs.c} range={RANGES.c} onSet={edit('c')} label="Second facteur : le nombre de x" />
          <Sym>x</Sym>
          <Num
            name="d"
            value={rs.d}
            range={RANGES.d}
            onSet={edit('d')}
            show={signTex(rs.d)}
            label="Second facteur : le nombre"
          />
          <Sym>)</Sym>
          <div className="xa-edit__slide">
            <Slider
              name="rx"
              label={<Tex>x =</Tex>}
              value={s.rx}
              show={<Tex>{frTex(s.rx)}</Tex>}
              min={range[0]}
              max={range[1]}
              step={range[2]}
              onChange={(v) => put({ rx: onGrid(v, range) })}
            />
          </div>
        </div>
        <Grid
          cols={cols.map((p) => ({ ...p, len: len(p) }))}
          rows={rows.map((p) => ({ ...p, len: len(p) }))}
          cells={cells}
          fill={Math.min(rfNow, cells.length)}
          glow={rfNow >= rLast ? likeCells(rs) : []}
          names={sit.plots}
          scaled={s.rx > 10}
        />
        <div className="xa-gos">
          <Go onClick={() => play('rf', 0, rLast)} disabled={run?.key === 'rf'} data-lab-go="fill">
            {run?.key === 'rf' ? 'Les aires se remplissent…' : 'Remplir les aires ▸'}
          </Go>
          <Go quiet onClick={() => put({ rf: rfNow >= rLast ? 0 : rfNow + 1 })} data-lab-go="step">
            Pas à pas
          </Go>
        </div>
      </div>
    );
  };

  const forms = formsOf(s.tsrc, s.rs, s.mp);
  const shown = s.trap === 'on' ? forms : forms.slice(0, 2);
  const values = shown.map((f) => f.at(s.tx));
  const testView = () => {
    const top = barMax(shown);
    return (
      <div className="xa-test">
        <div className="xa-test__bar">
          <Chips
            name="src"
            label="Les formes de"
            items={[
              { id: 'rect', label: 'mon rectangle' },
              { id: 'minus', label: 'mon moins devant' },
            ]}
            on={s.tsrc}
            onPick={(tsrc) => put({ tsrc, tries: [] })}
          />
          <Chips
            name="trap"
            items={[
              { id: 'off', label: 'Deux colonnes' },
              { id: 'on', label: '+ une autre écriture' },
            ]}
            on={s.trap}
            onPick={(trap) => put({ trap })}
          />
        </div>
        <div className="xa-test__x">
          <Slider
            name="tx"
            label={<Tex>x =</Tex>}
            value={s.tx}
            show={<Tex>{frTex(s.tx)}</Tex>}
            min={-10}
            max={10}
            step={0.5}
            onChange={(v) => put({ tx: v, tries: addTry(s.tries, v) })}
          />
          <Go quiet onClick={() => setRun({ key: 'sweep', i: 0 })} disabled={run?.key === 'sweep'} data-lab-go="sweep">
            {run?.key === 'sweep' ? 'Ça balaie…' : <MathText>{'Balayer de $-5$ à $5$ ▸'}</MathText>}
          </Go>
        </div>
        <div className={`xa-cols${shown.length === 3 ? ' is-three' : ''}`}>
          {shown.map((f, i) => {
            const v = values[i];
            const same = close(v, values[0]);
            const h = (Math.abs(v) / top) * 50;
            return (
              <div
                key={f.id}
                className={`xa-col xa-col--${f.id}${i && same ? ' is-same' : ''}${i && !same ? ' is-other' : ''}`}
                data-lab-col-form={f.id}
                data-lab-col-value={String(v)}
              >
                {i ? (
                  <span className={`xa-col__sign${same ? ' is-same' : ''}`}>
                    <Tex>{same ? '=' : '\\neq'}</Tex>
                  </span>
                ) : null}
                <small className="xa-col__name">{f.name}</small>
                <b className="xa-col__form">
                  <Tex>{f.tex}</Tex>
                </b>
                <div className="xa-col__barbox">
                  <i className="xa-col__zero" />
                  <i
                    className={`xa-col__fill${v < 0 ? ' is-neg' : ''}`}
                    style={v < 0 ? { top: '50%', height: `${h}%` } : { bottom: '50%', height: `${h}%` }}
                    data-lab-bar={f.id}
                  />
                </div>
                <b className="xa-col__value">
                  <Tex>{frTex(v)}</Tex>
                </b>
              </div>
            );
          })}
        </div>
        <div className="xa-subs">
          {shown.map((f, i) => (
            <p key={f.id} className={`xa-sub xa-sub--${f.id}`}>
              <Tex>{`${f.sub(s.tx)} = ${frTex(values[i])}`}</Tex>
            </p>
          ))}
        </div>
        <div className="xa-tries" data-lab-tries>
          <small>Déjà essayé</small>
          {s.tries.map((x) => {
            const v = verdict(forms, x);
            return (
              <button
                key={x}
                type="button"
                className={`xa-try${v.same ? ' is-same' : ''}${s.trap === 'on' && !v.trap ? ' is-trap' : ''}${x === s.tx ? ' is-on' : ''}`}
                onClick={() => put({ tx: x })}
                data-lab-try={x}
              >
                <Tex>{frTex(x)}</Tex>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const mn = s.mn;
  const mLast = mentalLast(mn);
  const mfNow = Math.min(s.mf, mLast);
  const mentalView = () => {
    const cuts = (n) =>
      splitOf(n, mn.mode).map((p, i) => ({
        len: Math.abs(p),
        count: 1,
        neg: p < 0,
        kind: Math.abs(p) >= 10 ? 'x' : '1',
        tex: i ? signTex(p) : frTex(p),
      }));
    const cols = cuts(mn.m);
    const rows = cuts(mn.n);
    const cells = mentalCells(mn).map((o) => ({
      ...o,
      kind:
        cols[o.c].kind === 'x' && rows[o.r].kind === 'x' ? 'sq' : cols[o.c].kind === rows[o.r].kind ? 'unit' : 'strip',
      tex: frTex(o.value),
    }));
    const edit = (key) => (v) => put({ mn: { ...mn, [key]: v }, mf: FULL, sits: { ...s.sits, mental: 'free' } });
    return (
      <div className="xa-mental">
        <div className="xa-edit" data-lab-editor="mental">
          <Num name="m" value={mn.m} range={RANGES.m} onSet={edit('m')} label="Le premier nombre" />
          <Sym>{'\\times'}</Sym>
          <Num name="n" value={mn.n} range={RANGES.n} onSet={edit('n')} label="Le second nombre" />
          <div className="xa-edit__slide xa-edit__slide--two">
            <Slider name="m" label="Premier" value={mn.m} min={11} max={99} onChange={edit('m')} />
            <Slider name="n" label="Second" value={mn.n} min={11} max={99} onChange={edit('n')} />
          </div>
        </div>
        <Chips
          name="mode"
          label="Couper"
          items={[
            { id: 'plus', label: 'dizaines + unités' },
            { id: 'near', label: 'vers la dizaine du dessus' },
          ]}
          on={mn.mode}
          onPick={(mode) => {
            const next = { ...mn, mode };
            put({ mn: next, sits: { ...s.sits, mental: 'free' } });
            play('mf', 1, mentalLast(next));
          }}
        />
        <Grid cols={cols} rows={rows} cells={cells} fill={Math.min(mfNow, cells.length)} />
        <div className="xa-gos">
          <Go onClick={() => play('mf', 0, mLast)} disabled={run?.key === 'mf'} data-lab-go="fill">
            {run?.key === 'mf' ? 'Ça se remplit…' : 'Remplir ▸'}
          </Go>
          <Go quiet onClick={() => put({ mf: mfNow >= mLast ? 0 : mfNow + 1 })} data-lab-go="step">
            Pas à pas
          </Go>
        </div>
      </div>
    );
  };

  // ───────── the formula line, the side panel ─────────

  const tf = writtenTex(slabs);
  const fit = (tex) => {
    const n = tex.replace(/\\times|\\ldots|\^\{2\}/g, '#').replace(/[{}\\]/g, '').length;
    return n > 72 ? ' is-long' : n > 56 ? ' is-mid' : '';
  };
  const line = (tex) => (
    <span className={`xa-formula${fit(tex)}`}>
      <Tex>{tex}</Tex>
    </span>
  );
  const formula = {
    table: line(tf === reducedTex(slabs) ? tf : `${tf} = ${reducedTex(slabs)}`),
    minus: line(minusFormula(mp, msNow)),
    rect: line(rectFormula(rs, rfNow)),
    test: (
      <span className={`xa-formula${fit(`${forms[0].tex} = ${forms[1].tex} pour x = 10,5 donne`)}`}>
        <Tex>{`${forms[0].tex} = ${forms[1].tex}`}</Tex>
        <em>pour</em>
        <Tex>{`x = ${frTex(s.tx)}`}</Tex>
        <em>donne</em>
        <Tex>{`${frTex(values[0])} ${close(values[0], values[1]) ? '=' : '\\neq'} ${frTex(values[1])}`}</Tex>
      </span>
    ),
    mental: line(mentalFormula(mn, mfNow)),
  }[s.view];

  const say = (() => {
    if (target === 'minus') return sit.say ? sit.say(mp, s.mx) : null;
    if (target === 'rect') return sit.say ? sit.say(rs, s.rx) : freeRectSay(rs, s.rx);
    if (target === 'mental') return sit.say ? sit.say(mn) : `En tout${NB}: $${frTex(mn.m * mn.n)}$.`;
    return null;
  })();
  const sitPanel = (
    <Panel title={sitId === 'free' ? 'À moi' : sit.name} className="xa-sit" data-lab-sit={sitId}>
      <div className="xa-sit__row">
        <Art id={sitId} w={64} h={48} />
        <p>
          <MathText>{sit.story}</MathText>
        </p>
      </div>
      {say ? (
        <p className="xa-say" data-lab-say>
          <MathText>{say}</MathText>
        </p>
      ) : null}
    </Panel>
  );
  const words = (lines, title = 'Ce que tu vois', hook = 'data-lab-words') => (
    <Panel title={title} className="xa-words" {...{ [hook]: true }}>
      {lines.map((t) => (
        <p key={t}>
          <MathText>{t}</MathText>
        </p>
      ))}
    </Panel>
  );
  const side = {
    table: (
      <>
        {sitPanel}
        {words(tableWords(slabs))}
        <Panel title="Poser une parenthèse" className="xa-lay" data-lab-lay>
          <div className="xa-edit xa-edit--small">
            <Sym>(</Sym>
            <Num name="q1" value={s.q1} range={RANGES.q1} onSet={(q1) => put({ q1 })} label="Le nombre de x" />
            <Sym>x</Sym>
            <Num
              name="q0"
              value={s.q0}
              range={RANGES.q0}
              onSet={(q0) => put({ q0 })}
              show={signTex(s.q0)}
              label="Le nombre"
            />
            <Sym>)</Sym>
          </div>
          <div className="xa-lay__go">
            <button
              type="button"
              className="xa-act"
              disabled={!s.q1 && !s.q0}
              onClick={() => lay(1)}
              data-lab-go="lay-plus"
            >
              <Tex>{`+(${linTex(s.q1, s.q0)})`}</Tex>
            </button>
            <button
              type="button"
              className="xa-act xa-act--neg"
              disabled={!s.q1 && !s.q0}
              onClick={() => lay(-1)}
              data-lab-go="lay-minus"
            >
              <Tex>{`-(${linTex(s.q1, s.q0)})`}</Tex>
            </button>
          </div>
        </Panel>
      </>
    ),
    minus: (
      <>
        {sitPanel}
        {words(minusWords(mp, msNow), 'Ce que fait le facteur')}
      </>
    ),
    rect: (
      <>
        {sitPanel}
        <Panel title="Les aires" className="xa-areas" data-lab-areas>
          {rectCells(rs).map((o, i) => (
            <p key={`${o.c}${o.r}`} className={i < rfNow ? 'is-in' : ''}>
              <Tex>{i < rfNow ? `${o.prod} = ${o.tex}` : `${o.prod} = \\;?`}</Tex>
            </p>
          ))}
          <p className={`xa-areas__sum${rfNow >= rLast ? ' is-in' : ''}`}>
            <MathText>
              {rfNow >= rLast ? `En tout${NB}: $${rectReduced(rs)}$.` : `En tout${NB}: les aires s’ajoutent.`}
            </MathText>
          </p>
        </Panel>
      </>
    ),
    test: (
      <>
        {words(
          [...testWords(forms, s.tx, s.trap === 'on'), ...(s.trap === 'on' ? [trapWords(s.tsrc, s.rs)] : [])],
          'Ce que tu vois',
        )}
        <Panel title="Un essai, une preuve ?" className="xa-proof">
          <p>
            Un essai où les deux colonnes donnent le même nombre ne prouve rien pour tous les nombres. Un seul essai où
            elles diffèrent suffit à montrer que deux expressions ne sont pas égales.
          </p>
        </Panel>
      </>
    ),
    mental: (
      <>
        {sitPanel}
        <Panel title="Les produits" className="xa-areas" data-lab-products>
          {mentalCells(mn).map((o, i) => (
            <p key={`${o.c}${o.r}`} className={i < mfNow ? 'is-in' : ''}>
              <Tex>{`${frTex(o.a)} \\times ${o.b < 0 ? `(${frTex(o.b)})` : frTex(o.b)} = ${i < mfNow ? frTex(o.value) : '\\;?'}`}</Tex>
            </p>
          ))}
        </Panel>
      </>
    ),
  }[s.view];

  const ghost =
    drag?.live && typeof document !== 'undefined'
      ? createPortal(
          <div
            className={`xa-ghost xa-slab xa-slab--${dragged?.k ?? 'unit'}${dragged?.neg ? ' is-neg' : ''}`}
            style={{ left: drag.px, top: drag.py }}
          >
            <Tex>{slabTex(dragged ?? { k: 'unit', neg: false })}</Tex>
          </div>,
          document.body,
        )
      : null;

  const stage = { table: 0, minus: msNow, rect: rfNow, test: 0, mental: mfNow }[s.view];
  const items = SITUATIONS.map((x) => ({ id: x.id, icon: x.icon, name: x.name, line: x.line }));
  return (
    <Atelier
      id="expand-atelier"
      formula={formula}
      situations={<Situations items={items} on={sitId} onPick={pick} />}
      side={side}
      data={{
        'data-lab-view': s.view,
        'data-lab-situation': sitId,
        'data-lab-stage': String(stage),
        'data-lab-run': run ? run.key : 'idle',
        'data-lab-slabs': reduce(slabs).join(','),
        'data-lab-count': slabs.length,
        'data-lab-pairs': pairs.length,
        'data-lab-minus': [mp.p1, mp.p0, mp.k, mp.b1, mp.b0].join(','),
        'data-lab-minus-coef': minusCoef(mp).join(','),
        'data-lab-sides': [rs.a, rs.b, rs.c, rs.d].join(','),
        'data-lab-x': String(s.rx),
        'data-lab-tx': String(s.tx),
        'data-lab-src': s.tsrc,
        'data-lab-trap': s.trap,
        'data-lab-values': values.join(','),
        'data-lab-mental': `${mn.m}x${mn.n}:${mn.mode}`,
        'data-lab-drag-state': drag?.live ? drag.src : 'none',
      }}
    >
      <div className="xa-stage">
        <div className="xa-tabs">
          <Tabs items={VIEWS} on={s.view} onPick={setView} />
        </div>
        <div className="xa-view" data-lab-view-on={s.view}>
          {s.view === 'table' ? tableView() : null}
          {s.view === 'minus' ? minusView() : null}
          {s.view === 'rect' ? rectView() : null}
          {s.view === 'test' ? testView() : null}
          {s.view === 'mental' ? mentalView() : null}
        </div>
      </div>
      {ghost}
    </Atelier>
  );
}
