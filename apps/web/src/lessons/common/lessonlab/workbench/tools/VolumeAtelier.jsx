/**
 * « L’ATELIER DES VOLUMES » — the workbench's tool of the lesson on the ball's volume (`tools.js`, id
 * `volume-atelier`). ONE object of a real situation (or his own, « À moi »): he sets its radius and its height, and
 * four views read it, as tabs:
 *   La boule            the ball of that radius in the cylinder that just holds it; × 2, × 3 on the radius: the volume
 *                       is multiplied by the cube, and the volume divided by r³ never moves;
 *   Exact ou arrondi    the object's exact volume (π kept), the calculator's display, the rounding he chooses;
 *   Démonter            he pulls the parts apart: each one's name, formula and exact volume;
 *   Ajouter, retrancher the volumes of the parts added — or the second part turned into a hollow, and taken away.
 * Nothing is asked, judged, counted or kept: `state` lives while the lab is open. The mathematics: `../volumeAtelier.js`.
 */
import MathText from '../../../components/MathText';
import { Atelier, Chips, Panel, Situations, Slider, Stepper, Tabs, Tex } from './labKit';
import {
  DIGITS,
  HEIGHTS,
  LAW,
  NB,
  RADII,
  SHAPE_NAME,
  SITUATIONS,
  ballFacts,
  canCarve,
  exactTex,
  exactVolumeTex,
  formulaTex,
  lifeLines,
  numTex,
  numText,
  objectOf,
  placeOf,
  placePieces,
  round,
  roundSteps,
  shownTex,
  situationOf,
  totalOf,
  valueOf,
  viewWords,
  volOf,
} from '../volumeAtelier';
import './volumeAtelier.css';

const VIEWS = [
  { id: 'ball', label: 'La boule' },
  { id: 'exact', label: 'Exact ou arrondi' },
  { id: 'parts', label: 'Démonter' },
  { id: 'total', label: 'Ajouter, retrancher' },
];
const BOX = { w: 560, h: 270 };
const BADGE = ['①', '②', '③'];
const START = {
  sit: 'free',
  view: 'ball',
  r: SITUATIONS[0].r,
  h: SITUATIONS[0].h,
  times: 1,
  digits: 1,
  gap: 0,
  hollow: null,
};
const fx = (v) => v.toFixed(1);
const M = ({ children }) => <MathText>{`$${children}$`}</MathText>;

