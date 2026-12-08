/**
 * « L’ATELIER DU TRIANGLE RECTANGLE » — the workbench's tool of the chapter « Trigonométrie » (`tools.js`, id
 * `trig-atelier`). ONE right triangle of a real situation (or his own, « À moi »): he sets its angle with the ground and
 * its leaning length, and five views read it, as tabs:
 *   Les côtés       the angle looked at (in A or in C) colours the hypotenuse, the adjacent side, the opposite side;
 *   Les quotients   he shrinks the triangle: the lengths change, the three bars of cos, sin, tan do not;
 *   Une longueur    a length known, a length asked: the line that links them, × or ÷, the result;
 *   Un angle        two lengths: their quotient, then the angle the calculator goes back to;
 *   Tout le triangle two data, and the tool that finds each other measure (Pythagore, 90° −, cos, sin, tan).
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. The mathematics: `../trigAtelier.js`.
 */
import MathText from '../../../components/MathText';
import { Atelier, Chips, Panel, Situations, Slider, Stepper, Tabs, Tex } from './labKit';
import {
  ANGLE,
  ANGLES,
  GIVES,
  HYPS,
  LINES,
  LINE_NAME,
  NB,
  PAIRS,
  ROLE_NAME,
  SIDE,
  SIDES,
  SITUATIONS,
  TOOL_NAME,
  angleStep,
  angleTex,
  itemTex,
  lengthStep,
  lengthTex,
  lifeLines,
  numTex,
  numText,
  placeTri,
  ratiosOf,
  rolesOf,
  round,
  situationOf,
  solveOf,
  triOf,
  viewWords,
} from '../trigAtelier';
import './trigAtelier.css';

const VIEWS = [
  { id: 'sides', label: 'Les côtés' },
  { id: 'ratio', label: 'Les quotients' },
  { id: 'length', label: 'Une longueur' },
  { id: 'angle', label: 'Un angle' },
  { id: 'solve', label: 'Tout le triangle' },
];
const BOX = { w: 560, h: 290 };
const START = {
  sit: 'free',
  view: 'sides',
  a: SITUATIONS[0].a,
  L: SITUATIONS[0].L,
  corner: 'a',
  zoom: 100,
  known: 'L',
  want: 'h',
  pair: 'hL',
  give: 'aL',
};
const fx = (v) => v.toFixed(1);
const M = ({ children }) => <MathText>{`$${children}$`}</MathText>;

/** The arc of the angle at V between the rays to P and Q, and a point beyond its middle for the label. */
function arc(V, P, Q, r) {
  const unit = (p) => {
    const [x, y] = [p.x - V.x, p.y - V.y];
    const n = Math.hypot(x, y) || 1;
    return { x: V.x + (x / n) * r, y: V.y + (y / n) * r, ux: x / n, uy: y / n };
  };
  const [s, e] = [unit(P), unit(Q)];
  const sweep = s.ux * e.uy - s.uy * e.ux > 0 ? 1 : 0;
  return {
    d: `M ${fx(s.x)} ${fx(s.y)} A ${r} ${r} 0 0 ${sweep} ${fx(e.x)} ${fx(e.y)}`,
    mid: { x: V.x + ((s.ux + e.ux) / 2) * (r + 20), y: V.y + ((s.uy + e.uy) / 2) * (r + 20) },
  };
}

