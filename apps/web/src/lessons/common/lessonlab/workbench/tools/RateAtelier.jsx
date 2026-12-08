/**
 * « L’ATELIER DES GRANDEURS COMPOSÉES » — the workbench's tool of the lesson on speed, flow and mass per volume
 * (`tools.js`, id `rate-atelier`). ONE real situation (or his own, « À moi ») gives two measures he sets, and three
 * views read them, as tabs:
 *   Le quotient   the upper measure cut in as many equal cells as the lower one counts: one cell is the quantity;
 *                 × 2, × 3 on BOTH measures: the quotient does not move;
 *   Prévoir       the quantity is kept: a lower measure he sets gives a product, an upper one a quotient — the strip
 *                 lays one cell for each unit;
 *   Les unités    the units of that calculation, worked as fractions, step by step.
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. The mathematics: `../rateAtelier.js`.
 */
import MathText from '../../../components/MathText';
import { Atelier, Chips, Panel, Situations, Stepper, Tabs, Tex } from './labKit';
import {
  KIND,
  NB,
  SITUATIONS,
  bareName,
  cellsOf,
  eqTex,
  forecastOf,
  forecastSides,
  formulaTex,
  knownLabel,
  lifeLines,
  numTex,
  numText,
  quotientOf,
  round,
  situationOf,
  stepOf,
  stepsOf,
  unitOf,
  unitsTex,
  viewWords,
} from '../rateAtelier';
import './rateAtelier.css';

const VIEWS = [
  { id: 'quotient', label: 'Le quotient' },
  { id: 'forecast', label: 'Prévoir' },
  { id: 'units', label: 'Les unités' },
];
const BOX = { w: 560, h: 190 };
const START = {
  sit: 'free',
  view: 'quotient',
  a: SITUATIONS[0].a,
  b: SITUATIONS[0].b,
  times: 1,
  mode: 'times',
  known: null,
  step: 0,
};
const fx = (v) => v.toFixed(1);
const M = ({ children }) => <MathText>{`$${children}$`}</MathText>;
const STEP_WORDS = { times: ['écrire', 'simplifier'], divide: ['écrire', 'retourner', 'simplifier'] };

/**
 * The strip: `n` cells side by side (the last one may be a part of a cell), each worth `per`; when there are too many
 * cells to draw, ONE bar. Above it the total, under it what one cell is.
 */
function Strip({ n, per, perUnit, total, totalUnit, oneUnit, label }) {
  const cells = cellsOf(n);
  const x0 = 30;
  const wide = BOX.w - 60;
  const y = 64;
  const tall = 62;
  const size = cells.length ? wide / n : wide;
  let x = x0;
  return (
    <svg
      className="ra-strip"
      viewBox={`0 0 ${BOX.w} ${BOX.h}`}
      role="img"
      aria-label={label}
      data-lab-cells={cells.length}
    >
      <path d={`M ${x0} 40 H ${x0 + wide} M ${x0} 34 v12 M ${x0 + wide} 34 v12`} className="ra-rule" />
      <text x={BOX.w / 2} y="26" textAnchor="middle" className="ra-total" data-lab-total>
        {`${numText(total)}${NB}${totalUnit}`}
      </text>
      {cells.length ? (
        cells.map((part, i) => {
          const at = x;
          x += size * part;
          return (
            <g key={i}>
              <rect
                x={fx(at)}
                y={y}
                width={fx(size * part)}
                height={tall}
                rx="4"
                className={`ra-cell${part < 1 ? ' is-part' : ''}`}
              />
              {size * part > 46 ? (
                <text x={fx(at + (size * part) / 2)} y={y + tall / 2 + 5} textAnchor="middle" className="ra-per">
                  {numText(per * part)}
                </text>
              ) : null}
            </g>
          );
        })
      ) : (
        <g>
          <rect x={x0} y={y} width={wide} height={tall} rx="4" className="ra-cell is-many" />
          <text x={BOX.w / 2} y={y + tall / 2 + 5} textAnchor="middle" className="ra-per">
            {`${numText(n)} × ${numText(per)}`}
          </text>
        </g>
      )}
      <path
        d={`M ${x0} ${y + tall + 12} H ${fx(x0 + Math.min(size, wide))} M ${x0} ${y + tall + 6} v12 M ${fx(x0 + Math.min(size, wide))} ${y + tall + 6} v12`}
        className="ra-rule ra-rule--one"
      />
      <text x={x0} y={y + tall + 36} className="ra-one" data-lab-one>
        {cells.length
          ? `1${NB}${oneUnit}${NB}: ${numText(per)}${NB}${perUnit}`
          : `chaque ${oneUnit}${NB}: ${numText(per)}${NB}${perUnit}`}
      </text>
    </svg>
  );
}

