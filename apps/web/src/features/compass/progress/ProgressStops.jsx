/**
 * The chapters that moved since his starting point, ON the tram line: over each one, a disc of its OLD colour sits on
 * the stop as the line draws itself, then melts away to show today's colour (TramLine's own), one after the other, with
 * a soft ring. Same viewBox and same layout as TramLine (`lineLayout`), so it lies exactly on the stops; it takes no
 * pointer. A chapter that went down melts the same way: no sound, no mark.
 */
import { useMemo } from 'react';
import { lineLayout } from '../journey/journeyModel';
import { STOP_LOOK } from '../journey/TramLine';
import { movedUnits } from './progressModel';
import './progress.css';

const INK = '#16203d';
/** When the line's own reveal is over (TramLine: 300 ms + 2.4 s of drawing) and the « Commence ici » tag has dropped. */
const MELT_AT = 3600;
const MELT_STEP = 450;

export default function ProgressStops({ stops, progress }) {
  const { stops: pos } = useMemo(() => lineLayout(stops.length), [stops.length]);
  const moved = movedUnits(progress);
  if (moved.length === 0) return null;
  let k = 0;
  return (
    <svg className="cj-plan cjp-layer" viewBox="0 0 1366 768" aria-hidden="true" data-cj-progress-stops>
      {stops.map((s, i) => {
        const m = moved.find((u) => u.code === s.code);
        if (!m) return null;
        const p = pos[i];
        const was = STOP_LOOK[m.from] ?? STOP_LOOK.not_measured;
        const now = STOP_LOOK[m.to] ?? STOP_LOOK.not_measured;
        const melt = MELT_AT + MELT_STEP * k++;
        return (
          <g key={s.code} data-cj-moved={s.code} data-way={m.way}>
            <circle
              className="cjp-ring"
              cx={p.x}
              cy={p.y}
              r="25"
              fill="none"
              stroke={now.fill === '#fff' ? INK : now.fill}
              strokeWidth="5"
              style={{ '--melt': melt }}
            />
            <g className="cjp-was" style={{ '--d': Math.round(300 + p.frac * 2400), '--melt': melt }}>
              <circle
                cx={p.x}
                cy={p.y}
                r="25"
                fill={was.fill}
                stroke={was.dashed ? '#8a94b8' : INK}
                strokeWidth="4"
                strokeDasharray={was.dashed ? '7 5' : undefined}
              />
              <text x={p.x} y={p.y + 7} textAnchor="middle" style={{ fontSize: 19, fontWeight: 700, fill: was.light ? '#fff' : INK }}>
                {s.number ?? i + 1}
              </text>
            </g>
          </g>
        );
      })}
    </svg>
  );
}
