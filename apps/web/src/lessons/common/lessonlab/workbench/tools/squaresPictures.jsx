/**
 * The drawings of « L’atelier des deux carrés » (SquaresAtelier.jsx): the icons of the situations (inline SVG, sized),
 * the slabs a cell of the board holds, the picture of one term of « Reconnaître ». Decor pale; the colours of the slab
 * yard for what he handles: x² blue, x teal, 1 gold; a slab to remove is white with a red dashed outline.
 */
import { rectOf, rootOf } from '../squaresAtelier';

const ICONS = {
  free: (
    <>
      <rect x="3" y="3" width="22" height="22" fill="#cfe0ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="15" y="15" width="10" height="10" fill="#fff" stroke="#e0524f" strokeWidth="2" strokeDasharray="3 2" />
      <path d="M20 30 L30 12 L32 13 L22 31 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1" />
    </>
  ),
  lawn: (
    <>
      <rect x="3" y="3" width="26" height="26" rx="2" fill="#bfe8c4" stroke="#2fae6b" strokeWidth="2" />
      <rect x="18" y="18" width="11" height="11" fill="#9fd3f7" stroke="#3b8fd4" strokeWidth="2" />
      <path d="M6 9 l2 -3 l2 3 M11 13 l2 -3 l2 3" stroke="#2fae6b" strokeWidth="1.5" fill="none" />
    </>
  ),
  photo: (
    <>
      <rect x="3" y="3" width="26" height="26" fill="#d9a066" stroke="#8a4b2a" strokeWidth="2" />
      <rect x="9" y="9" width="14" height="14" fill="#cfe4ff" />
      <path d="M9 23 l5 -6 l4 4 l2 -2 l3 4 Z" fill="#2fae6b" />
    </>
  ),
  bracket: (
    <>
      <path d="M4 4 H28 V12 H12 V28 H4 Z" fill="#c9d1e3" stroke="#52608a" strokeWidth="2" />
      <circle cx="8" cy="8" r="1.8" fill="#52608a" />
      <circle cx="22" cy="8" r="1.8" fill="#52608a" />
      <circle cx="8" cy="22" r="1.8" fill="#52608a" />
    </>
  ),
  tile: (
    <>
      <path d="M3 3 H29 V19 H19 V29 H3 Z" fill="#f4e3c8" stroke="#b08850" strokeWidth="2" />
      <path d="M3 16 H29 M16 3 V29" stroke="#b08850" strokeOpacity=".4" />
      <circle cx="24" cy="24" r="3.5" fill="#9aa6c4" stroke="#52608a" strokeWidth="1.5" />
    </>
  ),
  field: (
    <>
      <rect x="3" y="3" width="26" height="26" fill="#e9d79a" stroke="#a88a2a" strokeWidth="2" />
      <path d="M3 9 H29 M3 15 H29 M3 21 H17" stroke="#a88a2a" strokeOpacity=".5" />
      <rect x="17" y="17" width="12" height="12" fill="#bfe8c4" stroke="#2fae6b" strokeWidth="2" />
    </>
  ),
  chess: (
    <>
      <rect x="3" y="3" width="26" height="26" fill="#fff" stroke="#16203d" strokeWidth="1.5" />
      {[0, 1, 2, 3].flatMap((i) =>
        [0, 1, 2, 3]
          .filter((j) => (i + j) % 2 === 0 && !(i > 1 && j > 1))
          .map((j) => (
            <rect key={`${i}${j}`} x={3 + j * 6.5} y={3 + i * 6.5} width="6.5" height="6.5" fill="#52608a" />
          )),
      )}
      <rect x="16" y="16" width="13" height="13" fill="#eef3ff" stroke="#e0524f" strokeDasharray="3 2" />
    </>
  ),
  window: (
    <>
      <rect x="3" y="3" width="26" height="26" fill="#f6d7c3" stroke="#c0704a" strokeWidth="2" />
      <rect x="17" y="6" width="9" height="9" fill="#cfe4ff" stroke="#52608a" strokeWidth="1.5" />
      <path d="M21.5 6 V15 M17 10.5 H26" stroke="#52608a" />
      <path d="M6 24 l6 -4" stroke="#3b6fd4" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  park: (
    <>
      <rect x="3" y="3" width="26" height="26" fill="#e8e2d4" stroke="#9a8a6a" strokeWidth="2" />
      <rect x="8" y="8" width="16" height="16" fill="#bfe8c4" stroke="#2fae6b" strokeWidth="1.5" />
      <circle cx="16" cy="16" r="3" fill="#2fae6b" />
    </>
  ),
  pixel: (
    <>
      {['..####..', '.#....#.', '#.#..#.#', '#......#', '#.#..#.#', '#..##..#', '.#....#.', '..####..'].flatMap(
        (row, i) =>
          [...row].map((ch, j) =>
            ch === '#' ? (
              <rect key={`${i}${j}`} x={4 + j * 3} y={4 + i * 3} width="3" height="3" fill="#7b5bd6" />
            ) : null,
          ),
      )}
      <rect x="22" y="22" width="9" height="9" fill="#fff" stroke="#e0524f" strokeDasharray="2 2" />
    </>
  ),
  terrace: (
    <>
      <rect x="3" y="3" width="26" height="26" fill="#cfe0ff" stroke="#3b6fd4" strokeWidth="2" />
      <path d="M3 11 H29 M3 19 H21 M11 3 V29 M19 3 V21" stroke="#3b6fd4" strokeOpacity=".4" />
      <rect x="20" y="20" width="9" height="9" fill="#9fd3f7" stroke="#3b8fd4" strokeWidth="1.5" />
    </>
  ),
  bigger: (
    <>
      <rect x="3" y="3" width="17" height="17" fill="#cfe0ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="3" y="3" width="26" height="26" fill="none" stroke="#19a38a" strokeWidth="2" strokeDasharray="4 2" />
      <path d="M22 12 h5 M22 12 l2 -2 M22 12 l2 2" stroke="#19a38a" strokeWidth="1.5" fill="none" />
    </>
  ),
  shirts: (
    <>
      <path
        d="M10 4 L4 8 L7 14 L10 12 V28 H22 V12 L25 14 L28 8 L22 4 Q16 9 10 4 Z"
        fill="#3b6fd4"
        stroke="#2a54a8"
        strokeWidth="1.5"
      />
      <path d="M13 17 h6 M16 17 v7" stroke="#fff" strokeWidth="2" />
    </>
  ),
  concert: (
    <>
      {[0, 1, 2].map((i) => (
        <path key={i} d={`M${4 + i * 2} ${14 + i * 6} h${24 - i * 4}`} stroke="#c0607d" strokeWidth="3" />
      ))}
      <path d="M22 10 V3 l6 -1 v6" fill="none" stroke="#16203d" strokeWidth="1.5" />
      <ellipse cx="20.5" cy="10" rx="2.3" ry="1.8" fill="#16203d" />
      <ellipse cx="26.5" cy="8" rx="2.3" ry="1.8" fill="#16203d" />
    </>
  ),
  steps: (
    <>
      <ellipse cx="10" cy="22" rx="4" ry="6" fill="#52608a" />
      <ellipse cx="21" cy="11" rx="4" ry="6" fill="#52608a" />
      <path d="M3 29 H29" stroke="#f2b84b" strokeWidth="2" strokeDasharray="3 2" />
    </>
  ),
  mosaic: (
    <>
      {[0, 1, 2, 3].flatMap((i) =>
        [0, 1, 2, 3].map((j) => (
          <rect
            key={`${i}${j}`}
            x={3 + j * 6.6}
            y={3 + i * 6.6}
            width="6"
            height="6"
            fill={['#3b6fd4', '#19a38a', '#f2b84b', '#e0524f'][(i * 3 + j) % 4]}
          />
        )),
      )}
    </>
  ),
  grow: (
    <>
      <rect x="3" y="3" width="26" height="26" fill="#19a38a" />
      <rect x="3" y="3" width="21" height="21" fill="#cfe0ff" stroke="#3b6fd4" strokeWidth="1.5" />
      <path d="M3 13 H24 M13 3 V24" stroke="#3b6fd4" strokeOpacity=".4" />
    </>
  ),
};

/** The icon of a situation, sized: an unsized SVG in the rail collapses or explodes. */
export const SituationIcon = ({ id }) => (
  <svg width="30" height="30" viewBox="0 0 32 32" aria-hidden="true">
    {ICONS[id] ?? ICONS.free}
  </svg>
);

const FILL = { sq: '#cfe0ff', strip: '#c4efe4', unit: '#ffe3a3' };
const EDGE = { sq: '#3b6fd4', strip: '#19a38a', unit: '#c08a1e' };

/** The slabs a cell holds: |n| of one kind (x² squares, x strips, units), laid to keep or (n < 0) to remove. */
export function SlabCount({ kind, n, w = 112, h = 50 }) {
  const count = Math.abs(n);
  const neg = n < 0;
  const size = { sq: [15, 15], strip: [5, 22], unit: [6, 6] }[kind];
  const gap = 2;
  const per = Math.max(1, Math.floor((w + gap) / (size[0] + gap)));
  const rows = Math.ceil(count / per);
  const used = Math.min(count, per);
  const ox = (w - (used * (size[0] + gap) - gap)) / 2;
  const oy = Math.max(0, (h - (rows * (size[1] + gap) - gap)) / 2);
  return (
    <svg className="sq-slabs" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <rect
          key={i}
          x={ox + (i % per) * (size[0] + gap)}
          y={oy + Math.floor(i / per) * (size[1] + gap)}
          width={size[0]}
          height={size[1]}
          rx="1.5"
          fill={neg ? '#fff' : FILL[kind]}
          stroke={neg ? '#e0524f' : EDGE[kind]}
          strokeWidth="1.5"
          strokeDasharray={neg ? '3 2' : undefined}
        />
      ))}
    </svg>
  );
}

