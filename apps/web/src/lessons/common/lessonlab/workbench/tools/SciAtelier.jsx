/**
 * « LA VIRGULE QUI VOYAGE » — the atelier of its lesson in `tools.js` (3e, « Puissances et racine
 * carrée »), built on the lab's kit (`labKit.jsx`). Five views of the same idea, the comma that travels:
 *   comma    the digits in boxes, the comma he DRAGS (or ← →): the power of ten follows, the number never changes
 *   calc     a drawn calculator and a phone show the number as real ones do; he types a display back
 *   compare  two numbers of the wall side by side: which is larger, « combien de fois », on a strip of powers of ten
 *   problem  eight real questions solved step by step; he changes the data, the steps follow
 *   units    km ↔ m ↔ … ↔ nm, To ↔ … ↔ octets: changing the unit moves the comma
 * Nothing is asked, counted or kept. The pure part is `../sciAtelier.js`.
 */
import { useEffect, useRef, useState } from 'react';
import MathText from '../../../components/MathText';
import { Atelier, Situations, Stepper, Chips, Tabs, Panel, Go, Tex } from './labKit';
import {
  SITUATIONS,
  OWN,
  KINDS,
  MAX_CELLS,
  atelierOf,
  jumpTo,
  jumpsOf,
  rowOf,
  zerosOf,
  cellsOf,
  writtenTex,
  fullTex,
  sciTex,
  sciKey,
  valueOf,
  inBase,
  neighboursOf,
  partnersOf,
  partnerOf,
  compareOf,
  STRIP,
  stripAt,
  countWords,
  collegeScreen,
  screenCells,
  entryOf,
  phoneScreen,
  parseCalc,
  parsePlain,
  KEYS,
  pressKey,
  PROBLEMS,
  problemOf,
  solve,
  FAMILIES,
  familyItems,
  unitsOf,
  inUnit,
  unitFits,
} from '../sciAtelier';
import './sciAtelier.css';

const TABS = [
  { id: 'comma', label: 'La virgule' },
  { id: 'calc', label: 'La calculatrice' },
  { id: 'compare', label: 'Comparer' },
  { id: 'problem', label: 'Problèmes' },
  { id: 'units', label: 'Unités' },
];
const unitOf = (u) => (u ? `\\ ${u}` : '');
const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

// ───────────────────────── the pictures ─────────────────────────

