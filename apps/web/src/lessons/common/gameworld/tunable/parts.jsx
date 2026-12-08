/**
 * « LE MONDE RÉGLABLE » — THE FRAME'S DRAWN PARTS (GAME_WORLD.md « Le monde réglable »): Zéro, the battery, the
 * instruments he earns place after place (the receipt roll = the table, the neon = the points, the sentence strip =
 * the words; the formula tag is drawn by `World.jsx` in the formula line), the pictures of the places, the road map and
 * the ride between two places. Drawn in code (SVG and DOM), pale decor, colour on what he handles and on the numbers.
 * Every instrument fills by itself from the runs `ctx.record` gives (`World.jsx`).
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import MathText from '../../components/MathText';
import { axisOf, moneyTex, runWords } from '../../lessonlab/workbench/machineAtelier';
import { frTex } from '../numberGallery/rules';

const Tex = ({ children }) => <MathText>{`$${children}$`}</MathText>;
/** A sentence of the world: `$…$` typeset, `*…*` stressed (the gallery's and the island's convention). */
export const Rich = ({ children }) =>
  String(children ?? '')
    .split(/(\*[^*]+\*)/)
    .filter(Boolean)
    .map((part, i) =>
      part.startsWith('*') && part.endsWith('*') && part.length > 2 ? (
        <em key={i}>
          <MathText>{part.slice(1, -1)}</MathText>
        </em>
      ) : (
        <MathText key={i}>{part}</MathText>
      ),
    );
const NB = '\u00a0';

/** A number as TeX, money when the unit is euros (7,50 — never 7,5). */
const valTex = (v, unit) => (unit === '€' ? moneyTex(v) : frTex(v));

// ───────────────────────── Zéro ─────────────────────────

/**
 * HOW ZÉRO STANDS (owner, 2026-12-04: « when the robot uses a taxi he will not use the scooter, when he enters the
 * kitchen he also leaves it — be logical »): `scooter` on the street, `foot` wherever he has got off it (a barge's
 * deck, a market, a kitchen, a pavement — he walks), `seat` inside a vehicle (his body only, the vehicle is drawn by
 * the place). For each, the height of his drawing and where it ends under his origin — what a hand-over measures.
 */
const MOUNT = {
  scooter: { h: 108, bottom: 1 },
  foot: { h: 108, bottom: 1 },
  seat: { h: 79, bottom: -28 },
};

/**
 * Zéro (the gallery's robot), `chest` the number on his screen, `mount` how he stands (`MOUNT`). Drawn at (0, 0) =
 * between his wheels on his scooter, between his feet on foot (`spin` then swings his legs).
 */