export function RateAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));
  const S = situationOf(s.sit);
  const K = KIND[S.kind];
  const unit = unitOf(S);
  const Q = quotientOf(s.a, s.b, s.view === 'quotient' ? s.times : 1);
  const sides = forecastSides(S, s.mode);
  const known = s.known ?? (s.mode === 'times' ? s.b : s.a);
  const found = forecastOf(Q.rate, s.mode, known);
  const steps = stepsOf(s.mode);
  const step = Math.min(s.step, steps - 1);
  const modes = [
    { id: 'times', label: knownLabel(K.bottomName) },
    { id: 'divide', label: knownLabel(K.topName) },
  ];
  const pickMode = (mode) => put({ mode, known: null, step: 0 });

  const formula = <Tex>{formulaTex(S, s.view, { ...Q, mode: s.mode, known, found })}</Tex>;
  const words = {
    quotient: viewWords.quotient(S, Q.rate, s.times),
    forecast: viewWords.forecast(S, s.mode),
    units: viewWords.units(S, s.mode, step),
  }[s.view];

  const side = (
    <>
      <Panel title="Les deux mesures">
        <Stepper
          name="a"
          label={bareName(K.topName)}
          value={s.a}
          show={`${numText(s.a)}${NB}${S.uA}`}
          min={stepOf(S.maxA)}
          max={S.maxA}
          step={stepOf(S.maxA)}
          onStep={(a) => put({ a, known: null })}
        />
        <Stepper
          name="b"
          label={bareName(K.bottomName)}
          value={s.b}
          show={`${numText(s.b)}${NB}${S.uB}`}
          min={stepOf(S.maxB)}
          max={S.maxB}
          step={stepOf(S.maxB)}
          onStep={(b) => put({ b, known: null })}
        />
      </Panel>
      <Panel title="Dans la vraie vie" className="ra-life" data-lab-life>
        {lifeLines(S, s.a, s.b).map((t) => (
          <p key={t}>{t}</p>
        ))}
      </Panel>
    </>
  );

  return (
    <Atelier
      id="rate-atelier"
      formula={formula}
      side={side}
      situations={
        <Situations
          items={SITUATIONS}
          on={s.sit}
          onPick={(id) => {
            const next = situationOf(id);
            put({ sit: id, a: next.a, b: next.b, times: 1, known: null, step: 0 });
          }}
        />
      }
      data={{
        'data-lab-view': s.view,
        'data-lab-sit': s.sit,
        'data-lab-kind': S.kind,
        'data-lab-a': Q.a,
        'data-lab-b': Q.b,
        'data-lab-rate': round(Q.rate, 4),
        'data-lab-times': s.times,
        'data-lab-mode': s.mode,
        'data-lab-known': known,
        'data-lab-found': round(found, 4),
        'data-lab-step': step,
        'data-lab-stage': 'idle',
      }}
    >
      <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />

      {s.view === 'quotient' ? (
        <>
          <Strip
            n={Q.b}
            per={Q.rate}
            perUnit={S.uA}
            total={Q.a}
            totalUnit={S.uA}
            oneUnit={S.uB}
            label={`${numText(Q.a)} ${S.uA} en ${numText(Q.b)} ${S.uB}`}
          />
          <div className="ra-pick">
            <Chips
              name="times"
              label="Les deux mesures"
              on={s.times}
              onPick={(times) => put({ times })}
              items={[
                { id: 1, label: 'telles quelles' },
                { id: 2, label: '× 2' },
                { id: 3, label: '× 3' },
              ]}
            />
            <div className="ra-rows" data-lab-rows>
              <span className="ra-row" data-lab-top={Q.a}>
                <M>{`${K.top} = ${numTex(Q.a)}`}</M>
                <small>{S.uA}</small>
              </span>
              <span className="ra-row" data-lab-bottom={Q.b}>
                <M>{`${K.bottom} = ${numTex(Q.b)}`}</M>
                <small>{S.uB}</small>
              </span>
              <span className="ra-row is-kept" data-lab-quotient={round(Q.rate, 4)}>
                <M>{`${K.top} \\div ${K.bottom} ${eqTex(Q.rate)} ${numTex(Q.rate)}`}</M>
                <small>{`${unit}, toujours`}</small>
              </span>
            </div>
          </div>
        </>
      ) : null}

      {s.view === 'forecast' ? (
        <>
          <Strip
            n={s.mode === 'times' ? known : found}
            per={Q.rate}
            perUnit={S.uA}
            total={s.mode === 'times' ? found : known}
            totalUnit={S.uA}
            oneUnit={S.uB}
            label={`${numText(Q.rate)} ${unit}`}
          />
          <div className="ra-pick">
            <Chips name="mode" label="Je sais que" on={s.mode} onPick={pickMode} items={modes} />
            <Stepper
              name="known"
              label={s.mode === 'times' ? `${K.bottom} =` : `${K.top} =`}
              value={known}
              show={`${numText(known)}${NB}${sides.knownUnit}`}
              min={stepOf(sides.max)}
              max={sides.max}
              step={stepOf(sides.max)}
              onStep={(v) => put({ known: v })}
            />
            <p className="ra-result" data-lab-result={round(found, 4)}>
              {s.mode === 'times' ? 'Un produit' : 'Un quotient'}
              {`${NB}: `}
              <M>
                {s.mode === 'times'
                  ? `${numTex(Q.rate)} \\times ${numTex(known)} ${eqTex(found)} ${numTex(found)}\\text{${NB}${S.uA}}`
                  : `${numTex(known)} \\div ${numTex(Q.rate)} ${eqTex(found)} ${numTex(found)}\\text{${NB}${S.uB}}`}
              </M>
            </p>
          </div>
        </>
      ) : null}

      {s.view === 'units' ? (
        <>
          <div className="ra-board" data-lab-board={step}>
            <small>
              {s.mode === 'times'
                ? `${numText(Q.rate)}${NB}${unit} × ${numText(known)}${NB}${S.uB}`
                : `${numText(known)}${NB}${S.uA} ÷ ${numText(Q.rate)}${NB}${unit}`}
            </small>
            <Tex>{unitsTex(S, s.mode, step)}</Tex>
          </div>
          <div className="ra-pick">
            <Chips name="mode" label="Le calcul" on={s.mode} onPick={pickMode} items={modes} />
            <Chips
              name="step"
              label="Les unités"
              on={step}
              onPick={(k) => put({ step: k })}
              items={STEP_WORDS[s.mode].map((label, id) => ({ id, label }))}
            />
          </div>
        </>
      ) : null}

      <p className="ra-words" data-lab-words>
        {words}
      </p>
    </Atelier>
  );
}
