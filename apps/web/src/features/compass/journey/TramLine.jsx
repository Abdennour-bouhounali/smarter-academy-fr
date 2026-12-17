/**
 * THE LINE'S PLAN — his grade's chapters as the stops of a voyage over the sea of the port (founder, 2026-12-17). On « Ta classe » he taps the
 * stops already seen in class (`pick`); on « Ta carte du brevet » the line draws itself, each stop takes the SERVER's
 * state (`reveal`) and ONE « Commence ici » drops on the server's next chapter. Laid out for 10 to 16 stops
 * (`journeyModel › lineLayout`).
 */
import { useMemo } from 'react';
import { lineLayout, wrapLabel } from './journeyModel';

const INK = 'var(--on)';
const CARD = 'var(--card)';
const R = 31;

/** A stop's colours by its state (the parent page's own states, `features/family/readiness.js`). */
export const STOP_LOOK = {
  seen: { fill: 'var(--c1)', tick: true },
  unseen: { fill: CARD },
  ready: { fill: 'var(--k2)', light: true },
  almost: { fill: 'var(--c1)' },
  to_work: { fill: 'var(--c3)' },
  not_measured: { fill: CARD, dashed: true },
  not_seen: { fill: 'color-mix(in srgb,var(--c4) 45%,var(--card))' },
  coming: { fill: 'var(--c4)', dotted: true },
};

/**
 * @param {{ code: string, title: string, number?: number }[]} stops  the units, in order
 * @param {(code: string) => string} stateOf  a key of STOP_LOOK
 * @param {'pick' | 'reveal'} mode
 */
export default function TramLine({
  stops,
  stateOf,
  mode,
  onTap,
  here = null,
  hereOn = false,
  hereText = '',
  tick = null,
  label,
}) {
  const { stops: pos, track, spacing } = useMemo(() => lineLayout(stops.length), [stops.length]);
  const max = Math.max(9, Math.floor((spacing - 12) / 9.2));
  const pick = mode === 'pick';
  const hereAt = stops.findIndex((s) => s.code === here);
  return (
    <svg
      className={`cj-plan ${pick ? 'is-pick' : 'is-reveal'}`}
      viewBox="0 0 1366 768"
      role={pick ? 'group' : 'img'}
      aria-label={label}
    >
      <path d={track} fill="none" stroke={INK} strokeWidth="18" strokeLinecap="round" />
      <path
        className="cj-track"
        pathLength="1"
        d={track}
        fill="none"
        stroke={CARD}
        strokeWidth="12"
        strokeLinecap="round"
      />
      {stops.map((s, i) => {
        const p = pos[i];
        const k = stateOf(s.code);
        const look = STOP_LOOK[k] ?? STOP_LOOK.unseen;
        const lines = wrapLabel(s.title, max);
        const lineY = (j) => (p.up ? p.y - 46 - (lines.length - 1 - j) * 19 : p.y + 60 + j * 19);
        const press = () => onTap?.(s.code);
        return (
          <g
            key={s.code}
            className={`cj-st${tick === s.code ? ' is-tick' : ''}`}
            style={{ '--d': Math.round(300 + p.frac * 2400) }}
            data-cj-stop={s.code}
            data-cj-state={k}
            {...(pick
              ? {
                  role: 'button',
                  tabIndex: 0,
                  'aria-pressed': k === 'seen',
                  'aria-label': s.title,
                  onClick: press,
                  onKeyDown: (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      press();
                    }
                  },
                }
              : {})}
          >
            {pick && <circle cx={p.x} cy={p.y} r="44" fill="transparent" />}
            <circle
              className="cj-dot"
              cx={p.x}
              cy={p.y}
              r={R}
              fill={look.fill}
              stroke={INK}
              strokeWidth="3"
              strokeDasharray={look.dashed ? '7 5' : look.dotted ? '2 5' : undefined}
            />
            <text x={p.x} y={p.y + 9} style={{ fontSize: 25, fill: look.light ? '#fff' : INK, pointerEvents: 'none' }}>
              {s.number ?? i + 1}
            </text>
            {look.tick && (
              <g className="cj-seen" transform={`translate(${p.x + 24} ${p.y - 24})`}>
                <circle r="13" fill="var(--k2)" stroke={INK} strokeWidth="3" />
                <path
                  d="M-6 0 -2 4 6 -4"
                  fill="none"
                  stroke="#fff"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
            )}
            {lines.map((l, j) => (
              <text key={j} className="cj-nm" x={p.x} y={lineY(j)}>
                {l}
              </text>
            ))}
          </g>
        );
      })}
      {hereAt >= 0 && <HereTag at={pos[hereAt]} on={hereOn} text={hereText} />}
    </svg>
  );
}

/** « Commence ici »: a tag dropped beside the stop, on the side away from its name. */
function HereTag({ at, on, text }) {
  // a top-row stop has its name above: the tag hangs below it; a bottom-row stop, the other way round
  const dn = at.up;
  const y = dn ? at.y + 40 : at.y - 40;
  return (
    <g className={`cj-here${on ? ' is-on' : ''}`} transform={`translate(${at.x} ${y})`} data-cj-here>
      <g>
        <path
          d={`M-10 ${dn ? 12 : -12} l10 ${dn ? -14 : 14} l10 ${dn ? 14 : -14}z`}
          fill="var(--s6)"
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="-72" y={dn ? 10 : -48} width="144" height="38" rx="12" fill="var(--s6)" stroke={INK} strokeWidth="3" />
        <text x="0" y={dn ? 35 : -23} textAnchor="middle" fontSize="18" fontWeight="700" fill={INK}>
          {text}
        </text>
      </g>
    </g>
  );
}
