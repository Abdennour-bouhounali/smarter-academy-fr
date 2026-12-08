/**
 * « LE STUDIO DES COURBES » — the workbench's tool of its lesson (`tools.js`) (3e, « La notion de fonction », id
 * `curve-wall`). A wall of real curves of a 14-year-old's week (his phone, a hike, a free throw, the skatepark, a day in
 * May, the bike to school, the tide, a taxi, a download, the bath, a run) and « À moi », where he draws his own; on the
 * large graph he drags a CURSOR (the image, its dotted path x → curve → axis), a LEVEL line (EVERY antecedent, counted),
 * reads the stretches above the line, the highest and lowest, where it rises and falls, compares two curves, links the
 * table and the curve, and sweeps four shapes with a vertical (« Une seule image »). Nothing asked, judged or kept.
 * The mathematics and the words: `../curveStudio.js`. `state` = his settings, kept by the workbench while the lab is open.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { Atelier, Chips, Go, Panel, Situations, Tabs, Tex } from './labKit';
import {
  OWN_PRESETS,
  OWN_X,
  SHAPES,
  SITUATIONS,
  grad,
  imageAt,
  imageVocab,
  num,
  pick,
  settle,
  snap,
  stepOf,
  studioOf,
} from '../curveStudio';
import './curveStudio.css';

const G = { w: 560, h: 440, ox: 62, top: 30, pw: 462, ph: 360 };
const OY = G.top + G.ph;
/** A board of « Une seule image »: 10 × 10 units, the same scale on both axes (a circle stays round). */
const SW = { size: 160, pad: 8, k: 14.4 };
const pct = (v, of) => `${(v / of) * 100}%`;
const KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
const isSpan = (h) => h.from !== undefined;
const TABS = [
  { id: 'read', label: 'Lire' },
  { id: 'zone', label: 'Au-dessus ?' },
  { id: 'own', label: 'Dessiner' },
  { id: 'sweep', label: 'Une seule image' },
];
const Say = ({ children, className = '' }) =>
  children ? (
    <p className={`cs-say ${className}`}>
      <MathText>{children}</MathText>
    </p>
  ) : null;

/** Where the pointer is, in the coordinates of an SVG. */
function svgPoint(el, e) {
  const m = el?.getScreenCTM?.();
  if (!m) return null;
  const pt = el.createSVGPoint();
  pt.x = e.clientX;
  pt.y = e.clientY;
  return pt.matrixTransform(m.inverse());
}
/** The path of f between a and b, drawn by the map (px, py). */
function pathOf(f, a, b, px, py, n = 180) {
  if (b - a < 1e-9) return '';
  return Array.from({ length: n + 1 }, (_, i) => {
    const x = a + ((b - a) * i) / n;
    return `${i ? 'L' : 'M'}${px(x).toFixed(1)} ${py(f(x)).toFixed(1)}`;
  }).join('');
}

// ───────────────────────── the little pictures of the wall ─────────────────────────