export function ZeroRider({
  chest = '',
  lean = 0,
  x = 0,
  y = 0,
  scale = 1,
  spin = 0,
  post = false,
  flip = false,
  mount = 'scooter',
}) {
  const scooter = mount === 'scooter';
  const swing = Math.sin((spin * Math.PI) / 180) * 20;
  return (
    <g
      transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale}) rotate(${lean} 0 -8)`}
      className="tw-zero"
      data-tw-zero={post ? 'post' : undefined}
      data-tw-face={flip ? 'left' : 'right'}
      data-tw-mount={mount}
    >
      {scooter ? (
        <>
          <path d="M-40 -14h70" stroke="#16203d" strokeWidth="8" strokeLinecap="round" />
          <path d="M30 -14L40 -84h-16" fill="none" stroke="#16203d" strokeWidth="5" strokeLinecap="round" />
        </>
      ) : null}
      {mount === 'foot'
        ? [-8, 8].map((hx, i) => (
            <g key={hx} transform={`translate(${hx} -31) rotate(${i ? -swing : swing})`}>
              <path d="M0 0v24" stroke="#16203d" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="3" cy="27" rx="9" ry="5" fill="#19a3a8" stroke="#16203d" strokeWidth="3" />
            </g>
          ))
        : null}
      <g transform={`translate(${scooter ? -34 : -29} -108)`}>
        <circle cx="29" cy="5" r="4" fill="#f2b84b" />
        <rect x="27.5" y="7" width="3" height="8" fill="#16203d" />
        <rect x="9" y="13" width="40" height="27" rx="11" fill="#fff" stroke="#16203d" strokeWidth="3.5" />
        <rect x="14.5" y="18.5" width="29" height="16" rx="7" fill="#16203d" />
        <rect className="tw-eye" x="19.5" y="22" width="6" height="8" rx="3" fill="#6ff0ff" />
        <rect className="tw-eye" x="32.5" y="22" width="6" height="8" rx="3" fill="#6ff0ff" />
        <ellipse cx="29" cy="60" rx="21" ry="20" fill="#fff" stroke="#16203d" strokeWidth="3.5" />
        <rect x="14" y="50" width="30" height="19" rx="5" fill="#0d2233" />
        <text
          x="29"
          y="64.5"
          textAnchor="middle"
          fontSize="13"
          fontWeight="900"
          fill="#6ff0ff"
          transform={flip ? 'translate(58 0) scale(-1 1)' : undefined}
        >
          {chest}
        </text>
      </g>
      {scooter
        ? [-32, 32].map((wx) => (
            <g key={wx} transform={`translate(${wx} -8)`}>
              <circle r="9" fill="#19a3a8" stroke="#16203d" strokeWidth="3" />
              <path
                d="M-7 0h14M0 -7v14"
                stroke="#16203d"
                strokeWidth="2"
                transform={spin ? `rotate(${spin})` : undefined}
              />
            </g>
          ))
        : null}
    </g>
  );
}

/**
 * A TAXI, its wheels on (0, 0), facing right: an open car and its lamp. Zéro sits in it at (−12, −15), scale
 * `TAXI_ZERO`, `mount="seat"`. The ride by taxi (`Ride`, `to.travel: 'taxi'`) and the scenes with a taxi (`meter/`)
 * draw THIS car, so the car he arrives in is the car of the scene. `tint`: blue, green, rose.
 */
export const TAXI_ZERO = 0.42;
export function Taxi({ tint = 'blue' }) {
  return (
    <g className={`tw-taxi tw-taxi--${tint}`}>
      <path d="M-50 -8 v-12 q0 -7 9 -7 h60 q16 0 21 9 l5 10 z" className="tw-taxi__body" />
      <path d="M21 -27 l-8 -15" className="tw-taxi__glass" />
      <rect x="-46" y="-39" width="22" height="11" rx="3" className="tw-taxi__lamp" />
      <circle cx="-27" cy="-8" r="9" className="tw-taxi__wheel" />
      <circle cx="24" cy="-8" r="9" className="tw-taxi__wheel" />
    </g>
  );
}

/**
 * A canal BARGE, drawn at (0, 0) = the middle of its deck's edge on the waterline: Zéro stands on its deck ON FOOT
 * (`ZeroRider mount="foot"` at y ≈ −13). The ride on water (`Ride`, `to.travel: 'boat'`) and the scenes on water (`lock/`)
 * draw THIS barge, so the boat he arrives on is the boat of the scene.
 */
export function Barge() {
  return (
    <g className="tw-barge">
      <path d="M-104 -12 H104 L88 14 H-90 Z" className="tw-barge__hull" />
      <path d="M-104 -12 H104" className="tw-barge__rail" />
      <rect x="52" y="-40" width="40" height="28" rx="4" className="tw-barge__cabin" />
      <rect x="60" y="-33" width="14" height="11" rx="2" className="tw-barge__pane" />
      <path d="M-96 -12 v-12 M-96 -24 h18" className="tw-barge__mast" />
      <circle cx="-60" cy="2" r="5" className="tw-barge__buoy" />
    </g>
  );
}

/** Zéro's face in his bubble. */
export const ZeroFace = () => (
  <svg className="tw-face" viewBox="0 0 80 80" aria-hidden="true">
    <circle cx="40" cy="8" r="5" fill="#f2b84b" />
    <rect x="38" y="10" width="4" height="10" fill="#16203d" />
    <rect x="8" y="18" width="64" height="44" rx="18" fill="#fff" stroke="#16203d" strokeWidth="4" />
    <rect x="17" y="27" width="46" height="26" rx="11" fill="#16203d" />
    <rect className="tw-eye" x="25" y="32" width="9" height="13" rx="4.5" fill="#6ff0ff" />
    <rect className="tw-eye" x="46" y="32" width="9" height="13" rx="4.5" fill="#6ff0ff" />
  </svg>
);

// ───────────────────────── the battery ─────────────────────────

/** The battery of the goal: one cell per launch left; `charging` while Zéro recharges it. */
export function Battery({ battery, charging }) {
  if (!battery) return <div className="tw-battery tw-battery--none" />;
  return (
    <div
      className={`tw-battery${charging ? ' is-charging' : ''}${battery.left === 0 ? ' is-empty' : ''}`}
      data-tw-battery={`${battery.left}/${battery.cells}`}
      aria-label={`Batterie${NB}: ${battery.left} lancer${battery.left > 1 ? 's' : ''} sur ${battery.cells}`}
    >
      <span className="tw-battery__body">
        {Array.from({ length: battery.cells }, (_, i) => (
          <i key={i} className={i < battery.left ? 'is-on' : ''} />
        ))}
      </span>
      <span className="tw-battery__cap" />
      <small>
        {charging
          ? 'recharge…'
          : battery.cells === 1
            ? 'un seul lancer'
            : `${battery.left} lancer${battery.left > 1 ? 's' : ''}`}
      </small>
    </div>
  );
}

// ───────────────────────── the instruments ─────────────────────────

/**
 * THE RECEIPT ROLL — the table: every number that went in and what came out, for the machine in play. A number sent
 * again is not a new row: its row counts the times (one input, ONE output). A row and its point are ONE run: a row
 * under his hand (`pick`, shared with the neon by the rail) lights its point and draws its two readings.
 */
export function Roll({ book, pick = null, setPick }) {
  const rows = book?.runs.slice(-6) ?? [];
  return (
    <section className="tw-inst tw-roll" data-tw-inst="roll" aria-label="Le rouleau de tickets">
      <h4>
        Le rouleau
        {book ? (
          <>
            {' '}
            de <Tex>{book.name}</Tex>
          </>
        ) : null}
      </h4>
      <div className="tw-roll__paper" onPointerLeave={() => setPick?.(null)}>
        <div className="tw-roll__head">
          <span>{book?.unitX ?? 'entre'}</span>
          <span>{book?.unitY ?? 'sort'}</span>
        </div>
        {rows.length ? (
          rows.map((r) => (
            <div
              key={`${book.name}${r.x}`}
              className={`tw-roll__row${r.fresh ? ' is-fresh' : ''}${pick === r.x ? ' is-pick' : ''}`}
              onPointerEnter={() => setPick?.(r.x)}
              onPointerDown={() => setPick?.(r.x)}
              data-tw-row={r.x}
            >
              <span>
                <Tex>{frTex(r.x)}</Tex>
                {r.n > 1 ? <em className="tw-roll__n">×{r.n}</em> : null}
              </span>
              <span>
                <Tex>{valTex(r.y, book.unitY)}</Tex>
              </span>
            </div>
          ))
        ) : (
          <p className="tw-inst__empty">Chaque lancer s’imprime ici.</p>
        )}
      </div>
    </section>
  );
}

const tick = (t) => String(t).replace('.', ',');
/**
 * The points of a book on axes, in the lab's look (light, blue points, the two axes named by their units). The
 * READER: his pointer slid over the board picks the nearest point by its x — two dashed lines run from it to the
 * axes, where its two numbers are written (the number that went in, below; what came out, on the left).
 */
function Plot({ book, pick, setPick, W, H, big = false }) {
  const runs = book?.runs ?? [];
  const P = big ? { l: 56, r: 22, t: 30, b: 46 } : { l: 32, r: 10, t: 16, b: 24 };
  const xs = runs.map((r) => r.x);
  const ys = runs.map((r) => r.y);
  const ax = axisOf(Math.min(0, ...xs), Math.max(4, ...xs), big ? 8 : 4);
  const ay = axisOf(Math.min(0, ...ys), Math.max(10, ...ys), big ? 6 : 3);
  const X = (v) => P.l + ((v - ax.lo) / (ax.hi - ax.lo)) * (W - P.l - P.r);
  const Y = (v) => H - P.b - ((v - ay.lo) / (ay.hi - ay.lo)) * (H - P.t - P.b);
  const svg = useRef(null);
  const read = (e) => {
    if (!runs.length || !setPick) return;
    const r = svg.current.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    let best = runs[0];
    for (const run of runs) if (Math.abs(X(run.x) - px) < Math.abs(X(best.x) - px)) best = run;
    setPick(best.x);
  };
  const sel = pick == null ? null : (runs.find((r) => r.x === pick) ?? null);
  const fs = big ? 15 : 12;
  return (
    <svg
      ref={svg}
      viewBox={`0 0 ${W} ${H}`}
      className={`tw-neon__board${big ? ' is-big' : ''}`}
      onPointerMove={read}
      onPointerDown={read}
      onPointerLeave={() => setPick?.(null)}
      data-tw-plot={big ? 'big' : 'small'}
    >
      <rect x="0" y="0" width={W} height={H} rx="10" className="tw-neon__bg" />
      {ay.ticks.map((t) => (
        <g key={`y${t}`}>
          <path d={`M${P.l} ${Y(t)}H${W - P.r}`} className="tw-neon__grid" />
          <text x={P.l - 5} y={Y(t) + 4} textAnchor="end" className="tw-neon__tick" style={{ fontSize: fs }}>
            {tick(t)}
          </text>
        </g>
      ))}
      {ax.ticks.map((t) => (
        <g key={`x${t}`}>
          {big ? <path d={`M${X(t)} ${P.t}V${H - P.b}`} className="tw-neon__grid" /> : null}
          <text x={X(t)} y={H - P.b + fs + 3} textAnchor="middle" className="tw-neon__tick" style={{ fontSize: fs }}>
            {tick(t)}
          </text>
        </g>
      ))}
      <path
        d={`M${X(Math.max(ax.lo, 0))} ${P.t - 4}V${H - P.b}M${P.l} ${Y(Math.max(ay.lo, 0))}H${W - P.r + 4}`}
        className="tw-neon__axis"
      />
      {book?.unitY ? (
        <text x={P.l + 6} y={P.t - (big ? 10 : 4)} className="tw-neon__unit" style={{ fontSize: fs }}>
          {book.unitY}
        </text>
      ) : null}
      {book?.unitX ? (
        <text x={W - P.r} y={H - P.b - 6} textAnchor="end" className="tw-neon__unit" style={{ fontSize: fs }}>
          {book.unitX}
        </text>
      ) : null}
      {sel ? (
        <g className="tw-neon__read" data-tw-read={sel.x}>
          <path d={`M${X(sel.x)} ${H - P.b}V${Y(sel.y)}H${P.l}`} />
          <rect x={X(sel.x) - 17} y={H - P.b + 2} width="34" height={fs + 6} rx="5" className="is-x" />
          <text x={X(sel.x)} y={H - P.b + fs + 3} textAnchor="middle" style={{ fontSize: fs }}>
            {tick(sel.x)}
          </text>
          <rect x={1} y={Y(sel.y) - (fs + 6) / 2} width={P.l - 3} height={fs + 6} rx="5" className="is-y" />
          <text x={P.l - 5} y={Y(sel.y) + 4} textAnchor="end" style={{ fontSize: fs }}>
            {tick(sel.y)}
          </text>
        </g>
      ) : null}
      {runs.map((r) => (
        <circle
          key={r.x}
          cx={X(r.x)}
          cy={Y(r.y)}
          r={(sel?.x === r.x ? 7.5 : r.fresh ? 6.5 : 5) * (big ? 1.4 : 1)}
          className={`tw-neon__dot${r.fresh ? ' is-fresh' : ''}${sel?.x === r.x ? ' is-pick' : ''}`}
          data-tw-dot={r.x}
        />
      ))}
    </svg>
  );
}

/**
 * THE NEON — the points (x ; f(x)) of every run of the machine in play. His pointer READS it (`Plot`); « Agrandir »
 * opens it large over the place, with the sentence of the point read; nothing is drawn that he has not launched.
 */
export function Neon({ book, pick = null, setPick }) {
  const [open, setOpen] = useState(false);
  const host = useRef(null);
  const runs = book?.runs ?? [];
  const sel = pick == null ? null : (runs.find((r) => r.x === pick) ?? null);
  const app = open ? host.current?.closest('.tw-app') : null;
  return (
    <section className="tw-inst tw-neon" data-tw-inst="neon" aria-label="Le néon des points" ref={host}>
      <h4>
        Le néon
        {book ? (
          <>
            {' '}
            de <Tex>{book.name}</Tex>
          </>
        ) : null}
        <button
          type="button"
          className="tw-neon__grow"
          onClick={() => setOpen(true)}
          aria-label="Agrandir le graphique"
          data-tw-neon-open
        >
          ⤢
        </button>
      </h4>
      <Plot book={book} pick={pick} setPick={setPick} W={214} H={140} />
      {app
        ? createPortal(
            <div className="tw-neon__veil" onPointerDown={(e) => e.target === e.currentTarget && setOpen(false)}>
              <div className="tw-neon__big" role="dialog" aria-label="Le graphique en grand" data-tw-neon-big>
                <header>
                  <b>
                    Les points de <Tex>{book?.name ?? 'f'}</Tex>
                  </b>
                  <span className="tw-neon__say" data-tw-neon-say>
                    {sel ? (
                      <>
                        <Tex>{frTex(sel.x)}</Tex> {book.unitX} <i>→</i> <Tex>{valTex(sel.y, book.unitY)}</Tex>{' '}
                        {book.unitY}
                        {sel.n > 1 ? ` (lancé ${sel.n} fois : toujours la même sortie)` : ''}
                      </>
                    ) : runs.length ? (
                      'Glisse sur le graphique : chaque point est un lancer.'
                    ) : (
                      'Chaque lancer allume un point ici.'
                    )}
                  </span>
                  <button type="button" onClick={() => setOpen(false)} data-tw-neon-close>
                    Fermer ✕
                  </button>
                </header>
                <Plot book={book} pick={pick} setPick={setPick} W={640} H={380} big />
              </div>
            </div>,
            app,
          )
        : null}
    </section>
  );
}

/** A line of the strip never wraps: its letters shrink (down to 12 px) until it fits its width. */
function FitLine({ children, max = 15 }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let size = max;
    el.style.fontSize = `${size}px`;
    while (el.scrollWidth > el.clientWidth + 1 && size > 12) {
      size -= 0.5;
      el.style.fontSize = `${size}px`;
    }
  });
  return (
    <p ref={ref} className="tw-strip__line" data-tw-words>
      <MathText>{children}</MathText>
    </p>
  );
}

/**
 * THE SENTENCE STRIP — the words of the last run, written from HIS run (« 9 est l'image de 4 par p »…), or the lines a
 * scene writes itself (`ctx.words`: an equation solved line by line as the walker goes). One line never wraps.
 */
export function Strip({ book }) {
  const last = book?.runs.find((r) => r.fresh) ?? book?.runs.at(-1);
  const own = book?.words?.length ? book.words : null;
  const lines = own ?? (last ? runWords(book.name, last.x, last.y) : []);
  return (
    <section className={`tw-inst tw-strip${own ? ' is-own' : ''}`} data-tw-inst="strip" aria-label="Les mots">
      <h4>{own ? 'Le calcul' : 'Les mots'}</h4>
      {lines.length ? (
        lines.map((l, i) => (
          <FitLine key={`${i}${l}`} max={own ? 17 : 15}>
            {l}
          </FitLine>
        ))
      ) : (
        <p className="tw-inst__empty">Après un lancer, les mots s’écrivent ici.</p>
      )}
    </section>
  );
}

// ───────────────────────── the pictures of the places ─────────────────────────

/** One small picture per kind of place, drawn in a 96 × 72 box. */
const ART = {
  menus: (
    <>
      <path d="M20 34 Q48 8 76 34 Z" fill="#f2b84b" stroke="#a8501f" strokeWidth="2" />
      <path
        d="M18 38 q6 -6 12 0 q6 6 12 0 q6 -6 12 0 q6 6 12 0 q6 -6 12 0"
        fill="none"
        stroke="#2fae6b"
        strokeWidth="4"
      />
      <rect x="19" y="41" width="58" height="9" rx="4" fill="#8a4b2a" />
      <rect x="20" y="52" width="56" height="9" rx="4" fill="#f2b84b" stroke="#a8501f" strokeWidth="2" />
    </>
  ),
  bowling: (
    <>
      <path
        d="M32 10 q-7 10 -3 22 q-8 12 -4 28 h14 q4 -16 -4 -28 q4 -12 -3 -22 Z"
        fill="#fff"
        stroke="#52608a"
        strokeWidth="2"
      />
      <path d="M26 29 h12 M25 33 h14" stroke="#e0524f" strokeWidth="3" />
      <circle cx="66" cy="44" r="18" fill="#3b6fd4" stroke="#2a54a8" strokeWidth="2" />
      <circle cx="60" cy="38" r="2.6" fill="#16203d" />
      <circle cx="68" cy="35" r="2.6" fill="#16203d" />
    </>
  ),
  borne: (
    <>
      <rect x="26" y="6" width="44" height="60" rx="8" fill="#19a3a8" stroke="#0f7f84" strokeWidth="2" />
      <rect x="32" y="13" width="32" height="22" rx="4" fill="#0d2233" />
      <path d="M37 25 h10 M51 25 h8" stroke="#6ff0ff" strokeWidth="3" strokeLinecap="round" />
      <rect x="34" y="42" width="28" height="6" rx="3" fill="#eaf7f7" />
      <rect x="34" y="52" width="28" height="6" rx="3" fill="#eaf7f7" />
    </>
  ),
  parking: (
    <>
      <rect x="24" y="6" width="48" height="48" rx="10" fill="#3b6fd4" stroke="#2a54a8" strokeWidth="2" />
      <path d="M40 46 V16 h12 a9 9 0 0 1 0 18 h-12" fill="none" stroke="#fff" strokeWidth="6" strokeLinejoin="round" />
      <rect x="45" y="54" width="6" height="14" fill="#9aa6c4" />
    </>
  ),
  carnet: (
    <>
      <rect x="22" y="8" width="52" height="58" rx="5" fill="#fff" stroke="#52608a" strokeWidth="2" />
      <path d="M30 22 h36 M30 32 h36 M30 42 h26" stroke="#9aa6c4" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 48 l12 -12 l5 5 l-12 12 l-7 2 Z" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
    </>
  ),
  brevet: (
    <>
      <rect x="20" y="12" width="48" height="56" rx="4" fill="#fff" stroke="#52608a" strokeWidth="2" />
      <path d="M28 28 h32 M28 38 h32 M28 48 h20" stroke="#9aa6c4" strokeWidth="3" strokeLinecap="round" />
      <path d="M52 8 l22 8 l-22 8 l-22 -8 Z" fill="#e0524f" stroke="#a8301f" strokeWidth="2" />
    </>
  ),
  fiche: (
    <>
      <rect x="22" y="6" width="52" height="62" rx="5" fill="#e7f7ee" stroke="#2fae6b" strokeWidth="2" />
      <path d="M30 20 h36 M30 30 h36 M30 40 h36 M30 50 h22" stroke="#2fae6b" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  // the kind `ride`: a bike, posts of a table, a trail on a curve, a day's sun
  bike: (
    <>
      <circle cx="26" cy="50" r="14" fill="none" stroke="#3b6fd4" strokeWidth="4" />
      <circle cx="70" cy="50" r="14" fill="none" stroke="#3b6fd4" strokeWidth="4" />
      <path d="M26 50 L42 26 H62 L70 50 M42 26 L50 50 L62 26 M38 20 h10" fill="none" stroke="#16203d" strokeWidth="3" />
    </>
  ),
  posts: (
    <>
      <path d="M10 64 H86" stroke="#9aa6c4" strokeWidth="3" />
      {[
        [20, 40],
        [36, 22],
        [52, 14],
        [68, 22],
        [84, 40],
      ].map(([x, y]) => (
        <rect key={x} x={x - 5} y={y} width="10" height={64 - y} rx="3" fill="#3b6fd4" />
      ))}
    </>
  ),
  trail: (
    <>
      <path d="M8 62 C24 62 30 14 48 14 S72 62 88 62 Z" fill="#dcefe0" />
      <path d="M8 62 C24 62 30 14 48 14 S72 62 88 62" fill="none" stroke="#3b6fd4" strokeWidth="4" />
      <path d="M8 34 H88" stroke="#7a4cc2" strokeWidth="3" strokeDasharray="6 5" />
      <path d="M30 34 V18 l10 4 l-10 4" fill="#f2b84b" stroke="#16203d" strokeWidth="2" />
    </>
  ),
  day: (
    <>
      <circle cx="48" cy="30" r="13" fill="#f2b84b" stroke="#8d6a22" strokeWidth="2" />
      <path
        d="M48 8 v6 M48 46 v6 M26 30 h6 M64 30 h6 M33 15 l4 4 M59 41 l4 4 M63 15 l-4 4 M37 41 l-4 4"
        stroke="#8d6a22"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M10 64 C30 58 40 52 50 56 S76 62 86 54" fill="none" stroke="#3b6fd4" strokeWidth="4" />
    </>
  ),
  // the kind `rhythm`: two buses, two lighthouses, a tram, ribbons, a watch
  buses: (
    <>
      <path d="M8 40 H88 M8 64 H88" stroke="#9aa6c4" strokeWidth="3" strokeDasharray="8 6" />
      <rect x="14" y="26" width="30" height="18" rx="5" fill="#3b6fd4" />
      <rect x="52" y="50" width="30" height="18" rx="5" fill="#e0763a" />
    </>
  ),
  beacons: (
    <>
      <path d="M20 64 L26 22 H34 L40 64 Z M56 64 L62 22 H70 L76 64 Z" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M30 22 L6 10 V30 Z" fill="#f2d27a" />
      <path d="M66 22 L90 12 V32 Z" fill="#f2d27a" />
    </>
  ),
  tram: (
    <>
      <path d="M10 64 H86" stroke="#9aa6c4" strokeWidth="3" />
      <rect x="18" y="28" width="60" height="30" rx="8" fill="#2fae6b" />
      <path
        d="M28 36 h12 v10 h-12 z M48 36 h12 v10 h-12 z M48 28 L40 14 H56"
        fill="#fff"
        stroke="#16203d"
        strokeWidth="2"
      />
    </>
  ),
  warmup: (
    <>
      <path d="M8 66 H88" stroke="#9aa6c4" strokeWidth="3" />
      <rect x="10" y="10" width="28" height="14" rx="5" fill="#fff" stroke="#3b6fd4" strokeWidth="2.5" />
      <rect x="10" y="28" width="28" height="14" rx="5" fill="#fff3d6" stroke="#f2b84b" strokeWidth="2.5" />
      <rect x="10" y="46" width="28" height="14" rx="5" fill="#fff" stroke="#3b6fd4" strokeWidth="2.5" />
      <circle cx="68" cy="28" r="12" fill="#fff" stroke="#16203d" strokeWidth="3" />
      <rect x="61" y="24" width="14" height="8" rx="4" fill="#16203d" />
      <path d="M54 50 h28" stroke="#16203d" strokeWidth="4" strokeLinecap="round" />
      <circle cx="58" cy="55" r="4.5" fill="#19a3a8" />
      <circle cx="78" cy="55" r="4.5" fill="#19a3a8" />
    </>
  ),
  ribbons: (
    <>
      <rect x="10" y="20" width="62" height="12" rx="3" fill="#3b6fd4" />
      <rect x="10" y="44" width="78" height="12" rx="3" fill="#e0763a" />
      <path d="M36 14 V62 M62 14 V62" stroke="#7a4cc2" strokeWidth="2.5" strokeDasharray="4 3" />
    </>
  ),
  watch: (
    <>
      <circle cx="48" cy="38" r="24" fill="#fff" stroke="#16203d" strokeWidth="3" />
      <path d="M48 38 V22 M48 38 H60" stroke="#7a4cc2" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M48 14 v4 M48 58 v4 M24 38 h4 M68 38 h4" stroke="#16203d" strokeWidth="2.5" />
    </>
  ),
  ecluse: (
    <>
      <rect x="8" y="18" width="80" height="44" rx="5" fill="#e4e1d8" />
      <rect x="14" y="34" width="30" height="24" fill="#9fd0ef" />
      <rect x="52" y="46" width="30" height="12" fill="#9fd0ef" />
      <rect x="44" y="14" width="8" height="46" rx="3" fill="#8d6a22" />
      <path d="M18 34 h22 l-4 8 h-15 z" fill="#e0524f" stroke="#16203d" strokeWidth="2" strokeLinejoin="round" />
    </>
  ),
  marche: (
    <>
      <path d="M10 30 H86 L78 14 H18 Z" fill="#f6dccb" stroke="#a8501f" strokeWidth="2" strokeLinejoin="round" />
      <path d="M29 14 L26 30 M48 14 V30 M67 14 L70 30" stroke="#a8501f" strokeWidth="2" />
      <path d="M16 30 V62 M80 30 V62" stroke="#16203d" strokeWidth="3" strokeLinecap="round" />
      <rect x="20" y="44" width="56" height="14" rx="3" fill="#cdb89a" />
      <circle cx="32" cy="42" r="6" fill="#e0763a" />
      <circle cx="46" cy="42" r="6" fill="#2fae6b" />
      <circle cx="60" cy="42" r="6" fill="#f2b84b" />
    </>
  ),
  balance: (
    <>
      <path d="M48 16 V56 M30 60 H66" stroke="#16203d" strokeWidth="4" strokeLinecap="round" />
      <path d="M16 24 H80" stroke="#3b6fd4" strokeWidth="4" strokeLinecap="round" />
      <path
        d="M16 24 L8 44 H24 Z M80 24 L72 44 H88 Z"
        fill="none"
        stroke="#16203d"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M6 44 q10 10 20 0 Z M70 44 q10 10 20 0 Z" fill="#f2b84b" stroke="#16203d" strokeWidth="2" />
    </>
  ),
  taxi: (
    <>
      <rect x="6" y="46" width="84" height="16" rx="3" fill="#d9dce4" />
      <path d="M10 54 h76" stroke="#ffffff" strokeWidth="2" strokeDasharray="8 7" />
      <path d="M22 50 v-9 q0 -5 6 -5 h30 q9 0 12 6 l3 8 z" fill="#3b6fd4" />
      <circle cx="34" cy="50" r="5" fill="#16203d" />
      <circle cx="62" cy="50" r="5" fill="#16203d" />
      <rect x="26" y="14" width="44" height="18" rx="5" fill="#16203d" stroke="#3b6fd4" strokeWidth="2" />
      <path d="M34 26 h8 M46 26 h8 M58 26 h4" stroke="#9ff0c4" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  taxis: (
    <>
      <path d="M14 10 V60 H88" fill="none" stroke="#16203d" strokeWidth="3" strokeLinecap="round" />
      <path d="M14 44 L84 20" stroke="#3b6fd4" strokeWidth="4" strokeLinecap="round" />
      <path d="M14 60 L80 12" stroke="#1f9a6c" strokeWidth="4" strokeLinecap="round" />
      <circle cx="43" cy="39" r="5" fill="#f2b84b" stroke="#16203d" strokeWidth="2" />
    </>
  ),
  cuisine: (
    <>
      <rect x="18" y="46" width="60" height="16" rx="5" fill="#b9c2d8" />
      <rect x="34" y="50" width="28" height="8" rx="2" fill="#16203d" />
      <path
        d="M22 22 Q24 44 40 44 H56 Q72 44 74 22"
        fill="#fbf6ee"
        stroke="#d4577e"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M52 8 L80 20" stroke="#8d95ab" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  fontaine: (
    <>
      <path
        d="M70 62 V22 Q70 10 58 10 H44 Q36 10 36 18"
        fill="none"
        stroke="#8d95ab"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <rect x="33" y="20" width="6" height="22" rx="3" fill="#7cc1ec" />
      <path
        d="M20 34 Q22 62 34 62 H42 Q54 62 56 34"
        fill="#eaf5fc"
        stroke="#3b6fd4"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M24 48 H52 Q50 60 42 60 H34 Q26 60 24 48 Z" fill="#7cc1ec" />
    </>
  ),
  sentier: (
    <>
      <path d="M14 10 V60 H88" fill="none" stroke="#16203d" strokeWidth="3" strokeLinecap="round" />
      <path d="M14 60 L82 16" stroke="#1f9a6c" strokeWidth="4" strokeLinecap="round" />
      <circle cx="14" cy="60" r="5" fill="#f2b84b" stroke="#16203d" strokeWidth="2" />
      <circle cx="48" cy="38" r="4" fill="#1f9a6c" />
    </>
  ),
  marcheurs: (
    <>
      <rect x="8" y="50" width="80" height="12" rx="4" fill="#eadfcb" />
      <rect x="24" y="12" width="48" height="20" rx="6" fill="#16203d" stroke="#1f9a6c" strokeWidth="2" />
      <path d="M33 25 h8 M46 25 h8 M59 25 h5" stroke="#9ff0c4" strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="34" cy="52" rx="7" ry="4" fill="#19a3a8" stroke="#16203d" strokeWidth="2" />
      <ellipse cx="60" cy="46" rx="7" ry="4" fill="#19a3a8" stroke="#16203d" strokeWidth="2" />
    </>
  ),
  refuge: (
    <>
      <path d="M12 36 L48 10 L84 36 Z" fill="#d9c9ae" stroke="#a8501f" strokeWidth="2" />
      <rect x="20" y="36" width="56" height="26" rx="3" fill="#fbf6ee" stroke="#a8501f" strokeWidth="2" />
      <rect x="42" y="44" width="12" height="18" rx="2" fill="#a8501f" />
      <rect x="26" y="42" width="10" height="9" rx="2" fill="#7cc1ec" />
      <rect x="60" y="42" width="10" height="9" rx="2" fill="#7cc1ec" />
    </>
  ),
  ascenseur: (
    <>
      <rect x="30" y="6" width="36" height="60" rx="5" fill="#eaf5fc" stroke="#3b6fd4" strokeWidth="3" />
      <path d="M30 26 H66 M30 46 H66" stroke="#b9cdea" strokeWidth="2" />
      <rect x="38" y="28" width="20" height="18" rx="4" fill="#f2b84b" stroke="#16203d" strokeWidth="2" />
      <path d="M76 44 V20 M70 27 L76 19 L82 27" fill="none" stroke="#1f9a6c" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  panoramique: (
    <>
      <path d="M14 8 V62 H88" fill="none" stroke="#16203d" strokeWidth="3" strokeLinecap="round" />
      <path d="M14 46 L84 12" stroke="#3b6fd4" strokeWidth="4" strokeLinecap="round" />
      <circle cx="14" cy="46" r="5" fill="#f2b84b" stroke="#16203d" strokeWidth="2" />
      <circle cx="55" cy="26" r="4" fill="#3b6fd4" />
    </>
  ),
  souterrain: (
    <>
      <rect x="8" y="30" width="80" height="6" rx="2" fill="#8d95ab" />
      <rect x="28" y="8" width="40" height="22" rx="4" fill="#eaf5fc" stroke="#3b6fd4" strokeWidth="3" />
      <rect x="28" y="36" width="40" height="30" fill="#eadfcb" stroke="#a8501f" strokeWidth="2" />
      <path d="M28 51 H68" stroke="#a8501f" strokeWidth="2" />
      <rect x="41" y="40" width="14" height="10" rx="3" fill="#f2b84b" stroke="#16203d" strokeWidth="2" />
      <path d="M78 42 V62 M72 55 L78 63 L84 55" fill="none" stroke="#d4577e" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  mystere: (
    <>
      <rect x="26" y="10" width="44" height="52" rx="6" fill="#16203d" stroke="#3b6fd4" strokeWidth="3" />
      <path
        d="M40 30 Q40 20 48 20 Q56 20 56 28 Q56 34 48 37 V43"
        fill="none"
        stroke="#f2b84b"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="48" cy="52" r="3" fill="#f2b84b" />
    </>
  ),
  agrandisseur: (
    <>
      <rect x="6" y="26" width="22" height="30" rx="2" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <rect x="34" y="16" width="28" height="44" rx="6" fill="#eaf5fc" stroke="#3b6fd4" strokeWidth="3" />
      <path d="M42 30 H54 M48 24 V36" stroke="#1f9a6c" strokeWidth="4" strokeLinecap="round" />
      <rect x="66" y="14" width="26" height="42" rx="2" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <path d="M71 26 H87 M71 34 H87 M71 42 H81" stroke="#f2b84b" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  reducteur: (
    <>
      <rect x="4" y="14" width="26" height="42" rx="2" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <path d="M9 26 H25 M9 34 H25 M9 42 H19" stroke="#f2b84b" strokeWidth="3" strokeLinecap="round" />
      <rect x="34" y="16" width="28" height="44" rx="6" fill="#fdeef3" stroke="#d4577e" strokeWidth="3" />
      <path d="M42 30 H54" stroke="#d4577e" strokeWidth="4" strokeLinecap="round" />
      <rect x="68" y="26" width="20" height="30" rx="2" fill="#fff" stroke="#16203d" strokeWidth="2" />
    </>
  ),
  pichet: (
    <>
      <path d="M30 14 H62 L58 62 H34 Z" fill="#eaf5fc" stroke="#16203d" strokeWidth="2.5" />
      <path d="M33 36 H59 L57 60 H35 Z" fill="#f2a53a" />
      <path d="M62 22 q16 2 12 18 q-3 10 -14 8" fill="none" stroke="#16203d" strokeWidth="2.5" />
    </>
  ),
  cuve: (
    <>
      <rect x="26" y="10" width="44" height="52" rx="6" fill="#eaf5fc" stroke="#16203d" strokeWidth="2.5" />
      <rect x="28" y="30" width="40" height="30" fill="#f2a53a" />
      <path d="M28 40 H68 M28 50 H68" stroke="#16203d" strokeWidth="2" strokeDasharray="4 3" />
      <rect x="42" y="62" width="12" height="8" fill="#8fa3b8" />
    </>
  ),
  recette: (
    <>
      <rect x="22" y="10" width="52" height="56" rx="5" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M30 24 H66 M30 36 H58 M30 48 H62" stroke="#8a5cf0" strokeWidth="3" strokeLinecap="round" />
      <circle cx="62" cy="56" r="6" fill="#f2a53a" />
    </>
  ),
  serre: (
    <>
      <path d="M14 62 V30 L48 10 L82 30 V62 Z" fill="#eaf5ee" stroke="#16203d" strokeWidth="2.5" />
      <path d="M48 10 V62 M14 30 H82 M31 20 V62 M65 20 V62" stroke="#16203d" strokeWidth="1.5" opacity="0.5" />
      <path d="M40 62 v-10 m0 3 q-6 -6 -8 0 m8 -2 q6 -6 8 0" fill="none" stroke="#2f9d5b" strokeWidth="3" />
    </>
  ),
  etabli: (
    <>
      <rect x="10" y="42" width="76" height="10" rx="3" fill="#ecdfc8" stroke="#16203d" strokeWidth="2.5" />
      <path d="M18 52 V66 M78 52 V66" stroke="#16203d" strokeWidth="3" />
      <rect x="16" y="28" width="26" height="13" rx="3" fill="#b98a5a" stroke="#16203d" strokeWidth="2" />
      <path d="M54 28 h14 l-3 13 h-8 Z M72 28 h12 l-2 13 h-8 Z" fill="#d9794c" stroke="#16203d" strokeWidth="2" />
      <path d="M61 28 v-8 M78 28 v-8 M24 28 v-7 M34 28 v-7" stroke="#2f9d5b" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  fiches: (
    <>
      <rect x="30" y="10" width="44" height="50" rx="4" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <rect x="24" y="15" width="44" height="50" rx="4" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <rect x="18" y="20" width="44" height="50" rx="4" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M26 34 H54 M26 46 H48" stroke="#2f9d5b" strokeWidth="3" strokeLinecap="round" />
      <path d="M26 58 H40" stroke="#d4577e" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  plan: (
    <>
      <rect x="12" y="10" width="72" height="52" rx="5" fill="#fffdf7" stroke="#cdbb9a" strokeWidth="3" />
      <rect x="22" y="18" width="34" height="24" fill="#cfe8c2" />
      <rect x="56" y="18" width="18" height="24" fill="#f6e3bd" />
      <rect x="22" y="42" width="34" height="12" fill="#cfe3f5" />
      <rect x="56" y="42" width="18" height="12" fill="#ead3f0" />
      <rect x="22" y="18" width="52" height="36" fill="none" stroke="#2f7d4f" strokeWidth="2.5" />
      <path d="M20 62 V70 M76 62 V70" stroke="#cdbb9a" strokeWidth="4" />
    </>
  ),
  cordeau: (
    <>
      <rect x="16" y="16" width="64" height="42" fill="#cfe8c2" stroke="#2f7d4f" strokeWidth="2.5" />
      <rect x="54" y="16" width="26" height="42" fill="#f6e3bd" stroke="#2f7d4f" strokeWidth="2.5" />
      <path d="M54 8 V68" stroke="#d4577e" strokeWidth="3" strokeDasharray="6 4" />
      <circle cx="54" cy="8" r="3.5" fill="#d4577e" />
      <circle cx="54" cy="68" r="3.5" fill="#d4577e" />
    </>
  ),
  allee: (
    <>
      <rect x="16" y="14" width="46" height="48" fill="#cfe8c2" stroke="#2f7d4f" strokeWidth="2.5" />
      <rect x="62" y="14" width="18" height="48" fill="#eee4d2" stroke="#cdbb9a" strokeWidth="2" />
      <path d="M62 26 l18 -12 M62 40 l18 -12 M62 54 l18 -12 M66 62 l14 -9" stroke="#cdbb9a" strokeWidth="2.5" />
    </>
  ),
  echange: (
    <>
      <rect x="18" y="12" width="44" height="44" fill="none" stroke="#16203d" strokeWidth="2" strokeDasharray="5 4" />
      <rect x="18" y="12" width="30" height="58" fill="#cfe8c2" stroke="#2f7d4f" strokeWidth="2.5" />
      <path d="M70 26 q12 14 0 28" fill="none" stroke="#d4577e" strokeWidth="3" strokeLinecap="round" />
      <path d="M70 54 l8 -3 M70 54 l1 -9" stroke="#d4577e" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  bassin: (
    <>
      <rect x="18" y="12" width="56" height="56" fill="#cfe8c2" stroke="#2f7d4f" strokeWidth="2.5" />
      <rect x="48" y="42" width="26" height="26" fill="#bfe0f4" stroke="#4a90c2" strokeWidth="2.5" />
      <path d="M53 52 q4 -4 8 0 t8 0 M53 60 q4 -4 8 0 t8 0" fill="none" stroke="#4a90c2" strokeWidth="2" />
    </>
  ),
  carre: (
    <>
      <rect x="16" y="10" width="60" height="60" fill="#ead3f0" stroke="#2f7d4f" strokeWidth="2.5" />
      <rect x="16" y="10" width="40" height="40" fill="#cfe8c2" stroke="#2f7d4f" strokeWidth="2" />
      <rect x="56" y="10" width="20" height="40" fill="#f6e3bd" stroke="#2f7d4f" strokeWidth="2" />
      <rect x="16" y="50" width="40" height="20" fill="#f6e3bd" stroke="#2f7d4f" strokeWidth="2" />
    </>
  ),
  panneau: (
    <>
      <path d="M46 40 V70" stroke="#cdbb9a" strokeWidth="6" />
      <rect x="12" y="12" width="72" height="32" rx="5" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M22 24 H52 M22 33 H40" stroke="#16203d" strokeWidth="3" strokeLinecap="round" />
      <path d="M60 22 l12 12 M72 22 l-12 12" stroke="#d4577e" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  ficheplant: (
    <>
      <rect x="20" y="8" width="44" height="54" rx="4" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M28 20 H56 M28 31 H50 M28 42 H54" stroke="#8a5cf0" strokeWidth="3" strokeLinecap="round" />
      <path d="M62 70 h24 l-4 -14 h-16 Z" fill="#d9794c" />
      <path d="M74 56 v-10 m0 4 q-7 -7 -9 0 m9 -2 q7 -7 9 0" fill="none" stroke="#2f9d5b" strokeWidth="2.5" />
    </>
  ),
  deuxfiches: (
    <>
      <rect x="10" y="12" width="34" height="46" rx="4" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <rect x="52" y="12" width="34" height="46" rx="4" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M17 24 H37 M17 34 H33 M17 44 H37" stroke="#8a5cf0" strokeWidth="3" strokeLinecap="round" />
      <path d="M59 24 H79 M59 34 H75 M59 44 H79" stroke="#2f9d5b" strokeWidth="3" strokeLinecap="round" />
      <path d="M42 66 H54 M42 72 H54" stroke="#16203d" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  barquette: (
    <>
      <rect x="14" y="40" width="68" height="26" rx="5" fill="#b98a5a" />
      <path
        d="M28 40 v-12 m0 5 q-8 -8 -10 0 M48 40 v-16 m0 6 q8 -8 10 0 M68 40 v-12 m0 5 q-8 -8 -10 0"
        fill="none"
        stroke="#2f9d5b"
        strokeWidth="3"
      />
      <path d="M40 8 l16 16 M56 8 l-16 16" stroke="#d4577e" strokeWidth="3.5" strokeLinecap="round" />
    </>
  ),
  rangees: (
    <>
      <path d="M12 26 H84 M12 46 H84 M12 66 H84" stroke="#cdbb9a" strokeWidth="3" />
      <g fill="#2f9d5b">
        <circle cx="22" cy="20" r="5" />
        <circle cx="38" cy="20" r="5" />
        <circle cx="22" cy="40" r="5" />
        <circle cx="38" cy="40" r="5" />
        <circle cx="54" cy="40" r="5" />
        <circle cx="22" cy="60" r="5" />
        <circle cx="38" cy="60" r="5" />
        <circle cx="54" cy="60" r="5" />
        <circle cx="70" cy="60" r="5" />
      </g>
    </>
  ),
  panier: (
    <>
      <rect x="58" y="10" width="26" height="20" rx="2" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <ellipse cx="62" cy="34" rx="14" ry="4" fill="none" stroke="#e0566b" strokeWidth="3" />
      <path d="M50 36 l5 16 h14 l5 -16" fill="none" stroke="#cdbb9a" strokeWidth="2" />
      <circle cx="24" cy="56" r="11" fill="#ef8a3c" stroke="#16203d" strokeWidth="2.5" />
      <path d="M13 56 h22 M24 45 v22" stroke="#16203d" strokeWidth="1.5" />
      <path d="M32 44 q14 -22 26 -14" fill="none" stroke="#16203d" strokeWidth="2" strokeDasharray="4 4" />
    </>
  ),
  partage: (
    <>
      <path d="M10 68 H86" stroke="#cdbb9a" strokeWidth="4" />
      <g fill="#ef8a3c" stroke="#16203d" strokeWidth="1.5">
        <circle cx="24" cy="58" r="7" />
        <circle cx="24" cy="44" r="7" />
        <circle cx="48" cy="58" r="7" />
        <circle cx="48" cy="44" r="7" />
        <circle cx="72" cy="58" r="7" />
        <circle cx="72" cy="44" r="7" />
        <circle cx="72" cy="30" r="7" />
        <circle cx="72" cy="16" r="7" />
      </g>
      <path d="M12 37 H84" stroke="#8a5cf0" strokeWidth="3" strokeDasharray="7 4" />
    </>
  ),
  duelequipes: (
    <>
      <path d="M8 68 H88" stroke="#cdbb9a" strokeWidth="4" />
      <g fill="#e0566b" stroke="#16203d" strokeWidth="1.5">
        <circle cx="18" cy="58" r="6" />
        <circle cx="18" cy="46" r="6" />
        <circle cx="18" cy="34" r="6" />
        <circle cx="34" cy="58" r="6" />
        <circle cx="34" cy="46" r="6" />
        <circle cx="34" cy="34" r="6" />
      </g>
      <g fill="#4a86d8" stroke="#16203d" strokeWidth="1.5">
        <circle cx="60" cy="58" r="6" />
        <circle cx="76" cy="58" r="6" />
        <circle cx="76" cy="46" r="6" />
        <circle cx="76" cy="34" r="6" />
        <circle cx="76" cy="22" r="6" />
        <circle cx="76" cy="10" r="6" />
      </g>
    </>
  ),
  lancerballe: (
    <>
      <rect x="8" y="52" width="80" height="10" rx="2" fill="#dcebd0" stroke="#cdbb9a" strokeWidth="2" />
      <path d="M28 50 v14 M48 50 v14 M68 50 v14" stroke="#16203d" strokeWidth="2" />
      <path d="M12 44 Q40 2 60 44" fill="none" stroke="#16203d" strokeWidth="2" strokeDasharray="4 4" />
      <circle cx="60" cy="44" r="7" fill="#f3a45e" stroke="#16203d" strokeWidth="2.5" />
      <rect
        x="50"
        y="22"
        width="16"
        height="12"
        rx="2"
        fill="#f3a45e"
        stroke="#16203d"
        strokeWidth="1.5"
        opacity="0.6"
      />
    </>
  ),
  coursesac: (
    <>
      <path d="M8 66 H88" stroke="#cdbb9a" strokeWidth="4" />
      <g fill="#c9b8dd" stroke="#8a5cf0" strokeWidth="2.5">
        <rect x="14" y="42" width="16" height="22" rx="2" />
        <rect x="32" y="20" width="16" height="44" rx="2" />
        <rect x="50" y="32" width="16" height="32" rx="2" />
        <rect x="68" y="48" width="16" height="16" rx="2" />
      </g>
      <circle cx="74" cy="16" r="9" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M74 10 v6 l4 3" fill="none" stroke="#16203d" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  resultats: (
    <>
      <rect x="10" y="8" width="76" height="56" rx="4" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <g stroke="#16203d" strokeWidth="1.5">
        <rect x="18" y="44" width="12" height="14" fill="#f3a45e" opacity="0.35" />
        <rect x="30" y="34" width="12" height="24" fill="#f3a45e" opacity="0.35" />
        <rect x="42" y="20" width="12" height="38" fill="#c9b8dd" />
        <rect x="54" y="30" width="12" height="28" fill="#c9b8dd" />
        <rect x="66" y="46" width="12" height="12" fill="#c9b8dd" />
      </g>
    </>
  ),
  rouecouleurs: (
    <>
      <rect x="45" y="36" width="6" height="30" fill="#cdbb9a" />
      <path d="M48 36 L48 8 A28 28 0 0 1 72.2 50 Z" fill="#e8695a" stroke="#16203d" strokeWidth="2" />
      <path d="M48 36 L72.2 50 A28 28 0 0 1 23.8 50 Z" fill="#5b98e6" stroke="#16203d" strokeWidth="2" />
      <path d="M48 36 L23.8 50 A28 28 0 0 1 48 8 Z" fill="#f4cd55" stroke="#16203d" strokeWidth="2" />
      <circle cx="48" cy="36" r="4" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <path d="M42 2 h12 l-6 10 Z" fill="#16203d" />
    </>
  ),
  pechecanards: (
    <>
      <rect x="8" y="40" width="80" height="24" rx="12" fill="#dcedf5" stroke="#cdbb9a" strokeWidth="2" />
      <g stroke="#16203d" strokeWidth="2">
        <ellipse cx="34" cy="46" rx="13" ry="8" fill="#f4cd55" />
        <circle cx="43" cy="36" r="6" fill="#f4cd55" />
        <ellipse cx="66" cy="50" rx="11" ry="7" fill="#e8695a" />
        <circle cx="74" cy="42" r="5" fill="#e8695a" />
      </g>
      <path d="M16 8 L50 22" stroke="#cdbb9a" strokeWidth="3" strokeLinecap="round" />
      <path d="M50 22 v8" stroke="#16203d" strokeWidth="1.5" />
    </>
  ),
  roueetoiles: (
    <>
      <rect x="45" y="36" width="6" height="30" fill="#cdbb9a" />
      <circle cx="48" cy="36" r="28" fill="#f6f2e8" stroke="#16203d" strokeWidth="2" />
      <path d="M48 36 L48 8 A28 28 0 0 1 67.8 16.2 Z" fill="#fbe9a8" stroke="#16203d" strokeWidth="2" />
      <path d="M48 36 L76 36 A28 28 0 0 1 67.8 55.8 Z" fill="#fbe9a8" stroke="#16203d" strokeWidth="2" />
      <path d="M48 36 L28.2 55.8 A28 28 0 0 1 20 36 Z" fill="#fbe9a8" stroke="#16203d" strokeWidth="2" />
      <path d="M48 8 V64 M20 36 H76 M28.2 16.2 L67.8 55.8 M67.8 16.2 L28.2 55.8" stroke="#16203d" strokeWidth="1.5" />
      <circle cx="48" cy="36" r="4" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <path d="M42 2 h12 l-6 10 Z" fill="#16203d" />
    </>
  ),
  photomaton: (
    <>
      <circle cx="26" cy="38" r="20" fill="#f6f2e8" stroke="#8a5cf0" strokeWidth="3" />
      <path d="M26 38 L26 18 A20 20 0 0 1 43.3 48 Z" fill="#e8695a" stroke="#16203d" strokeWidth="1.5" />
      <path d="M26 38 L43.3 48 A20 20 0 0 1 8.7 48 Z" fill="#5b98e6" stroke="#16203d" strokeWidth="1.5" />
      <path d="M26 38 L8.7 48 A20 20 0 0 1 26 18 Z" fill="#62bd74" stroke="#16203d" strokeWidth="1.5" />
      <rect x="54" y="14" width="36" height="48" rx="3" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <path d="M54 26 H90 M54 38 H90 M54 50 H90 M66 14 V62 M78 14 V62" stroke="#16203d" strokeWidth="1.2" />
      <rect x="66" y="26" width="12" height="12" fill="#f4cd55" opacity="0.7" />
    </>
  ),
  desgeants: (
    <>
      <rect
        x="10"
        y="22"
        width="38"
        height="38"
        rx="8"
        fill="#fff"
        stroke="#16203d"
        strokeWidth="2.5"
        transform="rotate(-8 29 41)"
      />
      <g fill="#16203d" transform="rotate(-8 29 41)">
        <circle cx="20" cy="32" r="3.2" />
        <circle cx="29" cy="41" r="3.2" />
        <circle cx="38" cy="50" r="3.2" />
      </g>
      <rect
        x="50"
        y="12"
        width="38"
        height="38"
        rx="8"
        fill="#fff"
        stroke="#16203d"
        strokeWidth="2.5"
        transform="rotate(10 69 31)"
      />
      <g fill="#16203d" transform="rotate(10 69 31)">
        <circle cx="60" cy="22" r="3.2" />
        <circle cx="78" cy="22" r="3.2" />
        <circle cx="60" cy="40" r="3.2" />
        <circle cx="78" cy="40" r="3.2" />
      </g>
    </>
  ),
  deuxlancers: (
    <>
      <circle cx="28" cy="36" r="22" fill="#f6f2e8" stroke="#8a5cf0" strokeWidth="3" />
      <path d="M28 36 L28 14 A22 22 0 0 1 50 36 Z" fill="#fbe9a8" stroke="#16203d" strokeWidth="1.5" />
      <path d="M28 14 V58 M6 36 H50" stroke="#16203d" strokeWidth="1.5" />
      <circle cx="68" cy="36" r="22" fill="#f6f2e8" stroke="#2f9aa0" strokeWidth="3" />
      <path d="M68 36 L68 14 A22 22 0 0 1 90 36 Z" fill="#fbe9a8" stroke="#16203d" strokeWidth="1.5" />
      <path d="M68 14 V58 M46 36 H90" stroke="#16203d" strokeWidth="1.5" />
    </>
  ),
  tableurclub: (
    <>
      <rect x="8" y="12" width="56" height="48" rx="3" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <rect x="8" y="12" width="56" height="12" fill="#bfe3d0" stroke="#16203d" strokeWidth="2" />
      <path d="M8 36 H64 M8 48 H64 M26 12 V60 M45 12 V60" stroke="#16203d" strokeWidth="1.2" />
      <rect x="26" y="36" width="19" height="12" fill="#f4cd55" opacity="0.7" />
      <rect x="62" y="34" width="28" height="28" rx="6" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <g fill="#16203d">
        <circle cx="69" cy="41" r="2.6" />
        <circle cx="76" cy="48" r="2.6" />
        <circle cx="83" cy="55" r="2.6" />
      </g>
    </>
  ),
  lanceur: (
    <>
      <rect x="10" y="10" width="76" height="52" rx="4" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <path d="M18 36 H80" stroke="#e8695a" strokeWidth="2" strokeDasharray="5 4" />
      <path
        d="M18 16 L24 52 L30 24 L36 46 L42 30 L48 41 L54 33 L60 38 L66 35 L72 37 L80 36"
        fill="none"
        stroke="#3b6fd4"
        strokeWidth="3"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
    </>
  ),
  tyrolienne: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <rect x="70" y="14" width="8" height="48" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <circle cx="74" cy="12" r="12" fill="#bfe3d0" stroke="#16203d" strokeWidth="2" />
      <rect x="62" y="28" width="24" height="4" rx="1.5" fill="#f2b84b" stroke="#16203d" strokeWidth="1.5" />
      <path d="M12 62 L70 28" stroke="#3b6fd4" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M26 62 a14 14 0 0 0 -3 -7" fill="none" stroke="#d98a00" strokeWidth="2.5" />
      <path d="M64 56 H70 M64 56 V62" stroke="#3b6fd4" strokeWidth="1.8" fill="none" />
    </>
  ),
  deuxcables: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <rect x="40" y="38" width="6" height="24" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <rect x="80" y="12" width="7" height="50" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M8 62 L40 40" stroke="#3b6fd4" strokeWidth="3" strokeLinecap="round" />
      <path d="M12 62 L80 15" stroke="#8a5cf0" strokeWidth="3" strokeLinecap="round" strokeDasharray="7 4" />
      <circle cx="43" cy="34" r="7" fill="#bfe3d0" stroke="#16203d" strokeWidth="1.8" />
      <circle cx="83" cy="10" r="8" fill="#bfe3d0" stroke="#16203d" strokeWidth="1.8" />
    </>
  ),
  echellecorde: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <rect x="58" y="10" width="30" height="20" rx="3" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M54 12 L73 2 L92 12 Z" fill="#ecd3c4" stroke="#16203d" strokeWidth="2" strokeLinejoin="round" />
      <rect x="70" y="30" width="6" height="32" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M34 62 L56 30 M42 62 L64 30" stroke="#3b6fd4" strokeWidth="3" strokeLinecap="round" />
      <path d="M38 56 H46 M43 49 H51 M48 42 H56 M53 35 H60" stroke="#3b6fd4" strokeWidth="2.2" />
      <path d="M22 62 a12 12 0 0 1 5 -9" fill="none" stroke="#d98a00" strokeWidth="2.5" />
    </>
  ),
  descente: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <rect x="76" y="8" width="8" height="54" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <circle cx="80" cy="8" r="9" fill="#bfe3d0" stroke="#16203d" strokeWidth="2" />
      <path d="M10 62 L76 18" stroke="#3b6fd4" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="46" cy="38" r="4" fill="#fff" stroke="#16203d" strokeWidth="2" />
      <path d="M46 42 V52" stroke="#16203d" strokeWidth="2" />
      <rect x="40" y="50" width="12" height="10" rx="3" fill="#f2b84b" stroke="#16203d" strokeWidth="2" />
      <path d="M30 34 l-6 4 M34 28 l-6 4" stroke="#8a5cf0" strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  toboggan: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <rect x="66" y="26" width="18" height="36" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M62 26 L75 14 L88 26 Z" fill="#ecd3c4" stroke="#16203d" strokeWidth="2" strokeLinejoin="round" />
      <path d="M72 62 V44 H78 V62" fill="#fff" stroke="#16203d" strokeWidth="1.8" />
      <path d="M12 62 L66 32" stroke="#f2b84b" strokeWidth="5" strokeLinecap="round" />
      <path d="M12 62 L66 32" stroke="#16203d" strokeWidth="1.2" strokeLinecap="round" strokeDasharray="1 5" />
      <path d="M30 62 a18 18 0 0 0 -2.4 -9" fill="none" stroke="#d98a00" strokeWidth="2.5" />
      <path d="M34 52 q3 -5 6 0 M36 46 h0.1" stroke="#8a5cf0" strokeWidth="2.4" strokeLinecap="round" fill="none" />
    </>
  ),
  filet: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <rect x="70" y="8" width="7" height="54" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M30 62 L70 12 L70 62 Z" fill="#eaf2ff" stroke="#3b6fd4" strokeWidth="2.5" strokeLinejoin="round" />
      <path
        d="M40 62 L70 24 M50 62 L70 37 M60 62 L70 50 M38 52 H70 M46 42 H70 M54 32 H70 M62 22 H70"
        stroke="#3b6fd4"
        strokeWidth="1.6"
      />
      <path d="M68 16 a8 8 0 0 0 -5 5" fill="none" stroke="#d98a00" strokeWidth="2.5" />
      <path d="M42 62 a12 12 0 0 0 -4.5 -9.4" fill="none" stroke="#d98a00" strokeWidth="2.5" />
    </>
  ),
  fichesecurite: (
    <>
      <rect x="14" y="8" width="46" height="58" rx="5" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <rect x="28" y="4" width="18" height="9" rx="3" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M22 26 H52 M22 38 H52 M22 50 H40" stroke="#b9c2d6" strokeWidth="3" strokeLinecap="round" />
      <path d="M43 47 l4 5 l8 -10" fill="none" stroke="#1f9d6b" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="62" y="30" width="28" height="36" rx="5" fill="#eaf2ff" stroke="#16203d" strokeWidth="2.5" />
      <rect x="67" y="35" width="18" height="9" rx="2" fill="#fff" stroke="#16203d" strokeWidth="1.5" />
      <path d="M69 51 h3 M75 51 h3 M81 51 h3 M69 58 h3 M75 58 h3 M81 58 h3" stroke="#3b6fd4" strokeWidth="3" />
    </>
  ),
  ballons: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <path d="M12 34 V62 H56 V34" fill="#eaf2ff" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M14 42 H54 V60 H14 Z" fill="#bfe0f5" />
      <circle cx="34" cy="42" r="11" fill="#f2b84b" stroke="#16203d" strokeWidth="2.5" />
      <path d="M34 8 V31" stroke="#16203d" strokeWidth="2" />
      <path d="M56 38 H64 V46" fill="none" stroke="#3b6fd4" strokeWidth="3" strokeLinecap="round" />
      <rect x="66" y="26" width="14" height="36" rx="2" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <rect x="68" y="44" width="10" height="16" fill="#bfe0f5" />
      <path d="M72 32 h6 M72 38 h6 M72 50 h6 M72 56 h6" stroke="#16203d" strokeWidth="1.5" />
    </>
  ),
  flotteurs: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <path d="M8 24 H56 M8 44 H56" stroke="#16203d" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="18" cy="15" r="8" fill="#f2b84b" stroke="#16203d" strokeWidth="2.5" />
      <rect x="32" y="8" width="16" height="16" rx="2" fill="#ecd3c4" stroke="#16203d" strokeWidth="2.5" />
      <path d="M10 44 a9 9 0 0 1 18 0 Z" fill="#bfe0f5" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M34 44 L42 28 L50 44 Z" fill="#cdebd9" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="62" y="22" width="28" height="40" rx="5" fill="#eaf2ff" stroke="#16203d" strokeWidth="2.5" />
      <rect x="66" y="27" width="20" height="10" rx="2" fill="#fff" stroke="#16203d" strokeWidth="1.5" />
      <path d="M69 45 h3 M75 45 h3 M81 45 h3 M69 53 h3 M75 53 h3 M81 53 h3" stroke="#3b6fd4" strokeWidth="3" />
    </>
  ),
  bouees: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <rect x="8" y="46" width="80" height="6" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M16 52 V62 M80 52 V62" stroke="#16203d" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="16" y="28" width="20" height="18" fill="#f2b84b" stroke="#16203d" strokeWidth="2.5" />
      <path d="M16 20 a10 10 0 0 1 20 0 Z" fill="#ecd3c4" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M26 21 V27" stroke="#8a5cf0" strokeWidth="2" strokeDasharray="2 2" />
      <rect x="54" y="30" width="20" height="16" fill="#f2b84b" stroke="#16203d" strokeWidth="2.5" />
      <path d="M54 22 L64 6 L74 22 Z" fill="#cdebd9" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M64 23 V29" stroke="#8a5cf0" strokeWidth="2" strokeDasharray="2 2" />
    </>
  ),
  balises: (
    <>
      <path d="M6 54 q7 -6 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 V68 H6 Z" fill="#bfe0f5" />
      <path d="M6 54 q7 -6 14 0 t14 0 t14 0 t14 0 t14 0 t14 0" fill="none" stroke="#3b6fd4" strokeWidth="2.5" />
      <rect x="18" y="30" width="20" height="24" fill="#f2b84b" stroke="#16203d" strokeWidth="2.5" />
      <path d="M18 30 L28 10 L38 30 Z" fill="#ecd3c4" stroke="#16203d" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="58" y="26" width="22" height="28" fill="#f2b84b" stroke="#16203d" strokeWidth="2.5" />
      <path d="M61 26 a8 8 0 0 0 16 0" fill="#fff" stroke="#16203d" strokeWidth="2" strokeDasharray="3 2" />
      <path d="M44 38 h8 M48 34 v8" stroke="#1f9d6b" strokeWidth="3" strokeLinecap="round" />
      <path d="M84 38 h7" stroke="#d98a00" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  mesures: (
    <>
      <path d="M6 54 q7 -6 14 0 t14 0 t14 0 t14 0 t14 0 t14 0 V68 H6 Z" fill="#bfe0f5" />
      <path d="M6 54 q7 -6 14 0 t14 0 t14 0 t14 0 t14 0 t14 0" fill="none" stroke="#3b6fd4" strokeWidth="2.5" />
      <circle cx="26" cy="48" r="10" fill="#f6d9cf" stroke="#16203d" strokeWidth="2.5" />
      <circle cx="26" cy="48" r="4" fill="#bfe0f5" stroke="#16203d" strokeWidth="1.5" />
      <path d="M42 46 h14 m-5 -5 l5 5 l-5 5" fill="none" stroke="#3b6fd4" strokeWidth="3" strokeLinecap="round" />
      <circle cx="70" cy="26" r="15" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path
        d="M70 11 v-5 M65 6 h10 M70 26 V16 M70 26 l7 5"
        fill="none"
        stroke="#16203d"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </>
  ),
  ouverture: (
    <>
      <rect x="50" y="14" width="34" height="50" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <rect x="52" y="36" width="30" height="26" fill="#bfe0f5" />
      <path d="M44 30 h44" stroke="#d98a00" strokeWidth="2.5" strokeDasharray="4 3" />
      <rect x="8" y="44" width="26" height="20" rx="4" fill="#f2b84b" stroke="#16203d" strokeWidth="2.5" />
      <circle cx="21" cy="54" r="6" fill="#fff" stroke="#3b6fd4" strokeWidth="2.5" />
      <path
        d="M21 44 V8 H60 V16"
        fill="none"
        stroke="#8fa6b6"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M60 18 V36" stroke="#3b6fd4" strokeWidth="3" strokeDasharray="4 3" />
    </>
  ),
  unites: (
    <>
      <rect x="10" y="8" width="76" height="46" rx="5" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M24 54 V68 M72 54 V68" stroke="#16203d" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M20 31 h16 M56 31 h16" stroke="#16203d" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="28" cy="21" r="5" fill="#3b6fd4" />
      <rect x="23" y="37" width="10" height="10" rx="2" fill="#f2b84b" />
      <rect x="59" y="16" width="10" height="10" rx="2" fill="#f2b84b" />
      <circle cx="64" cy="42" r="5" fill="#3b6fd4" />
      <path d="M42 27 l8 8 m0 -8 l-8 8" stroke="#1f9d6b" strokeWidth="3" strokeLinecap="round" />
      <path d="M19 12 l18 18 M55 33 l18 18" stroke="#d98a00" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  cordes: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <rect x="10" y="40" width="44" height="6" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M16 46 V62 M48 46 V62" stroke="#16203d" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="24" cy="31" r="9" fill="none" stroke="#f2b84b" strokeWidth="5" />
      <circle cx="24" cy="31" r="9" fill="none" stroke="#16203d" strokeWidth="1.2" strokeDasharray="1 5" />
      <path d="M36 36 q6 -10 12 0" fill="none" stroke="#3b6fd4" strokeWidth="4" strokeLinecap="round" />
      <rect x="76" y="14" width="6" height="48" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M58 62 L79 18" stroke="#f2b84b" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M67 62 a9 9 0 0 0 -5 -8" fill="none" stroke="#d98a00" strokeWidth="2.5" />
    </>
  ),
  grandmat: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <rect x="56" y="8" width="7" height="54" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M63 10 L80 16 L63 22 Z" fill="#ecd3c4" stroke="#16203d" strokeWidth="2" strokeLinejoin="round" />
      <path d="M16 62 L58 12" stroke="#3b6fd4" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M28 62 a12 12 0 0 0 -4.3 -9.2" fill="none" stroke="#d98a00" strokeWidth="2.5" />
      <path d="M50 62 V56 H56" fill="none" stroke="#16203d" strokeWidth="1.8" />
      <path d="M16 68 H56 M16 65 V71 M56 65 V71" stroke="#8a5cf0" strokeWidth="1.8" />
    </>
  ),
  haubans: (
    <>
      <path d="M6 62 H90" stroke="#16203d" strokeWidth="2" />
      <rect x="44" y="8" width="7" height="54" rx="2" fill="#e3d6c0" stroke="#16203d" strokeWidth="2" />
      <path d="M51 10 L66 15 L51 20 Z" fill="#ecd3c4" stroke="#16203d" strokeWidth="2" strokeLinejoin="round" />
      <path d="M18 62 L46 12" stroke="#3b6fd4" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M86 62 L49 12" stroke="#f2b84b" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M28 62 a10 10 0 0 0 -5 -8.8" fill="none" stroke="#d98a00" strokeWidth="2.5" />
      <path d="M75 62 a11 11 0 0 1 4.5 -8.8" fill="none" stroke="#d98a00" strokeWidth="2.5" />
    </>
  ),
  demystere: (
    <>
      <rect x="8" y="16" width="40" height="40" rx="8" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M21 30 a7 7 0 1 1 10 6 q-3 2 -3 6" fill="none" stroke="#8a5cf0" strokeWidth="4" strokeLinecap="round" />
      <circle cx="28" cy="49" r="2.6" fill="#8a5cf0" />
      <path d="M54 60 H92" stroke="#16203d" strokeWidth="2" />
      <rect x="56" y="40" width="7" height="20" fill="#5b98e6" />
      <rect x="65" y="42" width="7" height="18" fill="#5b98e6" />
      <rect x="74" y="16" width="7" height="44" fill="#e8695a" />
      <rect x="83" y="41" width="7" height="19" fill="#5b98e6" />
    </>
  ),
  reglepuissances: (
    <>
      <rect x="8" y="34" width="80" height="18" rx="4" fill="#fdf1c7" stroke="#c5b08a" strokeWidth="2.5" />
      <path d="M20 34 v7 M34 34 v7 M48 34 v9 M62 34 v7 M76 34 v7" stroke="#16203d" strokeWidth="2" />
      <path d="M62 30 V14" stroke="#3b6fd4" strokeWidth="3" strokeLinecap="round" />
      <circle cx="62" cy="12" r="6" fill="#dcebfb" stroke="#3b6fd4" strokeWidth="3" />
      <path d="M26 30 V22" stroke="#8a5cf0" strokeWidth="3" strokeLinecap="round" />
      <circle cx="26" cy="19" r="5" fill="#e8defc" stroke="#8a5cf0" strokeWidth="3" />
    </>
  ),
  tableaucalcul: (
    <>
      <rect x="12" y="12" width="72" height="46" rx="6" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M22 26 H44 M22 36 H52 M22 46 H38" stroke="#3b6fd4" strokeWidth="4" strokeLinecap="round" />
      <path d="M58 22 L66 30 M66 22 L58 30" stroke="#f2b84b" strokeWidth="3" strokeLinecap="round" />
      <path d="M58 44 H70" stroke="#8a5cf0" strokeWidth="3" strokeLinecap="round" />
      <circle cx="64" cy="39" r="1.8" fill="#8a5cf0" />
      <circle cx="64" cy="49" r="1.8" fill="#8a5cf0" />
    </>
  ),
  panneaucarre: (
    <>
      <rect x="20" y="10" width="50" height="50" rx="3" fill="#dcebfb" stroke="#3b6fd4" strokeWidth="2.5" />
      <rect x="20" y="22" width="38" height="38" fill="none" stroke="#8a5cf0" strokeWidth="2.5" strokeDasharray="5 4" />
      <path d="M76 60 V10" stroke="#f2b84b" strokeWidth="3" strokeLinecap="round" />
      <path
        d="M72 14 l4 -5 l4 5 M72 56 l4 5 l4 -5"
        stroke="#f2b84b"
        strokeWidth="2.5"
        fill="none"
        strokeLinecap="round"
      />
    </>
  ),
  hauban: (
    <>
      <path d="M10 60 H86" stroke="#c5b08a" strokeWidth="4" strokeLinecap="round" />
      <path d="M28 60 V10" stroke="#9aa7b4" strokeWidth="6" strokeLinecap="round" />
      <path d="M28 14 L76 60" stroke="#f2b84b" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M28 50 h10 v10" stroke="#16203d" strokeWidth="2" fill="none" />
      <path d="M28 10 l12 5 l-12 5 Z" fill="#3b6fd4" />
    </>
  ),
  boncommande: (
    <>
      <rect x="22" y="8" width="52" height="56" rx="5" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M32 22 H64 M32 32 H56" stroke="#3b6fd4" strokeWidth="3.5" strokeLinecap="round" />
      <path
        d="M32 50 l5 -8 l4 12 l5 -18 h16"
        stroke="#8a5cf0"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </>
  ),
  combiendefois: (
    <>
      <rect x="10" y="40" width="76" height="14" rx="4" fill="#dcebfb" stroke="#3b6fd4" strokeWidth="2.5" />
      <rect x="10" y="18" width="14" height="14" rx="3" fill="#e8defc" stroke="#8a5cf0" strokeWidth="2.5" />
      <path d="M30 25 h6 M40 25 h6 M50 25 h6" stroke="#8a5cf0" strokeWidth="3" strokeLinecap="round" />
      <path d="M66 18 q8 0 8 8 q0 6 -8 8 v3" fill="none" stroke="#f2b84b" strokeWidth="3.5" strokeLinecap="round" />
      <circle cx="66" cy="42" r="0" />
    </>
  ),
  bancoptique: (
    <>
      <rect x="10" y="52" width="76" height="7" rx="3" fill="#e6d7bb" stroke="#c5b08a" strokeWidth="2" />
      <rect x="14" y="26" width="16" height="16" rx="4" fill="#fff" stroke="#9aa7b4" strokeWidth="2.5" />
      <circle cx="30" cy="34" r="4" fill="#ffd95e" />
      <path d="M48 16 Q58 34 48 52 Q38 34 48 16 Z" fill="#dcebfb" stroke="#3b6fd4" strokeWidth="3" />
      <path d="M62 18 H72 Q67 34 72 50 H62 Q67 34 62 18 Z" fill="#e8defc" stroke="#8a5cf0" strokeWidth="3" />
      <rect x="80" y="14" width="6" height="38" rx="2" fill="#fff" stroke="#9aa7b4" strokeWidth="2" />
    </>
  ),
  petiteimage: (
    <>
      <rect x="18" y="10" width="60" height="52" rx="6" fill="#fff" stroke="#9aa7b4" strokeWidth="2.5" />
      <path d="M36 52 V20 m-7 9 l7 -9 l7 9" fill="none" stroke="#16203d" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M60 52 V42 m-4 4 l4 -4 l4 4" fill="none" stroke="#1f9a6c" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M18 52 H78" stroke="#d8cfbd" strokeWidth="2" />
    </>
  ),
  puissancesecrites: (
    <>
      <rect x="14" y="14" width="68" height="44" rx="6" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path
        d="M26 44 V28 H34 V44 M46 44 V28 H54 V44"
        fill="none"
        stroke="#3b6fd4"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path d="M38 24 H42 M58 24 H66" stroke="#8a5cf0" strokeWidth="3" strokeLinecap="round" />
      <path d="M68 40 L74 46 M74 40 L68 46" stroke="#f2b84b" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  boiteslentilles: (
    <>
      <rect x="12" y="30" width="32" height="30" rx="4" fill="#dcebfb" stroke="#3b6fd4" strokeWidth="3" />
      <rect x="52" y="30" width="32" height="30" rx="4" fill="#e8defc" stroke="#8a5cf0" strokeWidth="3" />
      <path d="M12 40 H44 M52 40 H84" stroke="#16203d" strokeWidth="2" />
      <rect x="32" y="10" width="32" height="16" rx="4" fill="#16203d" />
      <path d="M38 18 H46 M50 18 H58" stroke="#9ff0c4" strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  ecran: (
    <>
      <rect x="12" y="12" width="72" height="46" rx="4" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <rect x="12" y="12" width="16" height="46" fill="#c9b8dd" />
      <rect x="68" y="12" width="16" height="46" fill="#c9b8dd" />
      <rect x="28" y="12" width="40" height="30" fill="#dcebfb" stroke="#3b6fd4" strokeWidth="2" />
      <circle cx="58" cy="22" r="4" fill="#f2c14e" />
      <path d="M31 40 L42 26 L49 34 L54 29 L65 40 Z" fill="#3b6fd4" />
    </>
  ),
  telecommande: (
    <>
      <rect x="32" y="8" width="32" height="58" rx="8" fill="#eaf5fc" stroke="#3b6fd4" strokeWidth="3" />
      <rect x="38" y="15" width="20" height="13" rx="3" fill="#16203d" />
      <path d="M43 19 L48 25 M48 19 L43 25" stroke="#f2c14e" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="42" cy="38" r="3.5" fill="#3b6fd4" />
      <circle cx="54" cy="38" r="3.5" fill="#3b6fd4" />
      <circle cx="42" cy="50" r="3.5" fill="#d4577e" />
      <circle cx="54" cy="50" r="3.5" fill="#1f9a6c" />
    </>
  ),
  cartefilm: (
    <>
      <rect x="14" y="16" width="68" height="42" rx="5" fill="#fff" stroke="#16203d" strokeWidth="2.5" />
      <path d="M22 16 V58 M74 16 V58" stroke="#16203d" strokeWidth="2" strokeDasharray="4 4" />
      <path d="M32 30 H64 M32 40 H56" stroke="#3b6fd4" strokeWidth="4" strokeLinecap="round" />
      <path d="M32 50 H46" stroke="#f2c14e" strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  etiquette: (
    <>
      <rect x="22" y="14" width="52" height="48" rx="7" fill="#eaf5fc" stroke="#3b6fd4" strokeWidth="3" />
      <rect x="30" y="22" width="36" height="16" rx="3" fill="#16203d" />
      <path d="M38 26 L44 34 M44 26 L38 34" stroke="#f2b84b" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M50 30 H60" stroke="#f2b84b" strokeWidth="2.5" strokeLinecap="round" />
      <rect
        x="34"
        y="44"
        width="28"
        height="12"
        rx="2"
        fill="#fff"
        stroke="#8d95ab"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <path
        d="M45 47 Q45 44 48 44 Q51 44 51 47 Q51 49 48 50"
        fill="none"
        stroke="#d4577e"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <circle cx="48" cy="54" r="1.2" fill="#d4577e" />
    </>
  ),
};
export const PlaceArt = ({ art }) => (
  <svg className="tw-art" viewBox="0 0 96 72" aria-hidden="true">
    {ART[art] ?? ART.carnet}
  </svg>
);

// ───────────────────────── the road map ─────────────────────────

/**
 * « La carte de la route » — an ADVENTURE MAP: the road as one drawn path through pale country, each place a spot with
 * its picture (done: lit with its stars; the next: glowing; the others pale and shut), Zéro's scooter where he is.
 * « Recommencer la leçon » asks once IN the card.
 */
export function RoadMap({ title, model, preview, onGo, onClose, onRestart, onLesson }) {
  const [asking, setAsking] = useState(false);
  const n = model.length;
  const W = 1040;
  const H = 360;
  const spot = (i) => {
    const x = 80 + (i * (W - 160)) / Math.max(1, n - 1);
    const y = 190 + (i % 2 ? 70 : -60) * (i === 0 || i === n - 1 ? 0.4 : 1);
    return [x, y];
  };
  const path = model
    .map((_, i) => {
      const [x, y] = spot(i);
      if (i === 0) return `M${x} ${y}`;
      const [px, py] = spot(i - 1);
      return `C${(px + x) / 2} ${py} ${(px + x) / 2} ${y} ${x} ${y}`;
    })
    .join(' ');
  const here = model.findIndex((p) => p.here);
  return (
    <div className="tw-card tw-card--map" role="dialog" aria-label={title} data-tw-map>
      <h2>{title}</h2>
      <div className="tw-map">
        <svg viewBox={`0 0 ${W} ${H}`} className="tw-map__land" aria-hidden="true">
          <rect width={W} height={H} rx="18" className="tw-map__bg" />
          {[120, 330, 560, 800, 960].map((x, i) => (
            <ellipse key={x} cx={x} cy={i % 2 ? 300 : 70} rx="90" ry="34" className="tw-map__hill" />
          ))}
          <path d={path} className="tw-map__road" />
          <path d={path} className="tw-map__dash" />
          {here >= 0 ? <ZeroRider x={spot(here)[0] - 6} y={spot(here)[1] - 46} scale={0.42} /> : null}
        </svg>
        {model.map((p, i) => {
          const [x, y] = spot(i);
          return (
            <button
              key={p.id}
              type="button"
              className={`tw-spot is-${p.state}${p.here ? ' is-here' : ''}`}
              style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}
              disabled={!p.open}
              onClick={() => onGo(i)}
              data-tw-go={i}
              data-tw-spot={p.id}
            >
              <PlaceArt art={p.art} />
              <b>{p.name}</b>
              <span className="tw-spot__stars" aria-label={`${p.stars} étoile${p.stars > 1 ? 's' : ''}`}>
                {p.state === 'done' ? `${'★'.repeat(p.stars)}${'☆'.repeat(3 - p.stars)}` : p.key ? '🗝' : ' '}
              </span>
            </button>
          );
        })}
        {/* a place passed keeps its lesson window: a small chip under its spot opens it again */}
        {model.map((p, i) => {
          if (!p.lesson || p.state !== 'done' || !onLesson) return null;
          const [x, y] = spot(i);
          return (
            <button
              key={`l${p.id}`}
              type="button"
              className="tw-spot__lesson"
              style={{ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` }}
              onClick={() => onLesson(i)}
              data-tw-lesson-open={i}
            >
              La leçon
            </button>
          );
        })}
      </div>
      {preview ? (
        <p className="tw-map__note" data-tw-map-preview>
          Aperçu enseignant : toutes les étapes sont ouvertes. Un clic sur une étape y mène directement.
        </p>
      ) : null}
      {asking ? (
        <div className="tw-confirm" data-tw-confirm>
          <p>Tu recommences la leçon depuis le début ? Tes étoiles de cette leçon repartent de zéro.</p>
          <div className="tw-cardrow">
            <button type="button" className="tw-go" onClick={onRestart} data-tw-restart-yes>
              Recommencer
            </button>
            <button type="button" onClick={() => setAsking(false)} data-tw-restart-no>
              Annuler
            </button>
          </div>
        </div>
      ) : (
        <div className="tw-cardrow">
          {preview ? null : (
            <button type="button" onClick={() => setAsking(true)} data-tw-restart>
              Recommencer la leçon
            </button>
          )}
          <button type="button" className="tw-go" onClick={onClose} data-tw-close>
            Fermer
          </button>
        </div>
      )}
    </div>
  );
}