/** One piece seen from the side: x its axis, y its foot (its opening, for a hole), w its width, t its height. */
function Piece({ p, x, y, w, t }) {
  const a = w / 2;
  const e = Math.max(a * 0.22, 3); // the flattening of a disc seen from the side
  const cls = `va-piece va-piece--${p.s}${p.hole ? ' is-hole' : ''}`;
  if (p.hole) {
    // carved DOWN from the opening
    const d =
      p.s === 'cone'
        ? `M ${fx(x - a)} ${fx(y)} L ${fx(x)} ${fx(y + t)} L ${fx(x + a)} ${fx(y)}`
        : p.s === 'half' || p.s === 'ball'
          ? `M ${fx(x - a)} ${fx(y)} A ${fx(a)} ${fx(t)} 0 0 0 ${fx(x + a)} ${fx(y)}`
          : `M ${fx(x - a)} ${fx(y)} V ${fx(y + t)} H ${fx(x + a)} V ${fx(y)}`;
    return (
      <g className={cls}>
        <path d={d} />
        <ellipse cx={fx(x)} cy={fx(y)} rx={fx(a)} ry={fx(p.s === 'box' || p.s === 'pyr' ? 0.1 : e)} />
      </g>
    );
  }
  if (p.s === 'ball')
    return (
      <g className={cls}>
        <circle cx={fx(x)} cy={fx(y - t / 2)} r={fx(a)} />
        <ellipse cx={fx(x)} cy={fx(y - t / 2)} rx={fx(a)} ry={fx(e)} className="va-seam" />
      </g>
    );
  if (p.s === 'half')
    return (
      <g className={cls}>
        {p.flip ? (
          <path d={`M ${fx(x - a)} ${fx(y - t)} A ${fx(a)} ${fx(t)} 0 0 0 ${fx(x + a)} ${fx(y - t)} Z`} />
        ) : (
          <path d={`M ${fx(x - a)} ${fx(y)} A ${fx(a)} ${fx(t)} 0 0 1 ${fx(x + a)} ${fx(y)} Z`} />
        )}
        <ellipse cx={fx(x)} cy={fx(p.flip ? y - t : y)} rx={fx(a)} ry={fx(e)} className="va-seam" />
      </g>
    );
  if (p.s === 'cyl')
    return (
      <g className={cls}>
        <rect x={fx(x - a)} y={fx(y - t)} width={fx(w)} height={fx(t)} />
        <ellipse cx={fx(x)} cy={fx(y - t)} rx={fx(a)} ry={fx(e)} className="va-seam" />
        <ellipse cx={fx(x)} cy={fx(y)} rx={fx(a)} ry={fx(e)} className="va-seam" />
      </g>
    );
  if (p.s === 'cone')
    return (
      <g className={cls}>
        {p.flip ? (
          <path d={`M ${fx(x - a)} ${fx(y - t)} L ${fx(x)} ${fx(y)} L ${fx(x + a)} ${fx(y - t)} Z`} />
        ) : (
          <path d={`M ${fx(x - a)} ${fx(y)} L ${fx(x)} ${fx(y - t)} L ${fx(x + a)} ${fx(y)} Z`} />
        )}
        <ellipse cx={fx(x)} cy={fx(p.flip ? y - t : y)} rx={fx(a)} ry={fx(e)} className="va-seam" />
      </g>
    );
  if (p.s === 'box')
    return (
      <g className={cls}>
        <rect x={fx(x - a)} y={fx(y - t)} width={fx(w)} height={fx(t)} />
      </g>
    );
  return (
    <g className={cls}>
      <path d={`M ${fx(x - a)} ${fx(y)} L ${fx(x)} ${fx(y - t)} L ${fx(x + a)} ${fx(y)} Z`} />
      <path d={`M ${fx(x)} ${fx(y - t)} V ${fx(y)}`} className="va-seam" />
    </g>
  );
}

/** The object drawn: its pieces from the ground up, a badge beside each, its radius under it. */
function Figure({ pieces, unit, gap, label, cylinder }) {
  const { spots } = placePieces(pieces, { ...BOX, gap });
  const ground = BOX.h - 34;
  const widest = Math.max(...spots.map((s) => s.w));
  const base = spots[0];
  return (
    <svg className="va-figure" viewBox={`0 0 ${BOX.w} ${BOX.h}`} role="img" aria-label={label}>
      <line x1="16" y1={ground} x2={BOX.w - 16} y2={ground} className="va-ground" />
      {cylinder ? (
        <rect
          x={fx(base.x - base.w / 2)}
          y={fx(base.y - base.t)}
          width={fx(base.w)}
          height={fx(base.t)}
          className="va-holder"
          data-lab-holder
        />
      ) : null}
      {spots.map((s) => (
        <g key={s.i} data-lab-piece={s.p.s} data-lab-hole={s.p.hole ? 'true' : 'false'}>
          <Piece {...s} />
        </g>
      ))}
      {spots.length > 1
        ? spots.map((s) => (
            <text
              key={s.i}
              x={fx(s.x + widest / 2 + 14)}
              y={fx(s.p.hole ? s.y + Math.min(s.t, 40) / 2 + 5 : s.y - s.t / 2 + 5)}
              className="va-badge"
            >
              {BADGE[s.i]}
            </text>
          ))
        : null}
      <path
        d={`M ${fx(base.x)} ${ground + 14} H ${fx(base.x + base.w / 2)} M ${fx(base.x)} ${ground + 9} v10 M ${fx(base.x + base.w / 2)} ${ground + 9} v10`}
        className="va-rule"
      />
      <text x={fx(base.x + base.w / 4)} y={ground + 30} textAnchor="middle" className="va-len" data-lab-radius>
        {`r = ${numText(base.p.r)}${NB}${unit}`}
      </text>
    </svg>
  );
}

