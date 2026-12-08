/**
 * « LE CARRÉ ET SA RACINE » — the atelier `root-ruler` of « Mon labo » (its lesson in `tools.js`, 3e, « Le
 * Grand Zoom »). Seven ways to see the same thing, all on one state:
 *   square  the square he pulls by its corner (side or area chosen), its full cells counted, the strip that is left
 *   ruler   the double ruler (numbers above, squares below) that frames √A, and zooms: tenths, hundredths, thousandths
 *   tiles   the twelve perfect squares to scale; any area falls between two of them
 *   life    thirteen real situations, numbers adjustable (« À moi » first); Pythagoras with its three squares drawn
 *   snail   the snail of Pythagoras (Theodorus): √2, √3… grown one triangle at a time
 *   tests   √(a × b) beside √a × √b, √(a + b) beside √a + √b — facts shown, nothing judged
 *   calc    a calculator's 9 decimals, their square recomputed, the exact value and the rounded ones
 * Nothing is asked, scored or saved. The pure part is `../rootAtelier.js`; the frame is the kit's (`labKit.jsx`).
 */
import { useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { frTex } from '../../../gameworld/grandZoom/rules';
import { Atelier, Situations, Stepper, Slider, Chips, Tabs, Panel, Go, Tex } from './labKit';
import {
  SIDE_MAX,
  AREA_MAX,
  ZOOM_MAX,
  SNAIL_MAX,
  ZOOM_NAMES,
  SITUATIONS,
  numTex,
  relTex,
  isPerfect,
  areaTex,
  squareOf,
  exactLevel,
  frameAt,
  rulerAt,
  exactTex,
  simplestOf,
  roundedRootTex,
  calculatorOf,
  snailOf,
  pythFigure,
  situationOf,
  triesOf,
  paramsOf,
  rootSet,
} from '../rootAtelier';
import './rootAtelier.css';

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const range = (n) => Array.from({ length: n }, (_, i) => i);
const round2 = (x) => Math.round(x * 100) / 100;
const pts = (list) => list.map((p) => p.join(',')).join(' ');
const pc = (v, of) => `${(v / of) * 100}%`;
const unitTex = (unit) => (unit ? `~\\text{${unit.replace('²', '')}}${unit.endsWith('²') ? '^2' : ''}` : '');
/** A sentence with formulas, kept as ONE block (MathText gives several pieces). */
const Say = ({ children }) => (
  <span className="ra-say">
    <MathText>{children}</MathText>
  </span>
);
/** A TeX label laid over a drawing at (x, y) of its viewBox (w × h). */
const Tag = ({ x, y, w, h, tex, tone = '', ...rest }) => (
  <span className={`ra-tag ${tone}`} style={{ left: pc(x, w), top: pc(y, h) }} {...rest}>
    <Tex>{tex}</Tex>
  </span>
);

const TABS = [
  { id: 'square', label: 'Carré' },
  { id: 'ruler', label: 'Règle' },
  { id: 'tiles', label: 'Parfaits' },
  { id: 'life', label: 'Vraie vie' },
  { id: 'snail', label: 'Escargot' },
  { id: 'tests', label: 'Vrai ?' },
  { id: 'calc', label: 'Calcul' },
];

// ───────────────────────── the side panel of the square (square, ruler, tiles) ─────────────────────────

function SquareControls({ set, sq, put, play }) {
  const toMode = (m) => {
    if (m === set.mode) return;
    play?.('select', m === 'side' ? 0 : 1);
    put(
      m === 'side'
        ? { mode: 'side', tenths: clamp(Math.round(sq.side * 10), 1, SIDE_MAX * 10) }
        : { mode: 'area', area: clamp(Math.round(sq.area), 1, AREA_MAX) },
    );
  };
  const side = set.mode === 'side';
  return (
    <Panel title="Ton carré" className="ra-controls">
      <Chips
        name="mode"
        label="Je choisis"
        items={[
          { id: 'side', label: 'le côté' },
          { id: 'area', label: 'l’aire' },
        ]}
        on={set.mode}
        onPick={toMode}
      />
      {side ? (
        <Slider
          name="side"
          label="Côté"
          value={set.tenths / 10}
          show={<Tex>{frTex(set.tenths / 10)}</Tex>}
          min={0.1}
          max={SIDE_MAX}
          step={0.1}
          onChange={(v) => put({ tenths: Math.round(v * 10) })}
        />
      ) : (
        <Slider
          name="area"
          label="Aire"
          value={set.area}
          show={<Tex>{frTex(set.area)}</Tex>}
          min={1}
          max={AREA_MAX}
          onChange={(v) => put({ area: v })}
        />
      )}
      <Stepper
        name={side ? 'side' : 'area'}
        value={side ? set.tenths / 10 : set.area}
        show={<Tex>{side ? frTex(set.tenths / 10) : frTex(set.area)}</Tex>}
        min={side ? 0.1 : 1}
        max={side ? SIDE_MAX : AREA_MAX}
        step={side ? 0.1 : 1}
        onStep={(v) => {
          play?.('tick', Math.round(v * 10) % 10);
          put(side ? { tenths: Math.round(v * 10) } : { area: v });
        }}
      />
    </Panel>
  );
}

/** « Le carré de 7 est 49 ; la racine carrée de 49 est 7 », written both ways. */
function BothWays({ sq, set }) {
  const A = areaTex(sq.areaH);
  const c = set.mode === 'side' || sq.whole ? frTex(round2(sq.side)) : null;
  return (
    <Panel title="Dans les deux sens" className="ra-both">
      {c ? (
        <>
          <p>
            <Say>{`Le carré de $${c}$ est $${A}$ ;`}</Say>
            <Tex>{`${c}^2 = ${A}`}</Tex>
          </p>
          <p>
            <Say>{`la racine carrée de $${A}$ est $${c}$.`}</Say>
            <Tex>{`\\sqrt{${A}} = ${c}`}</Tex>
          </p>
        </>
      ) : (
        <>
          <p>
            <Say>{`La racine carrée de $${A}$ est $\\sqrt{${A}}$ ;`}</Say>
            <Tex>{`\\sqrt{${A}} \\approx ${numTex(sq.side)}`}</Tex>
          </p>
          <p>
            <Say>{`le carré de $\\sqrt{${A}}$ est $${A}$.`}</Say>
            <Tex>{`\\left(\\sqrt{${A}}\\right)^2 = ${A}`}</Tex>
          </p>
        </>
      )}
    </Panel>
  );
}

// ───────────────────────── 1. the square he pulls ─────────────────────────

const BOX = 460;
const PAD = 30;
const U = (BOX - PAD - 14) / SIDE_MAX;
const SX = (v) => PAD + v * U;
const SY = (v) => BOX - PAD - v * U;
/** The side (in units) under the pointer: the corner follows the diagonal, whichever way he pulls. */
const sideUnder = (el, e) => {
  const r = el?.getBoundingClientRect();
  if (!r?.width) return null;
  const x = ((e.clientX - r.left) / r.width) * BOX - PAD;
  const y = BOX - PAD - ((e.clientY - r.top) / r.height) * BOX;
  return clamp(Math.max(x, y) / U, 0.1, SIDE_MAX);
};
const nearly = (sq) => {
  const f = sq.side - sq.n;
  if (f < 0.35) return `un peu plus que $${sq.n}$`;
  if (f > 0.65) return `presque $${sq.n + 1}$`;
  return `entre $${sq.n}$ et $${sq.n + 1}$`;
};

function SquareStage({ set, sq, put, play, fresh }) {
  const svg = useRef(null);
  const [drag, setDrag] = useState(false);
  const pull = useRef(null);
  pull.current = (v) => {
    if (v === null) return;
    if (set.mode === 'side') {
      let t = Math.round(v * 10);
      if (Math.abs(v - Math.round(v)) < 0.12) t = Math.round(v) * 10; // a whole side holds the corner a little
      t = clamp(t, 1, SIDE_MAX * 10);
      if (t === set.tenths) return;
      play?.('tick', t % 10);
      put({ tenths: t });
    } else {
      const a = clamp(Math.round(v * v), 1, AREA_MAX);
      if (a === set.area) return;
      play?.('tick', a % 10);
      put({ area: a });
    }
  };
  useEffect(() => {
    if (!drag) return undefined;
    const move = (e) => pull.current(sideUnder(svg.current, e));
    const up = () => setDrag(false);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
    };
  }, [drag]);
  const nudge = (d) => {
    if (set.mode === 'side') put({ tenths: clamp(set.tenths + d, 1, SIDE_MAX * 10) });
    else put({ area: clamp(set.area + d, 1, AREA_MAX) });
    play?.('tick', d > 0 ? 1 : 0);
  };
  const key = (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    nudge(d);
  };

  const s = sq.side;
  const A = areaTex(sq.areaH);
  const sideLabel = set.mode === 'side' ? `c = ${frTex(s)}` : sq.whole ? `c = ${sq.n}` : `c = \\sqrt{${A}}`;
  const strip =
    sq.strip > 0
      ? [
          [SX(sq.n), SY(0)],
          [SX(s), SY(0)],
          [SX(s), SY(s)],
          [SX(0), SY(s)],
          [SX(0), SY(sq.n)],
          [SX(sq.n), SY(sq.n)],
        ]
      : null;
  const said = (() => {
    const cells = `$${sq.n} \\times ${sq.n} = ${sq.n * sq.n}$ carreaux entiers`;
    if (sq.n === 0) return `Aucun carreau entier : le carré tient dans un seul carreau, son aire est $${A}$.`;
    if (sq.whole) return `${cells}, rien de plus : le côté mesure exactement $${sq.n}$.`;
    if (set.mode === 'side') return `${cells} et une bande de $${frTex(sq.strip)}$ : $${frTex(s)}^2 = ${A}$.`;
    return `${cells} et une bande de $${frTex(sq.strip)}$ : le côté $\\sqrt{${A}}$ est ${nearly(sq)}.`;
  })();

  return (
    <div className="ra-square">
      <div className="ra-board">
        <svg
          ref={svg}
          viewBox={`0 0 ${BOX} ${BOX}`}
          className={drag ? 'is-drag' : ''}
          onPointerDown={(e) => {
            e.preventDefault();
            setDrag(true);
            pull.current(sideUnder(svg.current, e));
          }}
          aria-hidden="true"
        >
          {range(SIDE_MAX + 1).map((i) => (
            <g key={i} className="ra-grid">
              <line x1={SX(i)} y1={SY(0)} x2={SX(i)} y2={SY(SIDE_MAX)} />
              <line x1={SX(0)} y1={SY(i)} x2={SX(SIDE_MAX)} y2={SY(i)} />
              <text x={SX(i)} y={SY(0) + 18} className="ra-grad">
                {i}
              </text>
              {i > 0 && (
                <text x={SX(0) - 8} y={SY(i) + 4} className="ra-grad ra-grad--left">
                  {i}
                </text>
              )}
            </g>
          ))}
          <line className="ra-diag" x1={SX(0)} y1={SY(0)} x2={SX(SIDE_MAX)} y2={SY(SIDE_MAX)} />
          <g key={sq.whole ? `w${sq.n}` : 'free'} className={sq.whole ? 'ra-snap' : ''}>
            {range(sq.n * sq.n).map((i) => {
              const x = i % sq.n;
              const y = Math.floor(i / sq.n);
              return (
                <rect
                  key={i}
                  className="ra-cell"
                  x={SX(x) + 1.5}
                  y={SY(y + 1) + 1.5}
                  width={U - 3}
                  height={U - 3}
                  rx="3"
                />
              );
            })}
            {strip && <polygon className="ra-strip" points={pts(strip)} />}
            <rect className="ra-sq" x={SX(0)} y={SY(s)} width={s * U} height={s * U} />
          </g>
        </svg>
        <button
          type="button"
          className={`ra-corner${fresh ? ' is-calling' : ''}`}
          style={{ left: pc(SX(s), BOX), top: pc(SY(s), BOX) }}
          role="slider"
          aria-label="Le coin du carré : tire-le, ou flèches"
          aria-valuemin={set.mode === 'side' ? 0.1 : 1}
          aria-valuemax={set.mode === 'side' ? SIDE_MAX : AREA_MAX}
          aria-valuenow={set.mode === 'side' ? s : sq.area}
          onPointerDown={(e) => {
            e.preventDefault();
            e.stopPropagation();
            setDrag(true);
          }}
          onKeyDown={key}
          data-lab-corner
          data-lab-drag="corner"
        />
        {s >= 2.4 ? (
          <>
            <Tag x={SX(s / 2)} y={SY(s) + 16} w={BOX} h={BOX} tex={sideLabel} tone="is-side" />
            <Tag x={SX(s / 2)} y={SY(s / 2)} w={BOX} h={BOX} tex={`A = ${A}`} tone="is-area" />
          </>
        ) : (
          <Tag x={SX(s) + 58} y={SY(s) - 18} w={BOX} h={BOX} tex={`${sideLabel} \\quad A = ${A}`} tone="is-side" />
        )}
      </div>
      <p className="ra-said" data-lab-said>
        <Say>{said}</Say>
      </p>
    </div>
  );
}

