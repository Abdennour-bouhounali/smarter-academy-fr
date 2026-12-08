/**
 * « Dans la vraie vie », DRAWN (review of 2026-12-03: the owner praised the atelier for « the real life examples »):
 * the order of a mission as a coloured picture he SEES change with the number — 3 menus → 3 boxes on the counter,
 * 10 km → ten posts on the road, 4 games → four game cards. Filled shapes of the atelier's palette on a ground.
 *
 * BEFORE the run the picture shows only the order (the things, the fee's object), never a price. AFTER the run its
 * motion says the calculation in real life: the things light up one by one with the per-unit price adding up
 * (4 €, 8 €, 12 €), then the fixed fee joins (+ 3 €, the scooter leaves), then the ticket — the rule seen, only once
 * the machine has run. `prefers-reduced-motion`: everything at once.
 *
 * Text drawn in the SVG is 32 units high: the smallest box the picture gets (stop 3, about 0,5 of its size) still
 * shows it at 16 px; its floor (70 px high) at 12,5 px — never under 12. Numerals only on the price tags, never on the things.
 * Used by the mission mode of `MachineAtelier.jsx` only; the free lab never shows it.
 */
import { situationOf } from '../machineAtelier';
import { nTex } from '../../../gameworld/numberGallery/functions';
import { Tex } from './labKit';

const W = 640;
const H = 180;
const GROUND = 150;
const INK = '#16203d';
/** The text of the tags, in units of the drawing (rendered size = FONT × drawn width / VIEW width). */
const FONT = 32;
/**
 * The drawing's window: the full picture at stop 1; a WIDER, shorter window in the compact panels of stops 2–3
 * (the sky above the tags cut), so the picture takes their full width — 640 × 140 in a panel about 508 × 127 (stop 2)
 * or 358 × 127 (stop 3) is limited by its width, never its height.
 */
const VIEW = { full: [0, 0, W, H], compact: [0, 36, W, 140] };
const fr = (v) => String(Math.round(v * 100) / 100).replace('.', ',');
const pl = (n, word) => (n < 2 && /s$/.test(word) && word !== 'mois' ? word.slice(0, -1) : word);

/** A price tag above (cx, y): appears at `d` seconds. */
const Tag = ({ cx, y, text, d, fee, run }) => {
  const w = text.length * 18 + 22;
  return (
    <g
      className={`mx-sc-tag${fee ? ' is-fee' : ''}${run ? ' is-run' : ''}`}
      style={{ '--d': `${d}s`, '--s': run ? `${run}s` : undefined }}
    >
      <rect
        x={cx - w / 2}
        y={y - 36}
        width={w}
        height="40"
        rx="12"
        fill={fee ? '#19a3a8' : '#fff'}
        stroke={fee ? '#0f7f84' : '#c08a1e'}
        strokeWidth="3"
      />
      <text x={cx} y={y - 8} textAnchor="middle" fontSize={FONT} fontWeight="800" fill={fee ? '#fff' : INK}>
        {text}
      </text>
    </g>
  );
};

/** One counted thing: arrives with the order; lights up in its turn after the run. */
const Thing = ({ i, d, children }) => (
  <g className="mx-sc-item" style={{ '--i': i, '--d': d == null ? undefined : `${d}s` }}>
    {children}
  </g>
);

/**
 * Each situation: `slots(n)` where its n things stand, `thing(x, y, i, part)` one of them (part < 1 for half an
 * hour), `fee` the fixed fee's object and where its tag goes, `decor` the ground. The machine is ×a then +b.
 */