// ───────────────────────── the ride between two places ─────────────────────────

const RIDE_MS = 3200;
/** The ride is drawn over the scene's room (the stage from the HUD down to the scene's floor): 548 logical px high. */
const RH = 548;
/** The road's top edge, and where Zéro's wheels roll on it — the height of a scene's floor, so he arrives level. */
const ROAD_TOP = 440;
const ROAD_FOOT = 478;
const tiles = (W, period) => Array.from({ length: Math.ceil(W / period) + 2 }, (_, i) => i);
/**
 * BETWEEN TWO PLACES Zéro rides a few seconds through pale country — always forward, never back. It goes by itself;
 * → held makes it faster (`fast()`); « Démo ▸ » ends it. `onEnd` when the next place's sign is reached.
 */
/** How long Zéro takes, at the end of a ride, to roll from where he slowed down to his post in the place. */
const HANDOFF_MS = 700;
/** Zéro's drawing (`ZeroRider` at scale 1) fits this box: x −46…46, y −114…4 (his wheels touch y ≈ 1). */
const ZB = { w: 92, h: 118, top: 114, foot: 3 }; // the sprite's box; drawn 2 units up, his wheels at −1
const ease = (u) => (u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2);
/** A ride ON WATER: where his wheels stand (the barge's deck), how tall he is, where the water starts. */
const BOAT_FOOT = 452;
const BOAT_HZ = 84;
const WATER_TOP = 418;
/** In a water scene the barge is drawn at scale 1 and Zéro on it at this scale (`lock/LockScene.jsx`). */
const BARGE_ZERO = 0.52;