// ───────────────────────── 2. the double ruler that zooms ─────────────────────────

const RW = 560;
const RH = 330;
const RX0 = 78;
const RX1 = 526;
const RY = 214; // the ruler being read
const PY = 58; // the ruler it was zoomed from

function RulerStage({ set, sq, frame, put, play }) {
  const z = set.zoom;
  const { ticks, pin } = rulerAt(sq.areaH, z);
  const step = (RX1 - RX0) / (ticks.length - 1);
  const tx = (i) => RX0 + i * step;
  const at = ticks.findIndex((t) => Math.abs(t.value - frame.low) < 1e-9);
  const pinX = tx(pin);
  const parent = z > 0 ? rulerAt(sq.areaH, z - 1) : null;
  const pFrame = z > 0 ? frameAt(sq.areaH, z - 1) : null;
  const pStep = parent ? (RX1 - RX0) / (parent.ticks.length - 1) : 0;
  const pAt = parent ? parent.ticks.findIndex((t) => t.k === pFrame.k) : -1;
  const A = areaTex(sq.areaH);
  const top = exactLevel(sq.areaH);
  const canIn = !frame.exact && z < ZOOM_MAX;
  const zoomTo = (n) => {
    play?.(n > z ? 'hop' : 'undo', n);
    put({ zoom: n });
  };
  const H = 150; // the bars of zoom 0: k² up to 144
  const bar = (v) => (v / AREA_MAX) * H;
  return (
    <div className="ra-ruler">
      <div className="ra-ruler__draw">
        <svg viewBox={`0 0 ${RW} ${RH}`} aria-hidden="true">
          {z === 0 ? (
            <g className="ra-bars">
              {ticks.map((t, i) =>
                i ? (
                  <rect
                    key={t.k}
                    className={t.square <= sq.area ? 'is-in' : ''}
                    x={tx(i) - 9}
                    y={RY - 34 - bar(t.square)}
                    width="18"
                    height={bar(t.square)}
                    rx="3"
                  />
                ) : null,
              )}
              <line
                className="ra-level"
                x1={RX0 - 10}
                x2={RX1 + 10}
                y1={RY - 34 - bar(sq.area)}
                y2={RY - 34 - bar(sq.area)}
              />
            </g>
          ) : (
            <g className="ra-parent">
              <line className="ra-rule" x1={RX0} x2={RX1} y1={PY} y2={PY} />
              {pAt >= 0 && (
                <>
                  <polygon
                    className="ra-funnel"
                    points={pts([
                      [RX0 + pAt * pStep, PY + 6],
                      [RX0 + (pAt + 1) * pStep, PY + 6],
                      [RX1, RY - 34],
                      [RX0, RY - 34],
                    ])}
                  />
                  <rect className="ra-band" x={RX0 + pAt * pStep} y={PY - 7} width={pStep} height="14" rx="3" />
                </>
              )}
              {parent.ticks.map((t, i) => (
                <g key={t.k}>
                  <line className="ra-tick" x1={RX0 + i * pStep} x2={RX0 + i * pStep} y1={PY - 6} y2={PY + 6} />
                  <text className="ra-grad" x={RX0 + i * pStep} y={PY - 12}>
                    {t.label}
                  </text>
                </g>
              ))}
            </g>
          )}
          <g key={z} className="ra-zoomin" style={{ transformOrigin: `${RW / 2}px ${RY}px` }}>
            <line className="ra-rule ra-rule--main" x1={RX0} x2={RX1} y1={RY} y2={RY} />
            {at >= 0 && !frame.exact && (
              <rect className="ra-band" x={tx(at)} y={RY - 9} width={step} height="18" rx="4" />
            )}
            {at >= 0 && frame.exact && <circle className="ra-ring" cx={tx(at)} cy={RY} r="11" />}
            {ticks.map((t, i) => (
              <g key={t.k}>
                <line className="ra-tick" x1={tx(i)} x2={tx(i)} y1={RY - 8} y2={RY + 8} />
                <text className="ra-grad ra-grad--num" x={tx(i)} y={RY - 16}>
                  {t.label}
                </text>
                <text className="ra-grad ra-grad--sq" x={tx(i)} y={RY + 26 + (z >= 2 && i % 2 ? 17 : 0)}>
                  {t.squareLabel}
                </text>
              </g>
            ))}
            <line className="ra-pinline" x1={pinX} x2={pinX} y1={RY + 52} y2={RY - 8} />
            <path className="ra-pin" d={`M${pinX} ${RY + 50} l-8 14 h16 z`} />
          </g>
        </svg>
        <Tag x={pinX} y={RY + 82} w={RW} h={RH} tex={`A = ${A}`} tone="is-pin" />
        {z === 0 && <Tag x={RX1 - 20} y={RY - 34 - bar(sq.area) - 16} w={RW} h={RH} tex={`A = ${A}`} tone="is-pin" />}
        <span className="ra-ruler__cap" style={{ top: pc(RY - 16, RH) }}>
          les nombres
        </span>
        <span className="ra-ruler__cap is-sq" style={{ top: pc(RY + 22, RH) }}>
          leurs carrés
        </span>
      </div>
      <div className="ra-ruler__read">
        <div key={`${z}-${sq.areaH}`} className="ra-frame" data-lab-frame>
          <Tex>{frame.tex}</Tex>
          <small>
            <Tex>{`\\text{car } ${frame.squaresTex}`}</Tex>
          </small>
        </div>
        <div className="ra-ruler__go">
          <Go quiet onClick={() => zoomTo(z - 1)} disabled={z === 0} data-lab-zoom-out>
            ◂ Dézoomer
          </Go>
          <Go onClick={() => zoomTo(z + 1)} disabled={!canIn} data-lab-zoom-in>
            Zoomer ▸
          </Go>
        </div>
        <p className="ra-note">
          {frame.exact ? (
            <Say>{`Ici la règle tombe juste : $${frame.tex}$.`}</Say>
          ) : top === null && z === ZOOM_MAX ? (
            <Say>{`Au millième, $\\sqrt{${A}}$ n’est toujours pas sur une graduation : le zoom pourrait continuer sans fin.`}</Say>
          ) : (
            <Say>{`Encadrement ${ZOOM_NAMES[z]} : écart de $${frTex(10 ** -z)}$.`}</Say>
          )}
        </p>
      </div>
    </div>
  );
}

