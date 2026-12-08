/**
 * « L’ATELIER DES CONVERSIONS » — the workbench's tool of the lesson on the conversions of compound quantities, of
 * areas and of volumes (`tools.js`, id `convert-atelier`). ONE real situation (or his own, « À moi ») and three views,
 * as tabs:
 *   Vitesses et débits   a rate he sets, the unit it is said in and the unit he wants: two bars — what passes during
 *                        the longer duration, and the slice of the shorter one —, the two measures converted, the
 *                        quotient;
 *   Aires                a square of one big unit, its side counted in the small one: rows of small squares, the power
 *                        of ten, a measure converted towards the small unit or towards the big one;
 *   Volumes              the same with a cube: layers of rows of small cubes.
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. The mathematics: `../convertAtelier.js`.
 */
import MathText from '../../../components/MathText';
import { Atelier, Chips, Panel, Situations, Stepper, Tabs, Tex } from './labKit';
import {
  NB,
  PAIRS,
  RATES,
  SHAPES,
  SITUATIONS,
  eqTex,
  kindOf,
  numTex,
  numText,
  pairsOf,
  rateOf,
  rateRows,
  rateTex,
  rateWords,
  shapeOf,
  shapeRows,
  shapeStart,
  shapeTex,
  shapeWords,
  situationOf,
  stepOf,
} from '../convertAtelier';
import './convertAtelier.css';

const VIEWS = [
  { id: 'rate', label: 'Vitesses et débits' },
  { id: 'area', label: 'Aires' },
  { id: 'volume', label: 'Volumes' },
];
const START = {
  sit: 'free',
  view: 'rate',
  v: SITUATIONS[0].v,
  from: SITUATIONS[0].from,
  to: SITUATIONS[0].to,
  area: { pair: 1, v: 2, dir: 'down' },
  volume: { pair: 0, v: 3, dir: 'down' },
};
const BOX = { w: 560, h: 170 };
const fx = (v) => v.toFixed(1);
const M = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const DIRS = [
  { id: 'down', label: 'vers la plus petite' },
  { id: 'up', label: 'vers la plus grande' },
];
/** A number in a sentence, « ≈ » before it when it is rounded. */
const shownText = (v) => `${eqTex(v) === '=' ? '' : '≈ '}${numText(v)}`;

/**
 * Two bars one above the other: what passes during the LONGER duration, and that duration; at their left, the slice
 * of the SHORTER one (never under 16 px: its width says « a small part », its label says how small).
 */
function Bars({ R, label }) {
  const x0 = 30;
  const wide = BOX.w - 60;
  const slice = R.time === 'same' ? wide : Math.max(16, wide / R.f);
  return (
    <svg className="ca-bars" viewBox={`0 0 ${BOX.w} ${BOX.h}`} role="img" aria-label={label} data-lab-slice={R.f}>
      <text x={BOX.w / 2} y="24" textAnchor="middle" className="ca-total" data-lab-total>
        {`${shownText(R.perLong)}${NB}${R.toA}`}
      </text>
      <rect x={x0} y="34" width={wide} height="46" rx="5" className="ca-bar" />
      <rect x={x0} y="34" width={fx(slice)} height="46" rx="5" className="ca-bar is-slice" />
      <rect x={x0} y="92" width={wide} height="22" rx="5" className="ca-time" />
      <rect x={x0} y="92" width={fx(slice)} height="22" rx="5" className="ca-time is-slice" />
      <text x={BOX.w / 2} y="108" textAnchor="middle" className="ca-long">
        {`1${NB}${R.long}`}
      </text>
      <path d={`M ${x0} 126 H ${fx(x0 + slice)} M ${x0} 120 v12 M ${fx(x0 + slice)} 120 v12`} className="ca-rule" />
      <text x={x0} y="152" className="ca-one" data-lab-one>
        {`1${NB}${R.short}${NB}: ${shownText(R.perShort)}${NB}${R.toA}`}
      </text>
      {R.time === 'same' ? null : (
        <text x={BOX.w - 30} y="152" textAnchor="end" className="ca-times">
          {`1${NB}${R.long} = ${numText(R.f)}${NB}${R.short}`}
        </text>
      )}
    </svg>
  );
}

