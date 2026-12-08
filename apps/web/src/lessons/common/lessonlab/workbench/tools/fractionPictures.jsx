/**
 * The drawings of « Le partage » (FractionAtelier.jsx): the same share drawn as a round thing (a disk, a pizza, the
 * clock of the lesson, a toothed wheel) or as a rectangle (a bar, a chocolate tablet, a battery), cut in d equal parts
 * with n of them lit. Past one whole (1 920/1 080), a second one is drawn. With `k` (a divisor of both terms), the
 * groups of k parts are outlined: what the cut will look like after the division. Pure SVG, no text inside.
 */
import { gridOf } from '../fractionAtelier';

export const ROUND = ['pie', 'pizza', 'clock', 'gear'];
export const LOOK_NAMES = {
  pie: 'Le disque',
  bar: 'Le rectangle',
  pizza: 'La pizza',
  clock: 'L’horloge',
  gear: 'La roue dentée',
  tablet: 'La tablette',
  battery: 'La batterie',
};
const LIT = {
  pie: '#f2b84b',
  pizza: '#f6c453',
  clock: '#8fb2f0',
  gear: '#7fc9a4',
  bar: '#f2b84b',
  tablet: '#8a5532',
  battery: '#3fbf7a',
};
const PALE = {
  pie: '#f6f8fd',
  pizza: '#fbf1dc',
  clock: '#ffffff',
  gear: '#eef3ff',
  bar: '#f6f8fd',
  tablet: '#f3e6da',
  battery: '#f6f8fd',
};
const EDGE = '#3b6fd4';

const polar = (cx, cy, r, t) => [cx + r * Math.cos(t), cy + r * Math.sin(t)];
const angle = (i, d) => -Math.PI / 2 + (2 * Math.PI * i) / d;
function sector(cx, cy, r, i0, i1, d) {
  if (i1 - i0 >= d) return `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0 Z`;
  const [x0, y0] = polar(cx, cy, r, angle(i0, d));
  const [x1, y1] = polar(cx, cy, r, angle(i1, d));
  const big = (i1 - i0) / d > 0.5 ? 1 : 0;
  return `M${cx} ${cy} L${x0} ${y0} A${r} ${r} 0 ${big} 1 ${x1} ${y1} Z`;
}

/** One round whole: parts [from, from + d) of the share, `lit` of them counted from the first whole. */
function Disk({ cx, cy, r, d, lit, look, k }) {
  const on = Math.max(0, Math.min(d, lit));
  const lines = d <= 72 && d > 1 ? Array.from({ length: d }, (_, i) => i) : [];
  const groups = k && d / k > 1 && d / k <= 72 ? Array.from({ length: d / k }, (_, i) => i * k) : [];
  return (
    <g>
      {look === 'gear'
        ? Array.from({ length: 16 }, (_, i) => {
            const [x, y] = polar(cx, cy, r + 4, (2 * Math.PI * i) / 16);
            return (
              <rect
                key={i}
                x={x - 5}
                y={y - 5}
                width="10"
                height="10"
                rx="2"
                fill="#c9d3ea"
                transform={`rotate(${(360 * i) / 16} ${x} ${y})`}
              />
            );
          })
        : null}
      {look === 'pizza' ? <circle cx={cx} cy={cy} r={r + 5} fill="#e2a85a" /> : null}
      <circle cx={cx} cy={cy} r={r} fill={PALE[look]} stroke={look === 'pizza' ? '#c4863c' : EDGE} strokeWidth="2" />
      {on ? <path className="fa-lit" d={sector(cx, cy, r, 0, on, d)} fill={LIT[look]} /> : null}
      {look === 'pizza' && on
        ? Array.from({ length: Math.min(on, 24) }, (_, i) => {
            const [x, y] = polar(cx, cy, r * 0.62, angle(i + 0.5, d));
            return <circle key={i} cx={x} cy={y} r={Math.max(2, Math.min(7, r / 9))} fill="#d9553f" />;
          })
        : null}
      {lines.map((i) => {
        const [x, y] = polar(cx, cy, r, angle(i, d));
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#52608a" strokeOpacity=".45" strokeWidth="1" />;
      })}
      {groups.map((i) => {
        const [x, y] = polar(cx, cy, r, angle(i, d));
        return (
          <line key={`g${i}`} className="fa-group" x1={cx} y1={cy} x2={x} y2={y} stroke="#2fae6b" strokeWidth="3" />
        );
      })}
      {look === 'clock' ? (
        <>
          {Array.from({ length: 12 }, (_, i) => {
            const [x0, y0] = polar(cx, cy, r * 0.86, angle(i, 12));
            const [x1, y1] = polar(cx, cy, r * 0.97, angle(i, 12));
            return <line key={`t${i}`} x1={x0} y1={y0} x2={x1} y2={y1} stroke="#16203d" strokeWidth="2" />;
          })}
          <line
            x1={cx}
            y1={cy}
            x2={polar(cx, cy, r * 0.8, angle(on, d))[0]}
            y2={polar(cx, cy, r * 0.8, angle(on, d))[1]}
            stroke="#e0524f"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx={cx} cy={cy} r="4" fill="#16203d" />
        </>
      ) : null}
      {look === 'gear' ? <circle cx={cx} cy={cy} r={r * 0.18} fill="#fff" stroke={EDGE} strokeWidth="2" /> : null}
    </g>
  );
}

