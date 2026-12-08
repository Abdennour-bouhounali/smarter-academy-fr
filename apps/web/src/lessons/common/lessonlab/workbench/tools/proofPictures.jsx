/**
 * The drawings of « L’atelier des preuves » (ProofAtelier.jsx): the magician, the slabs of his trick, the dots that pair
 * up, the rows of matches and of tables. Inline SVG, sized by their attributes; no text inside an SVG (every number is
 * KaTeX, outside). A dot or a stick keeps its key between two states, so that it GLIDES (CSS transition on transform).
 */
import { slabsOf } from '../proofAtelier';

const NB = ' ';

// ───────────────────────── the magician ─────────────────────────

export function Magician({ done }) {
  return (
    <svg
      className={`pa-mage${done ? ' is-done' : ''}`}
      width="132"
      height="176"
      viewBox="0 0 132 176"
      aria-hidden="true"
    >
      <ellipse cx="66" cy="170" rx="46" ry="5" fill="#dbe2f3" />
      <path d="M30 168 L44 92 H88 L102 168 Z" fill="#3b2a5c" />
      <path d="M44 92 L30 168 H48 L58 100 Z" fill="#e0524f" opacity=".85" />
      <path d="M88 92 L102 168 H84 L74 100 Z" fill="#e0524f" opacity=".85" />
      <rect x="54" y="88" width="24" height="10" rx="3" fill="#fff" />
      <circle cx="66" cy="66" r="22" fill="#ffd9b8" stroke="#a8501f" strokeWidth="1.5" />
      <circle cx="58" cy="64" r="2.6" fill="#16203d" />
      <circle cx="74" cy="64" r="2.6" fill="#16203d" />
      <path d="M58 75 q8 6 16 0" fill="none" stroke="#a8501f" strokeWidth="2" strokeLinecap="round" />
      <path d="M52 72 q-6 6 -2 10 M80 72 q6 6 2 10" fill="none" stroke="#3b2a5c" strokeWidth="2" />
      <rect x="40" y="40" width="52" height="7" rx="3" fill="#16203d" />
      <rect x="49" y="6" width="34" height="36" rx="3" fill="#16203d" />
      <rect x="49" y="30" width="34" height="6" fill="#e0524f" />
      <g className="pa-mage__arm">
        <path d="M92 104 L114 82" stroke="#3b2a5c" strokeWidth="9" strokeLinecap="round" />
        <path d="M112 84 L126 62" stroke="#16203d" strokeWidth="4" strokeLinecap="round" />
        <path d="M126 62 l2 -6 l2 6 l6 1 l-5 4 l2 6 l-5 -4 l-5 4 l2 -6 l-5 -4 Z" fill="#f2b84b" stroke="#8d6a22" />
      </g>
      <path d="M40 104 L24 128" stroke="#3b2a5c" strokeWidth="9" strokeLinecap="round" />
    </svg>
  );
}

// ───────────────────────── the slabs of a trick ─────────────────────────

const BW = 340;
/** The slabs of a polynomial: x² tiles, bags (his number inside when open), bars of ten, units. */
export function SlabBoard({ p, open, beat }) {
  const sl = slabsOf(p);
  if (!sl) return <p className="pa-board__off">{`Trop de pièces pour la table${NB}: lis la ligne avec la lettre.`}</p>;
  const items = [];
  let x = 8;
  let y = 10;
  const place = (w) => {
    if (x + w > BW - 8) {
      x = 8;
      y += 58;
    }
    const at = { x, y };
    x += w + 6;
    return at;
  };
  for (let i = 0; i < sl.sq; i += 1) {
    const a = place(46);
    items.push(<rect key={`q${i}`} x={a.x} y={a.y} width="46" height="46" rx="4" className="pa-sl pa-sl--sq" />);
  }
  for (let i = 0; i < sl.bags; i += 1) {
    const a = place(38);
    items.push(
      <g
        key={`b${i}`}
        className={`pa-sl pa-sl--bag${sl.negBags ? ' is-neg' : ''}`}
        transform={`translate(${a.x} ${a.y})`}
      >
        <path d="M8 14 Q2 46 19 46 Q36 46 30 14 Z" />
        <path d="M10 14 Q19 4 28 14" fill="none" strokeWidth="3" />
        <circle cx="19" cy="8" r="3" />
        {open ? <rect x="9" y="24" width="20" height="14" rx="3" className="pa-sl__peek" /> : null}
      </g>,
    );
  }
  if (sl.bags || sl.sq) x += 6;
  for (let i = 0; i < sl.tens; i += 1) {
    const a = place(14);
    items.push(
      <g
        key={`t${i}`}
        className={`pa-sl pa-sl--ten${sl.neg ? ' is-neg' : ''}`}
        transform={`translate(${a.x} ${a.y - 2})`}
      >
        <rect width="14" height="50" rx="3" />
        {Array.from({ length: 9 }, (_, k) => (
          <line key={k} x1="0" x2="14" y1={5 * (k + 1)} y2={5 * (k + 1)} />
        ))}
      </g>,
    );
  }
  for (let i = 0; i < sl.units; i += 1) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    if (col === 0 && row === 0) place(5 * 16);
    items.push(
      <rect
        key={`u${i}`}
        x={x - 5 * 16 - 6 + col * 16}
        y={y + row * 16 + 6}
        width="13"
        height="13"
        rx="2"
        className={`pa-sl pa-sl--unit${sl.neg ? ' is-neg' : ''}`}
        style={{ animationDelay: `${i * 30}ms` }}
      />,
    );
  }
  const H = Math.max(70, y + 62);
  return (
    <svg key={beat} className="pa-board__svg" width={BW} height={H} viewBox={`0 0 ${BW} ${H}`} aria-hidden="true">
      <defs>
        <pattern id="pa-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="6" height="6" fill="#fdeaea" />
          <line x1="0" y1="0" x2="0" y2="6" stroke="#e0524f" strokeWidth="3" />
        </pattern>
      </defs>
      {items}
    </svg>
  );
}

