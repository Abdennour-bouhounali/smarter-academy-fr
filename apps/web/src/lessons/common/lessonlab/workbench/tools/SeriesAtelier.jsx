/**
 * « L’ATELIER DES SÉRIES » — the workbench's tool of the 3e lesson on the range of a series (`tools.js`, id
 * `series-atelier`). ONE series of a real situation (or his own, « À moi ») seen in three linked views at once:
 *   the raw values      he TYPES a value (click, write, Entrée), adds one, takes one away — or a table of counts;
 *   the chart           one bar per value, each DRAGGED up or down (↑ ↓ too); a table is a bar chart of counts;
 *   the ordered line    the same values, sliding into order as he changes them, ranked 1, 2, 3…
 * and the indicators drawn live on them — the tab chooses which: the range (a bracket from min to max along the
 * axis, min and max lit), the mean (a line; what goes above it fills what is missing below; « Tout au même niveau »
 * levels the bars), the median (the middle value lit — for an even count the two middle ones and halfway), or the three.
 * Modes: « Une série », « Comparer » (two series on the SAME axes, the indicators side by side, the more regular one
 * named), « Mystère » (five values to find from their indicators: the world checks HIS series, never shows one).
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. Every gesture is heard through
 * the bench (`../benchSounds.js`): bars are `data-lab-drag`, the root's `data-lab-stage` rings a levelling and a riddle
 * found. The mathematics and the words: `../seriesAtelier.js`. Pictures of the wall: `./seriesPictures.jsx`.
 */
import { useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { Atelier, Chips, Go, Panel, Situations, Tabs, Tex, typedNumber } from './labKit';
import { PICTURES } from './seriesPictures';
import {
  HEAD_TEX,
  KEY_NAME,
  MAX_VALUES,
  MIN_VALUES,
  MYSTERY,
  MYSTERY_N,
  SITUATIONS,
  axisOf,
  calcTex,
  checkWords,
  compareOf,
  compareWords,
  expand,
  formulaTex,
  frameOf,
  indicatorsOf,
  labelOf,
  meaningOf,
  mysteryChecks,
  numTex,
  numText,
  situationOf,
  snapValue,
} from '../seriesAtelier';
import './seriesAtelier.css';

const MODES = [
  { id: 'one', label: 'Une série' },
  { id: 'compare', label: 'Comparer' },
  { id: 'mystery', label: 'Mystère' },
];
const FOCI = [
  { id: 'range', label: 'Étendue' },
  { id: 'mean', label: 'Moyenne' },
  { id: 'median', label: 'Médiane' },
  { id: 'all', label: 'Les trois' },
];
const COLOR = { range: '#e0763a', mean: '#3b6fd4', median: '#2fae6b' };
const NB = '\u00a0';
const NNB = '\u202f';
let uid = 0;
const newId = (p) => `${p}n${(uid += 1)}`;
const itemsOf = (values, p) => values.map((v, i) => ({ id: `${p}${i}`, v }));
const seriesState = (sit) =>
  sit.table
    ? { counts: [...sit.counts], countsB: [...sit.rival.counts] }
    : { a: itemsOf(sit.values, 'a'), b: itemsOf(sit.rival.values, 'b') };
const riddleItems = (r) => itemsOf(Array(MYSTERY_N).fill(r.start), `m${r.id}`);
const TEMPS = situationOf('temps');
// the atelier opens ALIVE: a week of temperatures, its bars growing, its values sliding into order, the range drawn
const START = {
  sit: 'temps',
  mode: 'one',
  focus: 'range',
  level: false,
  myst: 0,
  ...seriesState(TEMPS),
  counts: [],
  countsB: [],
  m: riddleItems(MYSTERY[0]),
};
const colorTex = (k, t) => `\\textcolor{${COLOR[k]}}{${t}}`;
/** « étendue = 9 », « moyenne ≈ 42,43 », « médiane = 14 » — one indicator, named, with its value. */
const shortTex = (k, ind) => {
  if (k === 'range') return `\\text{étendue} = ${numTex(ind.range)}`;
  if (k === 'mean') return `\\text{moyenne} ${ind.mean.finite ? '=' : '\\approx'} ${numTex(ind.mean.value, 2)}`;
  return `\\text{médiane} = ${numTex(ind.median.value)}`;
};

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

/** The middle items of a ranged list (one, or two for an even count). */
const middleIds = (ranked) => {
  const n = ranked.length;
  if (!n) return [];
  return n % 2 ? [ranked[(n - 1) / 2].id] : [ranked[n / 2 - 1].id, ranked[n / 2].id];
};
const rankedOf = (items) => items.map((it, i) => ({ ...it, at: i })).sort((x, y) => x.v - y.v || x.at - y.at);

// ───────────────────────── a value he types ─────────────────────────

function ValueCell({ label, value, show, onSet, onRemove, hot, setHot, id, cls = '' }) {
  const [draft, setDraft] = useState(null);
  const commit = () => {
    const t = typedNumber(draft);
    setDraft(null);
    if (t !== null && t !== value) onSet(t);
  };
  return (
    <div
      className={`sr-cell ${cls}${hot === id ? ' is-hot' : ''}`}
      onPointerEnter={() => setHot(id)}
      onPointerLeave={() => setHot(null)}
    >
      <span className="sr-cell__lab">{label}</span>
      <output
        className="sr-cell__val"
        data-lab-typable=""
        data-lab-value={`cell:${id}`}
        title="Clique pour taper la valeur"
        onClick={draft === null ? () => setDraft('') : undefined}
        tabIndex={0}
        onKeyDown={(e) => {
          if (draft === null && /^[\d-]$/.test(e.key)) {
            setDraft(e.key);
            e.preventDefault();
          }
        }}
      >
        {draft === null ? (
          show
        ) : (
          <input
            autoFocus
            inputMode="decimal"
            aria-label="Tape la valeur"
            data-lab-type={`cell:${id}`}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') commit();
              else if (e.key === 'Escape') setDraft(null);
              e.stopPropagation();
            }}
          />
        )}
      </output>
      {onRemove ? (
        <button type="button" className="sr-cell__x" onClick={onRemove} data-lab-go="clear" aria-label="Enlever">
          ×
        </button>
      ) : null}
    </div>
  );
}