function ZoomHistory({ sq, set }) {
  return (
    <Panel title="Les encadrements" className="ra-history">
      {range(set.zoom + 1).map((z) => (
        <p key={z} className={z === set.zoom ? 'is-on' : ''}>
          <small>{ZOOM_NAMES[z]}</small>
          <Tex>{frameAt(sq.areaH, z).tex}</Tex>
        </p>
      ))}
    </Panel>
  );
}

// ───────────────────────── 3. the wall of perfect squares ─────────────────────────

const TU = 8; // px for one unit, the same for every tile

/** Three squares one inside the other, from the same corner: n², A, (n + 1)². */
function Nested({ sq, size = 190 }) {
  const n1 = sq.n + 1;
  const k = (size - 12) / n1;
  const y = (v) => size - 6 - v * k;
  const whole = Math.abs(sq.side - sq.n) < 1e-9;
  const A = frTex(Math.round(sq.side * sq.side * 100) / 100);
  return (
    <div className="ra-nested" style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <rect className="ra-nested__out" x="6" y={y(n1)} width={n1 * k} height={n1 * k} />
        <rect className="ra-nested__a" x="6" y={y(sq.side)} width={sq.side * k} height={sq.side * k} />
        {sq.n > 0 && <rect className="ra-nested__in" x="6" y={y(sq.n)} width={sq.n * k} height={sq.n * k} />}
      </svg>
      {sq.n > 0 && (
        <Tag
          x={6 + (sq.n * k) / 2}
          y={y(sq.n / 2)}
          w={size}
          h={size}
          tex={whole ? `${sq.n}^2 = ${A}` : `${sq.n}^2 = ${sq.n * sq.n}`}
          tone="is-mini"
        />
      )}
      {!whole && <Tag x={size - 40} y={y(n1) + 11} w={size} h={size} tex={`${n1 * n1}`} tone="is-mini is-out" />}
      {!whole && <Tag x={40} y={y(sq.side) + 11} w={size} h={size} tex={A} tone="is-mini is-pin" />}
    </div>
  );
}

function TilesStage({ set, sq, put, play }) {
  const A = areaTex(sq.areaH);
  const n = sq.n;
  const f0 = frameAt(sq.areaH, 0);
  const pick = (k) => {
    play?.('select', k);
    put({ mode: 'area', area: k * k });
  };
  const ghost = !sq.whole;
  return (
    <div className="ra-tiles">
      <div className="ra-wall" role="group" aria-label="Les carrés parfaits">
        {range(SIDE_MAX).map((i) => {
          const k = i + 1;
          const on = sq.whole && k === n;
          return (
            <div
              key={k}
              className="ra-wall__slot"
              style={ghost && k === n ? { marginRight: sq.side * TU + 8 } : undefined}
            >
              <button
                type="button"
                className={`ra-tile${on ? ' is-on' : ''}${k <= n ? ' is-under' : ''}`}
                style={{ width: k * TU, height: k * TU, backgroundSize: `${TU}px ${TU}px` }}
                onClick={() => pick(k)}
                aria-label={`Le carré de côté ${k}`}
                data-lab-tile={k * k}
              />
              <span className="ra-wall__lab">
                <Tex>{`${k * k}`}</Tex>
              </span>
              {ghost && k === n && (
                <span className="ra-ghost" style={{ width: sq.side * TU, height: sq.side * TU }} data-lab-ghost>
                  <span className="ra-ghost__lab">
                    <Tex>{A}</Tex>
                  </span>
                </span>
              )}
            </div>
          );
        })}
      </div>
      <div className="ra-tiles__low">
        <Nested sq={sq} />
        <div className="ra-tiles__read">
          {sq.whole ? (
            <>
              <p className="ra-big">
                <Tex>{`${n}^2 = ${A} \\quad \\Rightarrow \\quad \\sqrt{${A}} = ${n}`}</Tex>
              </p>
              <Say>{`$${A}$ est un carré parfait : le carreau de côté $${n}$.`}</Say>
            </>
          ) : (
            <>
              <p className="ra-big">
                <Tex>{f0.squaresTex}</Tex>
              </p>
              <p className="ra-big">
                <Tex>{f0.tex}</Tex>
              </p>
              <Say>
                {n === 0
                  ? `$${A}$ est plus petit que le premier carreau, $1$.`
                  : `De $${n * n}$ à $${(n + 1) ** 2}$, il y a $${2 * n + 1}$ carreaux de plus : $${n + 1}^2 - ${n}^2 = 2 \\times ${n} + 1$.`}
              </Say>
            </>
          )}
        </div>
        <div className="ra-tiles__set">
          <SquareControls set={set} sq={sq} put={put} play={play} />
        </div>
      </div>
    </div>
  );
}

// ───────────────────────── 4. real life ─────────────────────────