export function VolumeAtelier({ state, setState }) {
  const s = { ...START, ...(state ?? {}) };
  const put = (patch) => setState((w) => ({ ...START, ...(w ?? {}), ...patch }));
  const sit = situationOf(s.sit);
  const O = objectOf(sit, s);
  const pieces = O.pieces;
  const total = totalOf(pieces);
  const u3 = `\\text{${NB}${sit.unit}}^3`;
  const B = ballFacts(O.r, s.times);
  const steps = roundSteps(total.value, s.digits);
  const digit = DIGITS.find((d) => d.id === s.digits) ?? DIGITS[1];
  const ballPiece = [{ s: 'ball', r: B.r, h: 2 * B.r, hole: false, flip: false }];
  const needsHeight = sit.parts.some((p) => !['ball', 'half'].includes(p.s));
  const sum = pieces
    .map(
      (p, i) =>
        `${i ? (p.hole ? '-' : '+') : ''} ${exactVolumeTex({ pi: volOf(p).pi ? volOf(p).k : 0, plain: volOf(p).pi ? 0 : volOf(p).k })}`,
    )
    .join(' ')
    .trim();

  const formula = {
    ball: (
      <Tex>{`V = \\dfrac{4}{3} \\times \\pi \\times ${numTex(B.r)}^3 = ${exactTex(B.k)}\\pi \\approx ${numTex(B.ball)}${u3}`}</Tex>
    ),
    exact: <Tex>{`V = ${exactVolumeTex(total)}${u3} \\qquad V \\approx ${numTex(steps.rounded, s.digits)}${u3}`}</Tex>,
    parts: <Tex>{[...new Set(pieces.map((p) => LAW[p.s]))].join(' \\qquad ')}</Tex>,
    total: (
      <Tex>
        {pieces.length > 1
          ? `V = ${sum} = ${exactVolumeTex(total)}${u3}`
          : `V = ${formulaTex(pieces[0])} = ${exactVolumeTex(total)}${u3}`}
      </Tex>
    ),
  }[s.view];

  const words = {
    ball: viewWords.ball(s.times),
    exact: viewWords.exact(steps.up),
    parts: viewWords.parts(pieces.length),
    total: viewWords.total(O.carved, pieces.length),
  }[s.view];

  const side = (
    <>
      <Panel title="Le solide">
        <Stepper
          name="radius"
          label="Rayon"
          value={O.r}
          show={`${numText(O.r)}${NB}${sit.unit}`}
          min={RADII[0]}
          max={RADII[1]}
          onStep={(r) => put({ r })}
        />
        {needsHeight ? (
          <Stepper
            name="height"
            label="Hauteur"
            value={s.h}
            show={`${numText(s.h)}${NB}${sit.unit}`}
            min={HEIGHTS[0]}
            max={HEIGHTS[1]}
            onStep={(h) => put({ h })}
          />
        ) : null}
      </Panel>
      <Panel title="Dans la vraie vie" className="va-life" data-lab-life>
        {lifeLines(sit, O.r, s.h).map((t) => (
          <p key={t}>{t}</p>
        ))}
      </Panel>
    </>
  );

  return (
    <Atelier
      id="volume-atelier"
      formula={formula}
      side={side}
      situations={
        <Situations
          items={SITUATIONS}
          on={s.sit}
          onPick={(id) => {
            const next = situationOf(id);
            put({ sit: id, r: next.r, h: next.h, times: 1, gap: 0, hollow: null });
          }}
        />
      }
      data={{
        'data-lab-view': s.view,
        'data-lab-sit': s.sit,
        'data-lab-r': O.r,
        'data-lab-h': s.h,
        'data-lab-times': s.times,
        'data-lab-digits': s.digits,
        'data-lab-gap': s.gap,
        'data-lab-carved': O.carved ? 'true' : 'false',
        'data-lab-volume': round(total.value, 3),
        'data-lab-stage': 'idle',
      }}
    >
      <Tabs items={VIEWS} on={s.view} onPick={(view) => put({ view })} />
      {s.view === 'ball' ? (
        <Figure pieces={ballPiece} unit={sit.unit} gap={0} label="Une boule dans son cylindre" cylinder />
      ) : (
        <Figure pieces={pieces} unit={sit.unit} gap={s.view === 'parts' ? s.gap : 0} label={sit.name} />
      )}

      {s.view === 'ball' ? (
        <div className="va-pick">
          <Chips
            name="times"
            label="Rayon"
            on={s.times}
            onPick={(times) => put({ times })}
            items={[
              { id: 1, label: `${numText(O.r)}${NB}${sit.unit}` },
              { id: 2, label: '× 2' },
              { id: 3, label: '× 3' },
            ]}
          />
          <div className="va-rows" data-lab-rows>
            <span className="va-row" data-lab-ball={round(B.ball, 1)}>
              <M>{`V \\approx ${numTex(B.ball)}`}</M>
              <small>la boule</small>
            </span>
            <span className="va-row" data-lab-cube={B.cube}>
              <M>{`r^3 = ${numTex(B.cube)}`}</M>
              <small>le cube du rayon</small>
            </span>
            <span className="va-row is-kept" data-lab-quotient={round(B.quotient, 2)}>
              <M>{`V \\div r^3 \\approx ${numTex(B.quotient, 2)}`}</M>
              <small>toujours le même</small>
            </span>
            <span className="va-row" data-lab-share={round(B.share, 3)}>
              <M>{'\\dfrac{2}{3}'}</M>
              <small>de son cylindre</small>
            </span>
            <span className="va-row" data-lab-grown={B.grown}>
              <M>{`V \\times ${B.grown}`}</M>
              <small>{s.times === 1 ? 'rayon de départ' : `rayon × ${s.times}`}</small>
            </span>
          </div>
        </div>
      ) : null}

      {s.view === 'exact' ? (
        <div className="va-pick">
          <Chips
            name="digits"
            label="J’arrondis"
            on={s.digits}
            onPick={(digits) => put({ digits })}
            items={DIGITS.map((d) => ({ id: d.id, label: d.label }))}
          />
          <p className="va-screen" data-lab-screen={round(total.value, 6)}>
            <small>calculatrice</small>
            <M>{`${exactVolumeTex(total)} = ${shownTex(total.value)}`}</M>
          </p>
          <p
            className="va-result"
            data-lab-result={steps.rounded}
            data-lab-next={steps.next}
            data-lab-up={steps.up ? 'true' : 'false'}
          >
            Le chiffre suivant est <M>{String(steps.next)}</M>
            {`${NB}: ${digit.word}, `}
            <M>{`V \\approx ${numTex(steps.rounded, s.digits)}${u3}`}</M>
          </p>
        </div>
      ) : null}

      {s.view === 'parts' ? (
        <div className="va-pick">
          <Slider
            name="gap"
            label="Écarter les pièces"
            value={s.gap}
            show={s.gap ? 'démonté' : 'assemblé'}
            min={0}
            max={36}
            step={6}
            onChange={(gap) => put({ gap })}
          />
          <div className="va-rows" data-lab-rows>
            {pieces.map((p, i) => (
              <span
                key={i}
                className={`va-row${p.hole ? ' is-hole' : ''}`}
                data-lab-part={p.s}
                data-lab-place={placeOf(pieces, i)}
                data-lab-value={round(valueOf(p), 3)}
              >
                <M>{`${formulaTex(p)} = ${exactVolumeTex({ pi: volOf(p).pi ? volOf(p).k : 0, plain: volOf(p).pi ? 0 : volOf(p).k })}`}</M>
                <small>
                  {pieces.length > 1 ? `${BADGE[i]} ` : ''}
                  {SHAPE_NAME[p.s]}
                  {pieces.length > 1 ? `, ${placeOf(pieces, i)}` : ''}
                </small>
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {s.view === 'total' ? (
        <div className="va-pick">
          {canCarve(sit) ? (
            <Chips
              name="hollow"
              label="La partie ②"
              on={O.carved ? 'hole' : 'full'}
              onPick={(id) => put({ hollow: id === 'hole' })}
              items={[
                { id: 'full', label: 'pleine, posée dessus' },
                { id: 'hole', label: 'un creux' },
              ]}
            />
          ) : null}
          <p className="va-result" data-lab-result={round(total.value, 1)} data-lab-exact={exactVolumeTex(total)}>
            {pieces.length > 1 ? (O.carved ? 'Une différence' : 'Une somme') : 'Une seule pièce'}
            {`${NB}: `}
            <M>{`V = ${exactVolumeTex(total)}${u3} \\approx ${numTex(total.value)}${u3}`}</M>
          </p>
        </div>
      ) : null}

      <p className="va-words" data-lab-words>
        {words}
      </p>
    </Atelier>
  );
}