/**
 * THE RIDE between two places — RIGHT TO LEFT (owner, 2026-12-03): the land scrolls to the right, Zéro, facing left,
 * rolls in from the right edge and slows down; when the place is there (`handoff`: the scene is mounted under the
 * ride), the land slides away to the right and Zéro rolls on to HIS POST in the scene (`findPost()`: the scene's
 * `[data-tw-zero="post"]`, measured), then the scene's Zéro takes over at the very same pixels (`onHanded`) — one Zéro,
 * never a cut. A place with no post (the kit's rounds): he rolls on out of the left edge.
 * `to.travel: 'boat'`: the land is a CANAL and he stands on his barge (`Barge`), which a water scene draws at his post.
 * `to.travel: 'taxi'` (`to.car`: its tint): he sits in a taxi (`Taxi`); a place whose post is a seat takes the car
 * over, at any other place he gets out, the taxi drives off with the land and he walks to his post.
 * `to.travel: 'walk'`: the street, on foot. No `travel`: the street, on his scooter.
 * `to.land: 'meadow'` (a hike): the land is a meadow — the canal's far bank and trees, an earth path under his feet.
 * He is drawn the way he TRAVELS (`MOUNT`); where the place's post stands another way he changes at the hand-over:
 * out of a vehicle first, into one last. Everything is computed on his ORIGIN (x, y of his feet line, scale), which
 * no way of standing moves.
 */