const LW = 260;
const LH = 200;
const ICONS = {
  own: (
    <svg viewBox="0 0 32 32">
      <path d="M6 26 L26 26 L6 8 Z" fill="#cfe0ff" stroke="#3b6fd4" strokeWidth="2.4" strokeLinejoin="round" />
      <path d="M6 21 h5 v5" fill="none" stroke="#16203d" strokeWidth="1.6" />
    </svg>
  ),
  garden: (
    <svg viewBox="0 0 32 32">
      <rect
        x="5"
        y="5"
        width="22"
        height="22"
        rx="2"
        fill="#bfe8b8"
        stroke="#8a5a2b"
        strokeWidth="2"
        strokeDasharray="3 2"
      />
      <circle cx="12" cy="13" r="2.4" fill="#e0524f" />
      <circle cx="20" cy="19" r="2.4" fill="#f2b84b" />
    </svg>
  ),
  photo: (
    <svg viewBox="0 0 32 32">
      <rect x="5" y="5" width="22" height="22" fill="#fff" stroke="#8d6a22" strokeWidth="3" />
      <path d="M8 24 L14 15 L18 20 L21 16 L25 24 Z" fill="#7cc3a6" />
      <circle cx="20" cy="10" r="2.5" fill="#f2b84b" />
    </svg>
  ),
  chess: (
    <svg viewBox="0 0 32 32">
      <rect x="5" y="5" width="22" height="22" fill="#f3e4c6" stroke="#6b4a1f" strokeWidth="2" />
      {range(16).map((i) =>
        (Math.floor(i / 4) + i) % 2 ? (
          <rect key={i} x={5 + (i % 4) * 5.5} y={5 + Math.floor(i / 4) * 5.5} width="5.5" height="5.5" fill="#8a5a2b" />
        ) : null,
      )}
    </svg>
  ),
  tiles: (
    <svg viewBox="0 0 32 32">
      <rect x="5" y="5" width="22" height="22" fill="#e9eef8" stroke="#52608a" strokeWidth="2" />
      <path d="M12.3 5 v22 M19.6 5 v22 M5 12.3 h22 M5 19.6 h22" stroke="#52608a" strokeWidth="1.2" />
    </svg>
  ),
  phone: (
    <svg viewBox="0 0 32 32">
      <rect x="10" y="3" width="13" height="26" rx="3" fill="#16203d" />
      <rect x="11.5" y="5.5" width="10" height="21" rx="1.5" fill="#9fc2ff" />
      <path d="M11.5 26.5 L21.5 5.5" stroke="#e0524f" strokeWidth="1.8" strokeDasharray="2 1.5" />
    </svg>
  ),
  tv: (
    <svg viewBox="0 0 32 32">
      <rect x="3" y="6" width="26" height="16" rx="1.5" fill="#16203d" />
      <rect x="4.5" y="7.5" width="23" height="13" fill="#9fc2ff" />
      <path d="M4.5 20.5 L27.5 7.5" stroke="#e0524f" strokeWidth="1.8" strokeDasharray="2 1.5" />
      <path d="M12 27 h8 M16 22 v5" stroke="#52608a" strokeWidth="2" />
    </svg>
  ),
  ladder: (
    <svg viewBox="0 0 32 32">
      <rect x="23" y="3" width="6" height="25" fill="#e8c9a8" />
      <path d="M3 28 h26" stroke="#52608a" strokeWidth="2" />
      <path d="M10 28 L22 5 M14 28 L24.5 8" stroke="#3b6fd4" strokeWidth="2" />
      <path d="M12 24 l3.6 1.5 M15 18 l3.6 1.5 M18 12 l3.6 1.5" stroke="#3b6fd4" strokeWidth="1.6" />
    </svg>
  ),
  pitch: (
    <svg viewBox="0 0 32 32">
      <rect x="3" y="7" width="26" height="18" fill="#7ccf7a" stroke="#fff" strokeWidth="1.5" />
      <path d="M16 7 v18" stroke="#fff" strokeWidth="1.2" />
      <circle cx="16" cy="16" r="3.4" fill="none" stroke="#fff" strokeWidth="1.2" />
      <path d="M3 25 L29 7" stroke="#e0524f" strokeWidth="1.8" strokeDasharray="2 1.5" />
    </svg>
  ),
  park: (
    <svg viewBox="0 0 32 32">
      <rect x="3" y="7" width="26" height="18" fill="#d6f0d0" stroke="#52608a" strokeWidth="1.5" />
      <circle cx="9" cy="12" r="3" fill="#5fae5a" />
      <circle cx="23" cy="20" r="3" fill="#5fae5a" />
      <path d="M3 25 L29 7" stroke="#b07a3c" strokeWidth="2.2" />
    </svg>
  ),
  zip: (
    <svg viewBox="0 0 32 32">
      <path d="M5 28 V8 M2 8 h7" stroke="#8a5a2b" strokeWidth="2.4" />
      <path d="M5 8 L30 26" stroke="#16203d" strokeWidth="1.6" />
      <circle cx="17" cy="19" r="2.6" fill="#e0763a" />
      <path d="M2 28 h28" stroke="#52608a" strokeWidth="2" />
    </svg>
  ),
  kite: (
    <svg viewBox="0 0 32 32">
      <path d="M23 3 L28 9 L23 16 L18 9 Z" fill="#e0524f" stroke="#16203d" strokeWidth="1.2" />
      <path d="M5 28 L23 16" stroke="#52608a" strokeWidth="1.2" />
      <circle cx="5" cy="26" r="2.2" fill="#3b6fd4" />
      <path d="M2 29 h28" stroke="#52608a" strokeWidth="2" />
    </svg>
  ),
  horizon: (
    <svg viewBox="0 0 32 32">
      <rect x="2" y="17" width="28" height="12" fill="#9fd3f0" />
      <path d="M2 17 h28" stroke="#3b6fd4" strokeWidth="1.6" />
      <circle cx="24" cy="10" r="4" fill="#f2b84b" />
      <path d="M6 17 v-7" stroke="#16203d" strokeWidth="2" />
      <circle cx="6" cy="8" r="2" fill="#16203d" />
    </svg>
  ),
};

/** The right triangle with a square on each side, their areas written in them. */
function SquaresFigure({ a, b, c, grid }) {
  const f = pythFigure(a, b, LW, LH);
  const mid = (list) => [
    list.reduce((s, p) => s + p[0], 0) / list.length,
    list.reduce((s, p) => s + p[1], 0) / list.length,
  ];
  const [ax, ay] = mid(f.sa);
  const [bx, by] = mid(f.sb);
  const [cx, cy] = mid(f.sc);
  const cells = (sqr, n) =>
    grid && n <= 12
      ? range(n - 1).map((i) => {
          const [x0, y0] = sqr[0];
          const [x1, y1] = sqr[1];
          const [x3, y3] = sqr[3];
          const t = (i + 1) / n;
          return (
            <g key={i} className="ra-sqgrid">
              <line x1={x0 + (x1 - x0) * t} y1={y0 + (y1 - y0) * t} x2={x3 + (x1 - x0) * t} y2={y3 + (y1 - y0) * t} />
              <line x1={x0 + (x3 - x0) * t} y1={y0 + (y3 - y0) * t} x2={x1 + (x3 - x0) * t} y2={y1 + (y3 - y0) * t} />
            </g>
          );
        })
      : null;
  return (
    <div className="ra-fig">
      <svg viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
        <polygon className="ra-on-a" points={pts(f.sa)} />
        <polygon className="ra-on-b" points={pts(f.sb)} />
        <polygon className="ra-on-c" points={pts(f.sc)} />
        {cells(f.sa, a)}
        {cells(f.sb, b)}
        <polygon className="ra-tri" points={pts(f.tri)} />
      </svg>
      <Tag x={ax} y={ay} w={LW} h={LH} tex={numTex(a * a, 2)} tone="is-a" />
      <Tag x={bx} y={by} w={LW} h={LH} tex={numTex(b * b, 2)} tone="is-b" />
      <Tag x={cx} y={cy} w={LW} h={LH} tex={numTex(c * c, 2)} tone="is-c" />
    </div>
  );
}