const SCENES = {
  menus: {
    decor: (
      <>
        <rect x="16" y="112" width="384" height="18" rx="5" fill="#9fb2db" />
        <rect x="30" y="130" width="14" height="20" fill="#7f93c0" />
        <rect x="372" y="130" width="14" height="20" fill="#7f93c0" />
      </>
    ),
    max: 10,
    slots: (n) => Array.from({ length: n }, (_, i) => [40 + (i % 5) * 72, 76 - Math.floor(i / 5) * 40]),
    thing: (x, y) => (
      <>
        <rect x={x} y={y} width="58" height="36" rx="6" fill="#f2b84b" />
        <rect x={x} y={y} width="58" height="11" rx="5" fill="#d9952a" />
        <circle cx={x + 29} cy={y + 24} r="6" fill="#fff3d1" />
      </>
    ),
    fee: {
      cx: 530,
      tagY: 58,
      leave: true,
      draw: (
        <>
          <path d="M470 130 h104 l22 -40 h-26 l-12 22 h-58 Z" fill="#3b6fd4" />
          <rect x="474" y="68" width="56" height="42" rx="7" fill="#e0763a" />
          <rect x="488" y="84" width="28" height="6" rx="3" fill="#fff" />
          <path d="M582 92 l10 -30 h14" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
          <circle cx="490" cy="136" r="15" fill={INK} />
          <circle cx="572" cy="136" r="15" fill={INK} />
        </>
      ),
    },
  },
  taxi: {
    decor: (
      <>
        <rect x="0" y="118" width={W} height="40" fill="#9fb2db" />
        <path d={`M0 138 h${W}`} stroke="#fff" strokeWidth="4" strokeDasharray="20 14" />
      </>
    ),
    max: 30,
    slots: (n) => Array.from({ length: n }, (_, i) => [40 + ((i + 1) * 400) / Math.max(n, 1), 84]),
    thing: (x, y) => <rect x={x - 4} y={y} width="8" height="34" rx="3" fill="#3b6fd4" />,
    label: (i, n) => i === n - 1 || (n > 10 ? (i + 1) % 5 === 0 : n > 5 ? (i + 1) % 2 === 0 : true),
    fee: {
      cx: 560,
      tagY: 58,
      draw: (
        <>
          <path d="M500 118 v-14 q0 -8 8 -9 l14 -18 h44 l16 18 q8 1 8 9 v14 Z" fill="#f2b84b" />
          <rect x="530" y="66" width="24" height="10" rx="3" fill={INK} />
          <rect x="526" y="86" width="20" height="12" rx="2" fill="#dff1ff" />
          <rect x="550" y="86" width="20" height="12" rx="2" fill="#dff1ff" />
          <circle cx="516" cy="120" r="11" fill={INK} />
          <circle cx="576" cy="120" r="11" fill={INK} />
        </>
      ),
    },
  },
  bowling: {
    decor: (
      <>
        <path d="M480 150 L520 20 h70 L630 150 Z" fill="#f3d9b8" />
        {[
          [555, 34],
          [545, 46],
          [565, 46],
          [535, 58],
          [555, 58],
          [575, 58],
        ].map(([x, y]) => (
          <ellipse key={`${x}${y}`} cx={x} cy={y} rx="6" ry="10" fill="#fff" stroke="#e0763a" strokeWidth="2" />
        ))}
        <circle cx="555" cy="128" r="15" fill="#3b6fd4" />
      </>
    ),
    max: 8,
    slots: (n) => Array.from({ length: n }, (_, i) => [24 + (i % 4) * 86, 82 - Math.floor(i / 4) * 66]),
    thing: (x, y) => (
      <>
        <rect x={x} y={y} width="72" height="58" rx="8" fill="#dfe8ff" />
        <circle cx={x + 36} cy={y + 29} r="17" fill="#3b6fd4" />
        <circle cx={x + 30} cy={y + 23} r="3" fill={INK} />
        <circle cx={x + 40} cy={y + 22} r="3" fill={INK} />
      </>
    ),
    fee: {
      cx: 420,
      tagY: 96,
      draw: (
        <>
          <path d="M378 148 q-2 -20 14 -22 l14 -3 q12 0 12 12 v13 Z" fill="#e0763a" />
          <path d="M422 148 q-2 -20 14 -22 l14 -3 q12 0 12 12 v13 Z" fill="#2fae6b" />
        </>
      ),
    },
  },
  parking: {
    decor: (
      <>
        <rect x="0" y="130" width={W} height="26" fill="#9fb2db" />
        <rect x="430" y="60" width="16" height="72" rx="4" fill="#7f93c0" />
        <rect x="444" y="62" width="170" height="14" rx="7" fill="#fff" stroke="#e0763a" strokeWidth="3" />
      </>
    ),
    max: 10,
    slots: (n) => Array.from({ length: Math.ceil(n) }, (_, i) => [24 + i * 40, 84]),
    thing: (x, y, i, part) => (
      <>
        <rect x={x} y={y} width="34" height="42" rx="6" fill="#dfe8ff" />
        <rect x={x} y={y + 42 * (1 - part)} width="34" height={42 * part} rx="6" fill="#3b6fd4" />
      </>
    ),
    fee: {
      cx: 520,
      tagY: 52,
      draw: (
        <>
          <path d="M470 132 v-16 q0 -8 8 -9 l16 -20 h52 l18 20 q8 1 8 9 v16 Z" fill="#2fae6b" />
          <circle cx="494" cy="134" r="11" fill={INK} />
          <circle cx="554" cy="134" r="11" fill={INK} />
        </>
      ),
    },
  },
  savings: {
    decor: (
      <>
        <rect x="0" y="150" width={W} height="30" fill="#e3e9f6" />
        <ellipse cx="540" cy="104" rx="70" ry="48" fill="#f6b8c8" />
        <circle cx="592" cy="94" r="6" fill={INK} />
        <rect x="520" y="54" width="34" height="7" rx="3" fill="#c0607d" />
        <rect x="500" y="140" width="14" height="16" rx="4" fill="#c0607d" />
        <rect x="566" y="140" width="14" height="16" rx="4" fill="#c0607d" />
      </>
    ),
    max: 20,
    slots: (n) => Array.from({ length: n }, (_, i) => [40 + Math.floor(i / 5) * 60, 138 - (i % 5) * 16]),
    thing: (x, y) => <ellipse cx={x + 22} cy={y} rx="22" ry="8" fill="#f2b84b" stroke="#c08a1e" strokeWidth="2" />,
    label: (i, n) => i === n - 1 || (i + 1) % 5 === 0,
    fee: {
      cx: 380,
      tagY: 88,
      draw: (
        <>
          <rect x="330" y="104" width="100" height="44" rx="6" fill="#2fae6b" />
          <circle cx="380" cy="126" r="13" fill="#bdebd2" />
        </>
      ),
    },
  },
  phone: {
    decor: (
      <>
        <rect x="0" y="152" width={W} height="28" fill="#e3e9f6" />
        <rect x="24" y="14" width="80" height="140" rx="14" fill={INK} />
        <rect x="32" y="28" width="64" height="108" rx="4" fill="#dff1ff" />
      </>
    ),
    max: 12,
    slots: (n) => Array.from({ length: n }, (_, i) => [130 + (i % 6) * 52, 104 - Math.floor(i / 6) * 50]),
    thing: (x, y) => (
      <>
        <rect x={x} y={y} width="44" height="40" rx="7" fill="#3b6fd4" />
        <path d={`M${x + 10} ${y + 26} q12 -14 24 0`} stroke="#fff" strokeWidth="4" fill="none" />
      </>
    ),
    fee: {
      cx: 540,
      tagY: 84,
      draw: <rect x="480" y="96" width="120" height="54" rx="10" fill="#7b5bd6" />,
    },
  },
};