/** Small hand-drawn pictures (viewBox 32 × 32): one per situation and problem. */
const ART = {
  pencil: (
    <>
      <path d="M7 25 L9 18 L22 5 L27 10 L14 23 Z" fill="#ffd774" stroke="#8d6a22" strokeWidth="1.5" />
      <path d="M7 25 L9 18 L14 23 Z" fill="#f6e3c2" stroke="#8d6a22" strokeWidth="1.2" />
      <path d="M20 7 L25 12" stroke="#e0524f" strokeWidth="3" />
    </>
  ),
  sun: (
    <>
      <circle cx="11" cy="16" r="7" fill="#ffd774" stroke="#e0a030" strokeWidth="1.5" />
      {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
        <path
          key={a}
          d="M11 6 L11 3"
          stroke="#e0a030"
          strokeWidth="1.5"
          strokeLinecap="round"
          transform={`rotate(${a} 11 16)`}
        />
      ))}
      <path d="M19 16 H25" stroke="#e0a030" strokeWidth="1" strokeDasharray="1.5 2" />
      <circle cx="28" cy="16" r="2.6" fill="#3b6fd4" />
    </>
  ),
  moon: (
    <>
      <circle cx="9" cy="17" r="6" fill="#3b6fd4" />
      <path d="M5 15 Q9 12 12 16 Q10 20 6 19 Z" fill="#2fae6b" />
      <path d="M16 17 H24" stroke="#8a96b8" strokeWidth="1" strokeDasharray="1.5 2" />
      <circle cx="27" cy="17" r="3.4" fill="#e7e9ef" stroke="#8a96b8" />
      <circle cx="26" cy="16" r="0.8" fill="#b6bccb" />
    </>
  ),
  light: (
    <>
      <circle cx="6" cy="16" r="3.5" fill="#ffd774" stroke="#e0a030" />
      <path d="M10 13 L27 7 M10 16 H29 M10 19 L27 25" stroke="#f2b84b" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  sound: (
    <>
      <path d="M5 13 H10 L16 8 V24 L10 19 H5 Z" fill="#52608a" />
      <path
        d="M20 12 Q23 16 20 20 M23 9 Q28 16 23 23"
        stroke="#3b6fd4"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  people: (
    <>
      {[6, 13, 20, 27].map((x, i) => (
        <g key={x} fill={['#3b6fd4', '#e0763a', '#2fae6b', '#19a3a8'][i]}>
          <circle cx={x} cy="10" r="3" />
          <path d={`M${x - 3.5} 26 V17 Q${x} 13 ${x + 3.5} 17 V26 Z`} />
        </g>
      ))}
    </>
  ),
  video: (
    <>
      <rect x="3" y="6" width="26" height="18" rx="4" fill="#e0524f" />
      <path d="M13 10 L21 15 L13 20 Z" fill="#fff" />
      <path d="M8 28 H24" stroke="#52608a" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  cell: (
    <>
      <ellipse cx="16" cy="16" rx="12" ry="10" fill="#fde2e4" stroke="#e0524f" strokeWidth="1.5" />
      <circle cx="17" cy="15" r="4" fill="#c06cc4" />
      <circle cx="9" cy="19" r="1.2" fill="#e0763a" />
      <circle cx="23" cy="21" r="1.2" fill="#e0763a" />
    </>
  ),
  disk: (
    <>
      <rect x="4" y="7" width="24" height="18" rx="3" fill="#dbe2f3" stroke="#52608a" strokeWidth="1.5" />
      <circle cx="14" cy="16" r="6" fill="#fff" stroke="#52608a" />
      <circle cx="14" cy="16" r="1.5" fill="#52608a" />
      <path d="M17 16 L24 21" stroke="#e0763a" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  phone: (
    <>
      <rect x="9" y="3" width="14" height="26" rx="3" fill="#16203d" />
      <rect x="10.5" y="6" width="11" height="18" rx="1" fill="#9cc3ff" />
      <circle cx="13" cy="10" r="1.6" fill="#ffd774" />
      <path d="M11 22 L15 16 L18 20 L21 17 V23 H11 Z" fill="#2fae6b" />
    </>
  ),
  clock: (
    <>
      <circle cx="16" cy="16" r="12" fill="#fff" stroke="#3b6fd4" strokeWidth="2" />
      <path d="M16 8 V16 L22 19" stroke="#16203d" strokeWidth="2" strokeLinecap="round" fill="none" />
    </>
  ),
  flash: (
    <>
      <rect x="4" y="11" width="22" height="15" rx="3" fill="#52608a" />
      <circle cx="15" cy="18.5" r="4.5" fill="#dbe2f3" stroke="#16203d" />
      <path d="M22 3 L18 10 H22 L19 16" stroke="#f2b84b" strokeWidth="2" fill="none" strokeLinejoin="round" />
    </>
  ),
  earth: (
    <>
      <circle cx="16" cy="15" r="11" fill="#3b6fd4" />
      <path d="M8 10 Q13 8 14 13 Q11 17 8 15 Z M17 17 Q22 15 24 19 Q20 24 17 21 Z" fill="#2fae6b" />
      <path d="M5 29 H27" stroke="#8d6a22" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  mosquito: (
    <>
      <ellipse cx="17" cy="17" rx="7" ry="2.4" fill="#52608a" />
      <circle cx="9" cy="16" r="2.2" fill="#16203d" />
      <path d="M7 16 L2 18" stroke="#16203d" strokeWidth="1" />
      <ellipse cx="17" cy="10" rx="5" ry="2.5" fill="#cfe1ff" opacity="0.9" transform="rotate(-20 17 10)" />
      <path d="M12 19 L9 26 M16 19 L15 27 M20 19 L23 26" stroke="#16203d" strokeWidth="0.9" fill="none" />
    </>
  ),
  sand: (
    <>
      <path d="M2 27 Q16 19 30 27 Z" fill="#f2d8a0" />
      <path d="M13 13 Q18 9 22 13 Q23 18 17 19 Q12 18 13 13 Z" fill="#e0b060" stroke="#8d6a22" />
    </>
  ),
  hair: (
    <>
      <path d="M4 26 Q10 4 16 16 T28 6" stroke="#6b4423" strokeWidth="2" fill="none" strokeLinecap="round" />
      <path d="M6 29 H26" stroke="#8a96b8" strokeWidth="1" />
    </>
  ),
  blood: (
    <>
      <ellipse cx="16" cy="16" rx="12" ry="9" fill="#e0524f" />
      <ellipse cx="16" cy="16" rx="6" ry="4" fill="#b8302d" />
    </>
  ),
  virus: (
    <>
      {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
        <g key={a} transform={`rotate(${a} 16 16)`}>
          <path d="M16 7 V3" stroke="#2fae6b" strokeWidth="1.5" />
          <circle cx="16" cy="3" r="1.6" fill="#2fae6b" />
        </g>
      ))}
      <circle cx="16" cy="16" r="8.5" fill="#bfe9cf" stroke="#2fae6b" strokeWidth="1.5" />
    </>
  ),
  atom: (
    <>
      {[0, 60, 120].map((a) => (
        <ellipse
          key={a}
          cx="16"
          cy="16"
          rx="12"
          ry="4.5"
          fill="none"
          stroke="#3b6fd4"
          strokeWidth="1.3"
          transform={`rotate(${a} 16 16)`}
        />
      ))}
      <circle cx="16" cy="16" r="2.6" fill="#e0524f" />
    </>
  ),
  count: (
    <>
      <rect x="4" y="8" width="24" height="16" rx="3" fill="#fff" stroke="#3b6fd4" strokeWidth="1.5" />
      <path d="M9 12 V20 M13 12 V20 M17 12 V20 M21 12 V20 M7.5 19 L22.5 13" stroke="#2a54a8" strokeWidth="1.8" />
    </>
  ),
};
const Pic = ({ art, size = 34 }) => (
  <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden="true">
    {ART[art]}
  </svg>
);
const sitItems = (list) => list.map((s) => ({ ...s, icon: <Pic art={s.art} size={28} /> }));

// ───────────────────────── the row of boxes ─────────────────────────

/**
 * The digits in boxes, the comma between them, the class braces under them. `onGrab` makes the comma draggable;
 * `ghost` is where the pointer holds it (px from the row's left), drawn on top while he drags.
 */
function Row({ num, point, unit, onGrab, ghost, last, rowRef }) {
  const { cells, int, classes } = rowOf(num, point);
  const lead = point <= 0 ? -point : 0;
  const w = Math.max(13, Math.min(48, Math.floor(470 / (cells.length + 1))));
  const sci = point === 1;
  const before = point <= 0 ? '0' : String(int);
  const comma = (
    <span
      key="comma"
      className={`sa-comma${int === cells.length ? ' is-end' : ''}${ghost != null ? ' is-held' : ''}`}
      onPointerDown={onGrab}
      data-lab-comma-drag={onGrab ? '' : undefined}
      role={onGrab ? 'slider' : undefined}
      aria-label={onGrab ? 'La virgule' : undefined}
      aria-valuenow={onGrab ? point : undefined}
      tabIndex={onGrab ? 0 : undefined}
    >
      <b key={point}>,</b>
    </span>
  );
  return (
    <div className="sa-rowwrap" style={{ '--w': `${w}px` }} ref={rowRef}>
      <p className={`sa-before${sci ? ' is-sci' : ''}`} data-lab-before={before}>
        {sci
          ? 'un seul chiffre, pas zéro, avant la virgule'
          : `avant la virgule : ${before === '0' ? '0' : plural(int, 'chiffre')}`}
      </p>
      <div className="sa-row" data-lab-written>
        {cells.map((c, i) => {
          const col = point <= 0 ? i - 1 - lead : i;
          const hop =
            (last === 'left' && i === int) || (last === 'right' && i === int - 1) ? (
              <i key={`hop${point}`} className="sa-hop" />
            ) : null;
          return [
            i === int ? comma : null,
            <span
              key={`c${col}`}
              className={`sa-cell${c.sig ? ' is-sig' : ' is-zero'}${sci && i === 0 ? ' is-first' : ''}`}
              data-k={c.k}
            >
              {hop}
              <span className="sa-digit">{c.d}</span>
              {w >= 30 ? (
                <span className="sa-place">
                  <Tex>{`10^{${c.k}}`}</Tex>
                </span>
              ) : null}
            </span>,
          ];
        })}
        {int === cells.length ? comma : null}
        {unit ? (
          <span className="sa-rowunit">
            <Tex>{unit}</Tex>
          </span>
        ) : null}
        {ghost != null ? (
          <span className="sa-ghost" style={{ left: ghost }} aria-hidden="true">
            ,
          </span>
        ) : null}
      </div>
      <div
        className="sa-classes"
        aria-hidden="true"
        style={{
          gridTemplateColumns: [
            ...Array(int).fill('var(--w)'),
            'var(--cw)',
            ...Array(cells.length - int).fill('var(--w)'),
          ].join(' '),
        }}
      >
        {classes.map((c) => (
          <span
            key={`${c.name}${c.from}`}
            className={`sa-class${c.whole ? '' : ' is-dec'}`}
            style={{ gridColumn: `${c.from + 1 + (c.from >= int ? 1 : 0)} / span ${c.to - c.from + 1}` }}
          >
            {c.name.length * 7 <= (c.to - c.from + 1) * w ? c.name : ''}
          </span>
        ))}
      </div>
    </div>
  );
}

// ───────────────────────── the strip of powers of ten ─────────────────────────

const SW = 520; // drawn one unit for one pixel: the stage is about 528 px wide
const SH = 124;
const BAR = 84; // the bar of the strip, its top
const sx = (t) => 16 + t * (SW - 32);
/**
 * The strip from 10⁻¹⁰ to 10²⁵: `marks` [{ id, num, art, tone }] the numbers on show (a pin and a picture), `dots` the
 * wall's other numbers of the same kind (a small picture he can touch: `onPick`, hook `hook`), `gap` the exponent between
 * the two marks, drawn as an arc.
 */
function Strip({ marks, dots = [], onPick, gap, hook }) {
  const ticks = [];
  for (let k = STRIP[0]; k <= STRIP[1]; k++) ticks.push(k);
  const at = (k) => sx((k - STRIP[0]) / (STRIP[1] - STRIP[0]));
  const [a, b] = marks;
  const xa = a ? sx(stripAt(a.num)) : 0;
  const xb = b ? sx(stripAt(b.num)) : 0;
  return (
    <div className="sa-strip">
      <svg viewBox={`0 0 ${SW} ${SH}`} width={SW} height={SH} role="img" aria-label="La règle des puissances de dix">
        <defs>
          <linearGradient id="sa-bar" x1="0" x2="1">
            <stop offset="0" stopColor="#e8f6ee" />
            <stop offset="0.29" stopColor="#eef3ff" />
            <stop offset="1" stopColor="#fff1e3" />
          </linearGradient>
        </defs>
        <rect x="6" y={BAR} width={SW - 12} height="12" rx="6" fill="url(#sa-bar)" stroke="#dbe2f3" />
        {ticks.map((k) => (
          <g key={k}>
            <line
              x1={at(k)}
              x2={at(k)}
              y1={k % 5 ? BAR + 2 : BAR - 3}
              y2={k % 5 ? BAR + 10 : BAR + 15}
              stroke={k === 0 ? '#16203d' : '#8a96b8'}
            />
            {k % 5 === 0 ? (
              <text x={at(k)} y={SH - 4} textAnchor="middle" fontSize="15" fill="#52608a">
                10
                <tspan dy="-7" fontSize="13">
                  {k}
                </tspan>
              </text>
            ) : null}
          </g>
        ))}
        <text x={at(0) - 6} y={BAR - 8} textAnchor="end" fontSize="13" fill="#2fae6b">
          ◂ petit
        </text>
        <text x={at(0) + 6} y={BAR - 8} fontSize="13" fill="#e0763a">
          grand ▸
        </text>
        {dots.map((d) => (
          <g
            key={d.id}
            className="sa-dot"
            transform={`translate(${sx(stripAt(d.num))} 0)`}
            onClick={onPick ? () => onPick(d.id) : undefined}
            {...(onPick ? { [hook]: d.id } : {})}
          >
            <title>{d.name}</title>
            {/* the whole column answers the finger, not only its thin dashed line */}
            <rect x="-12" y="44" width="24" height={BAR - 30} fill="transparent" />
            <line x1="0" x2="0" y1="66" y2={BAR + 6} stroke="#c9d3ea" strokeDasharray="2 2" />
            <circle cy={BAR + 6} r="4.5" fill="#fff" stroke="#8a96b8" />
            <svg x="-10" y="46" width="20" height="20" viewBox="0 0 32 32" className="sa-dot__pic">
              {ART[d.art]}
            </svg>
          </g>
        ))}
        {a && b && gap ? (
          <path
            d={`M${xa} 22 Q${(xa + xb) / 2} -8 ${xb} 22`}
            fill="none"
            stroke="#f2b84b"
            strokeWidth="2.5"
            strokeDasharray="5 4"
            className="sa-arc"
          />
        ) : null}
        {marks.map((m) => (
          <g key={m.id} className="sa-mark" style={{ transform: `translate(${sx(stripAt(m.num))}px, 0)` }}>
            <line x1="0" x2="0" y1="52" y2={BAR + 6} stroke={m.tone} strokeWidth="3" />
            <circle cy={BAR + 6} r="7" fill={m.tone} stroke="#fff" strokeWidth="2" />
            <circle cy="38" r="17" fill="#fff" stroke={m.tone} strokeWidth="2" />
            <svg x="-13" y="25" width="26" height="26" viewBox="0 0 32 32">
              {ART[m.art]}
            </svg>
          </g>
        ))}
      </svg>
      {a && b && gap ? (
        <span className="sa-gap" style={{ left: (xa + xb) / 2 }} data-lab-gap={gap}>
          <Tex>{`\\times 10^{${gap}}`}</Tex>
        </span>
      ) : null}
    </div>
  );
}

/** The answer line of the college calculator: « 150 000 000 » or « 1,5×10⁸ ». */
const ScreenOut = ({ scr, id }) => (
  <span className="sa-lcd__out" key={id}>
    {scr.sci ? (
      <>
        {scr.mant}
        <small>×10</small>
        <sup>{scr.exp}</sup>
      </>
    ) : (
      scr.text
    )}
  </span>
);

// ───────────────────────── the atelier ─────────────────────────

export function SciAtelier({ state, setState }) {
  const at = atelierOf(state);
  const put = (patch) => setState((s) => ({ ...(s ?? {}), ...patch }));
  const [ghost, setGhost] = useState(null);
  const rowRef = useRef(null);
  const live = useRef(null);
  live.current = at;
  const stopDrag = useRef(null);

  /** Moves the comma toward `to` (a point, or a function of the current one), one jump at a time, as far as the row allows. */
  const moveTo = (to) =>
    setState((s) => {
      const cur = atelierOf(s);
      const target = typeof to === 'function' ? to(cur.point) : to;
      const dir = Math.sign(target - cur.point);
      let p = cur.point;
      while (p !== target) {
        const next = jumpTo(cur.num, p, dir);
        if (next == null) break;
        p = next;
      }
      return p === cur.point ? s : { ...(s ?? {}), point: p, last: dir < 0 ? 'left' : 'right' };
    });
  const moveBy = (delta) => moveTo((p) => p + delta);
  const toPoint = (target) => put({ point: target, last: target < at.point ? 'left' : 'right' });

  // ← → move the comma in the comma view, unless he is typing
  useEffect(() => {
    const key = (e) => {
      if (live.current.view !== 'comma') return;
      if (e.target?.closest?.('input, textarea') || e.altKey || e.ctrlKey || e.metaKey) return;
      const dir = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!dir) return;
      e.preventDefault();
      moveBy(dir);
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
    // moveBy reads the state through setState: it never goes stale
  }, []);
  useEffect(() => () => stopDrag.current?.(), []);

  /** The comma follows the pointer the whole way; it lands on the nearest gap between two boxes. */
  const grab = (e) => {
    e.preventDefault();
    const row = rowRef.current?.querySelector('.sa-row');
    if (!row) return;
    const startX = e.clientX;
    const startPoint = live.current.point;
    const step = (row.querySelector('.sa-cell')?.getBoundingClientRect().width ?? 30) + 1;
    const follow = (ev) => {
      setGhost(ev.clientX - row.getBoundingClientRect().left);
      moveTo(startPoint + Math.round((ev.clientX - startX) / step));
    };
    const up = () => {
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', up);
      stopDrag.current = null;
      setGhost(null);
    };
    window.addEventListener('pointermove', follow);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', up);
    stopDrag.current = up;
    follow(e);
  };

  /** « Vers la notation scientifique » / « Tout en entier »: the comma walks there, one jump at a time. */
  const walkTimer = useRef(null);
  const walk = (target) => {
    clearInterval(walkTimer.current);
    walkTimer.current = setInterval(() => {
      const cur = live.current;
      if (cur.point === target) {
        clearInterval(walkTimer.current);
        return;
      }
      moveBy(Math.sign(target - cur.point));
    }, 140);
  };
  useEffect(() => () => clearInterval(walkTimer.current), []);

  const pickSit = (id) => {
    clearInterval(walkTimer.current);
    put({ sit: id, point: null, last: null, calc: '', unitFrom: null, unit: null });
  };

  const view = VIEWS_OF[at.view]({ at, state, put, setState, pickSit, moveBy, toPoint, walk, grab, ghost, rowRef });
  return (
    <Atelier
      id="sci-notation"
      formula={<Tex>{view.formula}</Tex>}
      situations={view.rail}
      side={view.side}
      data={{
        'data-lab-view': at.view,
        'data-lab-situation': view.sit ?? at.sit.id,
        'data-lab-digits': at.num.digits,
        'data-lab-point': at.point,
        'data-lab-exp': at.exp,
        'data-lab-sci': at.sci ? 'yes' : 'no',
        'data-lab-problem': view.problem ?? '',
        'data-lab-result': view.result ?? '',
        'data-lab-unit': view.unit ?? '',
        'data-lab-family': view.family ?? '',
        'data-lab-b': view.b ?? '',
        'data-lab-ratio': view.ratio ?? '',
        'data-lab-calc': view.calc ?? '',
        'data-lab-screen': view.screen ?? '',
      }}
    >
      <Tabs items={TABS} on={at.view} onPick={(id) => put({ view: id })} />
      <div className={`sa-view sa-view--${at.view}`}>{view.stage}</div>
    </Atelier>
  );
}

const wallRail = (at, pickSit, list = SITUATIONS) => (
  <Situations title="Des nombres vrais" items={sitItems(list)} on={at.sit.id} onPick={pickSit} />
);

/** The situation's head: its picture, its story, and his own number's field. */
function Head({ at, put }) {
  return (
    <header className="sa-head">
      <span className="sa-head__pic">
        <Pic art={at.sit.art} size={52} />
      </span>
      <span className="sa-head__text">
        <b>{at.sit.name}</b>
        <small>{at.sit.line}</small>
      </span>
      {at.sit.id === OWN ? (
        <label className="sa-own">
          Ton nombre
          <input
            type="text"
            inputMode="decimal"
            value={at.ownText}
            onChange={(e) => put({ own: e.target.value, point: null, last: null })}
            placeholder="0,0045"
            data-lab-own
          />
          <small>{at.ownOk ? 'jusqu’à 8 chiffres utiles' : 'des chiffres et une virgule : on garde 2026'}</small>
        </label>
      ) : null}
    </header>
  );
}

// ───────────────────────── view: the travelling comma ─────────────────────────

function commaView({ at, state, put, pickSit, moveBy, toPoint, walk, grab, ghost, rowRef }) {
  const { num, point, exp, sit } = at;
  const jumps = jumpsOf(exp);
  const zeros = zerosOf(num, point);
  const full = num.order + 1;
  const near = neighboursOf(sit, num);
  const canLeft = jumpTo(num, point, -1) != null;
  const canRight = jumpTo(num, point, 1) != null;
  const written = writtenTex(num.digits, point);
  return {
    rail: wallRail(at, pickSit),
    formula:
      exp === 0
        ? `${written}${unitOf(sit.unit)}`
        : `${written} \\times 10^{${exp}} = ${fullTex(num)}${unitOf(sit.unit)}`,
    stage: (
      <>
        <Head at={at} put={put} />
        <div className="sa-commazone">
          <button
            type="button"
            className="sa-arrow"
            onClick={() => moveBy(-1)}
            disabled={!canLeft}
            data-lab-comma="left"
            aria-label="La virgule saute à gauche"
          >
            ◂
          </button>
          <Row num={num} point={point} onGrab={grab} ghost={ghost} last={state?.last} rowRef={rowRef} />
          <button
            type="button"
            className="sa-arrow"
            onClick={() => moveBy(1)}
            disabled={!canRight}
            data-lab-comma="right"
            aria-label="La virgule saute à droite"
          >
            ▸
          </button>
        </div>
        <div className="sa-jumps">
          <span className={`sa-jumps__count is-${jumps.dir}`} key={exp} data-lab-jumps={exp}>
            {jumps.dir === 'none' ? (
              jumps.say
            ) : (
              <>
                <b>{jumps.dir === 'left' ? '◂' : '▸'}</b> {jumps.say} <span className="sa-then">→</span>
                <Tex>{`\\times 10^{${exp}}`}</Tex>
              </>
            )}
          </span>
          {zeros >= 3 ? (
            <span className="sa-zeros" data-lab-zeros={zeros}>
              {zeros} zéros écrits
            </span>
          ) : null}
          <span className={`sa-badge${at.sci ? ' is-lit' : ''}`} data-lab-badge={at.sci ? 'on' : 'off'}>
            <span aria-hidden="true">★</span> Notation scientifique
          </span>
        </div>
        <Strip
          marks={[{ id: sit.id, num: inBase(sit, num), art: sit.art, tone: '#3b6fd4' }]}
          dots={SITUATIONS.filter((s) => s.id !== OWN && s.id !== sit.id && s.kind === sit.kind).map((s) => ({
            id: s.id,
            name: s.name,
            art: s.art,
            num: inBase(s, parsePlain(s.text)),
          }))}
          onPick={pickSit}
          hook="data-lab-strip-pick"
        />
        <div className="sa-gos">
          <Go onClick={() => walk(1)} disabled={point === 1} data-lab-go="sci">
            Vers la notation scientifique
          </Go>
          <Go quiet onClick={() => walk(full)} disabled={point === full} data-lab-go="full">
            Tout en entier
          </Go>
          <Go quiet onClick={() => toPoint(full)} disabled={point === full} data-lab-go="reset">
            D’un coup
          </Go>
        </div>
      </>
    ),
    side: (
      <>
        <Panel title="Le même nombre">
          <dl className="sa-same">
            <dt>en entier</dt>
            <dd data-lab-full>
              <Tex>{fullTex(num)}</Tex>
            </dd>
            <dt>sur la ligne</dt>
            <dd>
              <Tex>{`${written} \\times 10^{${exp}}`}</Tex>
            </dd>
            <dt>notation scientifique</dt>
            <dd>
              <Tex>{sciTex(num)}</Tex>
            </dd>
          </dl>
        </Panel>
        <Panel title="Un saut, c’est">
          <p className="sa-rule">
            <span>
              ◂ <Tex>{'\\div 10'}</Tex> sur la ligne, <Tex>{'\\times 10'}</Tex> sur la puissance
            </span>
            <span>
              ▸ <Tex>{'\\times 10'}</Tex> sur la ligne, <Tex>{'\\div 10'}</Tex> sur la puissance
            </span>
          </p>
        </Panel>
        <Panel title="Sa taille" className="sa-size">
          <p className="sa-order">
            <Tex>{`10^{${num.order}} \\leqslant \\ldots < 10^{${num.order + 1}}`}</Tex>
          </p>
          {sit.id !== OWN && (near.below || near.above) ? (
            <p className="sa-near">
              {near.below ? (
                <span>
                  <Pic art={near.below.art} size={20} /> plus que {near.below.name.toLowerCase()}
                </span>
              ) : null}
              {near.above ? (
                <span>
                  <Pic art={near.above.art} size={20} /> moins que {near.above.name.toLowerCase()}
                </span>
              ) : null}
            </p>
          ) : null}
          <p className="sa-cells">
            {plural(cellsOf(num, point), 'case')} sur {MAX_CELLS}
          </p>
        </Panel>
      </>
    ),
  };
}

// ───────────────────────── view: the calculator ─────────────────────────

const EXAMPLES = ['1.5E8', '7E-5', '9,46E12', '6,02E23', '3×10^-7', '0,0004'];

function calcView({ at, state, put, pickSit }) {
  const text = typeof state?.calc === 'string' ? state.calc : '';
  const typed = text ? parseCalc(text) : null;
  const num = typed ?? at.num;
  const college = collegeScreen(num);
  const cases = screenCells(num);
  const phone = phoneScreen(num);
  const shown = text.replace(/E/g, '×10^');
  const key = (k) => put({ calc: pressKey(text, k) });
  return {
    rail: wallRail(at, pickSit),
    calc: text,
    screen: college.sci ? `${college.mant}x10^${college.exp}` : college.text,
    formula: `${sciTex(num)} = ${fullTex(num)}`,
    stage: (
      <div className="sa-devices">
        <div className="sa-calc" aria-label="La calculatrice du collège">
          <div className="sa-lcd" data-lab-lcd>
            <span className="sa-lcd__in" data-raw-digits>
              {text ? shown : at.sit.id === OWN ? at.ownText : at.sit.name}
            </span>
            <ScreenOut scr={college} id={sciKey(num)} />
          </div>
          <div className="sa-keys">
            {KEYS.flat().map((k) => (
              <button
                key={k}
                type="button"
                className={`sa-key${/\d|,/.test(k) && k.length === 1 ? '' : ' is-fn'}`}
                onClick={() => key(k)}
                data-lab-key={k}
              >
                {k}
              </button>
            ))}
          </div>
          <small className="sa-devname">la calculatrice du collège</small>
        </div>
        <div className="sa-devside">
          <div className="sa-phone" aria-label="La calculatrice du téléphone">
            <span className="sa-phone__notch" />
            <span className="sa-phone__out" key={phone.text} data-lab-phone={phone.text}>
              {phone.text}
            </span>
            <small className="sa-devname">le téléphone</small>
          </div>
          <Panel title="Ce que disent les écrans" className="sa-explain">
            <p>
              {college.sci ? (
                <>
                  Trop de chiffres pour les dix cases de l’écran : la calculatrice passe à{' '}
                  <Tex>{`\\times 10^{${college.exp}}`}</Tex>.
                </>
              ) : (
                'Le nombre tient dans les dix cases de l’écran : la calculatrice l’écrit en entier.'
              )}
            </p>
            <p>
              {phone.sci ? (
                <>
                  Le téléphone n’a que neuf chiffres : « E » veut dire <Tex>{'\\times 10^{\\ldots}'}</Tex>.
                </>
              ) : (
                'Le téléphone l’écrit en entier : il tient dans ses neuf chiffres.'
              )}
            </p>
          </Panel>
          <Panel title="Les dix cases de l’écran" className="sa-cases">
            <div className="sa-cases__row" data-raw-digits key={sciKey(num)}>
              {[...cases.digits.slice(0, 17)].map((d, i) => (
                <span
                  key={i}
                  className={`sa-case${i >= 10 ? ' is-out' : ''}`}
                  style={{ animationDelay: `${i * 0.03}s` }}
                >
                  {d}
                  {cases.comma === i + 1 ? <i className="sa-case__comma">,</i> : null}
                </span>
              ))}
              {cases.digits.length > 17 ? <span className="sa-case is-out">…</span> : null}
            </div>
            <small className="sa-note">
              {plural(cases.digits.length, 'chiffre')} à écrire en entier,{' '}
              {cases.digits.length <= 10 ? 'tout tient' : 'plus que dix cases'}
            </small>
          </Panel>
        </div>
      </div>
    ),
    side: (
      <>
        <Panel title="Lis un écran">
          <label className="sa-calcin">
            Tape ce que montre une calculatrice
            <input
              type="text"
              value={text}
              onChange={(e) => put({ calc: e.target.value })}
              placeholder="2,5E-4"
              data-lab-calc-input
            />
          </label>
          <Chips
            name="ecran"
            items={EXAMPLES.map((x) => ({ id: x, label: x }))}
            on={text}
            onPick={(x) => put({ calc: x })}
          />
        </Panel>
        <Panel title="Ce nombre en entier" className="sa-full">
          {text && !typed ? (
            <p className="sa-note">Un nombre positif, puis « E » et un exposant entre −30 et 30.</p>
          ) : (
            <>
              <p className="sa-fulltex" data-lab-full>
                <Tex>{fullTex(num)}</Tex>
              </p>
              <p className="sa-note">
                {plural(cellsOf(num, num.order + 1), 'chiffre')} à écrire, ou <Tex>{sciTex(num)}</Tex>
              </p>
            </>
          )}
        </Panel>
      </>
    ),
  };
}

// ───────────────────────── view: compare two numbers ─────────────────────────

function compareView({ at, state, put, pickSit }) {
  const a = at.sit;
  const b = partnerOf(a, state?.b);
  const na = inBase(a, at.num);
  const nb = inBase(b, parsePlain(b.text));
  const cmp = compareOf(na, nb);
  const base = KINDS[a.kind].unit;
  const kinds = partnersOf(a);
  const card = (s, n, own, tone, side) => (
    <div className={`sa-ccard is-${side}${cmp.bigger === side ? ' is-big' : ''}`} style={{ '--tone': tone }}>
      <Pic art={s.art} size={40} />
      <b>{s.name}</b>
      <span className="sa-ccard__own">
        <Tex>{`${fullTex(own)}${unitOf(s.unit)}`}</Tex>
      </span>
      <span className="sa-ccard__sci">
        <Tex>{`${sciTex(n)}${unitOf(base)}`}</Tex>
      </span>
    </div>
  );
  const sentence =
    cmp.bigger === 'same'
      ? 'Les deux nombres sont égaux.'
      : `« ${(cmp.bigger === 'a' ? a : b).name} » vaut environ ${countWords(valueOf(cmp.ratio))} fois « ${(cmp.bigger === 'a' ? b : a).name} ».`;
  return {
    rail: wallRail(at, pickSit),
    b: b.id,
    ratio: sciKey(cmp.ratio),
    formula: `${cmp.tex[0]} ${cmp.tex.at(-1)}`,
    stage: (
      <>
        <div className="sa-cards">
          {card(a, na, at.num, '#3b6fd4', 'a')}
          <div className="sa-times" key={`${a.id}${b.id}${at.num.digits}`}>
            <span>{cmp.bigger === 'b' ? '◂' : '▸'}</span>
            <Tex>{`\\times 10^{${cmp.powers}}`}</Tex>
            <small>les puissances seules</small>
          </div>
          {card(b, nb, parsePlain(b.text), '#e0763a', 'b')}
        </div>
        <Chips
          name="b"
          label="À côté de"
          items={kinds.map((s) => ({ id: s.id, label: s.name }))}
          on={b.id}
          onPick={(id) => put({ b: id })}
        />
        <Strip
          marks={[
            { id: a.id, num: na, art: a.art, tone: '#3b6fd4' },
            { id: b.id, num: nb, art: b.art, tone: '#e0763a' },
          ]}
          dots={kinds
            .filter((s) => s.id !== b.id)
            .map((s) => ({ id: s.id, name: s.name, art: s.art, num: inBase(s, parsePlain(s.text)) }))}
          hook="data-lab-b-pick"
          onPick={(id) => put({ b: id })}
          gap={cmp.powers}
        />
        <p className="sa-stripnote">
          Chaque graduation : <Tex>{'\\times 10'}</Tex>. Les ronds blancs sont d’autres nombres du mur : touche-les.
        </p>
      </>
    ),
    side: (
      <>
        <Panel title="Combien de fois ?">
          <div className="sa-lines">
            {cmp.tex.map((t, i) => (
              <span key={`${i}${t}`} style={{ animationDelay: `${i * 0.12}s` }}>
                <Tex>{t}</Tex>
              </span>
            ))}
          </div>
          <p className="sa-say" data-lab-say>
            <MathText>{sentence}</MathText>
          </p>
        </Panel>
        <Panel title="D’abord les exposants">
          <p className="sa-note">
            <Tex>{`10^{${cmp.big.order}} \\div 10^{${cmp.small.order}} = 10^{${cmp.powers}}`}</Tex> : l’ordre de
            grandeur de l’écart. Les premiers facteurs l’affinent.
          </p>
        </Panel>
        <Go quiet onClick={() => put({ sit: b.id, b: a.id === OWN ? null : a.id, point: null })} data-lab-go="swap">
          Échanger les deux
        </Go>
      </>
    ),
  };
}

// ───────────────────────── view: real problems ─────────────────────────

function problemView({ state, put, setState }) {
  const set = problemOf(state);
  const { problem, data } = set;
  const sol = solve(set);
  const stepTo = (d, i) =>
    setState((s) => ({
      ...(s ?? {}),
      data: { ...(s?.data ?? {}), [problem.id]: { ...(s?.data?.[problem.id] ?? {}), [d.id]: i } },
    }));
  const sig = `${problem.id}${data.map((d) => d.at).join('-')}`;
  return {
    problem: problem.id,
    result: sciKey(sol.result),
    formula: sol.formula,
    rail: (
      <nav className="lk-rail" aria-label="Des problèmes vrais">
        <h4 className="lk-cap">Des problèmes vrais</h4>
        <div className="lk-cards">
          {PROBLEMS.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`lk-card${p.id === problem.id ? ' is-on' : ''}`}
              aria-pressed={p.id === problem.id}
              onClick={() => put({ problem: p.id })}
              data-lab-problem-pick={p.id}
            >
              <span className="lk-card__icon" aria-hidden="true">
                <Pic art={p.art} size={28} />
              </span>
              <span className="lk-card__text">
                <b>{p.name}</b>
              </span>
            </button>
          ))}
        </div>
      </nav>
    ),
    stage: (
      <div className="sa-problem">
        <div className="sa-pleft">
          <header className="sa-ask">
            <Pic art={problem.art} size={44} />
            <b>{problem.ask}</b>
          </header>
          <div className="sa-data">
            {data.map((d) =>
              d.options.length > 1 ? (
                <div className="sa-datum" key={d.id}>
                  <Stepper
                    name={`d-${d.id}`}
                    label={
                      d.tag ? (
                        <>
                          {d.label} <small className="sa-tag">· {d.tag}</small>
                        </>
                      ) : (
                        d.label
                      )
                    }
                    value={d.at}
                    min={0}
                    max={d.options.length - 1}
                    onStep={(i) => stepTo(d, i)}
                    show={<Tex>{`${writtenTex(d.plain.digits, d.plain.order + 1)}\\ ${d.unit}`}</Tex>}
                  />
                </div>
              ) : (
                <div className="sa-datum is-fixed" key={d.id}>
                  <span className="lk-stepper__label">{d.label}</span>
                  <span className="sa-fixedrow">
                    <span className="sa-fixed">
                      <Tex>{`${writtenTex(d.plain.digits, d.plain.order + 1)}\\ ${d.unit}`}</Tex>
                    </span>
                    {d.tag ? <small className="sa-tag">{d.tag}</small> : null}
                  </span>
                </div>
              ),
            )}
          </div>
          <div className="sa-pcalc">
            <small>Sur la calculatrice</small>
            <div className="sa-lcd is-mini">
              <span className="sa-lcd__in" data-raw-digits>
                {entryOf(data[0].num)}
                {problem.ops.map((op, i) => `${op === 'mul' ? '×' : '÷'}${entryOf(data[i + 1].num)}`).join('')}
              </span>
              <ScreenOut scr={collegeScreen(sol.result)} id={sciKey(sol.result)} />
            </div>
          </div>
          <p className="sa-words" key={`w${sig}`} data-lab-words>
            <MathText>{sol.words}</MathText>
          </p>
        </div>
        <ol className={`sa-steps${sol.steps.length > 5 ? ' is-dense' : ''}`} key={sig}>
          {sol.steps.map((s, i) => (
            <li key={`${i}${s.say}`} style={{ animationDelay: `${i * 0.18}s` }} data-lab-step-line={i}>
              <span className="sa-steps__n">{i + 1}</span>
              <span className="sa-steps__body">
                <small>{s.say}</small>
                {s.tex.map((t) => (
                  <span key={t} className="sa-steps__tex">
                    <Tex>{t}</Tex>
                  </span>
                ))}
              </span>
            </li>
          ))}
        </ol>
      </div>
    ),
  };
}