/** d ≈ 3,57 × √h: the curve of the root, and where his height stands on it. */
function HorizonCurve({ h, d }) {
  const X = (v) => 34 + (v / 400) * 214;
  const Y = (v) => 176 - (v / 75) * 160;
  const curve = range(81).map((i) => [X(i * 5), Y(3.57 * Math.sqrt(i * 5))]);
  return (
    <svg className="ra-curve" viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
      {[0, 100, 200, 300, 400].map((v) => (
        <g key={v}>
          <line className="ra-grid" x1={X(v)} x2={X(v)} y1={Y(0)} y2={Y(75)} />
          <text className="ra-grad" x={X(v)} y={Y(0) + 16}>
            {v}
          </text>
        </g>
      ))}
      {[0, 25, 50, 75].map((v) => (
        <g key={v}>
          <line className="ra-grid" x1={X(0)} x2={X(400)} y1={Y(v)} y2={Y(v)} />
          <text className="ra-grad ra-grad--left" x={X(0) - 6} y={Y(v) + 4}>
            {v}
          </text>
        </g>
      ))}
      <polyline className="ra-curve__line" points={pts(curve)} />
      <line className="ra-pinline" x1={X(h)} x2={X(h)} y1={Y(0)} y2={Y(d)} />
      <line className="ra-pinline" x1={X(0)} x2={X(h)} y1={Y(d)} y2={Y(d)} />
      <circle className="ra-curve__dot" cx={X(h)} cy={Y(d)} r="6" />
      <text className="ra-grad" x={X(400) - 4} y={Y(0) - 6}>
        h (m)
      </text>
      <text className="ra-grad ra-grad--left" x={X(0) + 40} y={Y(75) + 4}>
        d (km)
      </text>
    </svg>
  );
}

/** The picture of a situation, drawn from its numbers. */
function Scene({ id, p, r }) {
  const box = (w, h, fw = 230, fh = 170) => {
    const k = Math.min(fw / w, fh / h);
    return { k, x: (LW - w * k) / 2, y: (LH - h * k) / 2 };
  };
  const ground = <line className="ra-ground" x1="6" x2={LW - 6} y1="186" y2="186" />;
  if (id === 'garden' || id === 'photo' || id === 'chess' || id === 'tiles') {
    const max = { garden: 20, photo: 50, chess: 70, tiles: Math.sqrt(30) }[id];
    const s = 50 + (r.side / max) * 130;
    const x = (LW - s) / 2;
    const y = (LH - s) / 2;
    if (id === 'garden')
      return (
        <svg viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
          <rect x={x} y={y} width={s} height={s} className="ra-grass" />
          {range(6).map((i) => (
            <circle
              key={i}
              cx={x + s * (0.2 + 0.13 * i)}
              cy={y + s * (0.3 + ((i * 37) % 50) / 100)}
              r="4"
              className={i % 2 ? 'ra-flower' : 'ra-flower ra-flower--b'}
            />
          ))}
          <rect x={x} y={y} width={s} height={s} className="ra-fence" />
          {range(Math.max(4, Math.round(s / 18))).map((i) => {
            const t = (i * 4 * s) / Math.max(4, Math.round(s / 18));
            const side = Math.floor(t / s);
            const o = t % s;
            const [px, py] = [
              [x + o, y],
              [x + s, y + o],
              [x + s - o, y + s],
              [x, y + s - o],
            ][side];
            return <rect key={i} className="ra-post" x={px - 2.5} y={py - 2.5} width="5" height="5" />;
          })}
        </svg>
      );
    if (id === 'photo')
      return (
        <svg viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
          <rect x="0" y="0" width={LW} height={LH} className="ra-wallpaper" />
          <rect x={x - 6} y={y - 6} width={s + 12} height={s + 12} className="ra-frame-wood" />
          <rect x={x} y={y} width={s} height={s} className="ra-sky" />
          <circle cx={x + s * 0.72} cy={y + s * 0.28} r={s * 0.1} className="ra-sun" />
          <polygon
            points={pts([
              [x, y + s],
              [x + s * 0.35, y + s * 0.45],
              [x + s * 0.6, y + s * 0.75],
              [x + s * 0.8, y + s * 0.55],
              [x + s, y + s],
            ])}
            className="ra-hill"
          />
        </svg>
      );
    if (id === 'chess')
      return (
        <svg viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
          <rect x={x - 4} y={y - 4} width={s + 8} height={s + 8} className="ra-board-edge" />
          {range(64).map((i) => (
            <rect
              key={i}
              x={x + (i % 8) * (s / 8)}
              y={y + Math.floor(i / 8) * (s / 8)}
              width={s / 8}
              height={s / 8}
              className={(i + Math.floor(i / 8)) % 2 ? 'ra-dark' : 'ra-light'}
            />
          ))}
        </svg>
      );
    const per = 0.3 / r.side;
    return (
      <svg viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
        <rect x={x} y={y} width={s} height={s} className="ra-floor" />
        {r.rows * 0.3 > r.side + 1e-9 && (
          <>
            <rect
              x={x + (r.rows - 1) * per * s}
              y={y}
              width={s - (r.rows - 1) * per * s}
              height={s}
              className="ra-cut"
            />
            <rect
              x={x}
              y={y + (r.rows - 1) * per * s}
              width={s}
              height={s - (r.rows - 1) * per * s}
              className="ra-cut"
            />
          </>
        )}
        {range(r.rows).map((i) =>
          i ? (
            <g key={i} className="ra-joint">
              <line x1={x + i * per * s} x2={x + i * per * s} y1={y} y2={y + s} />
              <line y1={y + i * per * s} y2={y + i * per * s} x1={x} x2={x + s} />
            </g>
          ) : null,
        )}
        <rect x={x} y={y} width={s} height={s} className="ra-wallline" />
      </svg>
    );
  }
  if (id === 'phone' || id === 'tv') {
    const b = box(p.a, p.b, id === 'tv' ? 230 : 200, id === 'tv' ? 140 : 176);
    const w = p.a * b.k;
    const h = p.b * b.k;
    const y = id === 'tv' ? b.y - 12 : b.y;
    return (
      <svg viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
        {id === 'tv' && <path className="ra-stand" d={`M${LW / 2} ${y + h} v16 M${LW / 2 - 30} ${y + h + 18} h60`} />}
        <rect x={b.x - 5} y={y - 5} width={w + 10} height={h + 10} rx={id === 'tv' ? 3 : 10} className="ra-body" />
        <rect x={b.x} y={y} width={w} height={h} rx={id === 'tv' ? 1 : 5} className="ra-screen" />
        <line className="ra-diagonal" x1={b.x} y1={y + h} x2={b.x + w} y2={y} />
      </svg>
    );
  }
  if (id === 'ladder' || id === 'kite') {
    const k = id === 'ladder' ? 160 / 8 : Math.min(200 / 35, 160 / 100);
    const wallX = 214;
    const foot = id === 'ladder' ? wallX - p.a * k : 36;
    const topX = id === 'ladder' ? wallX : 36 + p.a * k;
    const topY = 186 - r.b * k;
    return (
      <svg viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
        <rect x="0" y="0" width={LW} height="186" className="ra-air" />
        {id === 'ladder' ? (
          <>
            <rect x={wallX} y="14" width="40" height="172" className="ra-bricks" />
            {range(10).map((i) => (
              <line key={i} className="ra-brickline" x1={wallX} x2={wallX + 40} y1={186 - i * 17} y2={186 - i * 17} />
            ))}
            <rect x={wallX + 8} y="40" width="24" height="30" className="ra-shutter" />
            <line className="ra-rail" x1={foot} y1="186" x2={topX} y2={topY} />
            <line className="ra-rail" x1={foot - 7} y1="186" x2={topX - 7} y2={topY + 2} />
            {range(Math.floor(p.L * 3)).map((i) => {
              const t = (i + 0.5) / Math.floor(p.L * 3);
              return (
                <line
                  key={i}
                  className="ra-rung"
                  x1={foot - 7 + (topX - foot) * t}
                  y1={186 + (topY - 186) * t + 1}
                  x2={foot + (topX - foot) * t}
                  y2={186 + (topY - 186) * t}
                />
              );
            })}
          </>
        ) : (
          <>
            <line className="ra-string" x1={foot} y1="178" x2={topX} y2={topY} />
            <line className="ra-plumb" x1={topX} y1={topY} x2={topX} y2="186" />
            <polygon
              className="ra-kite"
              points={pts([
                [topX, topY - 14],
                [topX + 10, topY],
                [topX, topY + 16],
                [topX - 10, topY],
              ])}
            />
            <circle cx={foot} cy="168" r="6" className="ra-kid" />
            <line className="ra-kidbody" x1={foot} y1="174" x2={foot} y2="186" />
          </>
        )}
        {ground}
      </svg>
    );
  }
  if (id === 'pitch' || id === 'park') {
    const b = box(p.a, p.b);
    const w = p.a * b.k;
    const h = p.b * b.k;
    return (
      <svg viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
        <rect x={b.x} y={b.y} width={w} height={h} className={id === 'pitch' ? 'ra-turf' : 'ra-lawn'} />
        {id === 'pitch' ? (
          <g className="ra-chalk">
            <rect x={b.x} y={b.y} width={w} height={h} />
            <line x1={b.x + w / 2} x2={b.x + w / 2} y1={b.y} y2={b.y + h} />
            <circle cx={b.x + w / 2} cy={b.y + h / 2} r={9.15 * b.k} />
            <rect x={b.x} y={b.y + h / 2 - 20.15 * b.k} width={16.5 * b.k} height={40.3 * b.k} />
            <rect x={b.x + w - 16.5 * b.k} y={b.y + h / 2 - 20.15 * b.k} width={16.5 * b.k} height={40.3 * b.k} />
          </g>
        ) : (
          <>
            <path className="ra-path ra-path--round" d={`M${b.x} ${b.y + h} H${b.x + w} V${b.y}`} />
            {[0.2, 0.45, 0.7].map((t, i) => (
              <circle key={t} cx={b.x + w * t} cy={b.y + h * (i % 2 ? 0.25 : 0.65)} r="9" className="ra-tree" />
            ))}
          </>
        )}
        <line className={id === 'pitch' ? 'ra-diagonal' : 'ra-path'} x1={b.x} y1={b.y + h} x2={b.x + w} y2={b.y} />
        <circle className="ra-runner" cx={b.x} cy={b.y + h} r="6" />
      </svg>
    );
  }
  if (id === 'zip') {
    const k = Math.min(210 / p.a, 150 / p.b);
    const x0 = 30;
    const top = 186 - p.b * k;
    return (
      <svg viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
        <rect x="0" y="0" width={LW} height="186" className="ra-air" />
        <rect x={x0 - 6} y={top} width="12" height={186 - top} className="ra-tower" />
        <rect x={x0 - 14} y={top - 4} width="28" height="6" className="ra-tower" />
        <line className="ra-cable" x1={x0} y1={top} x2={x0 + p.a * k} y2="186" />
        <circle className="ra-rider" cx={x0 + p.a * k * 0.45} cy={top + (186 - top) * 0.45 + 10} r="6" />
        {ground}
      </svg>
    );
  }
  if (id === 'horizon') {
    const eye = 186 - 14 - Math.log10(p.h + 1) * 50;
    return (
      <svg viewBox={`0 0 ${LW} ${LH}`} aria-hidden="true">
        <rect x="0" y="0" width={LW} height={LH} className="ra-air" />
        <path className="ra-sea" d={`M0 186 Q${LW / 2} 150 ${LW} 186 V${LH} H0 Z`} />
        <rect x="24" y={eye} width="10" height={186 - eye} className="ra-tower" />
        <circle cx="29" cy={eye - 6} r="6" className="ra-kid" />
        <line className="ra-sight" x1="29" y1={eye - 6} x2="200" y2="166" />
        <path className="ra-boat" d="M196 166 h18 l-4 6 h-10 z M205 166 v-12 l7 9" />
      </svg>
    );
  }
  return null;
}

