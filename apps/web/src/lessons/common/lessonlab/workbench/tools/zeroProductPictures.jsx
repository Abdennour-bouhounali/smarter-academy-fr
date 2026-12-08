/**
 * The drawings of « Le produit nul » (ZeroProductAtelier.jsx): one small hand-drawn picture per situation of the wall
 * and per kind of equation to factorise, inline SVG, sized explicitly (30 × 30 in a 40 × 40 box). Pale decor, the
 * colour on what moves; nothing here is text.
 */
const ART = {
  free: (
    <>
      <rect x="5" y="9" width="13" height="22" rx="3" fill="#eaf0ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="22" y="9" width="13" height="22" rx="3" fill="#fdeee4" stroke="#e0763a" strokeWidth="2" />
      <path d="M8 20 h7 M25 20 h7" stroke="#16203d" strokeWidth="2" strokeLinecap="round" />
      <circle cx="20" cy="34" r="3" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.5" />
    </>
  ),
  kick: (
    <>
      <path d="M6 34 Q20 -6 34 34" fill="none" stroke="#9aa6c4" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="20" cy="9" r="6" fill="#fff" stroke="#16203d" strokeWidth="1.8" />
      <path d="M17 7 l3 -2 l3 2 l-1 3 h-4 Z" fill="#16203d" />
      <path d="M3 35 h34" stroke="#2fae6b" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  diver: (
    <>
      <rect x="2" y="12" width="15" height="3" rx="1" fill="#8d6a22" />
      <rect x="4" y="15" width="3" height="20" fill="#c9b48a" />
      <path d="M12 12 Q22 2 28 24" fill="none" stroke="#9aa6c4" strokeWidth="1.5" strokeDasharray="3 3" />
      <circle cx="23" cy="9" r="2.6" fill="#e0763a" />
      <path d="M23 11 l3 6 M23 13 l-3 3 M23 13 l4 -1" stroke="#e0763a" strokeWidth="2" strokeLinecap="round" />
      <path d="M2 36 q5 -3 10 0 t10 0 t10 0 t8 0" fill="none" stroke="#3b6fd4" strokeWidth="2.5" />
    </>
  ),
  fountain: (
    <>
      <path d="M8 33 Q20 3 32 33" fill="none" stroke="#19a3a8" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="31" r="1.8" fill="#19a3a8" />
      <circle cx="29" cy="34" r="1.4" fill="#19a3a8" />
      <rect x="4" y="33" width="8" height="4" rx="1.5" fill="#9aa6c4" />
      <path d="M2 37 h36" stroke="#dbe2f3" strokeWidth="2" />
    </>
  ),
  juice: (
    <>
      <path d="M11 12 h14 l-2 23 h-10 Z" fill="#fff1c9" stroke="#c08a1e" strokeWidth="2" />
      <path d="M12 19 h12 l-1.5 15 h-9 Z" fill="#f2b84b" />
      <path d="M20 12 l5 -9" stroke="#e0524f" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="31" cy="13" r="5" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.5" />
      <path d="M29.5 11 h3 M29.5 13 h3" stroke="#8d6a22" strokeWidth="1.2" />
    </>
  ),
  rope: (
    <>
      <rect
        x="5"
        y="9"
        width="30"
        height="22"
        fill="#e7f7ee"
        stroke="#a8501f"
        strokeWidth="2.5"
        strokeDasharray="5 2"
      />
      <circle cx="5" cy="9" r="2.5" fill="#e0763a" />
      <circle cx="35" cy="31" r="2.5" fill="#3b6fd4" />
      <path d="M5 36 h30" stroke="#52608a" strokeWidth="1.5" />
    </>
  ),
  skate: (
    <>
      <path d="M2 10 h6 Q8 34 20 34 Q32 34 32 10 h6" fill="#eef3ff" stroke="#52608a" strokeWidth="2.5" />
      <rect x="9" y="22" width="10" height="2.5" rx="1.2" fill="#e0524f" transform="rotate(-40 14 23)" />
      <circle cx="11" cy="27" r="1.4" fill="#16203d" />
      <circle cx="16" cy="21" r="1.4" fill="#16203d" />
    </>
  ),
  bridge: (
    <>
      <path d="M2 34 Q20 2 38 34" fill="none" stroke="#3b6fd4" strokeWidth="3" />
      <path d="M2 18 h36" stroke="#52608a" strokeWidth="2" />
      <path d="M12 18 v-1 M20 18 v-8 M28 18 v-1" stroke="#9aa6c4" strokeWidth="1.5" />
      <path d="M8 37 q4 -2 8 0 t8 0 t8 0" fill="none" stroke="#19a3a8" strokeWidth="2" />
    </>
  ),
  rocket: (
    <>
      <path d="M20 3 q6 6 6 16 v10 h-12 v-10 q0 -10 6 -16 Z" fill="#fff" stroke="#e0524f" strokeWidth="2" />
      <path d="M14 22 l-5 8 h5 M26 22 l5 8 h-5" fill="#e0524f" />
      <path d="M17 32 q3 6 6 0" fill="#19a3a8" />
      <circle cx="20" cy="14" r="2.5" fill="#3b6fd4" />
    </>
  ),
  trampoline: (
    <>
      <path d="M5 30 Q20 34 35 30" fill="none" stroke="#16203d" strokeWidth="2.5" />
      <path d="M7 30 v7 M33 30 v7" stroke="#52608a" strokeWidth="2.5" />
      <circle cx="20" cy="8" r="3" fill="#7b5bd6" />
      <path d="M20 11 v8 M20 13 l-5 -4 M20 13 l5 -4 M20 19 l-3 5 M20 19 l3 5" stroke="#7b5bd6" strokeWidth="2" />
    </>
  ),
  game: (
    <>
      <rect x="3" y="5" width="34" height="30" rx="4" fill="#eef3ff" stroke="#52608a" strokeWidth="2" />
      <rect x="6" y="28" width="12" height="4" fill="#2fae6b" />
      <rect x="24" y="28" width="10" height="4" fill="#2fae6b" />
      <path d="M10 27 Q20 6 29 27" fill="none" stroke="#9aa6c4" strokeWidth="1.5" strokeDasharray="2 2" />
      <rect x="17" y="12" width="6" height="7" rx="1.5" fill="#e0524f" />
    </>
  ),
  sheet: (
    <>
      <rect x="3" y="7" width="34" height="26" rx="2" fill="#fff" stroke="#2fae6b" strokeWidth="2" />
      <path d="M3 15 h34 M3 24 h34 M14 7 v26 M26 7 v26" stroke="#2fae6b" strokeWidth="1.2" />
      <rect x="26" y="15" width="11" height="9" fill="#f2b84b" />
    </>
  ),
  common: (
    <>
      <rect x="4" y="8" width="22" height="22" fill="#eaf0ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="26" y="8" width="4" height="22" fill="#fdeaea" stroke="#e0524f" strokeWidth="1.5" />
      <rect x="30" y="8" width="4" height="22" fill="#fdeaea" stroke="#e0524f" strokeWidth="1.5" />
    </>
  ),
  squares: (
    <>
      <path d="M4 6 h28 v28 h-28 Z" fill="#eaf0ff" stroke="#3b6fd4" strokeWidth="2" />
      <rect x="22" y="24" width="10" height="10" fill="#fdeaea" stroke="#e0524f" strokeWidth="1.5" />
    </>
  ),
};

/** A situation's (or an equation's) picture, 30 × 30. */
export function Pic({ id }) {
  return (
    <svg width="30" height="30" viewBox="0 0 40 40" aria-hidden="true">
      {ART[id] ?? ART.free}
    </svg>
  );
}

/**
 * Two switches in series and a lamp. A switch is OPEN when its factor is 0: one open switch, and no current goes —
 * the lamp is out, as the product is 0. `on` lights the lamp; `open` = [first open, second open].
 */
export function Circuit({ open, on }) {
  const sw = (x, isOpen, col) => (
    <g className={`zp-switch${isOpen ? ' is-open' : ''}`}>
      <circle cx={x} cy="22" r="4" fill="#fff" stroke={col} strokeWidth="2.5" />
      <circle cx={x + 36} cy="22" r="4" fill="#fff" stroke={col} strokeWidth="2.5" />
      <line
        x1={x + 3}
        y1="21"
        x2={x + 34}
        y2="21"
        stroke={col}
        strokeWidth="5"
        strokeLinecap="round"
        className="zp-switch__arm"
        style={{ transformOrigin: `${x}px 22px` }}
      />
    </g>
  );
  return (
    <svg width="250" height="86" viewBox="0 0 250 86" aria-hidden="true" className="zp-circuit">
      <path
        d="M14 34 V22 H54 M98 22 H120 M164 22 H195 M221 22 H236 V72 H14 V62"
        fill="none"
        stroke={on ? '#f2b84b' : '#9aa6c4'}
        strokeWidth="3"
        className="zp-circuit__wire"
      />
      <rect x="4" y="34" width="20" height="28" rx="3" fill="#fff" stroke="#52608a" strokeWidth="2" />
      <path d="M10 42 h8 M14 38 v8 M10 56 h8" stroke="#52608a" strokeWidth="2" />
      {sw(58, open[0], '#3b6fd4')}
      {sw(124, open[1], '#e0763a')}
      <circle
        cx="208"
        cy="22"
        r="13"
        fill={on ? '#ffe08a' : '#eef3ff'}
        stroke={on ? '#c08a1e' : '#9aa6c4'}
        strokeWidth="2.5"
      />
      <path d="M203 24 l3 -5 l2 5 l2 -5 l3 5" fill="none" stroke={on ? '#a8501f' : '#9aa6c4'} strokeWidth="1.8" />
      {on ? <circle cx="208" cy="22" r="20" fill="#f2b84b" opacity=".25" className="zp-circuit__glow" /> : null}
    </svg>
  );
}