const ICON = {
  mine: (
    <>
      <path d="M4 24c4-12 8-14 12-6s8 6 12-8" className="ic-x" />
      <path d="M20 26l8-8 3 3-8 8h-3z" className="ic-gold" />
    </>
  ),
  battery: (
    <>
      <rect x="9" y="3" width="14" height="26" rx="3" className="ic-line" />
      <rect x="12" y="14" width="8" height="12" rx="1" className="ic-ok" />
      <path d="M14 9h4" className="ic-line" />
    </>
  ),
  hike: (
    <>
      <circle cx="24" cy="8" r="4" className="ic-gold" />
      <path d="M2 28l10-16 6 9 4-5 8 12z" className="ic-x" />
    </>
  ),
  basket: (
    <>
      <path d="M18 6h12M20 6l2 7h4l2-7" className="ic-line" />
      <circle cx="9" cy="20" r="6" className="ic-back" />
      <path d="M3 20h12M9 14v12" className="ic-line" />
    </>
  ),
  skate: (
    <>
      <path d="M2 8c2 18 26 18 28 0" className="ic-x" />
      <path d="M11 19h10" className="ic-gold" />
      <circle cx="13" cy="21.5" r="1.6" className="ic-line" />
      <circle cx="19" cy="21.5" r="1.6" className="ic-line" />
    </>
  ),
  day: (
    <>
      <circle cx="12" cy="12" r="5" className="ic-gold" />
      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" className="ic-line" />
      <rect x="23" y="10" width="4" height="16" rx="2" className="ic-line" />
      <circle cx="25" cy="26" r="3" className="ic-red" />
    </>
  ),
  bike: (
    <>
      <circle cx="8" cy="21" r="6" className="ic-line" />
      <circle cx="24" cy="21" r="6" className="ic-line" />
      <path d="M8 21l6-10h8l2 10M14 11l4 10h-10" className="ic-x" />
    </>
  ),
  tide: (
    <>
      <path d="M5 4v24" className="ic-line" />
      <path d="M2 16c4-3 6 3 10 0s6 3 10 0 6 3 8 1" className="ic-x" />
      <path d="M2 23c4-3 6 3 10 0s6 3 10 0 6 3 8 1" className="ic-teal" />
    </>
  ),
  taxi: (
    <>
      <rect x="12" y="5" width="8" height="4" rx="1" className="ic-gold" />
      <path d="M4 22v-6l4-6h16l4 6v6z" className="ic-gold" />
      <circle cx="10" cy="23" r="3" className="ic-line" />
      <circle cx="22" cy="23" r="3" className="ic-line" />
    </>
  ),
  download: (
    <>
      <path d="M16 3v16M9 12l7 7 7-7" className="ic-x" />
      <path d="M4 22v6h24v-6" className="ic-line" />
    </>
  ),
  bath: (
    <>
      <path d="M3 15h26v5c0 4-3 7-7 7H10c-4 0-7-3-7-7z" className="ic-line" />
      <path d="M5 18h22" className="ic-teal" />
      <path d="M8 15V6a3 3 0 0 1 6 0" className="ic-line" />
    </>
  ),
  heart: (
    <>
      <path d="M16 28C4 20 2 13 6 8s10-2 10 2c0-4 6-7 10-2s2 12-10 20z" className="ic-red" />
      <path d="M5 17h6l2-4 3 8 2-4h9" className="ic-line" />
    </>
  ),
};
const iconOf = (id) => (
  <svg viewBox="0 0 32 32" className="cs-icon" aria-hidden="true">
    {ICON[id]}
  </svg>
);
/** The situation's picture on the formula line, beside a gauge filled to the value under the cursor (it lives). */
function Live({ id, frac }) {
  const k = frac == null ? 0 : Math.max(0, Math.min(1, frac));
  return (
    <span className="cs-live" aria-hidden="true" data-lab-live={frac == null ? '?' : String(Math.round(k * 100))}>
      <svg viewBox="0 0 32 32" className="cs-icon cs-live__icon">
        {ICON[id]}
      </svg>
      <span className="cs-live__gauge">
        <span className="cs-live__fill" style={{ transform: `scaleY(${k})` }} />
      </span>
    </span>
  );
}
const CARDS = SITUATIONS.map((s) => ({ id: s.id, icon: iconOf(s.id), name: s.name, line: s.line }));

// ───────────────────────── the studio ─────────────────────────

