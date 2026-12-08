/**
 * The drawings of « L’atelier des rendez-vous » (MultipleAtelier.jsx): hand-drawn inline SVG, no image file.
 *   <Glyph>   what blinks in a lamp of each situation (a bus, a lighthouse flash, a runner, a drum…), in a 40 × 40 box
 *   <Jumper>  the little jumper of the number line, in its rhythm's colour
 *   gearPath  the outline of a toothed wheel
 * Colours: `currentColor` is the rhythm's own (blue for the first, orange for the second); the rest stays pale.
 */

const GLYPHS = {
  dot: <circle cx="20" cy="20" r="11" fill="currentColor" />,
  bus: (
    <>
      <rect x="6" y="8" width="28" height="22" rx="5" fill="currentColor" />
      <rect x="9" y="11" width="22" height="8" rx="2" fill="#fff" />
      <circle cx="13" cy="31" r="3.5" fill="#16203d" />
      <circle cx="27" cy="31" r="3.5" fill="#16203d" />
      <rect x="10" y="23" width="4" height="3" rx="1" fill="#ffe08a" />
      <rect x="26" y="23" width="4" height="3" rx="1" fill="#ffe08a" />
    </>
  ),
  flash: (
    <>
      <path d="M16 36 L18 14 H22 L24 36 Z" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <path d="M18 22 H22 M17.5 28 H22.5" stroke="currentColor" strokeWidth="3" />
      <rect x="16" y="8" width="8" height="6" rx="1" fill="currentColor" />
      <path d="M24 10 L37 5 V15 Z M16 10 L3 5 V15 Z" fill="currentColor" opacity=".45" />
    </>
  ),
  run: (
    <>
      <circle cx="24" cy="8" r="4" fill="currentColor" />
      <path
        d="M22 13 L17 23 L24 27 L21 36 M17 23 L10 30 M21 15 L29 19 M20 16 L12 15"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  food: (
    <>
      <rect x="5" y="16" width="30" height="10" rx="5" fill="#f2b84b" stroke="#a8501f" strokeWidth="1.5" />
      <rect x="7" y="13" width="26" height="7" rx="3.5" fill="currentColor" />
      <path d="M10 16 q3 -3 6 0 q3 3 6 0 q3 -3 6 0" fill="none" stroke="#ffe08a" strokeWidth="2" />
    </>
  ),
  pill: (
    <>
      <g transform="rotate(-35 20 20)">
        <rect x="6" y="14" width="28" height="12" rx="6" fill="#fff" stroke="currentColor" strokeWidth="2" />
        <path d="M20 14 h8 a6 6 0 0 1 0 12 h-8 Z" fill="currentColor" />
      </g>
    </>
  ),
  drum: (
    <>
      <ellipse cx="20" cy="14" rx="14" ry="5" fill="#fff" stroke="currentColor" strokeWidth="2" />
      <path d="M6 14 V28 Q20 36 34 28 V14" fill="currentColor" opacity=".85" />
      <path d="M8 4 L18 13 M32 4 L22 13" stroke="#8d6a22" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  tile: (
    <>
      <rect x="4" y="10" width="15" height="20" rx="2" fill="currentColor" />
      <rect x="21" y="10" width="15" height="20" rx="2" fill="currentColor" opacity=".6" />
      <path d="M4 34 H36" stroke="#52608a" strokeWidth="2" />
    </>
  ),
  light: (
    <>
      <rect x="12" y="3" width="16" height="34" rx="5" fill="#2b3550" />
      <circle cx="20" cy="11" r="4" fill="#5a4040" />
      <circle cx="20" cy="20" r="4" fill="#5a5530" />
      <circle cx="20" cy="29" r="4.5" fill="currentColor" />
    </>
  ),
  swim: (
    <>
      <circle cx="12" cy="15" r="4" fill="currentColor" />
      <path d="M16 17 L30 13 M18 19 L28 22" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
      <path d="M3 28 q4 -4 8 0 q4 4 8 0 q4 -4 8 0 q4 4 8 0" fill="none" stroke="#19a3a8" strokeWidth="2.5" />
    </>
  ),
  gear: (
    <>
      <path d={gearPath(10, 15, 12, 20, 20)} fill="currentColor" />
      <circle cx="20" cy="20" r="5" fill="#fff" />
    </>
  ),
  plate: (
    <>
      <ellipse cx="20" cy="24" rx="16" ry="9" fill="#fff" stroke="#9aa6c4" strokeWidth="2" />
      <path d="M12 22 l2 -12 M16 22 l1 -13 M20 22 l0 -12 M24 22 l-1 -12" stroke="currentColor" strokeWidth="3" />
    </>
  ),
  tram: (
    <>
      <path d="M20 3 L14 8 M20 3 L26 8" stroke="#52608a" strokeWidth="2" />
      <rect x="7" y="8" width="26" height="24" rx="6" fill="currentColor" />
      <rect x="10" y="12" width="20" height="9" rx="2" fill="#fff" />
      <path d="M10 36 L14 32 M30 36 L26 32" stroke="#52608a" strokeWidth="2" />
    </>
  ),
  bell: (
    <>
      <path d="M10 28 Q10 10 20 9 Q30 10 30 28 Z" fill="currentColor" />
      <rect x="7" y="27" width="26" height="4" rx="2" fill="currentColor" />
      <circle cx="20" cy="34" r="3" fill="#8d6a22" />
      <path d="M5 12 q-2 5 0 10 M35 12 q2 5 0 10" fill="none" stroke="currentColor" strokeWidth="2" />
    </>
  ),
};

/** What blinks in a lamp. `size` in px (always set: an unsized SVG collapses or explodes). */
export function Glyph({ id, size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {GLYPHS[id] ?? GLYPHS.dot}
    </svg>
  );
}

/** The little jumper, drawn around (0, 0) = its feet. */
export function Jumper({ cls }) {
  return (
    <g className={`ma-jumper ${cls}`}>
      <ellipse cx="0" cy="-1" rx="9" ry="2.5" fill="#16203d22" />
      <path d="M-10 -4 Q-12 -22 0 -24 Q12 -22 10 -4 Z" fill="currentColor" stroke="#16203d" strokeWidth="1.5" />
      <circle cx="-4" cy="-18" r="3.2" fill="#fff" />
      <circle cx="4" cy="-18" r="3.2" fill="#fff" />
      <circle cx="-3.4" cy="-18" r="1.5" fill="#16203d" />
      <circle cx="4.6" cy="-18" r="1.5" fill="#16203d" />
      <path d="M-3 -11 q3 2.5 6 0" fill="none" stroke="#16203d" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  );
}

/**
 * The outline of a wheel of `teeth` teeth: root radius `r0`, tip radius `r1`, centred on (cx, cy); tooth 0 points to
 * the right (angle 0).
 */
export function gearPath(teeth, r0, r1, cx, cy) {
  const pts = [];
  const step = (2 * Math.PI) / teeth;
  for (let i = 0; i < teeth; i += 1) {
    const a = i * step;
    const at = (ang, r) => `${(cx + r * Math.cos(ang)).toFixed(2)} ${(cy + r * Math.sin(ang)).toFixed(2)}`;
    pts.push(at(a - step * 0.5, r0), at(a - step * 0.22, r1), at(a + step * 0.22, r1), at(a + step * 0.5, r0));
  }
  return `M ${pts.join(' L ')} Z`;
}
