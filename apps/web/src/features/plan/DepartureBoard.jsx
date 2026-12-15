/**
 * THE DEPARTURES BOARD standing in the street (owner, 2026-12-13: the plan drawn as cards was refused, this board with
 * Zéro beside it was accepted — `docs/reports/mockups/boussole-jeu.html`, tabs 7 and 8). Only drawing: the words come
 * from `planModel`, the facts from the server's payload, the choices go back through the page's handlers.
 */
import './plan.css';
import { T } from './text';
import { brevetStrip, departure, resultChip, sessionsLine } from './planModel';

const INK = '#16203d';
const BLUE = '#3b6cf6';
const STAR = 'M0 -17 L5 -6 L17 -5 L8 3 L11 15 L0 9 L-11 15 L-8 3 L-17 -5 L-5 -6Z';

/** The compass of the line (the boussole's own rose, four petals lit). */
function Rose() {
  const petal = (a) => (
    <path
      key={a}
      d="M0 -22 L5 -5 L0 0 L-5 -5Z"
      fill="#ffd25e"
      stroke={INK}
      strokeWidth="1.6"
      transform={`rotate(${a})`}
    />
  );
  return (
    <svg viewBox="-30 -30 60 60" aria-hidden="true">
      <circle r="27" fill="#fff" stroke={BLUE} strokeWidth="3" />
      {[0, 90, 180, 270].map(petal)}
      <circle r="4" fill={INK} />
    </svg>
  );
}

/** Three stars, `done` filled; `fresh` makes the last filled one land. */
function Stars({ done, total = 3, fresh = false }) {
  return Array.from({ length: total }, (_, i) => (
    <svg key={i} viewBox="-20 -20 40 40" aria-hidden="true" className={fresh && i === done - 1 ? 'pl-got' : undefined}>
      <path d={STAR} fill={i < done ? '#ffd25e' : 'none'} stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  ));
}

/** The board: its blue top (« TA LIGNE… », the stars and the count) and its body. */
export function Board({ title, done = 0, total = 3, fresh = false, count = true, style, children, ...rest }) {
  return (
    <div className="pl-board hb-pop" style={style} {...rest}>
      <div className="pl-top">
        <Rose />
        <span className="pl-ttl">{title}</span>
        <span className="pl-sp" />
        {count && (
          <span className="pl-wk" data-plan-count={`${done}/${total}`}>
            <Stars done={done} total={total} fresh={fresh} /> {sessionsLine(done, total)}
          </span>
        )}
      </div>
      <div className="pl-body">{children}</div>
    </div>
  );
}

/** The posts under a board placed at `left`, `top`, `width`, `height` on the stage. */
export function Posts({ left, top, width, height, down = 86 }) {
  return (
    <>
      <div className="pl-post" style={{ left: left + 50, top: top + height - 4, height: down }} />
      <div className="pl-post" style={{ left: left + width - 64, top: top + height - 4, height: down }} />
    </>
  );
}

/**
 * « TES 3 JOURS »: the seven days from today on one line, a session a yellow disc numbered in order, today's done a green
 * tick, the test a flag. `onTap(weekday)`; `picked` = the weekday chosen first.
 */
