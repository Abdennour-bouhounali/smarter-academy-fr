/**
 * The drawings of « L’atelier des parenthèses » (ExpandAtelier.jsx): one small hand-drawn picture per situation, inline
 * SVG, pale decor and saturated colour only where it counts. Always drawn at an explicit size (96 × 72 by default).
 */
const ART = {
  free: (
    <>
      <rect x="14" y="14" width="30" height="30" rx="3" fill="#3b6fd4" />
      <rect x="50" y="14" width="10" height="30" rx="2" fill="#19a38a" />
      <rect x="64" y="34" width="10" height="10" rx="2" fill="#f2b84b" />
      <rect x="64" y="14" width="10" height="10" rx="2" fill="#e0524f" />
      <path d="M58 66 L84 30 L90 34 L64 70 L56 72 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
    </>
  ),
  retour: (
    <>
      <rect x="10" y="10" width="44" height="54" rx="4" fill="#fff" stroke="#9aa6c4" strokeWidth="2" />
      <path d="M18 22 h28 M18 32 h28 M18 42 h18" stroke="#c9d3ea" strokeWidth="3" />
      <rect x="60" y="20" width="10" height="30" rx="2" fill="#19a38a" />
      <rect x="74" y="20" width="10" height="30" rx="2" fill="#e0524f" />
      <path d="M58 60 q14 10 28 0" fill="none" stroke="#e0524f" strokeWidth="3" />
      <path d="M58 60 l6 -5 M58 60 l7 3" stroke="#e0524f" strokeWidth="3" />
    </>
  ),
  annule: (
    <>
      <rect x="10" y="18" width="30" height="30" rx="3" fill="#3b6fd4" />
      <rect x="56" y="18" width="30" height="30" rx="3" fill="#e0524f" />
      <path d="M40 33 h16" stroke="#9aa6c4" strokeWidth="3" strokeDasharray="4 3" />
      <circle cx="48" cy="60" r="9" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <ellipse cx="48" cy="60" rx="3.5" ry="5" fill="none" stroke="#16203d" strokeWidth="2" />
    </>
  ),
  snack: (
    <>
      <path d="M14 34 Q38 8 62 34 Z" fill="#f2b84b" stroke="#a8501f" strokeWidth="2" />
      <path d="M12 38 q6 -5 12 0 q6 5 12 0 q6 -5 12 0 q6 5 12 0" fill="none" stroke="#2fae6b" strokeWidth="4" />
      <rect x="13" y="41" width="50" height="8" rx="4" fill="#8a4b2a" />
      <rect x="14" y="51" width="48" height="8" rx="4" fill="#f2b84b" stroke="#a8501f" strokeWidth="2" />
      <rect x="68" y="18" width="18" height="44" rx="3" fill="#fff" stroke="#9aa6c4" strokeWidth="2" />
      <path d="M72 28 h10 M72 36 h10 M72 44 h6" stroke="#c9d3ea" strokeWidth="2" />
      <path d="M72 54 h10" stroke="#e0524f" strokeWidth="3" />
    </>
  ),
  meteo: (
    <>
      <rect x="40" y="6" width="14" height="46" rx="7" fill="#fff" stroke="#52608a" strokeWidth="2" />
      <circle cx="47" cy="58" r="10" fill="#3b6fd4" stroke="#2a54a8" strokeWidth="2" />
      <rect x="44" y="34" width="6" height="22" fill="#3b6fd4" />
      <path d="M57 14 h8 M57 24 h8 M57 34 h8 M57 44 h8" stroke="#52608a" strokeWidth="2" />
      <path d="M22 16 a7 7 0 1 0 0.1 0" fill="#f2b84b" />
      <path d="M78 30 v22 M72 46 l6 7 l6 -7" fill="none" stroke="#e0524f" strokeWidth="3" />
    </>
  ),
  colis: (
    <>
      <path d="M14 28 L38 18 L62 28 L38 38 Z" fill="#e8c48a" stroke="#8d6a22" strokeWidth="2" />
      <path d="M14 28 V54 L38 64 V38 Z" fill="#d9a85c" stroke="#8d6a22" strokeWidth="2" />
      <path d="M62 28 V54 L38 64 V38 Z" fill="#c8964a" stroke="#8d6a22" strokeWidth="2" />
      <path d="M68 30 q16 0 16 14 q0 14 -16 14" fill="none" stroke="#e0524f" strokeWidth="3" />
      <path d="M68 58 l7 -6 M68 58 l7 5" stroke="#e0524f" strokeWidth="3" />
    </>
  ),
  remise: (
    <>
      <rect x="10" y="16" width="62" height="38" rx="5" fill="#fff" stroke="#3b6fd4" strokeWidth="2.5" />
      <path d="M52 16 v38" stroke="#3b6fd4" strokeWidth="2" strokeDasharray="4 3" />
      <path d="M20 28 h24 M20 38 h18" stroke="#c9d3ea" strokeWidth="3" />
      <circle cx="78" cy="50" r="13" fill="#e0524f" />
      <path d="M71 50 h14" stroke="#fff" strokeWidth="3.5" />
    </>
  ),
  jardin: (
    <>
      <rect x="10" y="12" width="40" height="40" fill="#bfe6c9" stroke="#2fae6b" strokeWidth="2" />
      <rect
        x="50"
        y="12"
        width="24"
        height="40"
        fill="#e2f6e8"
        stroke="#2fae6b"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <rect
        x="10"
        y="52"
        width="40"
        height="14"
        fill="#e2f6e8"
        stroke="#2fae6b"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <circle cx="24" cy="28" r="5" fill="#2fae6b" />
      <circle cx="36" cy="38" r="4" fill="#e0524f" />
      <path d="M62 24 v16 M56 32 h12" stroke="#2fae6b" strokeWidth="2.5" />
    </>
  ),
  cadre: (
    <>
      <rect x="16" y="8" width="56" height="56" fill="#c8964a" stroke="#8d6a22" strokeWidth="2" />
      <rect x="26" y="18" width="36" height="36" fill="#cfe4ff" />
      <path d="M26 54 l12 -14 l9 9 l6 -6 l9 11 Z" fill="#2fae6b" />
      <circle cx="52" cy="27" r="4" fill="#f2b84b" />
    </>
  ),
  piscine: (
    <>
      <rect x="8" y="12" width="80" height="48" rx="3" fill="#e9e3d6" stroke="#b8ab8e" strokeWidth="2" />
      <rect x="16" y="20" width="64" height="32" fill="#7cc6ee" stroke="#3b8fc4" strokeWidth="2" />
      <path d="M22 32 q6 -4 12 0 q6 4 12 0 q6 -4 12 0 q6 4 12 0" fill="none" stroke="#fff" strokeWidth="2" />
      <path d="M22 42 q6 -4 12 0 q6 4 12 0" fill="none" stroke="#fff" strokeWidth="2" />
    </>
  ),
  ecran: (
    <>
      <rect x="30" y="4" width="36" height="64" rx="7" fill="#16203d" />
      <rect x="34" y="9" width="28" height="54" rx="3" fill="#cfe4ff" />
      <rect x="38" y="16" width="20" height="6" rx="2" fill="#3b6fd4" />
      <rect x="38" y="26" width="9" height="9" rx="2" fill="#2fae6b" />
      <rect x="49" y="26" width="9" height="9" rx="2" fill="#f2b84b" />
      <path d="M70 9 v54 M68 9 h4 M68 63 h4" stroke="#e0524f" strokeWidth="2" />
    </>
  ),
  terrain: (
    <>
      <rect x="8" y="12" width="64" height="44" fill="#7fcf8f" stroke="#fff" strokeWidth="2" />
      <rect
        x="72"
        y="12"
        width="16"
        height="44"
        fill="#bfe6c9"
        stroke="#2fae6b"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <rect
        x="8"
        y="56"
        width="80"
        height="10"
        fill="#bfe6c9"
        stroke="#2fae6b"
        strokeWidth="1.5"
        strokeDasharray="4 3"
      />
      <path d="M40 12 v44" stroke="#fff" strokeWidth="2" />
      <circle cx="40" cy="34" r="8" fill="none" stroke="#fff" strokeWidth="2" />
      <circle cx="54" cy="40" r="3.5" fill="#fff" stroke="#16203d" strokeWidth="1.2" />
    </>
  ),
  affiche: (
    <>
      <rect x="16" y="6" width="56" height="60" fill="#fff" stroke="#9aa6c4" strokeWidth="2" />
      <rect x="16" y="6" width="56" height="8" fill="#f9d0cf" />
      <rect x="64" y="6" width="8" height="60" fill="#f9d0cf" />
      <path d="M22 28 h34 M22 38 h26 M22 48 h30" stroke="#3b6fd4" strokeWidth="4" />
      <path d="M76 20 l12 -8 M76 20 l12 8" stroke="#52608a" strokeWidth="2.5" />
      <circle cx="76" cy="20" r="3" fill="#52608a" />
    </>
  ),
  terrasse: (
    <>
      <rect x="8" y="14" width="80" height="44" fill="#f1e1c6" stroke="#b8956a" strokeWidth="2" />
      <path d="M28 14 v44 M48 14 v44 M68 14 v44 M8 36 h80" stroke="#d8c09a" strokeWidth="2" />
      <rect x="8" y="50" width="80" height="12" fill="#a4d6ad" stroke="#2fae6b" strokeWidth="2" />
      <circle cx="22" cy="50" r="6" fill="#2fae6b" />
      <circle cx="50" cy="50" r="6" fill="#e0524f" />
      <circle cx="76" cy="50" r="6" fill="#2fae6b" />
    </>
  ),
  champ: (
    <>
      <rect x="8" y="10" width="46" height="34" fill="#f2d675" />
      <rect x="54" y="10" width="34" height="34" fill="#9ed28a" />
      <rect x="8" y="44" width="46" height="20" fill="#f7ec8a" />
      <rect x="54" y="44" width="34" height="20" fill="#bfe6c9" />
      <path d="M54 10 v54 M8 44 h80" stroke="#8d6a22" strokeWidth="2" />
      <rect x="8" y="10" width="80" height="54" fill="none" stroke="#8d6a22" strokeWidth="2" />
    </>
  ),
  bons: (
    <>
      <path d="M14 26 h22 l-3 34 h-16 Z" fill="#e0524f" stroke="#a82c2a" strokeWidth="2" />
      <path d="M18 26 v-12 M24 26 v-15 M30 26 v-11" stroke="#f2b84b" strokeWidth="4" />
      <rect
        x="44"
        y="20"
        width="44"
        height="26"
        rx="4"
        fill="#fff"
        stroke="#2fae6b"
        strokeWidth="2.5"
        strokeDasharray="5 3"
      />
      <path d="M52 33 h20" stroke="#2fae6b" strokeWidth="4" />
    </>
  ),
  cinema: (
    <>
      <rect x="10" y="8" width="76" height="22" rx="3" fill="#fff" stroke="#9aa6c4" strokeWidth="2" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2, 3, 4, 5].map((c) => (
          <rect key={`${r}${c}`} x={14 + c * 12} y={36 + r * 11} width="9" height="8" rx="2" fill="#e0524f" />
        )),
      )}
    </>
  ),
  gradins: (
    <>
      {[0, 1, 2, 3].map((r) => (
        <rect
          key={r}
          x={8 + r * 6}
          y={14 + r * 13}
          width={80 - r * 12}
          height="9"
          rx="2"
          fill="#3b6fd4"
          opacity={1 - r * 0.15}
        />
      ))}
      <path d="M44 6 v10 M40 10 h8" stroke="#f2b84b" strokeWidth="3" />
    </>
  ),
  cour: (
    <>
      <rect x="8" y="8" width="80" height="56" fill="#e7e3da" stroke="#9aa6c4" strokeWidth="2" />
      {[0, 1, 2, 3].map((r) =>
        [0, 1, 2, 3, 4].map((c) => (
          <rect
            key={`${r}${c}`}
            x={11 + c * 15 + (r % 2) * 7}
            y={11 + r * 13}
            width="13"
            height="11"
            rx="1.5"
            fill={(r + c) % 3 ? '#c9c2b4' : '#b3a994'}
          />
        )),
      )}
    </>
  ),
};

/** The picture of a situation, at an explicit size. */
export const Art = ({ id, w = 96, h = 72 }) => (
  <svg className="xa-art" width={w} height={h} viewBox="0 0 96 72" aria-hidden="true">
    {ART[id] ?? ART.free}
  </svg>
);