/** The triangle, drawn: the sides in the colour of their role, what is written on each, the two acute angles. */
function Figure({ T, s, unit, show }) {
  const k = s.view === 'ratio' ? s.zoom / 100 : 1;
  const { A, B, C } = placeTri(T, { ...BOX, zoom: k });
  const R = rolesOf(s.corner);
  const ends = { d: [A, B], h: [B, C], L: [A, C] };
  const at = {
    d: { x: (A.x + B.x) / 2, y: A.y + 22, anchor: 'middle' },
    h: { x: B.x + 10, y: (B.y + C.y) / 2 + 5, anchor: 'start' },
    L: { x: (A.x + C.x) / 2 - 10, y: (A.y + C.y) / 2 - 10, anchor: 'end' },
  };
  const arcA = arc(A, B, C, 30);
  const arcC = arc(C, B, A, 26);
  const q = 12;
  return (
    <svg className="tg-figure" viewBox={`0 0 ${BOX.w} ${BOX.h}`} role="img" aria-label="Le triangle rectangle ABC">
      <line x1="16" y1={fx(A.y)} x2={BOX.w - 16} y2={fx(A.y)} className="tg-ground" />
      <polygon points={`${fx(A.x)},${fx(A.y)} ${fx(B.x)},${fx(B.y)} ${fx(C.x)},${fx(C.y)}`} className="tg-face" />
      <path d={`M ${fx(B.x - q)} ${fx(B.y)} V ${fx(B.y - q)} H ${fx(B.x)}`} className="tg-square" />
      {SIDES.map((key) => (
        <g
          key={key}
          data-lab-side={SIDE[key]}
          data-lab-role={R[key]}
          data-lab-len={show[key] ? numText(T[key] * k) : ''}
        >
          <line
            x1={fx(ends[key][0].x)}
            y1={fx(ends[key][0].y)}
            x2={fx(ends[key][1].x)}
            y2={fx(ends[key][1].y)}
            className={`tg-side tg-side--${R[key]}${show[key] ? '' : ' is-asked'}`}
          />
          <text x={fx(at[key].x)} y={fx(at[key].y)} textAnchor={at[key].anchor} className={`tg-len tg-len--${R[key]}`}>
            {show[key] ? `${numText(T[key] * k)}${NB}${unit}` : '?'}
          </text>
        </g>
      ))}
      <path d={arcA.d} className={`tg-arc${s.corner === 'a' ? ' is-on' : ''}`} />
      <path d={arcC.d} className={`tg-arc${s.corner === 'c' ? ' is-on' : ''}`} />
      <text x={fx(arcA.mid.x + 8)} y={fx(arcA.mid.y + 4)} textAnchor="start" className="tg-deg" data-lab-angle="BAC">
        {show.a ? `${numText(T.a, 0)}°` : '?'}
      </text>
      <text x={fx(arcC.mid.x - 4)} y={fx(arcC.mid.y + 12)} textAnchor="end" className="tg-deg" data-lab-angle="ACB">
        {show.c ? `${numText(T.c, 0)}°` : '?'}
      </text>
      <text x={fx(A.x - 12)} y={fx(A.y + 6)} textAnchor="end" className="tg-letter">
        A
      </text>
      <text x={fx(B.x + 8)} y={fx(B.y + 20)} textAnchor="start" className="tg-letter">
        B
      </text>
      <text x={fx(C.x + 6)} y={fx(C.y - 8)} textAnchor="start" className="tg-letter">
        C
      </text>
    </svg>
  );
}