function LifeStage({ sit, p, r, onTry }) {
  const q = sit.params[0];
  const tries = triesOf(sit, p);
  return (
    <div className="ra-life">
      <p className="ra-story" data-lab-story>
        <Say>{r.story}</Say>
      </p>
      <div className={`ra-life__figs${sit.id === 'own' ? ' is-own' : ''}`}>
        {sit.id !== 'own' && (
          <div className="ra-scene" data-lab-scene={sit.id}>
            <Scene id={sit.id} p={p} r={r} />
          </div>
        )}
        {sit.kind === 'square' && (
          <div className="ra-fig ra-fig--nested">
            <Nested sq={{ n: Math.floor(r.side + 1e-9), side: r.side }} size={LH} />
          </div>
        )}
        {(sit.kind === 'pyth' || sit.kind === 'leg') && (
          <SquaresFigure a={r.a} b={r.b} c={r.c} grid={sit.id === 'own'} />
        )}
        {sit.kind === 'horizon' && (
          <div className="ra-fig">
            <HorizonCurve h={r.h} d={r.value} />
          </div>
        )}
      </div>
      <div className="ra-steps">
        <div className="ra-steps__col">
          {r.steps.map((t) => (
            <Tex key={t}>{t}</Tex>
          ))}
        </div>
        <div className="ra-steps__col ra-more">
          {r.more.map((t) => (
            <Tex key={t}>{t}</Tex>
          ))}
        </div>
      </div>
      <div className="ra-tries" role="group" aria-label="Essaie aussi">
        <span className="ra-tries__cap">Essaie aussi</span>
        {tries.map((t) => (
          <button
            key={t.v}
            type="button"
            className={`ra-try${t.v === p[q.key] ? ' is-on' : ''}`}
            onClick={() => onTry(q.key, t.v)}
            data-lab-try={t.v}
          >
            <Tex>{`${frTex(t.v)}${unitTex(q.unit)}`}</Tex>
            <span className="ra-try__arrow">↓</span>
            <Tex>{`${numTex(t.value, 2)}${unitTex(sit.unit)}`}</Tex>
          </button>
        ))}
      </div>
    </div>
  );
}

function LifeControls({ sit, p, put, set, play }) {
  const setParam = (key, v) => put({ params: { ...set.params, [sit.id]: { ...p, [key]: v } } });
  return (
    <Panel title={sit.name} className="ra-controls">
      {sit.params.map((q) => (
        <div key={q.key} className="ra-param">
          <Slider
            name={q.key}
            label={q.label}
            value={p[q.key]}
            show={<Tex>{`${frTex(p[q.key])}${unitTex(q.unit)}`}</Tex>}
            min={q.min}
            max={q.max}
            step={q.step}
            onChange={(v) => setParam(q.key, v)}
          />
          <Stepper
            name={q.key}
            value={p[q.key]}
            show={<Tex>{frTex(p[q.key])}</Tex>}
            min={q.min}
            max={q.max}
            step={q.step}
            onStep={(v) => {
              play?.('tick', Math.round(v) % 10);
              setParam(q.key, v);
            }}
          />
        </div>
      ))}
    </Panel>
  );
}

// ───────────────────────── 5. the snail of Pythagoras ─────────────────────────

const SN = 420;
function SnailStage({ n }) {
  const p = snailOf(n);
  const SC = Math.min(96, 168 / Math.sqrt(n + 1)); // the snail fills its box at every size
  const X = (v) => SN / 2 + v[0] * SC;
  const Y = (v) => SN / 2 - v[1] * SC;
  const O = [0, 0];
  return (
    <div className="ra-snail">
      <div className="ra-snail__draw">
        <svg viewBox={`0 0 ${SN} ${SN}`} aria-hidden="true">
          {range(Math.floor(Math.sqrt(n + 1))).map((i) => (
            <circle key={i} className="ra-orbit" cx={SN / 2} cy={SN / 2} r={(i + 1) * SC} />
          ))}
          {range(n).map((i) => {
            const k = i + 1;
            const lit = isPerfect(k + 1);
            return (
              <polygon
                key={k}
                className={`ra-shell${lit ? ' is-lit' : ''}${k === n ? ' is-new' : ''}`}
                style={{ '--h': `${(k * 21) % 360}`, transformOrigin: `${SN / 2}px ${SN / 2}px` }}
                points={pts([O, p[i], p[k]].map((v) => [X(v), Y(v)]))}
              />
            );
          })}
          <line className="ra-shell-first" x1={X(O)} y1={Y(O)} x2={X(p[0])} y2={Y(p[0])} />
        </svg>
        {range(n).map((i) => {
          const k = i + 1;
          const [x, y] = p[k];
          const r = Math.hypot(x, y);
          const out = [x * (1 + 0.42 / r), y * (1 + 0.42 / r)];
          const m = Math.sqrt(k + 1);
          return (
            <Tag
              key={k}
              x={X(out)}
              y={Y(out)}
              w={SN}
              h={SN}
              tex={Number.isInteger(m) ? `\\sqrt{${k + 1}} = ${m}` : `\\sqrt{${k + 1}}`}
              tone={Number.isInteger(m) ? 'is-lit' : ''}
            />
          );
        })}
      </div>
      <svg className="ra-snail__line" viewBox="0 0 420 44" aria-hidden="true">
        <line className="ra-rule" x1="16" x2="404" y1="16" y2="16" />
        {range(5).map((v) => (
          <g key={v}>
            <line className="ra-tick" x1={16 + v * 90} x2={16 + v * 90} y1="10" y2="22" />
            <text className="ra-grad" x={16 + v * 90} y="38">
              {v}
            </text>
          </g>
        ))}
        {range(n + 1).map((i) => (
          <circle
            key={i}
            className={`ra-dot${isPerfect(i + 1) ? ' is-lit' : ''}`}
            cx={16 + Math.sqrt(i + 1) * 90}
            cy="16"
            r="4.5"
          />
        ))}
      </svg>
    </div>
  );
}