export function CurveStudio({ state, setState, play }) {
  const v = studioOf(state);
  const { s, sit, curve, twin } = v;
  const [held, setHeld] = useState(null);
  // the dot that runs along the reading path x → curve → axis (not under « reduce motion »)
  const [moving] = useState(
    () => typeof window !== 'undefined' && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
  );
  const svg = useRef(null);
  const drag = useRef(null);
  const geo = useRef(null);

  const set = useCallback(
    (patch) => setState((w) => settle(typeof patch === 'function' ? patch(settle(w)) : { ...settle(w), ...patch })),
    [setState],
  );
  const { lo: X0, hi: X1 } = sit.x;
  const { lo: Y0, hi: Y1 } = sit.y;
  const PX = (x) => G.ox + ((x - X0) / (X1 - X0)) * G.pw;
  const PY = (y) => OY - ((y - Y0) / (Y1 - Y0)) * G.ph;
  geo.current = {
    x: (px) => X0 + ((px - G.ox) / G.pw) * (X1 - X0),
    y: (py) => Y0 + ((OY - py) / G.ph) * (Y1 - Y0),
  };

  const follow = useCallback(
    (e) => {
      const what = drag.current;
      if (!what) return;
      const el = what.el ?? svg.current;
      const p = svgPoint(el, e);
      if (!p) return;
      if (what.kind === 'sweep') set({ sweep: (p.x - SW.pad) / SW.k });
      else if (what.kind === 'x') set({ x: geo.current.x(p.x) });
      else if (what.kind === 'y') set({ y: geo.current.y(p.y) });
      else
        set((w) => ({
          ...w,
          handle: what.i,
          own: w.own.map((h, i) => (i === what.i ? snap(geo.current.y(p.y), 0, 10, 0.1) : h)),
        }));
    },
    [set],
  );
  const release = useCallback(() => {
    drag.current = null;
    setHeld(null);
  }, []);
  useEffect(() => {
    if (!held) return undefined;
    window.addEventListener('pointermove', follow);
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    return () => {
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('pointerup', release);
      window.removeEventListener('pointercancel', release);
    };
  }, [held, follow, release]);

  const grab = (what) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    drag.current = what;
    setHeld(what.kind === 'handle' ? `handle-${what.i}` : what.kind);
    (what.el ?? svg.current)?.focus?.();
    follow(e);
    play?.('select');
  };
  const grabWall = (e) => {
    const p = svgPoint(svg.current, e);
    if (!p) return;
    if (s.mode === 'own') {
      const i = Math.max(0, Math.min(OWN_X.length - 1, Math.round(geo.current.x(p.x))));
      grab({ kind: 'handle', i })(e);
    } else grab({ kind: Math.abs(p.y - PY(s.y)) < 16 ? 'y' : 'x' })(e);
  };
  const move = (dir, fine = false) => {
    set((w) => stepOf(w, dir, fine));
    play?.('tick');
  };
  const onKey = (e) => {
    if (!KEYS[e.key]) return;
    e.preventDefault();
    move(KEYS[e.key], e.shiftKey);
  };
  const toggleMark = (m) => {
    set((w) => ({ ...w, marks: w.marks.includes(m) ? w.marks.filter((k) => k !== m) : [...w.marks, m] }));
    play?.('ui');
  };
  const choose = (id) => {
    set((w) => pick(w, id));
    play?.('ui');
  };
  const tab = (id) => {
    set((w) => (id === 'own' ? pick(w, 'mine') : { ...w, mode: id }));
    play?.('ui');
  };

  // —— the formula line ——
  const fn = sit.fn;
  const formula =
    s.mode === 'sweep' ? (
      <span className="cs-f">
        <Tex>{`x = ${num(s.sweep)} \\;\\longmapsto\\; \\text{une seule image}`}</Tex>
      </span>
    ) : s.mode === 'own' ? (
      <span className="cs-f">
        <Live id={sit.id} frac={(s.own[s.handle] - Y0) / (Y1 - Y0)} />
        <Tex>{`${fn}(${s.handle}) = ${num(s.own[s.handle])}`}</Tex>
        <span className="cs-f__sep" />
        <Tex>{`\\text{ta courbe passe par ${OWN_X.length} points}`}</Tex>
      </span>
    ) : (
      <span className="cs-f">
        <Live id={sit.id} frac={v.img.known ? (v.img.y - Y0) / (Y1 - Y0) : null} />
        {v.tex.expr && !twin ? (
          <>
            <Tex>{v.tex.expr}</Tex>
            <span className="cs-f__sep" />
          </>
        ) : null}
        <span className="cs-f__x">
          <Tex>{v.tex.image}</Tex>
        </span>
        {v.tex.twin ? (
          <span className="cs-f__twin">
            <Tex>{v.tex.twin}</Tex>
          </span>
        ) : null}
        <span className="cs-f__sep" />
        <span className={s.mode === 'zone' ? 'cs-f__zone' : 'cs-f__level'}>
          <Tex>{s.mode === 'zone' ? v.tex.zone : v.tex.level}</Tex>
        </span>
      </span>
    );

  return (
    <Atelier
      id="curve-wall"
      formula={formula}
      situations={<Situations items={CARDS} on={sit.id} onPick={choose} />}
      side={<Side v={v} set={set} move={move} play={play} toggleMark={toggleMark} />}
      data={{ ...v.attrs, 'data-lab-held': held ?? undefined }}
    >
      <div className="cs-top">
        <Tabs items={TABS} on={s.mode} onPick={tab} />
        {s.mode === 'read' || s.mode === 'zone' ? (
          <button
            type="button"
            className={`cs-toggle cs-toggle--twin${twin ? ' is-on' : ''}`}
            aria-pressed={!!twin}
            onClick={() => set((w) => ({ ...w, compare: !w.compare }))}
            data-lab-toggle="compare"
          >
            <span className="cs-toggle__dot" />
            {twin ? sit.twin.label : 'Comparer'}
          </button>
        ) : null}
      </div>

      {s.mode === 'sweep' ? (
        <Sweep v={v} set={set} grab={grab} held={held} onKey={onKey} />
      ) : (
        <>
          <div className="cs-plot">
            <svg
              ref={svg}
              className={`cs-svg${held ? ' is-held' : ''}`}
              viewBox={`0 0 ${G.w} ${G.h}`}
              tabIndex={0}
              role="application"
              aria-label={
                s.mode === 'own'
                  ? 'Ta courbe : ← → une poignée, ↑ ↓ sa hauteur'
                  : 'Le graphique : ← → le curseur, ↑ ↓ la ligne'
              }
              onKeyDown={onKey}
              onPointerDown={grabWall}
              data-lab-wall
            >
              <Grid sit={sit} PX={PX} PY={PY} />
              {v.zones.map((z) => (
                <g key={`z${z.from}`} className="cs-zone" data-lab-zone-band={`${grad(z.from)}..${grad(z.to)}`}>
                  <path
                    className="cs-zone__fill"
                    d={`${pathOf(curve.f, z.from, z.to, PX, PY, 90)}L${PX(z.to)} ${PY(s.y)}H${PX(z.from)}Z`}
                  />
                  <rect
                    className="cs-zone__band"
                    x={PX(z.from)}
                    y={OY - 5}
                    width={PX(z.to) - PX(z.from)}
                    height="10"
                    rx="5"
                  />
                </g>
              ))}
              {twin ? (
                <path className="cs-twin" d={pathOf(twin.f, X0, X1, PX, PY, 240)} data-lab-twin-path={sit.id} />
              ) : null}
              {v.tableOnly ? null : (
                <>
                  <path
                    key={`${sit.id}-area`}
                    className="cs-area"
                    d={`${pathOf(curve.f, X0, X1, PX, PY, 260)}L${PX(X1)} ${OY}H${PX(X0)}Z`}
                  />
                  <path className="cs-halo" d={pathOf(curve.f, X0, X1, PX, PY, 260)} />
                </>
              )}
              {v.tableOnly ? null : v.vary ? (
                v.vary.map((g) => (
                  <path
                    key={`v${g.from}`}
                    className={`cs-curve cs-curve--${g.dir}`}
                    d={pathOf(curve.f, g.from, g.to, PX, PY, 90)}
                    data-lab-vary={g.dir}
                  />
                ))
              ) : (
                <path
                  key={`${sit.id}-curve`}
                  className="cs-curve cs-curve--draw"
                  pathLength="1"
                  d={pathOf(curve.f, X0, X1, PX, PY, 260)}
                  data-lab-curve-path={sit.id}
                />
              )}
              {v.tableOnly || sit.kind === 'data' || sit.kind === 'own'
                ? curve.table.map(([x, y]) => (
                    <circle
                      key={`d${x}`}
                      className={`cs-dot${v.tableOnly ? ' is-big' : ''}`}
                      cx={PX(x)}
                      cy={PY(y)}
                      r={v.tableOnly ? 6 : 3.5}
                      data-lab-dot={grad(x)}
                    />
                  ))
                : null}

              {[v.max, v.min].map((ex, k) =>
                ex
                  ? ex.at.map((h) =>
                      isSpan(h) ? (
                        <path
                          key={`m${k}${h.from}`}
                          className={`cs-ext cs-ext--${k ? 'min' : 'max'}`}
                          d={`M${PX(h.from)} ${PY(ex.y)}H${PX(h.to)}`}
                        />
                      ) : (
                        <g key={`m${k}${h.x}`} className={`cs-ext cs-ext--${k ? 'min' : 'max'}`}>
                          <path className="cs-ext__guide" d={`M${PX(h.x)} ${PY(ex.y)}H${G.ox}`} />
                          <path
                            className="cs-ext__star"
                            transform={`translate(${PX(h.x)} ${PY(ex.y)})`}
                            d="M0 -11l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z"
                          />
                        </g>
                      ),
                    )
                  : null,
              )}

              {v.crossings.map((c) => (
                <g
                  key={`c${c.from ?? c.x}`}
                  className="cs-cross"
                  data-lab-cross={isSpan(c) ? `${c.from}..${c.to}` : grad(c.x)}
                >
                  {isSpan(c) ? (
                    <path d={`M${PX(c.from)} ${PY(c.y)}H${PX(c.to)}`} />
                  ) : (
                    <circle cx={PX(c.x)} cy={PY(c.y)} r="8" />
                  )}
                </g>
              ))}

              {s.mode === 'own' ? (
                s.own.map((h, i) => (
                  <g
                    key={`h${i}`}
                    className={`cs-handle${i === s.handle ? ' is-on' : ''}${held === `handle-${i}` ? ' is-held' : ''}`}
                    transform={`translate(${PX(OWN_X[i])} ${PY(h)})`}
                    onPointerDown={grab({ kind: 'handle', i })}
                    data-lab-handle={i}
                  >
                    <circle className="cs-handle__hit" r="20" />
                    <circle className="cs-handle__knob" r="10" />
                    <path className="cs-handle__arrows" d="M-4 -3l4 -5 4 5M-4 3l4 5 4 -5" />
                  </g>
                ))
              ) : (
                <>
                  {/* the level line, red, dragged up and down: every antecedent flagged */}
                  <g className={`cs-level${held === 'y' ? ' is-held' : ''}`} data-lab-level>
                    <path className="cs-level__line" d={`M${G.ox} ${PY(s.y)}H${G.ox + G.pw}`} />
                    <path className="cs-hit" d={`M${G.ox} ${PY(s.y)}H${G.w}`} onPointerDown={grab({ kind: 'y' })} />
                    <g transform={`translate(${G.ox + G.pw + 16} ${PY(s.y)})`} onPointerDown={grab({ kind: 'y' })}>
                      <circle className="cs-level__knob" r="12" />
                      <path className="cs-level__arrows" d="M-4 -3l4 -5 4 5M-4 3l4 5 4 -5" />
                    </g>
                  </g>
                  {v.hits.map((h) =>
                    isSpan(h) ? (
                      <g key={`s${h.from}`} className="cs-flag cs-flag--span" data-lab-hit={`${h.from}..${h.to}`}>
                        <path className="cs-flag__span" d={`M${PX(h.from)} ${PY(s.y)}H${PX(h.to)}`} />
                        <rect x={PX(h.from)} y={OY - 6} width={PX(h.to) - PX(h.from)} height="12" rx="6" />
                      </g>
                    ) : (
                      <g
                        key={`f${h.x.toFixed(3)}`}
                        className="cs-flag"
                        data-lab-hit={h.exact ? String(h.x) : `~${h.x.toFixed(2)}`}
                      >
                        <path className="cs-flag__drop" d={`M${PX(h.x)} ${PY(s.y)}V${OY}`} />
                        <circle className="cs-flag__pt" cx={PX(h.x)} cy={PY(s.y)} r="7" />
                        <path className="cs-flag__flag" d={`M${PX(h.x)} ${OY}v-24l15 6-15 6`} />
                      </g>
                    ),
                  )}

                  {/* the cursor, dragged left and right: x → the curve → the axis */}
                  <g className={`cs-cursor${held === 'x' ? ' is-held' : ''}`} data-lab-cursor>
                    <path className="cs-cursor__line" d={`M${PX(s.x)} ${OY}V${G.top - 6}`} />
                    <path
                      className="cs-hit"
                      d={`M${PX(s.x)} ${OY + 14}V${G.top - 6}`}
                      onPointerDown={grab({ kind: 'x' })}
                    />
                    {v.img.known ? (
                      <>
                        <path
                          className="cs-cursor__guide"
                          d={`M${PX(s.x)} ${OY}V${PY(v.img.y)}H${G.ox}`}
                          key={`g${s.x}`}
                        />
                        <path className="cs-cursor__arrow" d={`M${G.ox + 9} ${PY(v.img.y) - 5}l-8 5 8 5`} />
                        {moving ? (
                          <circle key={`r${s.x}`} className="cs-cursor__runner" r="5">
                            <animateMotion
                              dur="1.3s"
                              repeatCount="indefinite"
                              path={`M${PX(s.x)} ${OY}V${PY(v.img.y)}H${G.ox}`}
                            />
                          </circle>
                        ) : null}
                        <circle
                          key={`p${s.x}`}
                          className="cs-cursor__pt"
                          cx={PX(s.x)}
                          cy={PY(v.img.y)}
                          r="8"
                          data-lab-point
                        />
                      </>
                    ) : null}
                    {v.twinImg ? (
                      <>
                        <path
                          className="cs-cursor__guide cs-cursor__guide--twin"
                          d={`M${PX(s.x)} ${PY(v.twinImg.y)}H${G.ox}`}
                        />
                        <circle className="cs-cursor__pt cs-cursor__pt--twin" cx={PX(s.x)} cy={PY(v.twinImg.y)} r="7" />
                      </>
                    ) : null}
                    <circle
                      className="cs-cursor__knob"
                      cx={PX(s.x)}
                      cy={OY}
                      r="12"
                      onPointerDown={grab({ kind: 'x' })}
                    />
                  </g>
                </>
              )}
            </svg>

            {/* the numbers on the graph (KaTeX), over the SVG */}
            <div className="cs-over" aria-hidden="true">
              {s.mode !== 'own' ? (
                <>
                  <span className="cs-tag cs-tag--x" style={{ left: pct(PX(s.x), G.w), top: pct(OY + 27, G.h) }}>
                    <Tex>{num(s.x)}</Tex>
                  </span>
                  {v.img.known ? (
                    <span className="cs-tag cs-tag--y" style={{ left: pct(G.ox - 6, G.w), top: pct(PY(v.img.y), G.h) }}>
                      <Tex>{`${v.img.exact ? '' : '\\approx '}${num(v.img.y, v.img.exact ? 2 : (sit.prec ?? 1))}`}</Tex>
                    </span>
                  ) : (
                    <span className="cs-tag cs-tag--ask" style={{ left: pct(PX(s.x), G.w), top: pct(G.top + 10, G.h) }}>
                      ?
                    </span>
                  )}
                  <span
                    className="cs-tag cs-tag--level"
                    style={{ left: pct(G.ox + G.pw - 4, G.w), top: pct(PY(s.y) - 16, G.h) }}
                  >
                    <Tex>{`y = ${num(s.y)}`}</Tex>
                  </span>
                  {v.hits
                    .filter((h) => !isSpan(h))
                    .map((h) => (
                      <span
                        key={`t${h.x.toFixed(3)}`}
                        className="cs-tag cs-tag--hit"
                        style={{ left: pct(PX(h.x), G.w), top: pct(OY - 38, G.h) }}
                      >
                        <Tex>{h.exact ? num(h.x) : `\\approx ${num(h.x, 1)}`}</Tex>
                      </span>
                    ))}
                </>
              ) : null}
              {[v.max, v.min].map((ex, k) =>
                ex
                  ? ex.at
                      .filter((h) => !isSpan(h))
                      .map((h) => (
                        <span
                          key={`e${k}${h.x}`}
                          className={`cs-tag cs-tag--${k ? 'min' : 'max'}`}
                          style={{
                            left: pct(PX(h.x), G.w),
                            top: pct(k ? Math.min(PY(ex.y) + 22, OY - 16) : Math.max(PY(ex.y) - 22, G.top + 6), G.h),
                          }}
                          data-lab-ext={k ? 'min' : 'max'}
                        >
                          {k ? 'le plus bas' : 'le plus haut'}
                        </span>
                      ))
                  : null,
              )}
            </div>
          </div>

          <Table v={v} set={set} play={play} />
        </>
      )}
    </Atelier>
  );
}