export function TrigAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));
  const sit = situationOf(s.sit);
  const T = triOf(s.a, s.L);
  const R = rolesOf(s.corner);
  const want = s.want === s.known ? SIDES.find((k) => k !== s.known) : s.want;
  const L = lengthStep(T, s.corner, s.known, want);
  const G = angleStep(T, s.corner, s.pair);
  const rows = solveOf(T, s.give);
  const ratios = ratiosOf(T, s.corner);
  const pairSides = PAIRS.find((p) => p.id === s.pair).sides;
  const giveKnown = GIVES.find((g) => g.id === s.give).known;

  // what the figure writes in each view: only what the view starts from
  const all = { d: true, h: true, L: true, a: true, c: true };
  const show = {
    sides: all,
    ratio: all,
    length: { [s.known]: true, [s.corner]: true },
    angle: { [pairSides[0]]: true, [pairSides[1]]: true },
    solve: Object.fromEntries(giveKnown.map((k) => [k, true])),
  }[s.view];

  const [adj, opp] = s.corner === 'a' ? ['d', 'h'] : ['h', 'd'];
  const formula = {
    sides: (
      <Tex>
        {`\\text{hypoténuse${NB}: }[${SIDE.L}] \\qquad \\text{adjacent à }${ANGLE[s.corner]}\\text{${NB}: }[${SIDE[adj]}] \\qquad \\text{opposé${NB}: }[${SIDE[opp]}]`}
      </Tex>
    ),
    ratio: (
      <Tex>
        {ratios
          .map((r) => `\\${LINES[r.line]} ${ANGLE[s.corner]} = \\dfrac{${SIDE[r.top]}}{${SIDE[r.bottom]}}`)
          .join(' \\qquad ')}
      </Tex>
    ),
    length: <Tex>{lengthTex(T, s.corner, s.known, want).join(' \\qquad ')}</Tex>,
    angle: <Tex>{angleTex(T, s.corner, s.pair).join(' \\qquad ')}</Tex>,
    solve: <Tex>{`${ANGLE.a} + ${ANGLE.c} = 90^\\circ \\qquad AB^2 + BC^2 = AC^2`}</Tex>,
  }[s.view];

  const roleChips = SIDES.map((k) => ({ id: k, label: `${ROLE_NAME[R[k]]} [${SIDE[k]}]` }));
  const words = {
    sides: viewWords.sides(s.corner),
    ratio: viewWords.ratio(),
    length: viewWords.length(L.onTop),
    angle: viewWords.angle(G.line),
    solve: viewWords.solve(),
  }[s.view];

  const side = (
    <>
      <Panel title="Le triangle">
        <Stepper
          name="angle"
          label="Angle en A"
          value={s.a}
          show={`${s.a}°`}
          min={ANGLES[0]}
          max={ANGLES[1]}
          onStep={(a) => put({ a })}
        />
        <Stepper
          name="hyp"
          label="Longueur AC"
          value={s.L}
          show={`${numText(s.L)}${NB}${sit.unit}`}
          min={HYPS[0]}
          max={HYPS[1]}
          onStep={(v) => put({ L: v })}
        />
        <Chips
          name="corner"
          label="Angle regardé"
          on={s.corner}
          onPick={(corner) => put({ corner })}
          items={[
            { id: 'a', label: 'en A' },
            { id: 'c', label: 'en C' },
          ]}
        />
      </Panel>
      <Panel title="Dans la vraie vie" className="tg-life" data-lab-life>
        {lifeLines(s.sit, T, sit.unit).map((t) => (
          <p key={t}>{t}</p>
        ))}
      </Panel>
    </>
  );

  return (
    <Atelier
      id="trig-atelier"
      formula={formula}
      side={side}
      situations={
        <Situations
          items={SITUATIONS}
          on={s.sit}
          onPick={(id) => {
            const next = situationOf(id);
            put({ sit: id, a: next.a, L: next.L, zoom: 100 });
          }}
        />
      }
      data={{
        'data-lab-view': s.view,
        'data-lab-sit': s.sit,
        'data-lab-a': s.a,
        'data-lab-l': s.L,
        'data-lab-corner': s.corner,
        'data-lab-zoom': s.zoom,
        'data-lab-stage': 'idle',
      }}
    >
      <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />
      <Figure T={T} s={s} unit={sit.unit} show={show} />

      {s.view === 'sides' ? (
        <div className="tg-legend" data-lab-legend>
          {SIDES.map((k) => (
            <span key={k} className={`tg-tag tg-tag--${R[k]}`} data-lab-name={`${SIDE[k]}:${R[k]}`}>
              <b>[{SIDE[k]}]</b> {ROLE_NAME[R[k]]}
            </span>
          ))}
        </div>
      ) : null}

      {s.view === 'ratio' ? (
        <div className="tg-ratio">
          <Slider
            name="zoom"
            label="Taille du triangle"
            value={s.zoom}
            show={`${s.zoom}${NB}%`}
            min={40}
            max={100}
            step={5}
            onChange={(zoom) => put({ zoom })}
          />
          <div className="tg-bars">
            {ratios.map((r) => (
              <div key={r.line} className="tg-bar" data-lab-ratio={LINES[r.line]} data-lab-quotient={round(r.value, 3)}>
                <M>
                  {`\\${LINES[r.line]} = \\dfrac{${numTex((T[r.top] * s.zoom) / 100)}}{${numTex((T[r.bottom] * s.zoom) / 100)}}`}
                </M>
                <span className="tg-bar__track">
                  <span className="tg-bar__fill" style={{ width: `${Math.min(100, (r.value / 2) * 100)}%` }} />
                </span>
                <b>
                  <M>{`\\approx ${numTex(r.value, 2)}`}</M>
                </b>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {s.view === 'length' ? (
        <div className="tg-pick">
          <Chips
            name="known"
            label="Je connais"
            on={s.known}
            onPick={(known) => put({ known, want: known === want ? s.known : want })}
            items={roleChips}
          />
          <Chips
            name="want"
            label="Je cherche"
            on={want}
            onPick={(w) => put({ want: w })}
            items={roleChips.filter((c) => c.id !== s.known)}
          />
          <p className="tg-result" data-lab-result={round(L.value)} data-lab-line={LINES[L.line]}>
            Avec le <b>{LINE_NAME[L.line]}</b>
            {`${NB}: `}
            <M>{`${SIDE[want]} \\approx ${numTex(L.value)}\\text{${NB}${sit.unit}}`}</M>
          </p>
        </div>
      ) : null}

      {s.view === 'angle' ? (
        <div className="tg-pick">
          <Chips
            name="pair"
            label="Je connais"
            on={s.pair}
            onPick={(pair) => put({ pair })}
            items={PAIRS.map((p) => ({ id: p.id, label: `[${SIDE[p.sides[0]]}] et [${SIDE[p.sides[1]]}]` }))}
          />
          <p className="tg-result" data-lab-result={round(G.deg, 0)} data-lab-line={LINES[G.line]}>
            Avec la touche <M>{`\\text{arc}${LINES[G.line]}`}</M>
            {`${NB}: `}
            <M>{`${ANGLE[s.corner]} \\approx ${numTex(G.deg, 0)}^\\circ`}</M>
          </p>
        </div>
      ) : null}

      {s.view === 'solve' ? (
        <div className="tg-pick">
          <Chips name="give" label="Je connais" on={s.give} onPick={(give) => put({ give })} items={GIVES} />
          <div className="tg-rows" data-lab-rows>
            {rows.map((r) => (
              <span
                key={r.item}
                className={`tg-row${r.tool === 'given' ? ' is-given' : ''}`}
                data-lab-row={r.item}
                data-lab-tool-used={r.tool}
              >
                <M>{itemTex(r.item, r.value, sit.unit)}</M>
                <small>{TOOL_NAME[r.tool]}</small>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <p className="tg-words" data-lab-words>
        {words}
      </p>
    </Atelier>
  );
}
