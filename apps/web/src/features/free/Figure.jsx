import { useTranslation } from 'react-i18next';
import { FIGURES } from './content/figures';
import Drawing from './Drawings';
import { spaced } from './words';

const { abs, hypot, max, min } = Math;
const letters = (points) => Object.keys(points);

/** Scales a figure of content/figures.js to its box; every length is placed outside, on the side away from the middle. */
function layout(figure) {
  const names = letters(figure.points);
  const all = names.map((n) => figure.points[n]);
  if (figure.circle) {
    const [[x, y], r] = [figure.points[figure.circle[0]], figure.circle[1]];
    all.push([x - r, y - r], [x + r, y + r]);
  }
  const left = min(...all.map((p) => p[0]));
  const top = max(...all.map((p) => p[1]));
  const width = max(...all.map((p) => p[0])) - left || 1;
  const height = top - min(...all.map((p) => p[1])) || 1;
  const z = min(300 / width, 190 / height);
  const at = (n) => [52 + (figure.points[n][0] - left) * z, 34 + (top - figure.points[n][1]) * z];
  const mean = (k) => names.reduce((sum, n) => sum + at(n)[k], 0) / names.length;
  return { names, at, cx: mean(0), cy: mean(1), z, w: width * z + 104, h: height * z + 72 };
}

function Length({ from, to, text, beyond, box, shift = [0, 0] }) {
  const [x1, y1] = box.at(from);
  const [x2, y2] = box.at(to);
  const l = hypot(x2 - x1, y2 - y1) || 1;
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  let nx = -(y2 - y1) / l;
  let ny = (x2 - x1) / l;
  if (nx * (mx - box.cx) + ny * (my - box.cy) < 0) {
    nx = -nx;
    ny = -ny;
  }
  const far = 27 + abs(nx) * 24;
  const wide = abs(nx) * text.length;
  const dx = beyond ? far + wide * 4.6 + abs(ny) * 14 : 13 + wide * 3.6;
  const dy = beyond ? far + abs(nx) * 8 + abs(ny) * 14 : 13 + wide * 3.6;
  return (
    <>
      {beyond && <path className="dim" d={`M${x1 + nx * far} ${y1 + ny * far}L${x2 + nx * far} ${y2 + ny * far}`} />}
      <text className={text === '?' ? 'ask' : undefined} x={mx + shift[0] + nx * dx} y={my + shift[1] + ny * dy}>
        {spaced(text)}
      </text>
    </>
  );
}

/** The two directions out of a corner, `reach` long. */
const arms = (box, corner, ends, reach) => {
  const [x, y] = box.at(corner);
  return ends.map((n) => {
    const [i, j] = box.at(n);
    const l = hypot(i - x, j - y);
    return [((i - x) / l) * reach, ((j - y) / l) * reach];
  });
};

function Right({ corner, ends, box }) {
  const [x, y] = box.at(corner);
  const [[ax, ay], [bx, by]] = arms(box, corner, ends, 13);
  return <path className="mark" d={`M${x + ax} ${y + ay}l${bx} ${by}L${x + bx} ${y + by}`} />;
}

function Angle({ angle: [corner, a, b, text], box }) {
  const [x, y] = box.at(corner);
  const [[ax, ay], [bx, by]] = arms(box, corner, [a, b], 46);
  return (
    <>
      <path className="mark" d={`M${x + ax} ${y + ay}A46 46 0 0 1 ${x + bx} ${y + by}`} />
      <text x={x + (ax + bx) * 0.83} y={y + (ay + by) * 0.83}>
        {text}
      </text>
    </>
  );
}

function Name({ name, figure, box }) {
  const [x, y] = box.at(name);
  const l = hypot(x - box.cx, y - box.cy) || 1;
  const away = name === figure.center ? [0, -17] : [((x - box.cx) / l) * 17, ((y - box.cy) / l) * 17];
  const [dx, dy] = figure.names?.[name] ?? away;
  return (
    <text className="point" x={x + dx} y={y + dy}>
      {name}
    </text>
  );
}

/** A figure of the free content: its name in content/figures.js, or the figure itself (`kind`: Drawings.jsx, or `picture`, cut from an official paper). */
export default function Figure({ of, big }) {
  const { t } = useTranslation('free');
  const figure = typeof of === 'string' ? FIGURES[of] : of;
  if (figure.kind === 'picture')
    return (
      <div className={`fr-fig pics ${big ? 'big' : ''}`}>
        {figure.pictures.map(({ src, width, height, alt }) => (
          // cut from the ministry's file at 250 dots an inch: shown at the size of the paper
          <img key={src} src={src} width={width} height={height} alt={alt} style={{ width: Math.round(width / 2.3) }} />
        ))}
      </div>
    );
  if (figure.kind) return <Drawing of={figure} label={t(`drawing.${figure.kind}`)} />;
  const box = layout(figure);
  const hidden = figure.hidden ?? '';
  const shown = box.names.filter((n) => !hidden.includes(n));
  const room = figure.lengths?.some((l) => l[3]) ? 52 : 0;
  const path = (a, b) => `M${box.at(a).join(' ')}L${box.at(b).join(' ')}`;
  return (
    <svg
      className={`fr-fig ${big ? 'big' : ''}`}
      viewBox={[-room, -room * 0.3, box.w + 2 * room, box.h + room * 1.1].map((v) => v.toFixed(1)).join(' ')}
      role="img"
      aria-label={shown.length ? t('figure', { points: shown.join(', ') }) : t('figureBare')}
    >
      {figure.small && (
        <path
          className="tint"
          d={`M${[figure.center ?? 'A', figure.small[0], figure.small[1]].map((n) => box.at(n).join(' ')).join('L')}Z`}
        />
      )}
      {figure.circle && (
        <circle
          className="ring"
          cx={box.at(figure.circle[0])[0]}
          cy={box.at(figure.circle[0])[1]}
          r={figure.circle[1] * box.z}
        />
      )}
      {figure.sides.map(([a, b]) => (
        <path key={a + b} className="side" d={path(a, b)} />
      ))}
      {figure.sides.map(
        ([a, b, text]) =>
          text && <Length key={a + b} from={a} to={b} text={text} box={box} shift={figure.shift?.[a + b]} />,
      )}
      {figure.lengths?.map(([a, b, text, beyond]) => (
        <Length key={a + b} from={a} to={b} text={text} beyond={beyond} box={box} shift={figure.shift?.[a + b]} />
      ))}
      {figure.rights?.map(([corner, ...ends]) => (
        <Right key={corner} corner={corner} ends={ends} box={box} />
      ))}
      {figure.angle && <Angle angle={figure.angle} box={box} />}
      {shown.map((n) => (
        <circle key={n} cx={box.at(n)[0]} cy={box.at(n)[1]} r="3.2" />
      ))}
      {shown.map((n) => (
        <Name key={n} name={n} figure={figure} box={box} />
      ))}
    </svg>
  );
}