// ───────────────────────── view: units and prefixes ─────────────────────────

const PREFIXES = [
  ['T', 'téra', 12],
  ['G', 'giga', 9],
  ['M', 'méga', 6],
  ['k', 'kilo', 3],
  ['c', 'centi', -2],
  ['m', 'milli', -3],
  ['\\mu', 'micro', -6],
  ['n', 'nano', -9],
];

function unitsView({ at, state, put }) {
  const u = unitsOf(state, at);
  const { fam, to, from, baseNum, jumps } = u;
  const shown = inUnit(baseNum, to);
  const pickUnit = (id) => put({ unit: id, unitFrom: to.id });
  const pickFamily = (f) =>
    put({
      family: f,
      unit: null,
      unitFrom: null,
      ...(at.sit.id === OWN || at.sit.kind === f ? {} : { sit: f === 'data' ? 'disque' : 'terre-soleil', point: null }),
    });
  const fromNum = inUnit(baseNum, from);
  return {
    sit: u.sit.id,
    unit: to.id,
    family: u.family,
    rail: (
      <Situations
        title="Des nombres vrais"
        items={sitItems(familyItems(u.family))}
        on={u.sit.id}
        onPick={(id) => put({ sit: id, point: null, unit: null, unitFrom: null })}
      />
    ),
    formula:
      from.id === to.id
        ? `${fullTex(shown)}\\ ${to.tex} = ${sciTex(shown)}\\ ${to.tex}`
        : `${fullTex(fromNum)}\\ ${from.tex} = ${fullTex(shown)}\\ ${to.tex}`,
    stage: (
      <>
        <div className="sa-unithead">
          <Chips
            name="famille"
            items={Object.entries(FAMILIES).map(([id, f]) => ({ id, label: f.name }))}
            on={u.family}
            onPick={pickFamily}
          />
          <span className="sa-unitsit">
            <Pic art={u.sit.art} size={30} /> {u.sit.name}
          </span>
        </div>
        <div className="sa-commazone is-units">
          <Row
            num={shown}
            point={shown.order + 1}
            unit={to.tex}
            last={jumps > 0 ? 'right' : jumps < 0 ? 'left' : null}
          />
        </div>
        <p className="sa-unitsay" key={`${from.id}${to.id}`} data-lab-unit-jumps={jumps}>
          {jumps === 0 ? (
            'Choisis une autre unité : regarde la virgule.'
          ) : (
            <>
              De <Tex>{from.tex}</Tex> à <Tex>{to.tex}</Tex> : la virgule saute de {plural(Math.abs(jumps), 'rang')}{' '}
              vers la {jumps > 0 ? 'droite' : 'gauche'}, car{' '}
              <Tex>{`1\\ ${from.tex} = ${fullTex({ digits: '1', order: from.p - to.p })}\\ ${to.tex}`}</Tex>.
            </>
          )}
        </p>
        <div className="sa-ladder" role="group" aria-label="Le même nombre dans chaque unité">
          {fam.units.map((x, i) => {
            const n = inUnit(baseNum, x);
            const fits = unitFits(baseNum, x);
            const next = fam.units[i + 1];
            return (
              <button
                key={x.id}
                type="button"
                className={`sa-rung${x.id === to.id ? ' is-on' : ''}${x.id === from.id && from.id !== to.id ? ' is-from' : ''}`}
                onClick={() => pickUnit(x.id)}
                disabled={!fits}
                data-lab-unit={x.id}
              >
                <b>
                  <Tex>{x.tex}</Tex>
                </b>
                <span className="sa-rung__full">
                  {fits ? <Tex>{fullTex(n)}</Tex> : 'trop de chiffres pour la ligne'}
                </span>
                <span className="sa-rung__num">
                  <Tex>{sciTex(n)}</Tex>
                </span>
                <span className="sa-rung__step" aria-hidden="true">
                  {next ? <Tex>{`\\downarrow \\times ${fullTex({ digits: '1', order: x.p - next.p })}`}</Tex> : null}
                </span>
              </button>
            );
          })}
        </div>
      </>
    ),
    side: (
      <>
        <Panel title="Les préfixes">
          <dl className="sa-prefixes">
            {PREFIXES.map(([sym, word, p]) => (
              <div key={word} className={to.p === p || from.p === p ? 'is-on' : ''}>
                <dt>
                  <Tex>{sym === '\\mu' ? sym : `\\text{${sym}}`}</Tex> {word}
                </dt>
                <dd>
                  <Tex>{`10^{${p}}`}</Tex>
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
        <Panel title="La même idée">
          <p className="sa-note">
            Changer d’unité, c’est multiplier ou diviser par une puissance de dix : la virgule voyage, les chiffres
            restent.
          </p>
        </Panel>
      </>
    ),
  };
}

const VIEWS_OF = { comma: commaView, calc: calcView, compare: compareView, problem: problemView, units: unitsView };