const RIDE_MOUNT = { boat: 'foot', taxi: 'seat', walk: 'foot' };
/** A box measured on screen (centre x, bottom, height) of a Zéro standing `mount` → his origin and scale. */
const originOf = (box, mount) => {
  const sc = box.hz / MOUNT[mount].h;
  return { cx: box.cx, y: box.foot - MOUNT[mount].bottom * sc, sc };
};
const mix = (a, b, u) => ({ cx: a.cx + (b.cx - a.cx) * u, y: a.y + (b.y - a.y) * u, sc: a.sc + (b.sc - a.sc) * u });
/** A ride BY TAXI: one unit of the car in the ride's px. */
const TAXI_UNIT = 1.7;
export function Ride({ to, W = 1366, motion, fast, onEnd, skip, handoff = false, findPost, onHanded, start = null }) {
  const [t, setT] = useState(motion ? 0 : 1);
  const [h, setH] = useState(0); // 0…1: the hand-over to the place
  const root = useRef(null);
  const ended = useRef(false);
  const handed = useRef(false);
  const from = useRef(null);
  const target = useRef(null);
  // the ride's box, measured before the first paint: Zéro is never drawn at a guessed place
  const [geo, setGeo] = useState(null);
  useLayoutEffect(() => {
    const el = root.current;
    const r = el?.getBoundingClientRect();
    if (!r?.width) return;
    const sc0 = r.width / (el.offsetWidth || r.width) || 1;
    setGeo({ left: r.left, top: r.top, s: sc0, w: r.width / sc0, h: r.height / sc0 });
  }, [W]);
  useEffect(() => {
    if (!motion) {
      const id = setTimeout(() => !ended.current && ((ended.current = true), onEnd()), 400);
      return () => clearTimeout(id);
    }
    let raf = 0;
    let last = performance.now();
    let v = 0;
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      v = Math.min(1, v + ((dt * 1000) / RIDE_MS) * (fast() ? 2.4 : 1));
      setT(v);
      if (v >= 1) {
        if (!ended.current) {
          ended.current = true;
          onEnd();
        }
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [motion]);
  useEffect(() => {
    if (skip && !ended.current) {
      ended.current = true;
      setT(1);
      onEnd();
    }
  }, [skip, onEnd]);
  // the hand-over: measure his post in the place, roll there, give him to the scene
  useEffect(() => {
    if (!handoff || handed.current) return undefined;
    let raf = 0;
    let start = 0;
    const tick = (now) => {
      const r = root.current?.getBoundingClientRect();
      if (!r) return;
      if (!start) {
        start = now;
        const sc0 = r.width / (root.current.offsetWidth || r.width) || 1;
        const post = findPost?.();
        const pr = post?.getBoundingClientRect();
        const pm = post?.getAttribute('data-tw-mount') ?? 'scooter';
        target.current =
          pr && pr.height > 0
            ? {
                ...originOf(
                  { cx: (pr.left + pr.width / 2 - r.left) / sc0, foot: (pr.bottom - r.top) / sc0, hz: pr.height / sc0 },
                  pm,
                ),
                face: post.getAttribute('data-tw-face') ?? 'right',
                mount: pm,
              }
            : { ...from.current, cx: -120, face: 'left', mount: null };
      }
      const u = Math.min(1, (now - start) / (fast() ? HANDOFF_MS / 2.4 : HANDOFF_MS));
      setH(u);
      if (u >= 1) {
        handed.current = true;
        onHanded?.();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handoff]);

  const shift = t * 1400;
  const near = t < 0.85 ? 0 : (t - 0.85) / 0.15;
  // the ride's box in LOGICAL px (the stage is scaled to the window: a screen rectangle is divided by that scale)
  const BW = geo?.w ?? W;
  // ON WATER (`to.travel: 'boat'`): he stands on his barge, smaller, the waterline under its deck
  const boat = to.travel === 'boat';
  const taxi = to.travel === 'taxi';
  const riding = RIDE_MOUNT[to.travel] ?? 'scooter';
  const meadow = !boat && to.land === 'meadow';
  const road = boat ? BOAT_FOOT : ROAD_FOOT;
  const hz0 = boat ? BOAT_HZ : 132;
  // the signpost: out of the left edge, then standing a third of the way in
  const signX = -220 + ease(near) * (BW * 0.34 + 220);
  // he starts where the place he leaves had him (`start`: his post's box on screen) and STAYS at that x while the land
  // scrolls; with no place behind him (the first ride, a return) he rolls in from the right edge
  const r0 =
    geo && start
      ? originOf(
          {
            cx: (start.left + start.width / 2 - geo.left) / geo.s,
            foot: (start.bottom - geo.top) / geo.s,
            hz: start.height / geo.s,
          },
          start.mount ?? 'scooter',
        )
      : null;
  // where he travels: in a taxi the CAR's wheels are on the road; else his own wheels or feet are
  const way = taxi
    ? { y: road - 15 * TAXI_UNIT, sc: TAXI_ZERO * TAXI_UNIT }
    : originOf({ cx: 0, foot: road, hz: hz0 }, riding);
  const s0 = r0 ?? { ...way, cx: BW + 80 };
  const cruise = { ...way, cx: r0 ? r0.cx : BW * 0.78 };
  const ride = mix(s0, cruise, ease(Math.min(1, t / 0.3)));
  if (!handoff) from.current = ride;
  const z0 = from.current ?? ride;
  const z1 = target.current;
  const k = handoff && z1 ? ease(h) : 0;
  const Z = z1 ? mix(z0, z1, k) : z0;
  const sc = Z.sc;
  // how he stands: the way he travels, then the way of the place's post — out of a vehicle first, into one last
  const landing = z1?.mount && z1.mount !== riding ? z1.mount : null;
  const mount = landing && (riding === 'seat' || k >= 0.85) ? landing : riding;
  const leaves = taxi && landing; // he gets out: the taxi stays where it stopped and drives off with the land
  // he faces LEFT, the way he rides; a post that faces right turns him round in the last third of the hand-over
  const turn = z1?.face === 'right' ? Math.max(0, (k - 0.66) / 0.34) : 0;
  const faceX = -1 + 2 * turn;
  // one unit of a water scene (where the barge is drawn at scale 1 and Zéro at 0.52), in the ride's px
  const bu = sc / BARGE_ZERO;
  return (
    <div className={`tw-ride${handoff ? ' is-handing' : ''}`} data-tw-ride={to.id} ref={root}>
      <div className="tw-ride__land-wrap" style={{ transform: `translateX(${k * 100}%)`, opacity: 1 - k }}>
        <svg viewBox={`0 0 ${W} ${RH}`} preserveAspectRatio="none" className="tw-ride__land" aria-hidden="true">
          <rect width={W} height={RH} className="tw-ride__sky" />
          {/* the land scrolls to the RIGHT (he rides left): clouds, the far roofs, the street's fronts, the road */}
          <g transform={`translate(${((shift * 0.08) % 520) - 520} 0)`}>
            {tiles(W, 520).map((i) => (
              <g key={i} transform={`translate(${i * 520 + 120} ${40 + (i % 2) * 34})`} className="tw-ride__cloud">
                <ellipse cx="0" cy="18" rx="62" ry="16" />
                <ellipse cx="-22" cy="8" rx="30" ry="18" />
                <ellipse cx="20" cy="4" rx="36" ry="22" />
              </g>
            ))}
          </g>
          {boat || meadow ? (
            <>
              {/* THE CANAL: the far bank and its poplars, the towpath, the water and its wavelets — or, on a hike,
                  the same bank over an earth path */}
              <rect y={WATER_TOP - 150} width={W} height="150" className="tw-ride__bank" />
              <g transform={`translate(${((shift * 0.28) % 360) - 360} 0)`}>
                {tiles(W, 360).map((i) => (
                  <g key={i} transform={`translate(${i * 360} ${WATER_TOP - 150})`}>
                    {[40, 96, 152].map((x, n) => (
                      <g key={x} transform={`translate(${x} 0)`}>
                        <rect x="-3" y="-10" width="6" height="16" className="tw-ride__trunk" />
                        <ellipse
                          cx="0"
                          cy="-58"
                          rx={17 + n * 2}
                          ry={52 + ((i + n) % 2) * 12}
                          className="tw-ride__tree"
                        />
                      </g>
                    ))}
                    <g transform="translate(250 0)">
                      <rect x="-44" y="-52" width="88" height="56" rx="4" className="tw-ride__far" />
                      <path d="M-54 -52 L0 -88 L54 -52 Z" className="tw-ride__roof" />
                      <rect x="-28" y="-36" width="20" height="18" rx="3" className="tw-ride__pane" />
                    </g>
                  </g>
                ))}
              </g>
              <rect y={WATER_TOP - 26} width={W} height="26" className="tw-ride__walk" />
              <rect
                y={WATER_TOP}
                width={W}
                height={RH - WATER_TOP}
                className={meadow ? 'tw-ride__path' : 'tw-ride__water'}
              />
              <rect y={WATER_TOP} width={W} height="5" className="tw-ride__kerb" />
              {(meadow ? [] : [0, 1, 2]).map((row) => (
                <g key={row} transform={`translate(${((shift * (0.7 + row * 0.25)) % 220) - 220} 0)`}>
                  {tiles(W, 220).map((i) => (
                    <path
                      key={i}
                      d={`M${i * 220 + row * 70} ${WATER_TOP + 34 + row * 42} q14 -7 28 0 t28 0`}
                      className="tw-ride__wavelet"
                    />
                  ))}
                </g>
              ))}
            </>
          ) : (
            <>
              <g transform={`translate(${((shift * 0.28) % 440) - 440} 0)`}>
                {tiles(W, 440).map((i) => {
                  const h = 190 + (i % 3) * 36;
                  return (
                    <g key={i} transform={`translate(${i * 440 + 40} ${ROAD_TOP - 20 - h})`}>
                      <rect width="210" height={h} rx="6" className="tw-ride__far" />
                      <path d={`M-8 0 L105 ${-38 - (i % 2) * 14} L218 0 Z`} className="tw-ride__roof" />
                      {[0, 1, 2].map((c) =>
                        [0, 1, 2].map((r) => (
                          <rect
                            key={`${c}${r}`}
                            x={26 + c * 62}
                            y={24 + r * 52}
                            width="34"
                            height="32"
                            rx="4"
                            className="tw-ride__pane"
                          />
                        )),
                      )}
                    </g>
                  );
                })}
              </g>
              <rect y={ROAD_TOP - 22} width={W} height="22" className="tw-ride__walk" />
              <g transform={`translate(${((shift * 0.66) % 640) - 640} 0)`}>
                {tiles(W, 640).map((i) => (
                  <g key={i} transform={`translate(${i * 640} 0)`}>
                    {/* a shop: its front, its awning, its window and its door */}
                    <g transform={`translate(40 ${ROAD_TOP - 22 - 170})`}>
                      <rect width="250" height="170" rx="8" className="tw-ride__shop" />
                      <rect x="18" y="58" width="130" height="78" rx="6" className="tw-ride__glass" />
                      <rect x="170" y="62" width="58" height="108" rx="6" className="tw-ride__door" />
                      <circle cx="218" cy="120" r="3.5" className="tw-ride__knob" />
                      <path
                        d={`M-10 14 H260 V38 ${'q-22.5 20 -45 0 '.repeat(6)} Z`}
                        className={`tw-ride__awn tw-ride__awn--${i % 3}`}
                      />
                    </g>
                    {/* a tree and a lamp between two shops */}
                    <g transform={`translate(380 ${ROAD_TOP - 22})`}>
                      <rect x="-5" y="-70" width="10" height="70" rx="4" className="tw-ride__trunk" />
                      <circle cx="0" cy="-96" r="44" className="tw-ride__tree" />
                      <circle cx="-26" cy="-70" r="26" className="tw-ride__tree" />
                      <circle cx="28" cy="-72" r="28" className="tw-ride__tree" />
                    </g>
                    <g transform={`translate(520 ${ROAD_TOP - 22})`} className="tw-ride__lamp">
                      <rect x="-3" y="-150" width="6" height="150" rx="3" />
                      <path d="M0 -150 q0 -22 26 -22" fill="none" strokeWidth="6" strokeLinecap="round" />
                      <ellipse cx="32" cy="-168" rx="14" ry="8" className="tw-ride__bulb" />
                    </g>
                  </g>
                ))}
              </g>
              <rect y={ROAD_TOP} width={W} height={RH - ROAD_TOP} className="tw-ride__road" />
              <rect y={ROAD_TOP} width={W} height="5" className="tw-ride__kerb" />
              <g transform={`translate(${(shift % 150) - 150} 0)`}>
                {tiles(W, 150).map((i) => (
                  <rect key={i} x={i * 150} y={ROAD_TOP + 58} width="70" height="8" rx="4" className="tw-ride__line" />
                ))}
              </g>
            </>
          )}
          {/* the place's signpost comes in from the left as he gets there */}
          <g transform={`translate(${signX} 0)`} className="tw-ride__sign">
            <path d={`M-7 250 v${ROAD_TOP - 250} h14 v-${ROAD_TOP - 250} z`} />
            <rect x="-170" y="150" width="340" height="104" rx="18" />
          </g>
        </svg>
        <div className="tw-ride__name" style={{ left: signX }}>
          <PlaceArt art={to.art} />
          <b>{to.name}</b>
        </div>
      </div>
      {/* on water: HIS BARGE under him, the very one the place draws (it fades as the place's own takes over) */}
      {boat ? (
        <svg
          className="tw-ride__barge"
          viewBox="-112 -46 224 66"
          style={{
            left: Z.cx + (14 - 112) * bu,
            top: Z.y + sc + (13 - 46) * bu,
            width: 224 * bu,
            height: 66 * bu,
            opacity: k > 0.85 ? Math.max(0, (1 - k) / 0.15) : 1,
            visibility: geo ? 'visible' : 'hidden',
          }}
          aria-hidden="true"
        >
          <Barge />
        </svg>
      ) : null}
      {/* by taxi: HIS CAR under him, the very one the place draws (it fades as the place's own takes over; where he
          gets out it stays at the kerb and leaves with the land) */}
      {taxi
        ? (() => {
            const C = leaves ? z0 : Z;
            const cu = C.sc / TAXI_ZERO;
            const face = leaves ? -1 : Math.abs(faceX) < 0.08 ? 0.08 : faceX;
            return (
              <svg
                className="tw-ride__barge"
                data-tw-taxi={to.car ?? 'blue'}
                viewBox="-60 -50 130 62"
                style={{
                  left: C.cx + 12 * cu * Math.sign(face) - 60 * cu + (leaves ? k * BW : 0),
                  top: C.y + (15 - 50) * cu,
                  width: 130 * cu,
                  height: 62 * cu,
                  transformOrigin: `${60 * cu}px 0`,
                  transform: `scaleX(${face})`,
                  opacity: leaves ? 1 - k : k > 0.85 ? Math.max(0, (1 - k) / 0.15) : 1,
                  visibility: geo ? 'visible' : 'hidden',
                }}
                aria-hidden="true"
              >
                <Taxi tint={to.car ?? 'blue'} />
              </svg>
            );
          })()
        : null}
      {/* ZÉRO, one sprite for the whole ride and its hand-over (facing the way he rolls) */}
      <svg
        className="tw-ride__zero"
        data-tw-zero="ride"
        viewBox={`${-ZB.w / 2} ${-ZB.top} ${ZB.w} ${ZB.h}`}
        style={{
          left: Z.cx - (ZB.w * sc) / 2,
          top: Z.y - 112 * sc,
          width: ZB.w * sc,
          height: ZB.h * sc,
          transform: `scaleX(${Math.abs(faceX) < 0.08 ? 0.08 : faceX})`,
          visibility: geo ? 'visible' : 'hidden',
        }}
        aria-hidden="true"
      >
        <g transform={`translate(0 ${-ZB.foot + 1})`}>
          <ZeroRider
            mount={mount}
            lean={handoff || taxi ? 0 : Math.sin(t * 40) * 1.5}
            spin={mount === 'foot' && boat && !landing ? 0 : (t * 1400 + k * 300) % 360}
          />
        </g>
      </svg>
    </div>
  );
}
