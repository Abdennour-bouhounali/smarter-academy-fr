/**
 * THE FIELD of the kinds `stakes` and `level`: a meadow at the foot of a mountain, measured by two rulers that are
 * OBJECTS of the place — the POLE on the left (heights) and the PLATES along the ground. Drawn in the scene's SVG
 * (1080 × 478); the mountain behind is pale and answers no hand.
 */
import { frText } from '../../numberGallery/rules';

export const FIELD = { GROUND: 396, TOP: 146, X0: 200, XW: 640, POLE: 150 };
const same = (a, b) => Math.abs(a - b) < 1e-7;
const marks = ({ lo, hi }, step) => {
  const out = [];
  for (let v = lo; v <= hi + 1e-9; v += step) out.push(Math.round(v * 1e6) / 1e6);
  return out;
};

/** The two scales of a field: where a number of the ground and a height stand in the scene. */
export function scaleOf(S) {
  const KX = FIELD.XW / (S.x.hi - S.x.lo);
  const KY = (FIELD.GROUND - FIELD.TOP) / (S.y.hi - S.y.lo);
  return {
    KX,
    KY,
    px: (x) => FIELD.X0 + (x - S.x.lo) * KX,
    py: (y) => FIELD.GROUND - (y - S.y.lo) * KY,
    xAt: (sx) => S.x.lo + (sx - FIELD.X0) / KX,
    yAt: (sy) => S.y.lo + (FIELD.GROUND - sy) / KY,
  };
}

/** The far mountain, the meadow's floor and its pines: a picture. `ox`, `sw`: the wide scene's offset and width. */
export function Mountain({ ox, sw, near = true }) {
  const { GROUND } = FIELD;
  return (
    <>
      <path
        className="st-ridge st-ridge--far"
        d={`M${-ox} ${GROUND}L${-ox} 250L80 190L210 262L360 150L520 250L700 170L860 262L1000 200L${sw - ox} 250L${sw - ox} ${GROUND}Z`}
      />
      {near ? (
        <path
          className="st-ridge"
          d={`M${-ox} ${GROUND}L${-ox} 320L140 280L330 330L560 268L760 326L940 286L${sw - ox} 330L${sw - ox} ${GROUND}Z`}
        />
      ) : null}
      <rect x={-ox} y={GROUND} width={sw} height={478 - GROUND} className="fl-floor" />
      <path d={`M${-ox} ${GROUND}H${sw - ox}`} className="fl-groundline" />
      {[40, 92, 990].map((x, i) => (
        <path
          key={x}
          className="st-pine"
          d={`M${x} ${GROUND}v-14M${x - 15} ${GROUND - 14}L${x} ${GROUND - 50 - (i % 2) * 10}L${x + 15} ${GROUND - 14}Z`}
        />
      ))}
    </>
  );
}

/** The pole, its marks and numbers, the plates along the ground, the pale grid between them. */
export function Rulers({ S, lit = [] }) {
  const { GROUND, TOP, X0, XW, POLE } = FIELD;
  const { px, py } = scaleOf(S);
  const major = (v) => same(Math.round((v - S.y.lo) / S.y.tick), (v - S.y.lo) / S.y.tick);
  const ys = marks(S.y, S.y.step);
  const xs = marks(S.x, S.x.tick ?? S.x.step);
  return (
    <>
      {ys.filter(major).map((v) => (
        <path key={`g${v}`} className="st-grid" d={`M${POLE} ${py(v)}H${X0 + XW + 30}`} />
      ))}
      {xs.map((v) => (
        <path key={`v${v}`} className="st-grid st-grid--x" d={`M${px(v)} ${GROUND}V${TOP}`} />
      ))}
      <path className="st-pole" d={`M${POLE} ${GROUND}V${TOP - 14}`} />
      {ys.map((v) => (
        <path key={`t${v}`} className="st-tick" d={`M${POLE - (major(v) ? 12 : 6)} ${py(v)}H${POLE}`} />
      ))}
      {ys.filter(major).map((v) => (
        <text key={`n${v}`} className="st-num" x={POLE - 17} y={py(v) + 5} textAnchor="end">
          {frText(v)}
        </text>
      ))}
      <text className="st-unit" x={POLE - 8} y={TOP - 22} textAnchor="end">
        {S.y.unit}
      </text>
      {xs.map((v) => (
        <g key={`p${v}`} className={lit.some((l) => same(l, v)) ? 'st-plate is-lit' : 'st-plate'}>
          <path className="st-tick" d={`M${px(v)} ${GROUND}v8`} />
          <text className="st-num" x={px(v)} y={GROUND + 26} textAnchor="middle">
            {frText(v)}
          </text>
        </g>
      ))}
      <text className="st-unit" x={X0 + XW + 34} y={GROUND + 26}>
        {S.x.unit}
      </text>
    </>
  );
}