/** The machine of an order read as « a per unit, then b »: the scene's arithmetic (×a then +b). */
const rateOf = (mods) => {
  const a = mods.find((m) => m.k === 'times')?.n ?? 1;
  const b = mods.find((m) => m.k === 'plus')?.n ?? 0;
  return { a, b };
};

/**
 * The scene of an order. `x` the number of the order (or his number while he searches); `out` what came out once
 * the machine has run (null before: no price is ever drawn ahead). Hooks: `data-lab-real` (the situation),
 * `data-lab-real-x` (the number drawn), `data-lab-real-out` (the ticket, empty before the run),
 * `data-lab-real-art` (the drawing's box, for the walk's check that the picture fills its panel).
 */
export function MissionScene({ o, x, out, wanted, compact = false, narrow = false }) {
  const S = SCENES[o.sit];
  const has = Number.isFinite(x);
  const n = has ? Math.max(0, Math.min(x, S?.max ?? 10)) : 0;
  const after = out != null;
  const { a, b } = rateOf(o.mods);
  const slots = S ? S.slots(n) : [];
  const step = Math.min(0.42, 2.6 / Math.max(1, slots.length));
  const feeAt = 0.3 + slots.length * step + 0.25;
  const unit = o.money ? '\u00a0€' : '';
  const labelled = slots.map((_, i) => !S?.label || S.label(i, slots.length));
  // where one tag per thing cannot fit (the narrow panel of stop 3, or more than four tags in a compact one), ONE
  // running total counts up in the corner: 4 €, 8 €, 12 €…
  const single = compact && (narrow || labelled.filter(Boolean).length > 4);
  const view = VIEW[compact ? 'compact' : 'full'];
  const price = (i) => `${fr(a * Math.min(i + 1, n))}${unit}`;
  const tags = !after
    ? null
    : single
      ? slots.map((_, i) => (
          <Tag
            key={`t${i}`}
            cx={150}
            y={76}
            d={0.3 + i * step}
            run={i < slots.length - 1 ? step : null}
            text={price(i)}
          />
        ))
      : slots.map(([sx, sy], i) =>
          labelled[i] ? (
            <Tag key={`t${i}`} cx={sx + (o.sit === 'taxi' ? 0 : 26)} y={sy - 4} d={0.3 + i * step} text={price(i)} />
          ) : null,
        );
  return (
    <section
      className={`mx-scene${after ? ' is-after' : ''}${compact ? ' is-compact' : ''}`}
      data-lab-real={o.sit}
      data-lab-real-x={has ? x : ''}
      data-lab-real-tags={single ? 'one' : 'each'}
    >
      <div className="mx-scene__art">
        {S ? (
          <svg
            viewBox={view.join(' ')}
            role="img"
            aria-label={`${o.title}, ${n}`}
            key={`${o.sit}:${n}`}
            data-lab-real-art
          >
            <rect width={W} height={H} rx="14" fill="#eef4ff" />
            <rect y={GROUND} width={W} height={H - GROUND} fill="#dfe6f5" />
            {S.decor}
            {slots.map(([sx, sy], i) => (
              <Thing key={i} i={i} d={after ? 0.3 + i * step : null}>
                {S.thing(sx, sy, i, Math.min(1, n - i))}
              </Thing>
            ))}
            <g className={`mx-sc-fee${after && S.fee.leave ? ' is-leaving' : ''}`} style={{ '--d': `${feeAt + 0.6}s` }}>
              {S.fee.draw}
            </g>
            {tags}
            {after && b ? <Tag cx={S.fee.cx} y={S.fee.tagY} d={feeAt} fee text={`+${fr(b)}${unit}`} /> : null}
          </svg>
        ) : (
          <span className="mx-scene__icon" aria-hidden="true">
            {o.icon}
          </span>
        )}
      </div>
      <div className="mx-scene__card">
        <h4 className="lk-cap">Dans la vraie vie</h4>
        <p className="mx-scene__title">
          <span aria-hidden="true">{o.icon}</span> {o.title}
        </p>
        <p className="mx-scene__line">{o.line}</p>
        {has ? (
          <p className="mx-scene__order" key={`${o.sit}:${x}:${out ?? ''}`}>
            <b>
              <Tex>{`${nTex(x)}\\ \\text{${pl(x, situationOf(o.sit).inName)}}`}</Tex>
            </b>
            <span className="mx-scene__arrow" aria-hidden="true">
              →
            </span>
            <b
              className={`mx-scene__out${after ? ' is-out' : ''}`}
              style={after ? { '--d': `${feeAt + 0.5}s` } : undefined}
              data-lab-real-out={after ? out : ''}
            >
              {after ? <Tex>{o.money ? `${nTex(out)}\\ \\text{€}` : nTex(out)}</Tex> : '?'}
            </b>
          </p>
        ) : null}
        {wanted != null ? (
          <p className="mx-scene__want">
            Le ticket voulu{' '}: <Tex>{o.money ? `${nTex(wanted)}\\ \\text{€}` : nTex(wanted)}</Tex>
          </p>
        ) : null}
      </div>
    </section>
  );
}