export function WeekLine({ days, picked = null, onTap }) {
  const x = (i) => 46 + i * 81;
  const order = days.filter((d) => d.planned).map((d) => d.weekday);
  return (
    <svg className="pl-week" viewBox="0 0 560 104" role="group" aria-label={T.threeDays} data-plan-week>
      <path d={`M${x(0)} 56 H${x(6)}`} stroke="#c9d2f2" strokeWidth="8" strokeLinecap="round" />
      {days.map((d, i) => {
        const on = d.planned;
        const tick = d.today && d.done;
        const label = d.today ? T.todayShort : T.weekLetters[d.weekday - 1];
        return (
          <g
            key={d.date}
            className={`pl-d${picked === d.weekday ? ' pl-picked' : ''}`}
            role="button"
            tabIndex={0}
            aria-pressed={picked === d.weekday}
            aria-label={`${label}${on ? ' · séance' : ''}`}
            onClick={() => onTap?.(d.weekday)}
            onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onTap?.(d.weekday))}
            data-plan-day={d.weekday}
            data-plan-day-planned={on ? '1' : '0'}
          >
            <circle cx={x(i)} cy="56" r="34" fill="transparent" />
            <circle
              className="pl-dot"
              cx={x(i)}
              cy="56"
              r={on ? 21 : 9}
              fill={tick ? '#2fbf71' : on ? '#ffd25e' : '#fff'}
              stroke={picked === d.weekday ? BLUE : on ? INK : '#aebbe8'}
              strokeWidth={on ? 3.5 : 3}
            />
            {on && (
              <text x={x(i)} y="62" fontSize="16" style={tick ? { fill: '#fff' } : undefined}>
                {tick ? '✔' : order.indexOf(d.weekday) + 1}
              </text>
            )}
            <text x={x(i)} y="20" fontSize="15" style={{ fill: d.today ? '#2a50c8' : on ? INK : '#5c6689' }}>
              {label}
            </text>
            {d.test && (
              <path
                d={`M${x(i) - 2} 102 v-18 h20 l-6 6 l6 6 h-20`}
                fill="#f5b638"
                stroke={INK}
                strokeWidth="2.5"
                strokeLinejoin="round"
                data-plan-flag
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}

/** « PROCHAINS DÉPARTS »: one flipping line per session of the week. */
export function Departures({ sessions, today, test }) {
  return sessions.map((s, k) => {
    const d = departure(s, today, test);
    return (
      <div
        key={s.date}
        className={`pl-dep${d.tone ? ` pl-${d.tone}` : ''}`}
        style={{ '--d': 200 + k * 140 }}
        data-plan-dep={d.tone || 'planned'}
      >
        <b>{d.day}</b>
        <span title={s.unit?.title}>{s.unit?.title}</span>
        <em>{d.chip}</em>
      </div>
    );
  });
}

/** « Cette semaine » on « Aujourd'hui »: the three sessions as pills. */
export function WeekPills({ sessions, today, test, style, ...rest }) {
  return (
    <div className="pl-strip pl-weekrow hb-pop" style={style} data-plan-weekrow {...rest}>
      <b>{T.thisWeek}</b>
      {sessions.map((s) => {
        const d = departure(s, today, test);
        return (
          <span key={s.date} className={`pl-pill${d.tone ? ` pl-${d.tone}` : ''}`} data-plan-pill={d.tone || 'planned'}>
            <span className="pl-pt">
              {d.day}
              <em>{d.chip}</em>
            </span>
            <span className="pl-pn" title={s.unit?.title}>
              {s.unit?.title}
            </span>
          </span>
        );
      })}
    </div>
  );
}

const PERIOD_FILL = { catch_up: '#ffe7a8', follow: '#cfdafc', revise: '#c4eed5' };

/** « D'ici le brevet »: the months to the exam, the three periods, « Tu es ici », the flag. */
export function BrevetStrip({ periods, today, exam }) {
  const W = 940;
  const X0 = 190;
  const lay = brevetStrip(periods, today, exam, W);
  if (!lay) return null;
  return (
    <div className="pl-strip hb-pop" style={{ '--d': 350 }} data-plan-brevet>
      <svg viewBox="0 0 1250 90" aria-label={T.toBrevet}>
        <text x="0" y="22" fontSize="17" fill={INK}>
          {T.toBrevet}
        </text>
        {lay.months.map((m) => (
          <text key={m.label + m.x} x={X0 + m.x} y="22" textAnchor="middle" fontSize="14.5" fill="#5c6689">
            {m.label}
          </text>
        ))}
        {lay.bars.map((b) => (
          <g key={b.key}>
            <rect
              x={X0 + b.x + 3}
              y="34"
              width={Math.max(4, b.w - 6)}
              height="22"
              rx="11"
              fill={PERIOD_FILL[b.key] ?? '#e6ebff'}
            />
            {b.w > 120 && (
              <text x={X0 + b.x + b.w / 2} y="80" textAnchor="middle" fontSize="15" fill={INK}>
                {b.label}
              </text>
            )}
          </g>
        ))}
        <g transform={`translate(${X0 + 10} 45)`}>
          <circle r="13" fill="#fff" stroke={BLUE} strokeWidth="3.5" />
          <circle r="5" fill={BLUE} />
        </g>
        <text x={X0 - 22} y="50" textAnchor="end" fontSize="14.5" fill="#2a50c8">
          {T.youAreHere}
        </text>
        <g transform={`translate(${X0 + W + 14} 45)`}>
          <path d="M0 12 v-40" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <path
            d="M2 -28 h74 l-10 11 l10 11 h-74z"
            fill="#ffd25e"
            stroke={INK}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <text x="36" y="-12" textAnchor="middle" fontSize="13" fill={INK}>
            {T.brevet}
          </text>
        </g>
        <text x="1250" y="80" textAnchor="end" fontSize="15" fill={INK}>
          {T.weeks(lay.weeks)}
        </text>
      </svg>
    </div>
  );
}

/** A result of a question: réussi / à revoir / pas sûr — never red. */
export function ResultChip({ result }) {
  const c = resultChip(result);
  return (
    <span className={`pl-res pl-${c.tone}`} data-plan-result={c.tone}>
      {c.label}
    </span>
  );
}
