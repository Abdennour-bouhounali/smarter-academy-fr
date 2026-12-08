/**
 * THE SCENE KIND `meter`, setting `lift` — THE WORLD'S DRAWING: a tower seen from the side, its glass shaft and the
 * cabin that travels in it, the ground and what is UNDER it (the car park's levels: a negative height), a ruler of
 * heights in metres beside the tower, the keeper on the pavement. The cabin's floor is at the height its altimeter
 * displays, second after second. The cabin is as tall as a person: ZÉRO rides in it, on foot, at the size he has on
 * the pavement (owner, 2026-12-04: « the robot is too small here ») — or, when he must announce where a cabin starts
 * (`watch`), he stands on the pavement and the cabin shows only once it runs.
 * `MeterScene.jsx` gives the measures (`WW` the world's width, `range` the heights the line takes) and draws the rest.
 */
import KidFigure from '../../../components/KidFigure';
import { ZeroRider } from '../parts';
import { towerOf } from './meter';

const YT = 112; // the highest height drawn: a whole cabin still stands over it
const YB = 404; // the lowest
const H = 478;

export default function Tower({ W, WW, range, height, shown, count, tint, watch, moving, pull, proud, fade, plain }) {
  const R = towerOf(range);
  const Y = (h) => YB - ((Math.max(R.lo, Math.min(R.top, h)) - R.lo) / (R.top - R.lo)) * (YB - YT);
  const TX = Math.round(WW / 2 + 40);
  const G0 = Y(0);
  const cabin = height == null ? null : Y(height);
  const mw = Math.max(44, String(shown).length * 5 + 8);
  return (
    <g data-mt-tower>
      {/* the far city, standing on the ground */}
      {Array.from({ length: Math.floor((W - 80) / 86) + 1 }, (_, i) => (
        <g key={i} className="mt-house">
          <rect x={10 + i * 86} y={G0 - 70 - ((i * 37) % 50)} width="70" height={70 + ((i * 37) % 50)} rx="4" />
          <path d={`M${24 + i * 86} ${G0 - 44 - ((i * 37) % 50)} h14 m14 0 h14`} />
        </g>
      ))}
      {/* under the ground: the earth, and the car park's levels */}
      <rect y={G0} width={W} height={H - G0} className="mt-earth" />
      <rect x={TX - 104} y={YT - 106} width="208" height={G0 - YT + 106} rx="8" className="mt-tower" />
      {R.lo < 0 ? (
        <rect x={TX - 104} y={G0} width="208" height={YB - G0 + 12} className="mt-tower mt-tower--under" />
      ) : null}
      {R.marks.map((v) => (
        <path key={v} d={`M${TX - 104} ${Y(v)} h208`} className={v < 0 ? 'mt-level mt-level--under' : 'mt-level'} />
      ))}
      <path d={`M0 ${G0} H${W}`} className="mt-ground" />
      <rect x={TX - 46} y={YT - 100} width="92" height={YB - YT + 112} rx="8" className="mt-shaft" />
      {/* the ruler of heights */}
      <g className="mt-ruler mt-ruler--up">
        <path d={`M${TX - 126} ${Y(R.lo)} V${Y(R.top)}`} />
        {R.marks.map((v) => (
          <g key={v}>
            <path d={`M${TX - 126} ${Y(v)} h-10`} />
            <text x={TX - 142} y={Y(v) + 4} textAnchor="end" className={v === 0 ? 'mt-ruler__zero' : ''}>
              {plain(v)}
            </text>
          </g>
        ))}
        <text x={TX - 126} y={Y(R.top) - 12} textAnchor="middle" className="mt-ruler__unit">
          m
        </text>
      </g>
      <KidFigure
        cx={TX - 236}
        top={G0 - 112}
        foot={G0}
        skin="tan"
        hair="dark"
        hairStyle="short"
        outfit="teal"
        mood={proud ? 'proud' : 'happy'}
        data-mt-host=""
      />
      {watch ? (
        // he announces where a cabin starts: he watches from the pavement, on foot
        <g key={pull} className={pull ? 'mt-zero is-pulling' : 'mt-zero'}>
          <ZeroRider post mount="foot" x={TX - 306} y={G0} scale={0.6} />
        </g>
      ) : null}
      {cabin == null ? null : (
        <g style={{ opacity: fade }} className="mt-fade">
          <g transform={`translate(${TX} ${cabin})`} className={`mt-car mt-cabin mt-tint--${tint}`} data-mt-car={tint}>
            <rect x="-38" y="-92" width="76" height="92" rx="9" className="mt-cabin__box" />
            <path d="M-38 0 H38" className="mt-cabin__floor" />
            {watch ? null : <ZeroRider post mount="foot" x={0} y={-3} scale={0.6} spin={moving ? height * 40 : 0} />}
            <path d="M38 -46 H76" className="mt-cabin__wire" />
            <g transform={`translate(${76 + mw} -46)`} className="mt-meter">
              {/* a pace that is not a whole number shows decimals: the screen widens to hold them */}
              <rect x={-mw} y="-15" width={2 * mw} height="30" rx="8" />
              <text y="7" textAnchor="middle">
                {shown}
              </text>
            </g>
            {count == null ? null : (
              <text x={76 + mw} y="-72" textAnchor="middle" className="mt-count" data-mt-count>
                {count}
              </text>
            )}
          </g>
        </g>
      )}
    </g>
  );
}