/** The raw values of a series, in the order they came: typed, added, taken away. */
function RawRow({ S, sit, fixed, hot, setHot, onSet, onAdd, onRemove }) {
  return (
    <div className={`sr-raw ${S.cls}`} data-lab-raw={S.key}>
      <span className="sr-raw__who">{S.name}</span>
      <div className="sr-raw__cells">
        {S.items.map((it, i) => (
          <ValueCell
            key={it.id}
            id={it.id}
            label={labelOf(sit, i)}
            value={it.v}
            show={numText(it.v)}
            hot={hot}
            setHot={setHot}
            onSet={(v) => onSet(S.key, it.id, v)}
            onRemove={!fixed && S.items.length > MIN_VALUES ? () => onRemove(S.key, it.id) : null}
          />
        ))}
        {!fixed && S.items.length < MAX_VALUES ? (
          <button type="button" className="sr-raw__add" onClick={() => onAdd(S.key)} data-lab-go={`add-${S.key}`}>
            + une valeur
          </button>
        ) : null}
      </div>
      {sit.unit ? <span className="sr-raw__unit">{sit.unit}</span> : null}
    </div>
  );
}

/** A table of counts: the values on top, one row of counts per series, the total. */
function CountTable({ sit, series, hot, setHot, onCount }) {
  return (
    <table className="sr-table" data-lab-table>
      <tbody>
        <tr>
          <th>{sit.head}</th>
          {sit.xs.map((x) => (
            <td key={x} className="sr-table__x">
              {numText(x)}
            </td>
          ))}
          <td className="sr-table__tot">Total</td>
        </tr>
        {series.map((S) => (
          <tr key={S.key} className={S.cls}>
            <th>
              Effectif <small>{S.name}</small>
            </th>
            {sit.xs.map((x, i) => (
              <td key={x}>
                <ValueCell
                  id={`${S.key}c${i}`}
                  value={S.counts[i]}
                  show={numText(S.counts[i])}
                  hot={hot}
                  setHot={setHot}
                  onSet={(v) => onCount(S.key, i, v)}
                  cls="sr-cell--count"
                />
              </td>
            ))}
            <td className="sr-table__tot">
              <b>{S.ind.n}</b>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ───────────────────────── the chart of a raw series ─────────────────────────

function BarChart({ series, frame, focus, level, hot, setHot, sit, onValue, skin }) {
  const box = useRef(null);
  const { w, h } = useSize(box, { w: 560, h: 280 });
  const L = 46;
  const R = 8;
  const T = series.length > 1 ? 30 : 16;
  const B = 24;
  const plotH = h - T - B;
  const Y = (v) => T + ((frame.hi - v) / (frame.hi - frame.lo)) * plotH;
  const gw = (w - L - R) / series.length;
  const BRACKET = 62;
  const dragging = useRef(null);
  const valueAt = (clientY) => {
    const r = box.current.getBoundingClientRect();
    const v = frame.hi - ((clientY - r.top - T) / plotH) * (frame.hi - frame.lo);
    return snapValue(v, { step: sit.step, lo: frame.lo, hi: frame.hi });
  };
  const show = (k) => focus === k || focus === 'all';
  return (
    <div className="sr-chart" ref={box} data-lab-chart>
      {frame.ticks.map((t) => (
        <div key={t} className="sr-grid" style={{ top: Y(t), left: L - 4, width: w - L - R + 4 }}>
          <span className="sr-grid__tick">{numText(t)}</span>
        </div>
      ))}
      {frame.lo > 0 ? (
        <span className="sr-break" style={{ left: L - 14, top: Y(frame.lo) - 9 }} title="L’axe ne part pas de 0">
          ≈
        </span>
      ) : null}
      {sit.unit ? (
        <span className="sr-chart__unit" style={{ left: 4, top: 0 }}>
          {sit.unit}
        </span>
      ) : null}
      {series.map((S, g) => {
        const x0 = L + g * gw;
        const inner = gw - BRACKET - 10;
        const n = S.items.length;
        const slot = inner / Math.max(n, 1);
        const bw = Math.max(10, Math.min(46, slot * 0.66));
        const ranked = rankedOf(S.items);
        const mids = middleIds(ranked);
        const ind = S.ind;
        const mean = ind.mean.value;
        const minId = ranked[0]?.id;
        const maxId = ranked[n - 1]?.id;
        const cx = (i) => x0 + 6 + slot * i + slot / 2;
        const bx = x0 + inner + 22;
        return (
          <div key={S.key} className={`sr-group ${S.cls}`}>
            {series.length > 1 ? (
              <span className="sr-group__name" style={{ left: x0 + 6, top: 4 }}>
                {S.name}
              </span>
            ) : null}
            {S.items.map((it, i) => {
              const v = level ? mean : it.v;
              const top = Y(v);
              const base = Y(frame.lo);
              const hue = Math.round(215 - 215 * Math.min(1, Math.max(0, (it.v - frame.lo) / (frame.hi - frame.lo))));
              const cls = [
                'sr-bar',
                skin ? `sr-bar--${skin}` : '',
                show('range') && (it.id === minId || it.id === maxId) ? 'is-end' : '',
                show('median') && mids.includes(it.id) ? 'is-mid' : '',
                hot === it.id ? 'is-hot' : '',
              ].join(' ');
              return (
                <div key={it.id}>
                  {show('mean') && !level ? (
                    it.v > mean ? (
                      <div
                        className="sr-over"
                        style={{ left: cx(i) - bw / 2, width: bw, top: Y(it.v), height: Y(mean) - Y(it.v) }}
                      />
                    ) : (
                      <div
                        className="sr-lack"
                        style={{ left: cx(i) - bw / 2, width: bw, top: Y(mean), height: Y(it.v) - Y(mean) }}
                      />
                    )
                  ) : null}
                  <div
                    className={cls}
                    style={{
                      left: cx(i) - bw / 2,
                      width: bw,
                      top,
                      height: Math.max(2, base - top),
                      '--hue': hue,
                      '--i': i,
                    }}
                    role="slider"
                    tabIndex={0}
                    aria-label={`${labelOf(sit, i)}${NB}: ${numText(it.v)}`}
                    aria-valuenow={it.v}
                    aria-valuemin={frame.lo}
                    aria-valuemax={frame.hi}
                    data-lab-drag={`${S.key}:${it.id}`}
                    data-lab-bar={numText(it.v)}
                    onPointerEnter={() => setHot(it.id)}
                    onPointerLeave={() => !dragging.current && setHot(null)}
                    onPointerDown={(e) => {
                      if (e.button > 0) return;
                      e.preventDefault();
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      dragging.current = it.id;
                      onValue(S.key, it.id, valueAt(e.clientY));
                    }}
                    onPointerMove={(e) => {
                      if (dragging.current !== it.id) return;
                      const v2 = valueAt(e.clientY);
                      if (v2 !== it.v) onValue(S.key, it.id, v2);
                    }}
                    onPointerUp={() => {
                      dragging.current = null;
                    }}
                    onPointerCancel={() => {
                      dragging.current = null;
                    }}
                    onKeyDown={(e) => {
                      const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
                      if (!d) return;
                      e.preventDefault();
                      onValue(
                        S.key,
                        it.id,
                        snapValue(it.v + d * sit.step, { step: sit.step, lo: frame.lo, hi: frame.hi }),
                      );
                    }}
                  >
                    <span className="sr-bar__val">{numText(level ? mean : it.v, level ? 2 : 3)}</span>
                    {skin === 'plant' ? (
                      <span className="sr-bar__cap" aria-hidden="true">
                        🍅
                      </span>
                    ) : null}
                  </div>
                  <span className="sr-bar__lab" style={{ left: cx(i) - slot / 2, width: slot, top: h - B + 4 }}>
                    {labelOf(sit, i)}
                  </span>
                </div>
              );
            })}
            {show('range') && n ? (
              <>
                <div className="sr-guide" style={{ top: Y(ind.max), left: x0 + 6, width: bx - x0 - 6 }} />
                <div className="sr-guide" style={{ top: Y(ind.min), left: x0 + 6, width: bx - x0 - 6 }} />
                <div
                  className="sr-bracket"
                  style={{ left: bx, top: Y(ind.max), height: Math.max(2, Y(ind.min) - Y(ind.max)) }}
                  data-lab-bracket={numText(ind.range)}
                >
                  <span className="sr-bracket__tag" style={{ top: Math.max(0, (Y(ind.min) - Y(ind.max)) / 2 - 22) }}>
                    <small>étendue</small>
                    <b>{numText(ind.range)}</b>
                  </span>
                </div>
              </>
            ) : null}
            {show('median') && n ? (
              <div
                className="sr-line sr-line--median"
                style={{ top: Y(ind.median.value), left: x0 + 2, width: inner + 10 }}
              >
                <span className="sr-line__tag">
                  <Tex>{`\\text{médiane} = ${numTex(ind.median.value)}`}</Tex>
                </span>
              </div>
            ) : null}
            {show('mean') && n ? (
              <div className="sr-line sr-line--mean" style={{ top: Y(mean), left: x0 + 2, width: inner + 10 }}>
                <span className="sr-line__tag sr-line__tag--left">
                  <Tex>{`\\text{moyenne} ${ind.mean.finite ? '=' : '\\approx'} ${numTex(mean, 2)}`}</Tex>
                </span>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

// ───────────────────────── the chart of a table (a bar chart of counts) ─────────────────────────

function CountChart({ series, sit, focus, hot, setHot, onCount }) {
  const box = useRef(null);
  const { w, h } = useSize(box, { w: 560, h: 280 });
  const cmax = Math.max(sit.cmax, ...series.flatMap((S) => S.counts));
  const ax = axisOf(0, cmax);
  const L = 46;
  const R = 16;
  const T = 26;
  const B = 30 + 26 * series.length;
  const plotH = h - T - B;
  const lo = sit.xs[0] - 0.5;
  const hi = sit.xs[sit.xs.length - 1] + 0.5;
  const X = (x) => L + ((x - lo) / (hi - lo)) * (w - L - R);
  const Y = (c) => T + ((ax.hi - c) / ax.hi) * plotH;
  const bw = Math.min(40, ((w - L - R) / sit.xs.length) * 0.3);
  const show = (k) => focus === k || focus === 'all';
  const dragging = useRef(null);
  const countAt = (clientY) => {
    const r = box.current.getBoundingClientRect();
    return Math.max(0, Math.min(ax.hi, Math.round(ax.hi - ((clientY - r.top - T) / plotH) * ax.hi)));
  };
  const off = (g) => (series.length > 1 ? (g === 0 ? -bw / 2 - 2 : bw / 2 + 2) : 0);
  return (
    <div className="sr-chart" ref={box} data-lab-chart>
      {ax.ticks.map((t) => (
        <div key={t} className="sr-grid" style={{ top: Y(t), left: L - 4, width: w - L - R + 4 }}>
          <span className="sr-grid__tick">{numText(t)}</span>
        </div>
      ))}
      <span className="sr-chart__unit" style={{ left: 4, top: 0 }}>
        effectif
      </span>
      {sit.xs.map((x) => (
        <span key={x} className="sr-bar__lab sr-bar__lab--x" style={{ left: X(x) - 30, width: 60, top: h - B + 4 }}>
          {numText(x)}
        </span>
      ))}
      <span className="sr-chart__xname" style={{ right: R, top: h - B + 4 }}>
        {sit.head}
      </span>
      {series.map((S, g) =>
        sit.xs.map((x, i) => {
          const id = `${S.key}c${i}`;
          const top = Y(S.counts[i]);
          return (
            <div
              key={id}
              className={`sr-bar sr-baton ${S.cls}${hot === id ? ' is-hot' : ''}${show('range') && (x === S.ind.min || x === S.ind.max) && S.counts[i] ? ' is-end' : ''}`}
              style={{ left: X(x) + off(g) - bw / 2, width: bw, top, height: Math.max(2, Y(0) - top), '--i': i }}
              role="slider"
              tabIndex={0}
              aria-label={`${numText(x)}${NB}: ${S.counts[i]}`}
              aria-valuenow={S.counts[i]}
              data-lab-drag={`${S.key}:c${i}`}
              onPointerEnter={() => setHot(id)}
              onPointerLeave={() => !dragging.current && setHot(null)}
              onPointerDown={(e) => {
                if (e.button > 0) return;
                e.preventDefault();
                e.currentTarget.setPointerCapture?.(e.pointerId);
                dragging.current = id;
                onCount(S.key, i, countAt(e.clientY));
              }}
              onPointerMove={(e) => {
                if (dragging.current !== id) return;
                const c = countAt(e.clientY);
                if (c !== S.counts[i]) onCount(S.key, i, c);
              }}
              onPointerUp={() => {
                dragging.current = null;
              }}
              onKeyDown={(e) => {
                const d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
                if (!d) return;
                e.preventDefault();
                onCount(S.key, i, Math.max(0, Math.min(ax.hi, S.counts[i] + d)));
              }}
            >
              <span className="sr-bar__val">{S.counts[i]}</span>
            </div>
          );
        }),
      )}
      {series.map((S, g) => {
        const ind = S.ind;
        if (!ind.n) return null;
        const yb = h - B + 26 + 26 * g;
        return (
          <div key={`i${S.key}`} className={`sr-group ${S.cls}`}>
            {show('range') ? (
              <div
                className="sr-hbracket"
                style={{ left: X(ind.min), width: Math.max(2, X(ind.max) - X(ind.min)), top: yb }}
                data-lab-bracket={numText(ind.range)}
              >
                <span className="sr-hbracket__tag">
                  <Tex>{`${series.length > 1 ? `\\text{${S.name}}\\ ` : ''}\\text{étendue} = ${numTex(ind.range)}`}</Tex>
                </span>
              </div>
            ) : null}
            {show('mean') ? (
              <div
                className="sr-vline sr-vline--mean"
                style={{ left: X(ind.mean.value), top: T - 6, height: plotH + 6 }}
              >
                <span className="sr-vline__tag" style={{ top: g * 20 - 18 }}>
                  <Tex>{`\\text{moyenne}${series.length > 1 ? `_{\\text{${S.name}}}` : ''} ${ind.mean.finite ? '=' : '\\approx'} ${numTex(ind.mean.value, 2)}`}</Tex>
                </span>
              </div>
            ) : null}
            {show('median') ? (
              <div
                className="sr-vline sr-vline--median"
                style={{ left: X(ind.median.value) + (g ? 3 : -3), top: T + 14, height: plotH - 14 }}
              >
                <span className="sr-vline__tag sr-vline__tag--low" style={{ top: 30 + g * 20 }}>
                  <Tex>{`\\text{médiane}${series.length > 1 ? `_{\\text{${S.name}}}` : ''} = ${numTex(ind.median.value)}`}</Tex>
                </span>
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

// ───────────────────────── the ordered line ─────────────────────────

function OrderedLine({ S, focus, settled, hot, setHot, compact }) {
  const box = useRef(null);
  const { w } = useSize(box, { w: 560, h: 60 });
  const ranked = S.table
    ? S.values.map((v, i) => ({
        id: `${S.key}o${v}:${i - S.values.indexOf(v)}`,
        v,
        at: i,
        cell: `${S.key}c${S.xsIndex[v]}`,
      }))
    : rankedOf(S.items);
  const n = ranked.length;
  const slot = Math.min(66, (w - 96) / Math.max(n, 1));
  const cw = Math.max(16, Math.min(58, slot - 4));
  const x0 = 86 + Math.max(0, (w - 96 - slot * n) / 2);
  const left = (i) => x0 + slot * i + (slot - cw) / 2;
  const show = (k) => focus === k || focus === 'all';
  const m = S.ind.median;
  const mids = n ? m.ranks.map((k) => k - 1) : [];
  const small = cw < 34;
  return (
    <div className={`sr-order ${S.cls}${compact ? ' is-compact' : ''}`} ref={box} data-lab-order={S.key}>
      <span className="sr-order__cap">
        <b>Rangée</b>
        <small>de la plus petite à la plus grande</small>
      </span>
      {ranked.map((it, r) => {
        const place = settled || S.table ? r : it.at;
        const end = show('range') && (r === 0 || r === n - 1);
        const mid = show('median') && mids.includes(r);
        const key = it.cell ?? it.id;
        return (
          <div
            key={it.id}
            className={`sr-chip${end ? ' is-end' : ''}${mid ? ' is-mid' : ''}${hot === key ? ' is-hot' : ''}${small ? ' is-small' : ''}`}
            style={{ left: left(place), width: cw, '--d': `${r * 18}ms` }}
            onPointerEnter={() => setHot(key)}
            onPointerLeave={() => setHot(null)}
            data-lab-chip-value={numText(it.v)}
          >
            {!small || r === 0 || r === n - 1 || mids.includes(r) ? (
              <span className="sr-chip__rank">{r + 1}</span>
            ) : null}
            <b>{numText(it.v)}</b>
          </div>
        );
      })}
      {show('median') && n ? (
        m.odd ? (
          <span className="sr-order__med" style={{ left: left(mids[0]) + cw / 2 }}>
            ▲ milieu
          </span>
        ) : (
          <span
            className="sr-order__med sr-order__med--two"
            style={{ left: left(mids[0]) + cw / 2, width: left(mids[1]) - left(mids[0]) }}
          >
            <i />
            <Tex>{`\\frac{${numTex(m.lo)} + ${numTex(m.hi)}}{2} = ${numTex(m.value)}`}</Tex>
          </span>
        )
      ) : null}
      {show('range') && n > 1 && !show('median') ? (
        <span className="sr-order__span" style={{ left: left(0) + cw / 2, width: left(n - 1) - left(0) }}>
          <i />
          <Tex>{`${numTex(S.ind.max)} - ${numTex(S.ind.min)} = ${numTex(S.ind.range)}`}</Tex>
        </span>
      ) : null}
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function SeriesAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const mystery = s.mode === 'mystery';
  const compare = s.mode === 'compare';
  const riddle = MYSTERY[s.myst % MYSTERY.length];
  const sit = mystery ? situationOf(riddle.ctx) : situationOf(s.sit);
  const table = !mystery && !!sit.table;
  const [hot, setHot] = useState(null);
  const [settled, setSettled] = useState(false);
  const [stage, setStage] = useState('idle');
  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));
  const upd = (fn) => setState((w) => fn({ ...START, ...(w ?? {}) }));

  // the values slide into order whenever a new series is laid on the table (and on arrival)
  const beat = `${s.sit}|${s.mode}|${s.myst}`;
  useEffect(() => {
    setSettled(false);
    const t = setTimeout(() => setSettled(true), 700);
    return () => clearTimeout(t);
  }, [beat]);

  // —— the series on the table ——
  const xsIndex = table ? Object.fromEntries(sit.xs.map((x, i) => [x, i])) : {};
  const rawSeries = (key, items, name, cls) => {
    const values = items.map((it) => it.v);
    return { key, items, values, ind: indicatorsOf(values), name, cls };
  };
  const tableSeries = (key, counts, name, cls) => {
    const values = expand(sit.xs, counts);
    return { key, table: true, counts, values, xsIndex, ind: indicatorsOf(values), name, cls };
  };
  let series;
  if (mystery) series = [rawSeries('m', s.m, 'Ta série', 'is-a')];
  else if (table) {
    const counts = s.counts.length === sit.xs.length ? s.counts : sit.counts;
    const countsB = s.countsB.length === sit.xs.length ? s.countsB : sit.rival.counts;
    series = [tableSeries('a', counts, sit.who, 'is-a')];
    if (compare) series.push(tableSeries('b', countsB, sit.rival.who, 'is-b'));
  } else {
    series = [rawSeries('a', s.a, sit.who, 'is-a')];
    if (compare) series.push(rawSeries('b', s.b, sit.rival.who, 'is-b'));
  }
  const A = series[0];
  const ind = A.ind;
  const frame = frameOf(
    sit,
    series.flatMap((S) => S.values),
  );
  const listKey = (k) => (k === 'm' ? 'm' : k === 'b' ? 'b' : 'a');

  // —— his gestures ——
  const setValue = (k, id, v) =>
    upd((w) => ({ ...w, level: false, [listKey(k)]: w[listKey(k)].map((it) => (it.id === id ? { ...it, v } : it)) }));
  const typeValue = (k, id, t) => setValue(k, id, snapValue(t, { step: sit.step, lo: sit.lo, hi: sit.max ?? sit.hi }));
  const addValue = (k) =>
    upd((w) => {
      const list = w[listKey(k)];
      if (list.length >= MAX_VALUES) return w;
      const v = list.length ? list[list.length - 1].v : sit.values[0];
      return { ...w, level: false, [listKey(k)]: [...list, { id: newId(k), v }] };
    });
  const removeValue = (k, id) =>
    upd((w) => {
      const list = w[listKey(k)];
      if (list.length <= MIN_VALUES) return w;
      return { ...w, level: false, [listKey(k)]: list.filter((it) => it.id !== id) };
    });
  const setCount = (k, i, c) =>
    upd((w) => {
      const key = k === 'b' ? 'countsB' : 'counts';
      const base = w[key].length === sit.xs.length ? w[key] : k === 'b' ? sit.rival.counts : sit.counts;
      const next = [...base];
      next[i] = Math.max(0, Math.min(40, Math.round(c)));
      return { ...w, [key]: next };
    });
  const pick = (id) => {
    const n = situationOf(id);
    put({ sit: id, ...seriesState(n), level: false, mode: mystery ? 'one' : s.mode });
  };
  const setMode = (mode) => {
    if (mode === s.mode) return;
    put({ mode, level: false, ...(mode === 'mystery' ? { m: riddleItems(riddle) } : {}) });
  };
  const nextRiddle = () => {
    const k = (s.myst + 1) % MYSTERY.length;
    put({ myst: k, m: riddleItems(MYSTERY[k]) });
  };
  const ring = (patch) => {
    setStage('run');
    put(patch);
    setTimeout(() => setStage('idle'), 800);
  };

  // —— the riddle ——
  const checks = mystery ? mysteryChecks(A.values, riddle) : [];
  const found = mystery && checks.every((c) => c.ok);
  const cmp = compare ? compareOf(series[0].values, series[1].values) : null;

  // —— the formula line ——
  let formula;
  if (mystery) {
    formula = (
      <span className="sr-formula sr-formula--riddle">
        <em>
          {MYSTERY_N}
          {NB}valeurs
        </em>
        {checks.map((c) => (
          <span key={c.key} className={`sr-target${c.ok ? ' is-ok' : ''}`} data-lab-target={`${c.key}:${c.ok}`}>
            <Tex>{`\\text{${KEY_NAME[c.key]}} = ${numTex(c.target)}`}</Tex>
            <i aria-hidden="true">{c.ok ? '✓' : '?'}</i>
          </span>
        ))}
      </span>
    );
  } else if (compare) {
    const keys = s.focus === 'all' ? ['range', 'mean', 'median'] : [s.focus];
    formula = (
      <span className={`sr-formula sr-formula--two${keys.length > 1 ? ' is-small' : ''}`}>
        {keys.length === 1 ? <Tex>{HEAD_TEX[s.focus]}</Tex> : null}
        {series.map((S) => (
          <span key={S.key} className={`sr-formula__who ${S.cls}`}>
            <b>{S.name}</b>
            <Tex>
              {keys.map((k) => colorTex(k, keys.length > 1 ? shortTex(k, S.ind) : calcTex(k, S.ind))).join('\\quad ')}
            </Tex>
          </span>
        ))}
      </span>
    );
  } else if (s.focus === 'all') {
    formula = (
      <span className="sr-formula">
        <Tex>
          {[
            colorTex('range', shortTex('range', ind)),
            colorTex('mean', shortTex('mean', ind)),
            colorTex('median', shortTex('median', ind)),
          ].join('\\qquad ')}
        </Tex>
      </span>
    );
  } else {
    formula = (
      <span className="sr-formula">
        <Tex>{formulaTex(s.focus, ind, sit)}</Tex>
      </span>
    );
  }

  // —— the side ——
  const unitOf = (v, d = 3) => `${numText(v, d)}${sit.unit ? `${NB}${sit.unit}` : ''}`;
  const rows = [
    { k: 'range', v: unitOf(ind.range) },
    { k: 'mean', v: `${ind.mean.finite ? '' : '≈ '}${unitOf(ind.mean.value, 2)}` },
    { k: 'median', v: unitOf(ind.median.value) },
  ];
  const side = (
    <>
      <div className="sr-modes">
        <Chips name="mode" items={MODES} on={s.mode} onPick={setMode} />
      </div>
      {mystery ? (
        <Panel title="L’énigme" className="sr-riddle" data-lab-riddle={riddle.id}>
          <p className="sr-riddle__line">
            <b>{riddle.line}</b>
            {NB}: trouve une série de {MYSTERY_N}
            {NB}valeurs qui a exactement ces indicateurs.
          </p>
          <ul className="sr-checks">
            {checks.map((c) => (
              <li key={c.key} className={c.ok ? 'is-ok' : ''} style={{ '--c': COLOR[c.key] }}>
                <i aria-hidden="true">{c.ok ? '✓' : c.dir === 'up' ? '↑' : '↓'}</i>
                <MathText>{checkWords(c, sit)}</MathText>
              </li>
            ))}
          </ul>
          <Go quiet onClick={nextRiddle} data-lab-go="next-riddle">
            Une autre énigme
          </Go>
        </Panel>
      ) : compare ? (
        <Panel title="Côte à côte" className="sr-side2" data-lab-compare>
          <table className="sr-vs">
            <thead>
              <tr>
                <th />
                {series.map((S) => (
                  <th key={S.key} className={S.cls}>
                    {S.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {['range', 'mean', 'median'].map((k) => (
                <tr key={k} className={s.focus === k ? 'is-on' : ''}>
                  <th style={{ color: COLOR[k] }}>{KEY_NAME[k]}</th>
                  {series.map((S) => {
                    const v = k === 'range' ? S.ind.range : k === 'mean' ? S.ind.mean.value : S.ind.median.value;
                    const best = k === 'range' && cmp.regular === (S.key === 'a' ? 'a' : 'b');
                    return (
                      <td key={S.key} className={best ? 'is-best' : ''}>
                        {k === 'mean' && !S.ind.mean.finite ? '≈ ' : ''}
                        {numText(v, 2)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {compareWords(cmp, sit, series[0].name, series[1].name).map((t) => (
            <p key={t} className="sr-say">
              <MathText>{t}</MathText>
            </p>
          ))}
        </Panel>
      ) : (
        <>
          <Panel title="Les trois indicateurs" className="sr-inds">
            {rows.map((r) => (
              <button
                key={r.k}
                type="button"
                className={`sr-ind${s.focus === r.k ? ' is-on' : ''}`}
                style={{ '--c': COLOR[r.k] }}
                onClick={() => put({ focus: r.k })}
                data-lab-ind={r.k}
              >
                <i aria-hidden="true" />
                <span>{KEY_NAME[r.k]}</span>
                <b>{r.v}</b>
              </button>
            ))}
          </Panel>
          <Panel title="Dans la vraie vie" className="sr-meaning">
            <p className="sr-say">
              <MathText>{meaningOf(s.focus, ind, sit)}</MathText>
            </p>
          </Panel>
        </>
      )}
    </>
  );

  const items = SITUATIONS.map((x) => ({
    id: x.id,
    icon: PICTURES[x.id] ?? x.icon,
    name: x.name,
    line: x.line,
  }));
  const canLevel = !table && (s.focus === 'mean' || s.focus === 'all');

  return (
    <Atelier
      id="series-atelier"
      formula={formula}
      situations={<Situations items={items} on={mystery ? null : s.sit} onPick={pick} />}
      side={side}
      data={{
        'data-lab-sit': s.sit,
        'data-lab-mode': s.mode,
        'data-lab-focus': s.focus,
        'data-lab-n': ind.n,
        'data-lab-values': A.values.map((v) => numText(v)).join(';'),
        'data-lab-range': String(ind.range),
        'data-lab-mean': String(Math.round(ind.mean.value * 100) / 100),
        'data-lab-median': String(ind.median.value),
        'data-lab-level': s.level ? '1' : '0',
        'data-lab-regular': cmp ? cmp.regular : undefined,
        'data-lab-solved': mystery ? String(found) : undefined,
        'data-lab-stage': found ? 'solved' : stage,
      }}
    >
      <div className="sr-top">
        <Tabs
          items={FOCI}
          on={s.focus}
          onPick={(f) => put({ focus: f, level: s.level && (f === 'mean' || f === 'all') })}
        />
        {canLevel ? (
          <Go
            quiet
            onClick={() => ring({ level: !s.level })}
            data-lab-go={s.level ? 'back-level' : 'level'}
            className={`lk-go lk-go--quiet sr-level${s.level ? ' is-on' : ''}`}
          >
            {s.level ? '↩ Remettre les valeurs' : '⚖ Tout au même niveau'}
          </Go>
        ) : null}
        {found ? (
          <span className="sr-found" data-lab-found>
            Trouvé{NNB}! Ta série a les trois indicateurs demandés.
          </span>
        ) : null}
      </div>
      {table ? (
        <CountTable sit={sit} series={series} hot={hot} setHot={setHot} onCount={setCount} />
      ) : (
        series.map((S) => (
          <RawRow
            key={S.key}
            S={S}
            sit={sit}
            fixed={mystery}
            hot={hot}
            setHot={setHot}
            onSet={typeValue}
            onAdd={addValue}
            onRemove={removeValue}
          />
        ))
      )}
      {table ? (
        <CountChart series={series} sit={sit} focus={s.focus} hot={hot} setHot={setHot} onCount={setCount} />
      ) : (
        <BarChart
          key={beat}
          series={series}
          frame={frame}
          focus={s.focus}
          level={s.level}
          hot={hot}
          setHot={setHot}
          sit={sit}
          onValue={setValue}
          skin={mystery ? null : sit.skin}
        />
      )}
      {series.map((S) => (
        <OrderedLine
          key={S.key}
          S={S}
          focus={s.focus}
          settled={settled}
          hot={hot}
          setHot={setHot}
          compact={series.length > 1 || table}
        />
      ))}
    </Atelier>
  );
}
