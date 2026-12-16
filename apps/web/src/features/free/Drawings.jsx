import { Tex } from './Rich';
import { spaced } from './words';

/**
 * THE OTHER DRAWINGS of the free content, beside the geometric figures of Figure.jsx: a script of blocks, a graph, a
 * table, a rectangle cut in parcels, solids, piles of cubes, the Earth. Each takes its object as the content writes it.
 */
const NAVY = '#0b2a6f';
const Label = ({ x, y, children, className, anchor }) => (
  <text className={className} x={x} y={y} style={anchor && { textAnchor: anchor }}>
    {children}
  </text>
);

/** « (20) » a number typed in a block, « [longueur] » a variable, the rest words. */
const Piece = ({ children }) => {
  const m = /^([([])(.*)[)\]]$/.exec(children);
  return m ? <i className={m[1] === '[' ? 'var' : undefined}>{m[2]}</i> : spaced(children);
};
const Block = ({ block: [kind, ...parts] }) => {
  if (kind !== 'loop')
    return (
      <b className={`b-${kind}`}>
        {parts.map((p, i) => (
          <Piece key={i}>{p}</Piece>
        ))}
      </b>
    );
  const head = parts.slice(
    0,
    parts.findIndex((p) => Array.isArray(p)),
  );
  return (
    <div className="b-loop">
      <b>
        {head.map((p, i) => (
          <Piece key={i}>{p}</Piece>
        ))}
      </b>
      {parts
        .slice(head.length)
        .map((p, i) =>
          Array.isArray(p) ? p.map((inside, j) => <Block key={`${i}.${j}`} block={inside} />) : <b key={i}>{p}</b>,
        )}
    </div>
  );
};
const readOut = (blocks) =>
  blocks
    .map(([, ...parts]) =>
      parts.map((p) => (Array.isArray(p) ? ` : ${readOut(p)} ;` : p.replace(/[()[\]]/g, ''))).join(''),
    )
    .join(', ');
function Script({ blocks }) {
  return (
    <div className="fr-script" role="img" aria-label={readOut(blocks)}>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </div>
  );
}

/**
 * A graph: one unit has the same length on both axes. `curve`: points of a smooth curve; `line`: two ends; `paths`: several
 * broken lines, each `[name, points, where its name goes]`.
 */
function Graph({ x: [x0, x1], y: [y0, y1], names = ['x', 'y'], curve, line, paths = [], dots = [], label }) {
  const u = Math.min(330 / (x1 - x0), 260 / (y1 - y0));
  const at = ([x, y]) => [34 + (x - x0) * u, 26 + (y1 - y) * u];
  const path = (points) => `M${points.map((p) => at(p).join(' ')).join('L')}`;
  const w = 34 + (x1 - x0) * u + 26;
  const h = 26 + (y1 - y0) * u + (names[0].length > 2 ? 46 : 30); // a long name goes under the numbers
  const whole = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  /** Through every point given: three more between two of them, on the parabola of the neighbours. */
  const smooth = (points) =>
    points.flatMap((p, i) => {
      const next = points[i + 1];
      if (!next) return [p];
      const [a, b, c] = i + 2 < points.length ? [p, next, points[i + 2]] : [points[i - 1], p, next];
      const value = (x) =>
        (a[1] * (x - b[0]) * (x - c[0])) / ((a[0] - b[0]) * (a[0] - c[0])) +
        (b[1] * (x - a[0]) * (x - c[0])) / ((b[0] - a[0]) * (b[0] - c[0])) +
        (c[1] * (x - a[0]) * (x - b[0])) / ((c[0] - a[0]) * (c[0] - b[0]));
      return [0, 0.25, 0.5, 0.75].map((t) => {
        const x = p[0] + t * (next[0] - p[0]);
        return [x, value(x)];
      });
    });
  const [ox, oy] = at([0, 0]);
  return (
    <svg className="fr-fig wide" viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label}>
      {whole(x0, x1).map((x) => (
        <path
          key={`x${x}`}
          className="grid"
          d={path([
            [x, y0],
            [x, y1],
          ])}
        />
      ))}
      {whole(y0, y1).map((y) => (
        <path
          key={`y${y}`}
          className="grid"
          d={path([
            [x0, y],
            [x1, y],
          ])}
        />
      ))}
      <path className="axis" d={`M${ox} ${at([0, y0])[1]}V10M${at([x0, 0])[0]} ${oy}H${w - 8}`} />
      <path className="tip" d={`M${ox} 4l-5 10h10zM${w - 2} ${oy}l-10-5v10z`} />
      {whole(x0, x1).map((x) => (
        <Label key={x} className="tick" x={at([x, 0])[0] - (x ? 0 : 12)} y={oy + 15}>
          {x}
        </Label>
      ))}
      {whole(y0, y1).map(
        (y) =>
          y !== 0 && (
            <Label key={y} className="tick" x={ox - 13} y={at([0, y])[1]}>
              {y}
            </Label>
          ),
      )}
      <Label className="tick" x={ox + 10} y={10} anchor="start">
        {names[1]}
      </Label>
      <Label className="tick" x={w - 4} y={oy + (names[0].length > 2 ? 33 : -14)} anchor="end">
        {names[0]}
      </Label>
      {curve && <path className="curve" d={path(smooth(curve))} />}
      {line && <path className="curve" d={path(line)} />}
      {paths.map(([name, points, where], i) => (
        <g key={name}>
          <path className={`curve ${i ? 'second' : ''}`} d={path(points)} />
          <Label className="point" x={at(where)[0]} y={at(where)[1]}>
            {name}
          </Label>
        </g>
      ))}
      {dots.map(([x, y, name]) => (
        <g key={`${x} ${y}`}>
          <circle className="dot" cx={at([x, y])[0]} cy={at([x, y])[1]} r="5.5" />
          {name && (
            <Label className="point" x={at([x, y])[0] + 16} y={at([x, y])[1] + 14}>
              {name}
            </Label>
          )}
        </g>
      ))}
    </svg>
  );
}

