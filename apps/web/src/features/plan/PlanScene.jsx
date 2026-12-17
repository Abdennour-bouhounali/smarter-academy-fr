/**
 * « TON PLAN » IN THE PORT (founder, 2026-12-17): what is drawn — the quay with the crates of today's session under the
 * crane, the lighthouse of the brevet, Zéro's boat, and his week as buoys from Monday to Sunday. Only drawing: the words
 * come from `planModel`, the facts from the server's payload, the taps go back through the page's handlers.
 */
import { Draw, Scene } from '../hub/PortStage';
import { cloud } from '../hub/portArt';
import { bigCompass, brevetLight, crane, crate, crateLayout, dayBuoy, dayX, doneStack, planBoat, planHarbour } from './planArt';
import { brevetStrip, dayHolds, stepLabel, stepName, weekLine } from './planModel';
import { T } from './text';

/** A thing of the scene he can press, with the mouse or the keyboard. */
const button = (press) => ({
  role: 'button',
  tabIndex: 0,
  onClick: press,
  onKeyDown: (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    press();
  },
});

/** The crates of the session: while it runs, the loaded ones are ticked and the crane holds the current one. */
function Cargo({ steps, current = null }) {
  const spots = crateLayout(steps.length);
  const running = current !== null;
  const at = running ? Math.min(current, steps.length - 1) : 0;
  return (
    <>
      <Draw html={crane(spots[at].x + spots[at].w / 2, spots[at].y)} aria-hidden="true" />
      <g role="list" aria-label={T.steps} data-plan-stations={running ? '' : undefined}>
        {steps.map((step, k) => {
          const state = !running ? '' : k < current ? 'past' : k === current ? 'current' : 'next';
          const handles = running
            ? { 'data-plan-station': k, 'data-plan-station-state': state }
            : { 'data-plan-step': step.kind };
          const minutes = T.min(step.minutes ?? 0);
          return (
            <g key={k} role="listitem" aria-label={`${stepLabel(step)}, ${minutes}`} {...handles}>
              <title>{stepLabel(step)}</title>
              <Draw html={crate({ ...spots[k], k, kind: step.kind, name: stepName(step), minutes, state })} aria-hidden="true" />
            </g>
          );
        })}
      </g>
    </>
  );
}

/** His week: a tap on a buoy says what the day holds, then a tap on a free day moves the session there. */
function Week({ plan, picked, fresh, onTap }) {
  return (
    <g role="group" aria-label={T.weekOf} data-plan-week className={fresh ? 'pt-fresh' : undefined}>
      <path d={`M${dayX(0)} 646H${dayX(6)}`} fill="none" stroke="#fff" strokeWidth="4" strokeDasharray="2 12" />
      {weekLine(plan).map((day, k) => (
        <g
          key={day.weekday}
          className={`pt-hot pt-day-buoy${day.today ? ' pt-is-today' : ''}`}
          aria-pressed={picked === day.weekday}
          aria-label={`${dayHolds(day, plan.today)}${day.test ? ` ${T.flag}.` : ''}`}
          {...button(() => onTap(day.weekday))}
          data-plan-day={day.weekday}
          data-plan-day-planned={day.planned ? '1' : '0'}
        >
          <rect x={dayX(k) - 62} y="540" width="124" height="166" rx="20" fill="transparent" stroke="none" />
          <Draw
            html={dayBuoy({
              k,
              name: day.today ? T.todayKick : day.name,
              tone: day.tone,
              picked: picked === day.weekday,
              lit: picked !== null && !day.planned,
              test: day.test ? T.flag : null,
            })}
          />
        </g>
      ))}
    </g>
  );
}

/**
 * @param {string} view   what the page says: `notReady`, `session` (it runs), `session-ready`, `done`, `missed`, `rest`,
 *   or null while the plan has not arrived
 * @param {object[]} steps the session's steps, `current` the one he is at
 */
export default function PlanScene({ plan, view, steps, current, hat, picked, fresh, onTap, onBrevet }) {
  const running = view === 'session';
  const cargo = steps.length > 0 && view !== 'done' && view !== 'notReady';
  const exam = plan?.exam && plan.ready !== false ? brevetStrip([], plan.today, plan.exam, 1) : null;
  return (
    <Scene>
      <Draw html={cloud(590, 190, 0.55) + (cargo ? '' : cloud(960, 170, 0.8)) + planHarbour()} aria-hidden="true" />
      {cargo && <Cargo steps={steps} current={running ? current : null} />}
      {view === 'notReady' && <Draw html={bigCompass()} aria-hidden="true" />}
      {view === 'done' && (
        <g className={fresh ? 'pt-fresh' : undefined} aria-hidden="true">
          <Draw className="pt-is-today" html={doneStack()} />
        </g>
      )}
      {!cargo && (view === 'missed' || view === 'rest') && <Draw html={crane(820, 250)} aria-hidden="true" />}
      {exam && (
        <g className="pt-hot" aria-label={`${T.toBrevet}. ${T.weeks(exam.weeks)}`} {...button(onBrevet)} data-plan-brevet-door>
          <Draw html={brevetLight(T.brevet, T.weeks(exam.weeks))} aria-hidden="true" />
        </g>
      )}
      {running ? (
        <Draw html={planBoat(hat, 629, 652, 1.6, current)} aria-hidden="true" />
      ) : (
        <Draw html={planBoat(hat, 122, 648, 1.3, 0, view === 'done' ? 'cheer' : 'hello')} aria-hidden="true" />
      )}
      {plan && plan.ready !== false && !running && <Week plan={plan} picked={picked} fresh={fresh} onTap={onTap} />}
    </Scene>
  );
}