function SnailControls({ n, put, play, setState }) {
  const [grow, setGrow] = useState(false);
  useEffect(() => {
    if (!grow) return undefined;
    if (n >= SNAIL_MAX) {
      setGrow(false);
      return undefined;
    }
    const t = setTimeout(() => {
      play?.('hop', n);
      setState((s) => ({ ...s, snail: Math.min(SNAIL_MAX, rootSet(s).snail + 1) }));
    }, 420);
    return () => clearTimeout(t);
  }, [grow, n, play, setState]);
  const to = (v) => {
    setGrow(false);
    play?.(v > n ? 'hop' : 'undo', v);
    put({ snail: v });
  };
  const last = Math.sqrt(n + 1);
  return (
    <>
      <Panel title="Le triangle suivant" className="ra-controls">
        <Go onClick={() => to(n + 1)} disabled={n >= SNAIL_MAX} data-lab-snail-add>
          + Un triangle
        </Go>
        <div className="ra-row">
          <Go quiet onClick={() => to(n - 1)} disabled={n <= 1} data-lab-snail-remove>
            − Enlever
          </Go>
          <Go quiet onClick={() => (n >= SNAIL_MAX ? to(1) : setGrow((g) => !g))} data-lab-snail-grow>
            {grow ? '⏸ Pause' : n >= SNAIL_MAX ? '↺ Encore' : '▶ Pousser'}
          </Go>
        </div>
      </Panel>
      <Panel title="Le dernier triangle" className="ra-snail__last">
        <Tex>{`1^2 + \\left(\\sqrt{${n}}\\right)^2 = ${n + 1}`}</Tex>
        <Tex>{`\\sqrt{${n + 1}} ${relTex(last, 3)} ${numTex(last, 3)}`}</Tex>
        <Say>{`Ses deux côtés de l’angle droit : $1$ et $\\sqrt{${n}}$.`}</Say>
      </Panel>
    </>
  );
}

// ───────────────────────── 6. true or not? ─────────────────────────

function TestsStage({ set }) {
  const { pa, pb, sa, sb } = set;
  const prod = Math.sqrt(pa * pb);
  const both = Math.sqrt(pa) * Math.sqrt(pb);
  const rt = (v) => (isPerfect(v) ? frTex(Math.sqrt(v)) : `\\sqrt{${v}}`);
  const val = (v) => `${relTex(v, 3)} ${numTex(v, 3)}`;
  const PK = 520 / Math.max(prod, 6); // px for one unit of length: the bars always fill the card
  // the sum: two squares side by side, then the square of a + b — at a scale that fills the drawing
  const ra = Math.sqrt(sa);
  const rb = Math.sqrt(sb);
  const rs = Math.sqrt(sa + sb);
  const K = Math.min(150 / Math.max(ra, rb, rs), 490 / (ra + rb + rs));
  const base = 166;
  const x2 = 14 + (ra + rb) * K + 40;
  return (
    <div className="ra-tests">
      <section className="ra-test" data-lab-test="product">
        <h4 className="lk-cap">Une racine de produit</h4>
        <div className="ra-test__lines">
          <Tex>{`\\sqrt{${pa} \\times ${pb}} = \\sqrt{${pa * pb}} ${val(prod)}`}</Tex>
          <Tex>{`\\sqrt{${pa}} \\times \\sqrt{${pb}} = ${rt(pa)} \\times ${rt(pb)} ${val(both)}`}</Tex>
        </div>
        <svg viewBox="0 0 560 64" aria-hidden="true">
          <rect className="ra-barA" x="10" y="8" width={prod * PK} height="20" rx="5" />
          <rect className="ra-barB" x="10" y="36" width={both * PK} height="20" rx="5" />
        </svg>
        <p className="ra-note">
          <Say>{`Les deux barres ont la même longueur : $${numTex(prod, 3)}$.`}</Say>
        </p>
      </section>
      <section className="ra-test" data-lab-test="sum">
        <h4 className="lk-cap">Une racine de somme</h4>
        <div className="ra-test__lines">
          <Tex>{`\\sqrt{${sa} + ${sb}} = \\sqrt{${sa + sb}} ${val(rs)}`}</Tex>
          <Tex>{`\\sqrt{${sa}} + \\sqrt{${sb}} = ${rt(sa)} + ${rt(sb)} ${val(ra + rb)}`}</Tex>
        </div>
        <svg viewBox="0 0 560 200" aria-hidden="true">
          <rect className="ra-on-a" x="14" y={base - ra * K} width={ra * K} height={ra * K} />
          <rect className="ra-on-b" x={14 + ra * K} y={base - rb * K} width={rb * K} height={rb * K} />
          <line className="ra-measure ra-measure--a" x1="14" x2={14 + (ra + rb) * K} y1={base + 9} y2={base + 9} />
          <line className="ra-measure ra-measure--c" x1="14" x2={14 + rs * K} y1={base + 22} y2={base + 22} />
          <rect className="ra-on-c" x={x2} y={base - rs * K} width={rs * K} height={rs * K} />
          <line className="ra-measure ra-measure--c" x1={x2} x2={x2 + rs * K} y1={base + 9} y2={base + 9} />
          <line className="ra-gap" x1={14 + rs * K} x2={14 + (ra + rb) * K} y1={base + 22} y2={base + 22} />
        </svg>
        <p className="ra-note">
          <Say>{`Bout à bout, les côtés des carrés de $${sa}$ et $${sb}$ font $${numTex(ra + rb, 3)}$ ; le carré de $${sa + sb}$ a un côté de $${numTex(rs, 3)}$.`}</Say>
        </p>
      </section>
    </div>
  );
}

function TestsControls({ set, put }) {
  const slide = (key, label) => (
    <Slider
      name={key}
      label={label}
      value={set[key]}
      show={<Tex>{`${set[key]}`}</Tex>}
      min={1}
      max={50}
      onChange={(v) => put({ [key]: v })}
    />
  );
  return (
    <>
      <Panel title="Le produit" className="ra-controls">
        {slide('pa', 'a')}
        {slide('pb', 'b')}
      </Panel>
      <Panel title="La somme" className="ra-controls">
        {slide('sa', 'a')}
        {slide('sb', 'b')}
      </Panel>
    </>
  );
}

// ───────────────────────── 7. the calculator and the exact value ─────────────────────────