/**
 * One term of « Reconnaître », drawn: a square of r × r slabs when it is the square of r (2x → 2 × 2 squares x²,
 * 3 → 3 × 3 units), two squares side by side for 2x², a strip for x, the most square rectangle of units otherwise.
 */
export function TermArt({ term, size = 112 }) {
  const r = rootOf(term);
  const kind = term.p === 2 ? 'sq' : term.p === 1 ? 'strip' : 'unit';
  let rows;
  let cols;
  if (term.p === 1) [rows, cols] = [1, 1];
  else if (r) [rows, cols] = [r.k, r.k];
  else [rows, cols] = rectOf(term.k);
  const cell = Math.floor(Math.min(size / cols, size / Math.max(rows, 1), term.p === 2 ? 56 : 26));
  const w = term.p === 1 ? size : cols * cell;
  const h = term.p === 1 ? 22 : rows * cell;
  return (
    <svg
      className={`sq-term-art${r ? ' is-square' : ''}`}
      width={size + 8}
      height={size + 8}
      viewBox={`-4 -4 ${size + 8} ${size + 8}`}
      aria-hidden="true"
    >
      <g transform={`translate(${(size - w) / 2} ${(size - h) / 2})`}>
        {term.p === 1 ? (
          <rect width={w} height={h} rx="3" fill={FILL.strip} stroke={EDGE.strip} strokeWidth="2" />
        ) : (
          Array.from({ length: rows * cols }, (_, i) => (
            <rect
              key={i}
              x={(i % cols) * cell}
              y={Math.floor(i / cols) * cell}
              width={cell}
              height={cell}
              fill={FILL[kind]}
              stroke={EDGE[kind]}
              strokeWidth={cell > 12 ? 1.5 : 1}
            />
          ))
        )}
        {r ? (
          <rect width={w} height={h} fill="none" stroke="#16203d" strokeWidth="2.5" className="sq-term-art__frame" />
        ) : null}
      </g>
    </svg>
  );
}

/** A square of side `a` with a corner of side `b` (scaled to `s` px), or the rectangle a + b by a − b: the same area. */
export function PairArt({ a, b, s = 120, rect = false }) {
  const u = s / (rect ? a + b : a);
  const bb = Math.max(5, b * u);
  if (rect)
    return (
      <svg width={s + 4} height={s + 4} viewBox={`-2 -2 ${s + 4} ${s + 4}`} aria-hidden="true">
        <rect width={a * u} height={Math.max(5, (a - b) * u)} fill="#cfe0ff" stroke="#3b6fd4" strokeWidth="2" />
        <rect
          x={a * u}
          width={b * u}
          height={Math.max(5, (a - b) * u)}
          fill="#c4efe4"
          stroke="#19a38a"
          strokeWidth="2"
        />
      </svg>
    );
  return (
    <svg width={s + 4} height={s + 4} viewBox={`-2 -2 ${s + 4} ${s + 4}`} aria-hidden="true">
      <rect width={s} height={s} fill="#cfe0ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect
        x={s - bb}
        y={s - bb}
        width={bb}
        height={bb}
        fill="#fff"
        stroke="#e0524f"
        strokeWidth="2"
        strokeDasharray="3 2"
      />
    </svg>
  );
}