/** The pale grid, the graduated axes and their names. */
function Grid({ sit, PX, PY }) {
  const { x, y } = sit;
  const xs = [];
  for (let k = x.lo; k <= x.hi + 1e-9; k += x.tick / 2) xs.push(Math.round(k * 1000) / 1000);
  const ys = [];
  for (let k = y.lo; k <= y.hi + 1e-9; k += y.tick / 2) ys.push(Math.round(k * 1000) / 1000);
  const major = (v, r) => Math.abs((v - r.lo) / r.tick - Math.round((v - r.lo) / r.tick)) < 1e-6;
  return (
    <g className="cs-grid">
      <defs>
        <linearGradient id="cs-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b6fd4" stopOpacity="0.2" />
          <stop offset="1" stopColor="#3b6fd4" stopOpacity="0.02" />
        </linearGradient>
      </defs>
      <rect className="cs-grid__bg" x={G.ox} y={G.top} width={G.pw} height={G.ph} rx="4" />
      {xs.map((v) => (
        <path key={`gx${v}`} className={major(v, x) ? 'is-major' : ''} d={`M${PX(v)} ${OY}V${G.top}`} />
      ))}
      {ys.map((v) => (
        <path key={`gy${v}`} className={major(v, y) ? 'is-major' : ''} d={`M${G.ox} ${PY(v)}H${G.ox + G.pw}`} />
      ))}
      <path className="cs-grid__axis" d={`M${G.ox} ${OY}H${G.ox + G.pw + 8}M${G.ox} ${OY}V${G.top - 12}`} />
      <path className="cs-grid__axis" d={`M${G.ox + G.pw + 2} ${OY - 4}l6 4-6 4M${G.ox - 4} ${G.top - 6}l4-6 4 6`} />
      {xs
        .filter((v) => major(v, x))
        .map((v) => (
          <text key={`tx${v}`} className="cs-grid__tick" x={PX(v)} y={OY + 20} textAnchor="middle">
            {grad(v)}
          </text>
        ))}
      {ys
        .filter((v) => major(v, y))
        .map((v) => (
          <text key={`ty${v}`} className="cs-grid__tick" x={G.ox - 8} y={PY(v) + 4} textAnchor="end">
            {grad(v)}
          </text>
        ))}
      <text className="cs-grid__name" x={G.ox + G.pw} y={OY + 42} textAnchor="end">
        {sit.xAxis}
      </text>
      <text className="cs-grid__name" x={G.ox + 10} y={G.top - 12}>
        {sit.yAxis}
      </text>
    </g>
  );
}