// ───────────────────────── the dots ─────────────────────────

const D = 26;
/** The positions of every dot of a board, by key (the same key in both states: it glides). */
function dotsOf(id, q, joined) {
  const out = [];
  if (id === 'odd2') {
    const { m, k } = q;
    const x0 = 40;
    const y0 = 96;
    for (let j = 0; j < m; j += 1) {
      out.push({ key: `a${j}t`, x: x0 + j * D, y: y0, c: 'a' });
      out.push({ key: `a${j}b`, x: x0 + j * D, y: y0 + D, c: 'a' });
    }
    out.push({ key: 'ax', x: x0 + m * D, y: y0, c: 'a is-lone' });
    const bx = joined ? x0 + (m + 1) * D : x0 + (m + 1) * D + 60;
    for (let j = 0; j < k; j += 1) {
      out.push({ key: `b${j}t`, x: bx + j * D, y: y0, c: 'b' });
      out.push({ key: `b${j}b`, x: bx + j * D, y: y0 + D, c: 'b' });
    }
    out.push(
      joined
        ? { key: 'bx', x: x0 + m * D, y: y0 + D, c: 'b is-lone' }
        : { key: 'bx', x: bx + k * D, y: y0, c: 'b is-lone' },
    );
    return out;
  }
  if (id === 'three') {
    const { n } = q;
    const base = 214;
    const step = 20;
    [0, 1, 2].forEach((col) => {
      const h = n + col;
      for (let i = 0; i < h; i += 1) {
        const moved = joined && col === 2 && i === h - 1;
        out.push({
          key: `c${col}${i}`,
          x: moved ? 130 : 130 + col * 120,
          y: moved ? base - n * step : base - i * step,
          c: moved ? 'b is-lone' : ['a', 'c', 'b'][col],
        });
      }
    });
    return out;
  }
  if (id === 'rect') {
    const { n } = q;
    const s = 22;
    for (let r = 0; r < n; r += 1)
      for (let c = 0; c <= n; c += 1) {
        const mine = c <= r;
        if (mine || !joined) out.push({ key: `r${r}${c}`, x: 40 + c * s, y: 24 + r * s, c: mine ? 'a' : 'b' });
        else out.push({ key: `r${r}${c}`, x: 40 + (n + 3) * s + (n - c) * s, y: 24 + (n - 1 - r) * s, c: 'b' });
      }
    return out;
  }
  // digits: rods of ten and units; joined: the gap, in packs of nine
  const { a, b } = q;
  if (!joined) {
    const put = (tag, tens, units, x0, c) => {
      for (let t = 0; t < tens; t += 1)
        for (let i = 0; i < 10; i += 1) out.push({ key: `${tag}t${t}${i}`, x: x0 + t * 14, y: 40 + i * 10, c, r: 4 });
      for (let u = 0; u < units; u += 1)
        out.push({
          key: `${tag}u${u}`,
          x: x0 + tens * 14 + 10 + (u % 3) * 12,
          y: 40 + Math.floor(u / 3) * 12,
          c,
          r: 4,
        });
    };
    put('p', a, b, 30, 'a');
    put('q', b, a, 290, 'b');
    return out;
  }
  const packs = Math.abs(a - b);
  for (let g = 0; g < packs; g += 1)
    for (let i = 0; i < 9; i += 1)
      out.push({
        key: `g${g}${i}`,
        x: 40 + g * 52 + (i % 3) * 13,
        y: 70 + Math.floor(i / 3) * 13,
        c: a >= b ? 'a' : 'b',
        r: 5,
      });
  return out;
}
export function DotsBoard({ id, q, joined }) {
  const dots = dotsOf(id, q, joined);
  return (
    <svg className={`pa-dots pa-dots--${id}`} width="520" height="240" viewBox="0 0 520 240" aria-hidden="true">
      {id === 'three'
        ? [0, 1, 2].map((c) => (
            <line key={c} x1={110 + c * 120} x2={150 + c * 120} y1="228" y2="228" className="pa-dots__floor" />
          ))
        : null}
      {dots.map((d) => (
        <circle
          key={d.key}
          r={d.r ?? 10}
          className={`pa-dot pa-dot--${d.c}`}
          style={{ transform: `translate(${d.x}px, ${d.y}px)` }}
        />
      ))}
    </svg>
  );
}

