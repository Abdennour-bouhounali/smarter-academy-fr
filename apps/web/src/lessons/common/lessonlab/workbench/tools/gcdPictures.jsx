/**
 * The drawings of « L’atelier du PGCD » (GcdAtelier.jsx): one small hand-drawn picture per situation (the wall's
 * cards, the story panel, the lots of the sharing bench) and the crown of the greatest common divisor. Inline SVG,
 * always sized by its caller (`size`), never an image file.
 */
const ART = {
  free: (
    <>
      <circle cx="10" cy="11" r="6" fill="#3b6fd4" stroke="#2a54a8" strokeWidth="1.5" />
      <circle cx="10" cy="24" r="5" fill="#e0763a" stroke="#a8501f" strokeWidth="1.5" />
      <path d="M18 27 L27 8 L30 9.5 L21 28.5 L17.5 30 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.3" />
      <path d="M27 8 L30 9.5" stroke="#e0524f" strokeWidth="3" />
    </>
  ),
  bouquets: (
    <>
      <path d="M16 30 L10 16 M16 30 L16 14 M16 30 L22 16" stroke="#2fae6b" strokeWidth="2" />
      <circle cx="10" cy="12" r="5" fill="#e0524f" stroke="#a83a37" strokeWidth="1.3" />
      <circle cx="22" cy="12" r="5" fill="#e0524f" stroke="#a83a37" strokeWidth="1.3" />
      <path d="M12 9 q4 -8 8 0 v4 q-4 3 -8 0 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.3" />
      <path d="M11 24 h10 l-3 6 h-4 Z" fill="#cfe0ff" stroke="#3b6fd4" strokeWidth="1.3" />
    </>
  ),
  teams: (
    <>
      <path d="M3 28 V8 H14" fill="none" stroke="#e0524f" strokeWidth="2.5" />
      <path d="M3 8 l11 20 M3 18 h6" stroke="#e0524f" strokeOpacity=".35" strokeWidth="1.3" />
      <circle cx="21" cy="19" r="8" fill="#fff" stroke="#16203d" strokeWidth="1.6" />
      <path d="M13.5 17 q7.5 4 15 0 M21 11 q-4 8 0 16" fill="none" stroke="#3b6fd4" strokeWidth="1.6" />
    </>
  ),
  snacks: (
    <>
      <rect x="3" y="14" width="14" height="14" rx="3" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.5" />
      <circle cx="7" cy="18" r="1.2" fill="#8a4b2a" />
      <circle cx="12" cy="20" r="1.2" fill="#8a4b2a" />
      <circle cx="8" cy="24" r="1.2" fill="#8a4b2a" />
      <path d="M20 10 h9 v19 h-9 Z" fill="#e7f7ee" stroke="#2fae6b" strokeWidth="1.5" />
      <path d="M20 10 l2 -4 h5 l2 4" fill="#2fae6b" />
      <path d="M26 6 l2 -4" stroke="#e0524f" strokeWidth="1.5" />
    </>
  ),
  goodies: (
    <>
      <path d="M6 11 h20 l-2 18 H8 Z" fill="#eef3ff" stroke="#3b6fd4" strokeWidth="1.6" />
      <path d="M11 11 q0 -7 5 -7 q5 0 5 7" fill="none" stroke="#3b6fd4" strokeWidth="1.6" />
      <path
        d="M16 14 l1.8 3.6 4 .6 -2.9 2.8 .7 4 -3.6 -1.9 -3.6 1.9 .7 -4 -2.9 -2.8 4 -.6 Z"
        fill="#f2b84b"
        stroke="#8d6a22"
        strokeWidth="1"
      />
    </>
  ),
  macarons: (
    <>
      <ellipse cx="16" cy="11" rx="11" ry="5" fill="#8a4b2a" />
      <rect x="6" y="11" width="20" height="3" fill="#f6e3c8" />
      <ellipse cx="16" cy="15" rx="11" ry="4" fill="#8a4b2a" />
      <ellipse cx="16" cy="22" rx="11" ry="5" fill="#e86a8e" />
      <rect x="6" y="22" width="20" height="3" fill="#fff" />
      <ellipse cx="16" cy="26" rx="11" ry="4" fill="#e86a8e" />
    </>
  ),
  tiles: (
    <>
      <rect x="3" y="5" width="26" height="22" fill="#eef3ff" stroke="#3b6fd4" strokeWidth="1.6" />
      <path d="M3 16 H29 M11.7 5 V27 M20.3 5 V27" stroke="#3b6fd4" strokeWidth="1.3" />
      <rect x="3" y="5" width="8.7" height="11" fill="#3b6fd4" fillOpacity=".35" />
    </>
  ),
  sheet: (
    <>
      <rect x="3" y="4" width="18" height="24" fill="#fff" stroke="#52608a" strokeWidth="1.5" />
      <path d="M3 16 H21 M12 4 V28" stroke="#e0763a" strokeWidth="1.3" strokeDasharray="2.5 2" />
      <circle cx="24" cy="22" r="3" fill="none" stroke="#7b5bd6" strokeWidth="1.6" />
      <circle cx="28" cy="27" r="3" fill="none" stroke="#7b5bd6" strokeWidth="1.6" />
      <path d="M26 20 L17 9 M27 24 L16 15" stroke="#52608a" strokeWidth="1.6" />
    </>
  ),
  photos: (
    <>
      <rect x="2" y="6" width="13" height="13" fill="#fff" stroke="#52608a" strokeWidth="1.4" />
      <rect x="4" y="8" width="9" height="9" fill="#cfe4ff" />
      <path d="M4 17 l4 -5 3 3 2 -2 v4 Z" fill="#2fae6b" />
      <rect x="17" y="6" width="13" height="13" fill="#fff" stroke="#52608a" strokeWidth="1.4" />
      <rect x="19" y="8" width="9" height="9" fill="#ffe7b0" />
      <circle cx="23.5" cy="12.5" r="2.5" fill="#f2b84b" />
      <rect x="9" y="21" width="13" height="9" fill="#fff" stroke="#52608a" strokeWidth="1.4" />
    </>
  ),
  ribbons: (
    <>
      <path d="M2 10 q5 -5 10 0 t10 0 t8 0" fill="none" stroke="#e0524f" strokeWidth="4" strokeLinecap="round" />
      <path d="M2 22 q5 -5 10 0 t10 0" fill="none" stroke="#3b6fd4" strokeWidth="4" strokeLinecap="round" />
      <path d="M24 18 l5 8 M29 18 l-5 8" stroke="#52608a" strokeWidth="1.6" />
    </>
  ),
  fence: (
    <>
      <path d="M2 14 H30 M2 22 H30" stroke="#8d6a22" strokeWidth="2" />
      {[4, 12, 20, 28].map((x) => (
        <path key={x} d={`M${x - 2} 28 V9 l2 -3 l2 3 V28 Z`} fill="#f2d49b" stroke="#8d6a22" strokeWidth="1.3" />
      ))}
      <path d="M2 29 H30" stroke="#2fae6b" strokeWidth="2" />
    </>
  ),
  garden: (
    <>
      <rect x="3" y="7" width="26" height="20" fill="#f2e6d2" stroke="#8d6a22" strokeWidth="1.5" />
      <path d="M3 17 H29 M12 7 V27 M21 7 V27" stroke="#8d6a22" strokeWidth="1.2" />
      {[
        [7.5, 12],
        [16.5, 22],
        [25, 12],
      ].map(([x, y]) => (
        <path
          key={`${x}${y}`}
          d={`M${x} ${y + 3} v-4 m0 1 q-3 -1 -3 -4 q3 0 3 4 q0 -4 3 -4 q0 3 -3 4`}
          fill="#2fae6b"
          stroke="#1f7d4c"
          strokeWidth="1"
        />
      ))}
    </>
  ),
};

/** A situation's picture, `size` px square. */
export const SitArt = ({ id, size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" className="ga-art">
    {ART[id] ?? ART.free}
  </svg>
);

/** The crown worn by the greatest common divisor. */
export const Crown = ({ size = 18 }) => (
  <svg width={size} height={Math.round(size * 0.7)} viewBox="0 0 20 14" aria-hidden="true" className="ga-crown">
    <path d="M1 13 L2 3 L7 8 L10 1 L13 8 L18 3 L19 13 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="1.4" />
  </svg>
);