/** The table of values, linked to the curve: a cell moves the cursor (or picks a handle); the cursor lights its cell. */
function Table({ v, set, play }) {
  const { s, sit, curve } = v;
  const lit = (x, i) => (s.mode === 'own' ? i === s.handle : Math.abs(x - s.x) < 1e-9);
  const go = (x, i) => {
    set((w) => (w.mode === 'own' ? { ...w, handle: i } : { ...w, x }));
    play?.('select');
  };
  return (
    <div className="cs-table" aria-label="Le tableau de valeurs" data-lab-values>
      <div className="cs-table__row">
        <span className="cs-table__head">
          <Tex>x</Tex>
        </span>
        {curve.table.map(([x], i) => (
          <button
            key={`x${x}`}
            type="button"
            className={`cs-cell${lit(x, i) ? ' is-on' : ''}`}
            onClick={() => go(x, i)}
            data-lab-cell={grad(x)}
          >
            <Tex>{num(x)}</Tex>
          </button>
        ))}
      </div>
      <div className="cs-table__row">
        <span className="cs-table__head">
          <Tex>{`${sit.fn}(x)`}</Tex>
        </span>
        {curve.table.map(([x, y], i) => (
          <button
            key={`y${x}`}
            type="button"
            className={`cs-cell cs-cell--y${lit(x, i) ? ' is-on' : ''}${s.mode !== 'own' && v.hits.some((h) => !isSpan(h) && Math.abs(h.x - x) < 1e-9) ? ' is-hit' : ''}`}
            onClick={() => go(x, i)}
            tabIndex={-1}
          >
            <Tex>{num(y)}</Tex>
          </button>
        ))}
      </div>
    </div>
  );
}