// ───────────────────────── the growing patterns ─────────────────────────

const SIDE = 48;
/** The sticks of a row of n squares, each with its group for the way of counting (`g0`, `g1`, `g2`). */
function sticksOf(n, way) {
  const out = [];
  const x0 = (520 - n * SIDE) / 2;
  const alt = (i) => (i % 2 ? 'g2' : 'g1');
  out.push({ key: 'v0', x: x0, y: 30, v: true, g: way === 'sami' ? 'g2' : 'g0' });
  for (let i = 0; i < n; i += 1) {
    const g = way === 'sami' ? null : way === 'hugo' && i === 0 ? 'g0' : way === 'hugo' ? alt(i - 1) : alt(i);
    out.push({ key: `t${i}`, x: x0 + i * SIDE, y: 30, v: false, g: g ?? 'g1' });
    out.push({ key: `b${i}`, x: x0 + i * SIDE, y: 30 + SIDE, v: false, g: g ?? 'g1' });
    out.push({ key: `v${i + 1}`, x: x0 + (i + 1) * SIDE, y: 30, v: true, g: g ?? 'g2' });
  }
  return out;
}
export function MatchRow({ n, way }) {
  return (
    <svg className="pa-fig" width="520" height="132" viewBox="0 0 520 132" aria-hidden="true">
      {sticksOf(n, way).map((s) => (
        <g key={s.key} className={`pa-stick pa-stick--${s.g}`} transform={`translate(${s.x} ${s.y})`}>
          {s.v ? (
            <>
              <rect x="-2.5" y="3" width="5" height={SIDE - 6} rx="2" />
              <circle cx="0" cy="5" r="4" className="pa-stick__head" />
            </>
          ) : (
            <>
              <rect x="3" y="-2.5" width={SIDE - 6} height="5" rx="2" />
              <circle cx={SIDE - 5} cy="0" r="4" className="pa-stick__head" />
            </>
          )}
        </g>
      ))}
    </svg>
  );
}

const TW = 44;
/** Tables in a row and their chairs; Tom's way also shows the chairs a joint takes away. */
export function TableRow({ n, way }) {
  const x0 = (520 - n * TW) / 2;
  const chairs = [];
  for (let i = 0; i < n; i += 1) {
    const g = way === 'sami' ? (i % 2 ? 'g2' : 'g1') : 'g1';
    chairs.push({ key: `u${i}`, x: x0 + i * TW + TW / 2, y: 22, g });
    chairs.push({ key: `d${i}`, x: x0 + i * TW + TW / 2, y: 98, g: way === 'hugo' ? 'g1' : g });
  }
  const ends = way === 'sami' ? 'g0' : way === 'hugo' ? 'g1' : 'g0';
  chairs.push({ key: 'l', x: x0 - 16, y: 60, g: ends });
  chairs.push({ key: 'r', x: x0 + n * TW + 16, y: 60, g: ends });
  const ghosts =
    way === 'hugo'
      ? Array.from({ length: n - 1 }, (_, i) => [
          { key: `gl${i}`, x: x0 + (i + 1) * TW - 9, y: 60 },
          { key: `gr${i}`, x: x0 + (i + 1) * TW + 9, y: 60 },
        ]).flat()
      : [];
  return (
    <svg className="pa-fig" width="520" height="142" viewBox="0 0 520 142" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <rect key={`t${i}`} x={x0 + i * TW + 1} y="38" width={TW - 2} height="44" rx="4" className="pa-table" />
      ))}
      {chairs.map((c) => (
        <rect
          key={c.key}
          x={c.x - 9}
          y={c.y - 9}
          width="18"
          height="18"
          rx="5"
          className={`pa-chair pa-stick--${c.g}`}
        />
      ))}
      {ghosts.map((c) => (
        <g key={c.key} className="pa-gone" transform={`translate(${c.x} ${c.y})`}>
          <rect x="-7" y="-7" width="14" height="14" rx="4" />
          <path d="M-5 -5 L5 5 M5 -5 L-5 5" />
        </g>
      ))}
    </svg>
  );
}