const KEYS = ['7', '8', '9', '4', '5', '6', '1', '2', '3', 'C', '0', '⌫'];
function CalcStage({ set, put, play }) {
  const N = Number(set.calc);
  const c = calculatorOf(N);
  const press = (k) => {
    play?.('click', Number(k) || 0);
    const t =
      k === 'C' ? '0' : k === '⌫' ? set.calc.slice(0, -1) || '0' : set.calc === '0' ? k : (set.calc + k).slice(0, 6);
    put({ calc: t });
  };
  const ex = exactTex(N);
  const sim = simplestOf(N);
  const perfect = isPerfect(N);
  return (
    <div className="ra-calc">
      <div className="ra-machine" role="group" aria-label="La calculatrice">
        <div className="ra-screen-lcd" data-lab-screen>
          <span className="ra-lcd__in">√({N})</span>
          <span className="ra-lcd__out">{c.screen}</span>
          <span className="ra-lcd__in">Ans² =</span>
          <span className={`ra-lcd__back${c.backExact ? '' : ' is-near'}`}>{c.back}</span>
        </div>
        <div className="ra-keys">
          {KEYS.map((k) => (
            <button
              key={k}
              type="button"
              className={`ra-key${/\d/.test(k) ? '' : ' is-fn'}`}
              onClick={() => press(k)}
              data-lab-key={k}
            >
              {k}
            </button>
          ))}
        </div>
      </div>
      <div className="ra-calc__read">
        <Panel title="Valeur exacte" className="ra-exact">
          <p className="ra-big">
            <Tex>{ex ? `\\sqrt{${frTex(N)}} = ${ex}` : `\\sqrt{${frTex(N)}}`}</Tex>
          </p>
          <Say>
            {perfect
              ? `$${frTex(N)}$ est un carré parfait : sa racine est un nombre entier.`
              : sim
                ? `$${frTex(N)} = ${sim.a * sim.a} \\times ${sim.b}$ et $\\sqrt{${sim.a * sim.a}} = ${sim.a}$.`
                : `Aucun carré parfait autre que $1$ ne divise $${frTex(N)}$ : on garde $\\sqrt{${frTex(N)}}$.`}
          </Say>
        </Panel>
        <Panel title="Valeurs approchées" className="ra-approx">
          {perfect ? (
            <Say>{`Rien à arrondir : $\\sqrt{${frTex(N)}} = ${ex}$.`}</Say>
          ) : (
            range(ZOOM_MAX + 1).map((d) => (
              <p key={d}>
                <small>{ZOOM_NAMES[d]}</small>
                <Tex>{`\\sqrt{${frTex(N)}} \\approx ${roundedRootTex(N, d)}`}</Tex>
              </p>
            ))
          )}
        </Panel>
        <p className="ra-note" data-lab-back>
          {c.backExact ? (
            <Say>{`Le carré de $${frTex(Math.sqrt(N))}$ redonne $${frTex(N)}$.`}</Say>
          ) : (
            <Say>{`Le carré du nombre affiché donne $${c.back.replace(',', '{,}').replace('…', '\\ldots')}$ : presque $${frTex(N)}$, pas tout à fait. L’écran montre une valeur approchée.`}</Say>
          )}
        </p>
      </div>
    </div>
  );
}

// ───────────────────────── the atelier ─────────────────────────

export function RootAtelier({ state, setState, play }) {
  const set = rootSet(state);
  const sq = squareOf(set.mode, set.tenths, set.area);
  const frame = frameAt(sq.areaH, set.zoom);
  const sit = situationOf(set.situation);
  const p = paramsOf(sit, set.params[sit.id]);
  const r = sit.solve(p);
  const put = (patch) => setState({ ...set, ...patch });
  const A = areaTex(sq.areaH);
  const view = set.view;

  const formula = {
    square:
      set.mode === 'side'
        ? `c = ${frTex(sq.side)} \\qquad A = ${frTex(sq.side)}^2 = ${A}`
        : `A = ${A} \\qquad c = \\sqrt{${A}} ${sq.whole ? `= ${sq.n}` : `\\approx ${numTex(sq.side)}`}`,
    ruler: `${frame.tex} \\qquad \\text{${ZOOM_NAMES[set.zoom]}}`,
    tiles: sq.whole
      ? `${sq.n}^2 = ${A} \\quad \\Rightarrow \\quad \\sqrt{${A}} = ${sq.n}`
      : `${frameAt(sq.areaH, 0).squaresTex} \\quad \\Rightarrow \\quad ${frameAt(sq.areaH, 0).tex}`,
    life: r.main,
    snail: `1^2 + \\left(\\sqrt{${set.snail}}\\right)^2 = ${set.snail + 1} \\qquad \\text{l’hypoténuse mesure } \\sqrt{${set.snail + 1}}${Number.isInteger(Math.sqrt(set.snail + 1)) ? ` = ${Math.sqrt(set.snail + 1)}` : ''}`,
    tests: `\\sqrt{${set.pa} \\times ${set.pb}} = \\sqrt{${set.pa}} \\times \\sqrt{${set.pb}} \\qquad \\sqrt{${set.sa} + ${set.sb}} \\neq \\sqrt{${set.sa}} + \\sqrt{${set.sb}}`,
    calc: (() => {
      const N = Number(set.calc);
      const ex = exactTex(N);
      return isPerfect(N)
        ? `\\sqrt{${frTex(N)}} = ${ex}`
        : `\\sqrt{${frTex(N)}} ${ex ? `= ${ex} ` : ''}\\approx ${roundedRootTex(N, 2)}`;
    })(),
  }[view];

  const side = {
    square: (
      <>
        <SquareControls set={set} sq={sq} put={put} play={play} />
        <BothWays sq={sq} set={set} />
      </>
    ),
    ruler: (
      <>
        <SquareControls set={set} sq={sq} put={put} play={play} />
        <ZoomHistory sq={sq} set={set} />
      </>
    ),
    tiles: null,
    life: (
      <>
        <LifeControls sit={sit} p={p} put={put} set={set} play={play} />
        <Panel title="Ce que ça donne" className="ra-result">
          <Tex>{r.steps.at(-1)}</Tex>
        </Panel>
      </>
    ),
    snail: <SnailControls n={set.snail} put={put} play={play} setState={setState} />,
    tests: <TestsControls set={set} put={put} />,
    calc: (
      <Panel title="Vers le carré" className="ra-controls">
        <Say>{`Un carré d’aire $${frTex(Number(set.calc))}$ a pour côté $\\sqrt{${frTex(Number(set.calc))}}$.`}</Say>
        <Go
          quiet
          onClick={() => put({ view: 'square', mode: 'area', area: clamp(Number(set.calc), 1, AREA_MAX), zoom: 0 })}
          disabled={Number(set.calc) < 1 || Number(set.calc) > AREA_MAX}
          data-lab-calc-send
        >
          Voir ce carré
        </Go>
      </Panel>
    ),
  }[view];

  return (
    <Atelier
      id="root-ruler"
      formula={<Tex>{formula}</Tex>}
      situations={
        <Situations
          items={SITUATIONS.map((s) => ({ id: s.id, icon: ICONS[s.id], name: s.name, line: s.line }))}
          on={view === 'life' ? set.situation : null}
          onPick={(id) => {
            play?.(
              'select',
              SITUATIONS.findIndex((s) => s.id === id),
            );
            put({ view: 'life', situation: id });
          }}
        />
      }
      side={side}
      data={{
        'data-lab-view': view,
        'data-lab-mode': set.mode,
        'data-lab-side': round2(sq.side),
        'data-lab-area': sq.area,
        'data-lab-zoom': set.zoom,
        'data-lab-low': frame.low,
        'data-lab-high': frame.high,
        'data-lab-exact': frame.exact,
        'data-lab-situation': set.situation,
        'data-lab-snail': set.snail,
        'data-lab-calc': set.calc,
      }}
    >
      <Tabs
        items={TABS}
        on={view}
        onPick={(v) => {
          play?.(
            'select',
            TABS.findIndex((t) => t.id === v),
          );
          put({ view: v });
        }}
      />
      <div className={`ra-view ra-view--${view}`}>
        {view === 'square' && <SquareStage set={set} sq={sq} put={put} play={play} fresh={!state} />}
        {view === 'ruler' && <RulerStage set={set} sq={sq} frame={frame} put={put} play={play} />}
        {view === 'tiles' && <TilesStage set={set} sq={sq} put={put} play={play} />}
        {view === 'life' && (
          <LifeStage
            sit={sit}
            p={p}
            r={r}
            onTry={(key, v) => {
              play?.('select', 2);
              put({ params: { ...set.params, [sit.id]: { ...p, [key]: v } } });
            }}
          />
        )}
        {view === 'snail' && <SnailStage n={set.snail} />}
        {view === 'tests' && <TestsStage set={set} />}
        {view === 'calc' && <CalcStage set={set} put={put} play={play} />}
      </div>
    </Atelier>
  );
}
