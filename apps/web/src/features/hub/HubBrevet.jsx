/**
 * « ESPACE BREVET » — ITS ENTRY (owner, 2026-12-09; STUDENT_HUB.md §1quater), drawn since 2026-12-17 as the staircase of
 * the quay (« Le port »). The five levels of the lesson's brevets blancs are five steps toward the flag: one sheet per
 * step (time, points, stars, best mark), Zéro on the step he must sit next, a step not open yet paler under its lock. On
 * the quay the calendar counts down to the brevet, and a boat carries the paper of the brevet blanc across chapters.
 * Only the look is here: what is open, what a sitting is and what it changes are the kit's (`kit/journey.js`,
 * `kit/bankSitting.js`, `kit/ExamSitting.jsx`) — a step opens `game.openSitting(n)`. Drawings: `brevetArt.js`.
 */
import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Maximize2, Minimize2 } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import Countdown from '../brevet/Countdown';
import { useExamDate } from '../brevet/useExamDate';
import { featureState } from '../access/featureAccess';
import { useFeatureAccess } from '../../hooks/useFeatureAccess';
import MathLabel from '../../lessons/common/components/MathLabel';
import { examLevelOpen } from '../../lessons/common/gameworld/kit/journey';
import { useLesson } from '../../lessons/common/gameworld/kit/LessonContext';
import { TX } from '../../lessons/common/gameworld/kit/text';
import PortStage, { Draw, Icon, Scene, ZeroArt } from './PortStage';
import { cloud, harbour } from './portArt';
import { flagArt, paperBoat, stairs, stairsArt } from './brevetArt';
import { useHat } from './useHat';
import './portKit.css';
import './portBrevet.css';

const NB = ' ';
const T = {
  title: 'Espace brevet',
  game: 'Espace jeu',
  full: 'Plein écran',
  leave: 'Quitter le plein écran',
  go: (n) => `Commencer le palier${NB}${n}`,
  locked: 'Fermé',
  done: 'Tout l’escalier est gravi. Tu peux refaire un palier pour battre ta note.',
  first: 'Un palier, c’est un brevet blanc sur papier. Commence par le premier.',
  next: (n) => `Le palier${NB}${n} t’attend.`,
  top: 'Brevet',
  mock: 'Faire un brevet blanc',
};
const fmt = (n) => String(n).replace('.', ',');