/** The lines of a grid of `g` divisions on a parallelogram: its origin, its two edge vectors. */
function gridPath([ox, oy], [ux, uy], [vx, vy], g) {
  let d = '';
  for (let i = 0; i <= g; i++) {
    const t = i / g;
    d += `M ${fx(ox + ux * t)} ${fx(oy + uy * t)} l ${fx(vx)} ${fx(vy)} `;
    d += `M ${fx(ox + vx * t)} ${fx(oy + vy * t)} l ${fx(ux)} ${fx(uy)} `;
  }
  return d;
}
/**
 * The unit of the big measure, drawn: a square (or a cube) whose side is cut in the small unit — ten divisions when
 * the side counts ten, a finer dashed grid when it counts a hundred or a thousand. One small piece is filled.
 */
function Shape({ view, S, label }) {
  const g = S.p === 1 ? 10 : 20;
  const size = 132;
  const cube = view === 'volume';
  const depth = cube ? 46 : 0;
  const x0 = 36;
  const y0 = 22 + depth;
  const cell = size / g;
  const grid = `ca-grid${g > 10 ? ' is-many' : ''}`;
  return (
    <svg
      className="ca-shape"
      viewBox={`0 0 ${size + depth + 72} ${size + depth + 60}`}
      role="img"
      aria-label={label}
      data-lab-shape={view}
      data-lab-per={S.per}
    >
      <rect x={x0} y={y0} width={size} height={size} className="ca-face" />
      {cube ? (
        <>
          <path d={`M ${x0} ${y0} l ${depth} ${-depth} h ${size} l ${-depth} ${depth} Z`} className="ca-face is-top" />
          <path
            d={`M ${x0 + size} ${y0} l ${depth} ${-depth} v ${size} l ${-depth} ${depth} Z`}
            className="ca-face is-side"
          />
          <path d={gridPath([x0, y0], [size, 0], [depth, -depth], g)} className={grid} />
          <path d={gridPath([x0 + size, y0], [0, size], [depth, -depth], g)} className={grid} />
        </>
      ) : null}
      <path d={gridPath([x0, y0], [size, 0], [0, size], g)} className={grid} />
      <rect x={x0} y={fx(y0 + size - cell)} width={fx(cell)} height={fx(cell)} className="ca-piece" />
      <path
        d={`M ${x0} ${y0 + size + 12} h ${size} M ${x0} ${y0 + size + 6} v12 M ${x0 + size} ${y0 + size + 6} v12`}
        className="ca-rule"
      />
      <text x={x0 + size / 2} y={y0 + size + 36} textAnchor="middle" className="ca-one" data-lab-side-text>
        {`1${NB}${S.big} = ${numText(S.per)}${NB}${S.small}`}
      </text>
    </svg>
  );
}