const Table = ({ rows }) => (
  <table className="fr-table">
    <tbody>
      {rows.map(([head, ...cells]) => (
        <tr key={head}>
          <th scope="row">{head}</th>
          {cells.map((c, i) => (
            <td key={i}>{c}</td>
          ))}
        </tr>
      ))}
    </tbody>
  </table>
);

/** A rectangle cut in parcels: the lengths outside, the areas inside. */
const PARCEL = ['#a5b4fc', '#8be9f7', '#ffd25e', '#ddd6fe'];
function Area({ cols, rows, cells, label }) {
  const total = (list) => list.reduce((sum, [, size]) => sum + size, 0);
  const u = 290 / total(cols);
  let y = 34;
  return (
    <svg className="fr-fig" viewBox={`0 0 340 ${total(rows) * u + 46}`} role="img" aria-label={label}>
      {rows.map(([name, size], i) => {
        const top = y;
        y += size * u;
        let x = 40;
        return (
          <g key={name + i}>
            <Label className="point" x="20" y={top + (size * u) / 2}>
              {name}
            </Label>
            {cols.map(([head, wide], j) => {
              const left = x;
              x += wide * u;
              return (
                <g key={head + j}>
                  <rect
                    x={left}
                    y={top}
                    width={wide * u}
                    height={size * u}
                    fill={PARCEL[i * 2 + j]}
                    stroke={NAVY}
                    strokeWidth="3"
                  />
                  <Label className="bare" x={left + (wide * u) / 2} y={top + (size * u) / 2}>
                    {cells[i][j]}
                  </Label>
                  {i === 0 && (
                    <Label className="point" x={left + (wide * u) / 2} y="18">
                      {head}
                    </Label>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

/** A cylinder, a silo (a cylinder under half a ball), or a ball cut by a plane with its right triangle. */
function Solid({ shape, radius, height, label }) {
  if (shape === 'cutball')
    return (
      <svg className="fr-fig" viewBox="0 0 300 260" role="img" aria-label={label}>
        <circle className="ball" cx="150" cy="130" r="110" />
        <ellipse cx="150" cy="64" rx="88" ry="20" fill="#ddd6fe" stroke={NAVY} strokeWidth="3" />
        <path className="side" d="M150 130V64H238Z" />
        <path className="mark" d="M150 77h13V64" />
        {[
          [150, 130, 'O', -16, 8],
          [150, 64, 'H', -16, -4],
          [238, 64, 'M', 18, -6],
        ].map(([x, y, name, dx, dy]) => (
          <g key={name}>
            <circle cx={x} cy={y} r="3.5" />
            <Label className="point" x={x + dx} y={y + dy}>
              {name}
            </Label>
          </g>
        ))}
        <Label x="119" y="102">
          {spaced(height)}
        </Label>
        <Label x="222" y="112">
          {spaced(radius)}
        </Label>
      </svg>
    );
  const top = shape === 'silo' ? 92 : 40;
  return (
    <svg className="fr-fig" viewBox="0 0 300 290" role="img" aria-label={label}>
      {shape === 'silo' && <path d={`M80 ${top}a70 70 0 0 1 140 0z`} fill="#eef0ff" stroke={NAVY} strokeWidth="3" />}
      <path d={`M80 ${top}V250a70 18 0 0 0 140 0V${top}z`} fill="#ddd6fe" stroke={NAVY} strokeWidth="3" />
      <ellipse
        cx="150"
        cy={top}
        rx="70"
        ry="18"
        fill={shape === 'silo' ? '#ddd6fe' : '#eef0ff'}
        stroke={NAVY}
        strokeWidth="3"
      />
      <path className="mark" strokeDasharray="5 5" d="M80 250a70 18 0 0 1 140 0" />
      <path className="side" d={`M150 ${top}H220`} />
      <circle cx="150" cy={top} r="3.5" />
      <Label x="184" y={top - 30}>
        {spaced(radius)}
      </Label>
      <path className="dim" d={`M240 ${top}V250`} />
      <Label x="270" y={(top + 250) / 2}>
        {spaced(height)}
      </Label>
    </svg>
  );
}

/** Piles of cubes seen from the corner; `heights[back → front][left → right]`. */
function Cubes({ heights, label }) {
  const s = 40;
  const at = (x, y, z) => [170 + (x - y) * s * 0.87, 190 + (x + y) * s * 0.5 - z * s];
  const face = (points, fill, key) => (
    <path
      key={key}
      d={`M${points.map((p) => at(...p).join(' ')).join('L')}Z`}
      fill={fill}
      stroke={NAVY}
      strokeWidth="3"
      strokeLinejoin="round"
    />
  );
  const cubes = [];
  heights.forEach((row, y) =>
    row.forEach((high, x) => {
      for (let z = 0; z < high; z++) cubes.push([x, y, z]);
    }),
  );
  return (
    <svg className="fr-fig" viewBox="80 50 190 230" role="img" aria-label={label}>
      {cubes.map(([x, y, z]) => (
        <g key={`${x}${y}${z}`}>
          {face(
            [
              [x, y, z + 1],
              [x + 1, y, z + 1],
              [x + 1, y + 1, z + 1],
              [x, y + 1, z + 1],
            ],
            '#eef0ff',
          )}
          {face(
            [
              [x, y + 1, z + 1],
              [x + 1, y + 1, z + 1],
              [x + 1, y + 1, z],
              [x, y + 1, z],
            ],
            '#a5b4fc',
          )}
          {face(
            [
              [x + 1, y, z + 1],
              [x + 1, y + 1, z + 1],
              [x + 1, y + 1, z],
              [x + 1, y, z],
            ],
            '#8be9f7',
          )}
        </g>
      ))}
    </svg>
  );
}

/** The Earth from the side, its equator, and towns on the half-meridian drawn on the right: [latitude, name]. */
function Globe({ points, label }) {
  const at = (lat) => {
    const a = (lat * Math.PI) / 180;
    return [150 + 105 * Math.cos(a), 130 - 105 * Math.sin(a)];
  };
  return (
    <svg className="fr-fig" viewBox="0 0 320 260" role="img" aria-label={label}>
      <circle className="ball" cx="150" cy="130" r="105" />
      <path className="mark" d="M45 130a105 26 0 0 0 210 0" />
      <path className="mark" strokeDasharray="5 5" d="M45 130a105 26 0 0 1 210 0" />
      <path className="dim" d="M150 12V248M150 130H255" />
      {points.map(([lat, name]) => {
        const [x, y] = at(lat);
        return (
          <g key={name}>
            <path className="side" d={`M150 130L${x} ${y}`} />
            <circle className="dot" cx={x} cy={y} r="5.5" />
            <Label className="point" x={x + 18} y={y - 4}>
              {name}
            </Label>
            <Label x={150 + (x - 150) * 0.6} y={130 + (y - 130) * 0.6 - 14}>
              {lat}°
            </Label>
          </g>
        );
      })}
      <circle cx="150" cy="130" r="3.5" />
      <Label className="point" x="134" y="140">
        O
      </Label>
    </svg>
  );
}

const KINDS = { script: Script, graph: Graph, table: Table, area: Area, solid: Solid, cubes: Cubes, globe: Globe };

/** @param {{ of: { kind: string }, label: string }} o  `label`: what a screen reader says when the drawing has no words */
export default function Drawing({ of: { kind, ...more }, label }) {
  const Kind = KINDS[kind];
  return <Kind {...more} label={label} />;
}

/** The situation of a « which one? » question when it is a formula. */
export const Formula = ({ children }) => (
  <p className="eqn">
    <Tex>{children}</Tex>
  </p>
);