export default function HubBrevet({ s, game, config, frame }) {
  const { journey, sittings, ladder } = useLesson();
  const [hat] = useHat();
  // the countdown to the brevet (its date is the server's) and the door to the brevet blanc across chapters — 3e only
  const { user } = useContext(AuthContext) ?? {};
  const third = (user?.grade ?? user?.level) === '3e';
  const examDate = useExamDate();
  const mockOpen = featureState(useFeatureAccess().summary, 'brevet_blanc').enabled;
  // the sheets are the lesson's bank: a level's minutes and points are known once it is loaded
  const [, setLoaded] = useState(sittings.ready());
  useEffect(() => {
    let live = true;
    if (!sittings.ready())
      sittings.prepare().then(
        () => live && setLoaded(true),
        () => {},
      );
    return () => {
      live = false;
    };
  }, [sittings]);

  const exam = s.exam;
  const levels = sittings.levels;
  const next = journey.nextExamLevel(exam);
  const started = Object.keys(exam.best ?? {}).length > 0;
  // where Zéro stands: the step to sit next, the last one once all are passed
  const zAt = next === null ? levels.length - 1 : Math.max(0, levels.findIndex((L) => L.n === next));
  const say = next === null ? T.done : started ? T.next(next) : T.first;
  const focus = next !== null && (exam.weak?.[next] ?? []).length > 0;
  const full = Boolean(frame?.full);

  const steps = stairs(levels.length, zAt);
  const facts = levels.map((L) => {
    // a level of the bank with nothing to mark cannot be sat: shown, never opened (bankSitting.js › available)
    const none = sittings.ready() && !sittings.available(L.n);
    const can = examLevelOpen(exam, L.n) && !none;
    const best = exam.best?.[L.n];
    return { none, can, best, state: best ? 'passed' : !can ? 'locked' : next === L.n ? 'next' : 'open' };
  });
  const top = steps.at(-1);

  return (
    <PortStage screen="brevet" data-brevet-stairs data-di-ladder="open">
      <Scene aria-hidden="true">
        <Draw
          html={
            cloud(560, 96, 0.55) +
            harbour() +
            flagArt(top.x + top.w - 4, top.y, T.top, next === null) +
            stairsArt(
              steps,
              facts.map((f) => f.state),
            )
          }
        />
      </Scene>
      <header className="pt-head">
        <button
          type="button"
          className="pt-link pt-back"
          onClick={() => game.closeMap()}
          data-di-map-close
          data-brevet-home
        >
          <MathLabel>{config.title}</MathLabel>
        </button>
        <h1>{T.title}</h1>
        <div className="pt-right">
          {ladder.nodes.length > 0 && (
            <button type="button" className="pt-knob" onClick={() => game.openMap(null, 'game')} data-di-space="game">
              {T.game}
            </button>
          )}
          {frame && (
            <button
              type="button"
              className="pt-round pt-tool"
              aria-pressed={full}
              aria-label={full ? T.leave : T.full}
              title={full ? T.leave : T.full}
              onClick={frame.toggleFull}
              data-game-full-toggle
            >
              {full ? <Minimize2 size={22} aria-hidden="true" /> : <Maximize2 size={22} aria-hidden="true" />}
            </button>
          )}
        </div>
      </header>

      {/* what there is to do, and the one key that matters */}
      <div className="pt-br-side">
        <p className="pt-br-say" data-brevet-say>
          {say}
        </p>
        {next !== null && (
          <button type="button" className="pt-go" onClick={() => game.openSitting(next)} data-brevet-go={next}>
            <Icon id="play" /> {T.go(next)}
          </button>
        )}
        {next !== null && <p>{TX.spaces.passAt}</p>}
        {focus && <p className="pt-br-focus">{TX.spaces.focus}</p>}
      </div>

      <ol className="pt-br-stairs">
        {levels.map((L, i) => {
          const { none, can, best, state } = facts[i];
          const stars = best?.stars ?? 0;
          const points = sittings.levelPoints(L);
          return (
            <li key={L.n} className={`pt-is-${state}`} style={{ left: steps[i].x, top: steps[i].y }}>
              <button
                type="button"
                className="pt-card pt-br-sheet"
                disabled={!can}
                onClick={() => game.openSitting(L.n)}
                title={can ? undefined : none ? TX.spaces.noSheet : TX.spaces.lockedLevel}
                data-di-exam-level={L.n}
                data-di-exam-empty={none ? '' : undefined}
              >
                <b className="pt-br-n">{can ? L.n : <Lock size={18} strokeWidth={2.8} aria-hidden="true" />}</b>
                <strong>{L.title}</strong>
                {points ? (
                  <small>
                    {TX.spaces.minutes(sittings.levelMinutes(L))}
                    <br />
                    {TX.spaces.points(points)}
                  </small>
                ) : null}
                {can ? (
                  <span className="pt-br-stars" role="img" aria-label={`${stars} sur 3`}>
                    {[1, 2, 3].map((k) => (
                      <svg key={k} viewBox="0 0 24 24" className={k <= stars ? 'pt-lit' : ''} aria-hidden="true">
                        <path d="M12 2.8 14.9 8.9 21.5 9.8 16.7 14.4 17.9 21 12 17.8 6.1 21 7.3 14.4 2.5 9.8 9.1 8.9Z" />
                      </svg>
                    ))}
                  </span>
                ) : null}
                {best ? (
                  <em dir="ltr">
                    {fmt(best.mark)}
                    {' / '}
                    {fmt(best.total)}
                  </em>
                ) : can ? null : (
                  <em>{none ? TX.spaces.noSheet : T.locked}</em>
                )}
              </button>
            </li>
          );
        })}
      </ol>
      <ZeroArt
        pose={next === null ? 'cheer' : 'hello'}
        hat={hat}
        className="pt-br-z"
        style={{ left: steps[zAt].x + 148, top: steps[zAt].y - 92 }}
      />

      {third && <Countdown exam={examDate} className="pt-br-count" />}
      {third && mockOpen && (
        <Link to="/espace/brevet-blanc" className="pt-br-boat" data-brevet-mock-door>
          <svg viewBox="0 0 132 112" aria-hidden="true" dangerouslySetInnerHTML={{ __html: paperBoat() }} />
          <span className="pt-card">{T.mock}</span>
        </Link>
      )}
    </PortStage>
  );
}