/** One rectangular whole: d cells as a grid filled column by column, `lit` of them. */
function Rect({ x, y, w, h, d, lit, look, k }) {
  const on = Math.max(0, Math.min(d, lit));
  const g = look === 'battery' ? { rows: 1, cols: d } : gridOf(d);
  const cells = [];
  if (g && d <= 120)
    for (let i = 0; i < d; i += 1) {
      const c = Math.floor(i / g.rows);
      const r = i % g.rows;
      cells.push({ i, x: x + (c * w) / g.cols, y: y + (r * h) / g.rows, w: w / g.cols, h: h / g.rows });
    }
  return (
    <g>
      {look === 'battery' ? <rect x={x + w} y={y + h * 0.3} width="8" height={h * 0.4} rx="2" fill="#9aa6c4" /> : null}
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="6"
        fill={PALE[look]}
        stroke={look === 'tablet' ? '#6b3f22' : EDGE}
        strokeWidth="2"
      />
      {cells.length ? (
        cells.map((c) => (
          <rect
            key={c.i}
            className={c.i < on ? 'fa-lit' : ''}
            x={c.x + (look === 'tablet' ? 2 : 0)}
            y={c.y + (look === 'tablet' ? 2 : 0)}
            width={Math.max(1, c.w - (look === 'tablet' ? 4 : 0))}
            height={Math.max(1, c.h - (look === 'tablet' ? 4 : 0))}
            rx={look === 'tablet' ? 3 : 0}
            fill={c.i < on ? LIT[look] : look === 'tablet' ? '#ead6c4' : 'transparent'}
            stroke="#52608a"
            strokeOpacity={look === 'tablet' ? 0 : 0.4}
            strokeWidth="1"
          />
        ))
      ) : on ? (
        <rect className="fa-lit" x={x} y={y} width={(w * on) / d} height={h} rx="6" fill={LIT[look]} />
      ) : null}
      {k && g && d <= 120 && d / k > 1
        ? cells
            .filter((c) => c.i % k === 0 && c.i)
            .map((c) => (
              <rect key={`g${c.i}`} className="fa-group" x={c.x - 1.5} y={c.y} width="3" height={c.h} fill="#2fae6b" />
            ))
        : null}
    </g>
  );
}

/** The share n/d as `look`, in a box of w × h; `k` outlines the groups a division by k would merge. */
export function Share({ n, d, look, k, w = 250, h = 170, tag }) {
  const wholes = Math.max(1, Math.ceil(n / d));
  const round = ROUND.includes(look);
  const items = Array.from({ length: wholes }, (_, j) => j);
  return (
    <svg
      className="fa-share"
      viewBox={`0 0 ${w} ${h}`}
      width={w}
      height={h}
      role="img"
      aria-label={tag}
      data-lab-share={`${n}/${d}`}
    >
      {items.map((j) => {
        const lit = n - j * d;
        if (round) {
          const r = Math.min(h / 2 - 10, w / wholes / 2 - 12);
          return <Disk key={j} cx={(w / wholes) * (j + 0.5)} cy={h / 2} r={r} d={d} lit={lit} look={look} k={k} />;
        }
        const rw = w / wholes - 24;
        const rh = Math.min(h - 30, wholes > 1 ? 70 : 110);
        return (
          <Rect key={j} x={(w / wholes) * j + 8} y={(h - rh) / 2} w={rw} h={rh} d={d} lit={lit} look={look} k={k} />
        );
      })}
    </svg>
  );
}