export function ConvertAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));
  const isRate = s.view === 'rate';
  const kind = kindOf(s.from);
  const R = rateOf(s.v, s.from, s.to);
  const rows = rateRows(s.v, s.from, s.to);
  const G = isRate ? null : s[s.view];
  const S = isRate ? null : shapeOf(s.view, G.pair, G.v, G.dir);
  const span = isRate ? null : shapeStart(s.view, G.pair, G.dir);
  const putShape = (patch) => put({ [s.view]: { ...G, ...patch } });
  const unitsOf = (list) => list.map((u) => ({ id: u, label: u }));
  const sup = isRate ? '' : SHAPES[s.view].sup;

  const formula = <Tex>{isRate ? rateTex(s.v, s.from, s.to) : shapeTex(s.view, G.pair, G.v, G.dir)}</Tex>;
  const words = isRate ? rateWords(s.v, s.from, s.to) : shapeWords(s.view, G.pair, G.dir);
  const down = !isRate && G.dir === 'down';
  const fromUnit = isRate ? s.from : down ? S.bigU : S.smallU;
  const toUnit = isRate ? s.to : down ? S.smallU : S.bigU;
  const value = isRate ? s.v : G.v;
  const out = isRate ? R.out : S.out;

  const side = (
    <>
      <Panel title="La mesure">
        {isRate ? (
          <Stepper
            name="v"
            label={RATES[kind].name}
            value={s.v}
            show={`${numText(s.v)}${NB}${s.from}`}
            min={1}
            max={400}
            step={stepOf(s.v)}
            onStep={(v) => put({ v })}
          />
        ) : (
          <Stepper
            name="v"
            label={s.view === 'area' ? 'Une aire' : 'Un volume'}
            value={G.v}
            show={`${numText(G.v)}${NB}${fromUnit}`}
            min={span.step}
            max={span.max}
            step={span.step}
            onStep={(v) => putShape({ v })}
          />
        )}
      </Panel>
      <Panel title="Dans la vraie vie" className="ca-life" data-lab-life>
        <p>{`${numText(value)}${NB}${fromUnit}`}</p>
        <p>{`c’est ${shownText(out)}${NB}${toUnit}`}</p>
        {S?.litre ? <p>{`soit ${shownText(down ? S.out : G.v)}${NB}L`}</p> : null}
      </Panel>
    </>
  );

  return (
    <Atelier
      id="convert-atelier"
      formula={formula}
      side={side}
      situations={
        <Situations
          items={SITUATIONS}
          on={s.sit}
          onPick={(id) => {
            const next = situationOf(id);
            put(
              next.view === 'rate'
                ? { sit: id, view: 'rate', v: next.v, from: next.from, to: next.to }
                : { sit: id, view: next.view, [next.view]: { pair: next.pair, v: next.v, dir: next.dir } },
            );
          }}
        />
      }
      data={{
        'data-lab-view': s.view,
        'data-lab-sit': s.sit,
        'data-lab-v': value,
        'data-lab-from': fromUnit,
        'data-lab-to': toUnit,
        'data-lab-out': out,
        'data-lab-n': S?.n ?? 0,
        'data-lab-stage': 'idle',
      }}
    >
      <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />

      {isRate ? (
        <>
          <Bars R={R} label={`${numText(s.v)} ${s.from}, en ${s.to}`} />
          <div className="ca-pick">
            <Chips
              name="kind"
              label="Je convertis"
              on={kind}
              onPick={(k) =>
                k === kind ? null : put({ from: RATES[k].units[0], to: RATES[k].units[k === 'speed' ? 1 : 2] })
              }
              items={Object.entries(RATES).map(([id, k]) => ({ id, label: k.name.toLowerCase() }))}
            />
            <Chips
              name="from"
              label="De"
              on={s.from}
              onPick={(from) => put({ from })}
              items={unitsOf(RATES[kind].units)}
            />
            <Chips name="to" label="Vers" on={s.to} onPick={(to) => put({ to })} items={unitsOf(RATES[kind].units)} />
            <div className="ca-rows" data-lab-rows>
              <span className="ca-row" data-lab-top={R.upper}>
                <M>{rows.top}</M>
                <small>{RATES[kind].top}</small>
              </span>
              <span className="ca-row" data-lab-bottom={R.f}>
                <M>{rows.bottom}</M>
                <small>la durée</small>
              </span>
              <span className="ca-row is-kept" data-lab-result={R.out}>
                <M>{rows.calc}</M>
                <small>{s.to}</small>
              </span>
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="ca-stage">
            <Shape view={s.view} S={S} label={`1 ${S.bigU}, en ${S.smallU}`} />
            <div className="ca-rows is-column" data-lab-rows>
              <span className="ca-row" data-lab-side={S.p}>
                <M>{shapeRows(s.view, G.pair).side}</M>
                <small>{s.view === 'area' ? 'le côté' : 'l’arête'}</small>
              </span>
              <span className="ca-row" data-lab-unit={S.n}>
                <M>{shapeRows(s.view, G.pair).unit}</M>
                <small>{s.view === 'area' ? 'deux directions' : 'trois directions'}</small>
              </span>
              <span className="ca-row is-kept" data-lab-result={S.out}>
                <M>{`${numTex(G.v)} ${down ? '\\times' : '\\div'} 10^{${S.n}} = ${numTex(S.out)}`}</M>
                <small>{toUnit}</small>
              </span>
            </div>
          </div>
          <div className="ca-pick">
            <Chips
              name="pair"
              label="Les deux unités"
              on={G.pair}
              onPick={(pair) => putShape({ pair, v: shapeStart(s.view, pair, G.dir).v })}
              items={pairsOf(s.view).map((id) => ({ id, label: `${PAIRS[id][0]}${sup} et ${PAIRS[id][1]}${sup}` }))}
            />
            <Chips
              name="dir"
              label="Je convertis"
              on={G.dir}
              onPick={(dir) => (dir === G.dir ? null : putShape({ dir, v: shapeStart(s.view, G.pair, dir).v }))}
              items={DIRS}
            />
          </div>
        </>
      )}

      <p className="ca-words" data-lab-words>
        {words}
      </p>
    </Atelier>
  );
}