/** « Une seule image »: four shapes, one vertical line across all of them; each says how many points it meets. */
function Sweep({ v, set, grab, held, onKey }) {
  const { s } = v;
  const [running, setRunning] = useState(false);
  const SX = (x) => SW.pad + x * SW.k;
  const SY = (y) => SW.size - SW.pad - y * SW.k;
  useEffect(() => {
    if (!running) return undefined;
    let frame = 0;
    const t0 = performance.now();
    const tick = (t) => {
      const k = Math.min(1, (t - t0) / 4000);
      set((w) => ({ ...w, sweep: k * 10 }));
      if (k < 1) frame = requestAnimationFrame(tick);
      else setRunning(false);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running, set]);
  const shapePath = (sh) => {
    if (sh.pts) return sh.pts.map(([x, y], i) => `${i ? 'L' : 'M'}${SX(x)} ${SY(y)}`).join('');
    if (sh.id === 'circle')
      return `M${SX(1.5)} ${SY(5)}A${3.5 * SW.k} ${3.5 * SW.k} 0 1 0 ${SX(8.5)} ${SY(5)}A${3.5 * SW.k} ${3.5 * SW.k} 0 1 0 ${SX(1.5)} ${SY(5)}`;
    if (sh.id === 'side')
      return Array.from({ length: 101 }, (_, i) => {
        const y = i / 10;
        return `${i ? 'L' : 'M'}${SX(1.5 + 0.3 * (y - 5) ** 2).toFixed(1)} ${SY(y).toFixed(1)}`;
      }).join('');
    return pathOf((x) => sh.d(x)[0], 0, 10, SX, SY, 100);
  };
  return (
    <div className="cs-sweep" onKeyDown={onKey}>
      <div className="cs-sweep__grid">
        {SHAPES.map((sh, k) => {
          const ys = v.sweep[k].ys;
          return (
            <figure key={sh.id} className={`cs-shape${ys.length > 1 ? ' is-many' : ''}`} data-lab-shape={sh.id}>
              <svg
                className={`cs-shape__svg${held === 'sweep' ? ' is-held' : ''}`}
                viewBox={`0 0 ${SW.size} ${SW.size}`}
                tabIndex={k === 0 ? 0 : -1}
                role="application"
                aria-label="La verticale : ← →"
                onPointerDown={(e) => {
                  setRunning(false);
                  grab({ kind: 'sweep', el: e.currentTarget })(e);
                }}
              >
                {Array.from({ length: 11 }, (_, i) => (
                  <path
                    key={`a${i}`}
                    className="cs-shape__grid"
                    d={`M${SX(i)} ${SY(0)}V${SY(10)}M${SX(0)} ${SY(i)}H${SX(10)}`}
                  />
                ))}
                <path className={`cs-shape__line${sh.fn ? ' is-fn' : ''}`} d={shapePath(sh)} />
                <path className="cs-sweep__bar" d={`M${SX(s.sweep)} 0V${SW.size}`} />
                {ys.map((y) => (
                  <circle key={y} className="cs-sweep__pt" cx={SX(s.sweep)} cy={SY(y)} r="6" />
                ))}
              </svg>
              <figcaption>
                <b>{sh.name}</b>
                <span className="cs-count" data-lab-meet={`${sh.id}:${ys.length}`}>
                  {ys.length}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
      <div className="cs-sweep__foot">
        <Go onClick={() => setRunning(true)} disabled={running} data-lab-go="sweep">
          Balayer de gauche à droite
        </Go>
        <span className="cs-sweep__hint">ou glisse la verticale sur une figure (← →)</span>
      </div>
    </div>
  );
}

/** The side panel: every reading as a sentence with its units, and the chapter's words. */
function Side({ v, set, move, play, toggleMark }) {
  const { s, sit, words } = v;
  const n = v.hits.some(isSpan) ? '∞' : String(v.hits.length);
  const pad = (
    <div className="cs-pad" role="group" aria-label="Les flèches">
      <span>
        {s.mode === 'own'
          ? 'poignée ← →, hauteur ↑ ↓'
          : s.mode === 'sweep'
            ? 'la verticale ← →'
            : 'curseur ← →, ligne ↑ ↓'}
      </span>
      <div className="cs-pad__keys">
        {['left', 'up', 'down', 'right'].map((d) => (
          <button
            key={d}
            type="button"
            className="cs-key"
            onClick={() => move(d)}
            disabled={s.mode === 'sweep' && (d === 'up' || d === 'down')}
            aria-label={d}
            data-lab-move={d}
          >
            {{ left: '←', up: '↑', down: '↓', right: '→' }[d]}
          </button>
        ))}
      </div>
    </div>
  );
  if (s.mode === 'sweep')
    return (
      <>
        <Panel title="Une seule image" className="cs-panel">
          <Say>
            Une courbe de fonction : au-dessus de chaque nombre, un seul point, car chaque nombre a une seule image.
          </Say>
          {SHAPES.map((sh, k) => (
            <Say key={sh.id} className={v.sweep[k].ys.length > 1 ? 'is-many' : ''}>
              {words.sweep[k]}
            </Say>
          ))}
        </Panel>
        {pad}
      </>
    );
  const marks = [words.max, words.min, words.vary, words.cross].filter(Boolean);
  // room for the marks' sentences: the chapter's words step aside in the two upper cards
  const compact = s.mode === 'zone' || marks.length > 1 || v.tableOnly;
  return (
    <>
      {s.mode === 'own' ? (
        <Panel title="Ta courbe" className="cs-panel">
          <Say>Tire les neuf poignées vers le haut ou le bas. Puis passe sur « Lire » : tout se lit sur ta courbe.</Say>
          <Chips
            name="shape"
            items={OWN_PRESETS}
            on={OWN_PRESETS.find((p) => p.ys.every((y, i) => y === s.own[i]))?.id}
            onPick={(id) => {
              set((w) => ({ ...w, own: OWN_PRESETS.find((p) => p.id === id).ys }));
              play?.('ui');
            }}
          />
          <Say className="cs-say--soft">{imageVocab(sit, s.handle, imageAt(v.curve, s.handle))}</Say>
        </Panel>
      ) : (
        <>
          <Panel title="Le curseur · l’image" className="cs-panel cs-panel--x" data-lab-read="image">
            <Say className="cs-say--big">{words.read}</Say>
            {compact ? null : <Say className="cs-say--soft">{words.image}</Say>}
          </Panel>
          {s.mode === 'zone' ? (
            <Panel title="La zone" className="cs-panel cs-panel--zone" data-lab-read="zone">
              <Chips
                name="side"
                items={[
                  { id: 'above', label: 'au-dessus' },
                  { id: 'below', label: 'au-dessous' },
                ]}
                on={s.above ? 'above' : 'below'}
                onPick={(id) => set((w) => ({ ...w, above: id === 'above' }))}
              />
              <Say className="cs-say--big">{words.zone}</Say>
            </Panel>
          ) : null}
          <Panel title="La ligne · les antécédents" className="cs-panel cs-panel--level" data-lab-read="antecedents">
            <div className="cs-countrow">
              <span className="cs-count cs-count--big" key={`${n}-${s.y}`} data-lab-hits-count={n}>
                {n}
              </span>
              <Say className="cs-say--big">{words.level ?? words.levelVocab}</Say>
            </div>
            {words.level && !compact ? <Say className="cs-say--soft">{words.levelVocab}</Say> : null}
          </Panel>
        </>
      )}
      <Panel title="Repères" className="cs-panel cs-panel--marks" data-lab-read="marks">
        <div className="cs-marks">
          {[
            ['max', 'Le plus haut'],
            ['min', 'Le plus bas'],
            ['vary', 'Monte / descend'],
          ].map(([m, label]) => (
            <button
              key={m}
              type="button"
              className={`cs-mark cs-mark--${m}${s.marks.includes(m) ? ' is-on' : ''}`}
              aria-pressed={s.marks.includes(m)}
              disabled={m === 'vary' && v.tableOnly}
              onClick={() => toggleMark(m)}
              data-lab-mark={m}
            >
              <span className="cs-mark__ic" aria-hidden="true" />
              {label}
            </button>
          ))}
          {s.mode === 'read' ? (
            <button
              type="button"
              className={`cs-toggle cs-toggle--points${s.points ? ' is-on' : ''}`}
              aria-pressed={s.points}
              onClick={() => set((w) => ({ ...w, points: !w.points }))}
              data-lab-toggle="points"
            >
              <span className="cs-toggle__dot" />
              Voir les points du tableau
            </button>
          ) : null}
        </div>
        {v.tableOnly ? (
          <Say className="cs-say--soft">Points seuls : tout ce que le tableau sait, rien entre deux colonnes.</Say>
        ) : null}
        {marks.length ? (
          marks.map((m) => <Say key={m}>{m}</Say>)
        ) : v.tableOnly ? null : (
          <Say className="cs-say--soft">Allume un repère : il se dessine sur la courbe, et se dit ici.</Say>
        )}
      </Panel>
      {pad}
    </>
  );
}
