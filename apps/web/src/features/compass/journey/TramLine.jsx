/**
 * THE LINE'S PLAN — his grade's chapters as the stops of a tram line (mockup tabs 2 and 6). On « Ta classe » he taps the
 * stops already seen in class (`pick`); on « Ta carte du brevet » the line draws itself, each stop takes the SERVER's
 * state (`reveal`) and ONE « Commence ici » drops on the server's next chapter. Laid out for 10 to 16 stops
 * (`journeyModel › lineLayout`).
 */
import { useMemo } from 'react';
import { lineLayout, wrapLabel } from './journeyModel';

const INK = '#16203d';
const BLUE = '#3b6cf6';

/** A stop's colours by its state (the parent page's own states, `features/family/readiness.js`). */
export const STOP_LOOK = {
  seen: { fill: '#ffd25e' },
  unseen: { fill: '#dfe5fb' },
  ready: { fill: '#2fbf71', light: true },
  almost: { fill: BLUE, light: true },
  to_work: { fill: '#f5b638' },
  not_measured: { fill: '#fff', dashed: true },
  not_seen: { fill: '#dfe5fb' },
  coming: { fill: '#f4f5fb', dotted: true },
};

/**
 * @param {{ code: string, title: string, number?: number }[]} stops  the units, in order
 * @param {(code: string) => string} stateOf  a key of STOP_LOOK
 * @param {'pick' | 'reveal'} mode
 */
export default function TramLine({ stops, stateOf, mode, onTap, here = null, hereOn = false, hereText = '', tick = null, label }) {
  const { stops: pos, track, spacing } = useMemo(() => lineLayout(stops.length), [stops.length]);
  const max = Math.max(9, Math.floor((spacing - 16) / 8.6));
  const pick = mode === 'pick';
  const hereAt = stops.findIndex((s) => s.code === here);
  return (
    <svg className={`cj-plan ${pick ? 'is-pick' : 'is-reveal'}`} viewBox="0 0 1366 768" role={pick ? 'group' : 'img'} aria-label={label}>
      <path d={track} fill="none" stroke="#fff" strokeWidth="30" strokeLinecap="round" />
      <path className="cj-track" pathLength="1" d={track} fill="none" stroke={BLUE} strokeWidth="16" strokeLinecap="round" />
      {stops.map((s, i) => {
        const p = pos[i];
        const k = stateOf(s.code);
        const look = STOP_LOOK[k] ?? STOP_LOOK.unseen;
        const lines = wrapLabel(s.title, max);
        const lineY = (j) => (p.up ? p.y - 42 - (lines.length - 1 - j) * 18 : p.y + 52 + j * 18);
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
              r="25"
              fill={look.fill}
              stroke={look.dashed || look.dotted ? '#8a94b8' : INK}
              strokeWidth="4"
              strokeDasharray={look.dashed ? '7 5' : look.dotted ? '2 5' : undefined}
            />
            <text x={p.x} y={p.y + 7} style={{ fontSize: 19, fill: look.light ? '#fff' : INK, pointerEvents: 'none' }}>
              {s.number ?? i + 1}
            </text>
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

/** « Commence ici »: a yellow tag dropped beside the stop, on the side away from its name. */
function HereTag({ at, on, text }) {
  // a top-row stop has its name above: the tag hangs below it; a bottom-row stop, the other way round
  const dn = at.up;
  const y = dn ? at.y + 36 : at.y - 36;
  return (
    <g className={`cj-here${on ? ' is-on' : ''}`} transform={`translate(${at.x} ${y})`} data-cj-here>
      <g>
        <path
          d={`M-10 ${dn ? 12 : -12} l10 ${dn ? -14 : 14} l10 ${dn ? 14 : -14}z`}
          fill="#ffd25e"
          stroke={INK}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="-72" y={dn ? 10 : -48} width="144" height="38" rx="12" fill="#ffd25e" stroke={INK} strokeWidth="3" />
        <text x="0" y={dn ? 35 : -23} textAnchor="middle" fontSize="16" fontWeight="700" fill={INK}>
          {text}
        </text>
      </g>
    </g>
  );
}
