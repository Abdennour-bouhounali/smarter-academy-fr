/**
 * « ESPACE BREVET » — ITS ENTRY (owner, 2026-12-09: a redesign of the door and of what is inside, beside the nav bar,
 * the whole screen only on his click; STUDENT_HUB.md §1quater). The five levels of the lesson's brevets blancs are a
 * STAIRCASE Zéro climbs: one step per level, its sheet standing on it (time, points, stars, best mark), Zéro on the step
 * he must sit next, the diploma at the top. Only the look is new: what is open, what a sitting is and what it changes
 * are the kit's (`kit/journey.js`, `kit/bankSitting.js`, `kit/ExamSitting.jsx`) — a step opens `game.openSitting(n)`.
 */
import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Maximize2, Minimize2 } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext';
import Countdown from '../brevet/Countdown';
import { useExamDate } from '../brevet/useExamDate';
import { featureState } from '../access/featureAccess';
import { useFeatureAccess } from '../../hooks/useFeatureAccess';
import MathLabel from '../../lessons/common/components/MathLabel';
import { examLevelOpen } from '../../lessons/common/gameworld/kit/journey';
import { useLesson } from '../../lessons/common/gameworld/kit/LessonContext';
import { TX } from '../../lessons/common/gameworld/kit/text';
import HubStage, { Art, Scene } from './HubStage';
import { skyScene, zFace, zStand } from './doorArt';
import './hubDoors.css';

const NB = ' ';
const T = {
  title: 'Espace brevet',
  back: 'La leçon',
  game: 'Espace jeu',
  full: 'Plein écran',
  leave: 'Quitter le plein écran',
  go: (n) => `Commencer le palier${NB}${n}`,
  again: (n) => `Refaire le palier${NB}${n}`,
  locked: 'Fermé',
  done: 'Tout l’escalier est gravi. Tu peux refaire un palier pour battre ta note.',
  first: 'Un palier, c’est un brevet blanc sur papier. Commence par le premier.',
  next: (n) => `Le palier${NB}${n} t’attend.`,
  top: 'Brevet',
  mock: 'Faire un brevet blanc',
};
const fmt = (n) => String(n).replace('.', ',');

// the staircase on the stage: five steps of 196 px from x = 330, each 66 px higher than the one before
const STEP_W = 196;
const STEP_X = 330;
const STEP_RISE = 66;
const GROUND = 668;
const stepTop = (i) => 590 - i * STEP_RISE;
const stepLeft = (i) => STEP_X + i * STEP_W;

const LOCK =
  '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="4" y="10" width="16" height="11" rx="3" fill="#dde5fb" stroke="#3b6cf6" stroke-width="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#3b6cf6" stroke-width="2.5" stroke-linecap="round"/></svg>';

export default function HubBrevet({ s, game, config, frame }) {
  const { journey, sittings, ladder } = useLesson();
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
  // where Zéro stands: the step to sit next, the top once all are passed
  const zAt = next === null ? levels.length : Math.max(0, levels.findIndex((L) => L.n === next));
  const say = next === null ? T.done : started ? T.next(next) : T.first;
  const focus = next !== null && (exam.weak?.[next] ?? []).length > 0;
  const full = Boolean(frame?.full);

  return (
    <HubStage screen="brevet" data-brevet-stairs data-di-ladder="open">
      <Scene html={skyScene(GROUND)} />
      <div className="hb-hud">
        <button type="button" className="hb-btn" onClick={() => game.closeMap()} data-di-map-close data-brevet-home>
          ‹ {T.back}
        </button>
        <h1 className="hb-toon hb-br-title">{T.title}</h1>
        <span className="hb-chip hb-br-lesson">
          <MathLabel>{config.title}</MathLabel>
        </span>
        <span className="hb-sp" />
        {ladder.nodes.length > 0 && (
          <button type="button" className="hb-btn" onClick={() => game.openMap(null, 'game')} data-di-space="game">
            {T.game}
          </button>
        )}
        {frame && (
          <button
            type="button"
            className="hb-btn hb-sq"
            aria-pressed={full}
            aria-label={full ? T.leave : T.full}
            title={full ? T.leave : T.full}
            onClick={frame.toggleFull}
            data-game-full-toggle
          >
            {full ? <Minimize2 aria-hidden="true" /> : <Maximize2 aria-hidden="true" />}
          </button>
        )}
      </div>

      {/* what Zéro says, and the one key that matters */}
      <div className="hb-br-side">
        <div className="hb-br-say">
          <Art className="hb-br-face" html={zFace()} />
          <p className="hb-bub" data-brevet-say>
            {say}
          </p>
        </div>
        <p className="hb-br-rule">{TX.spaces.passAt}</p>
        {focus && <p className="hb-br-rule hb-br-focus">{TX.spaces.focus}</p>}
        {next !== null && (
          <button type="button" className="hb-btn hb-y hb-br-go" onClick={() => game.openSitting(next)} data-brevet-go={next}>
            <i className="hb-tri" aria-hidden="true" /> {T.go(next)}
          </button>
        )}
        {third && (
          <Countdown exam={examDate} className="hb-br-count">
            {mockOpen && (
              <Link to="/espace/brevet-blanc" className="hb-btn bb-count-door" data-brevet-mock-door>
                {T.mock}
              </Link>
            )}
          </Countdown>
        )}
      </div>

      {/* the staircase */}
      <ol className="hb-br-stairs">
        {levels.map((L, i) => {
          // a level of the bank with nothing to mark cannot be sat: shown, never opened (bankSitting.js › available)
          const none = sittings.ready() && !sittings.available(L.n);
          const can = examLevelOpen(exam, L.n) && !none;
          const best = exam.best?.[L.n];
          const stars = best?.stars ?? 0;
          const points = sittings.levelPoints(L);
          return (
            <li
              key={L.n}
              className={`hb-br-step${can ? '' : ' hb-locked'}${next === L.n && !none ? ' hb-next' : ''}${best ? ' hb-passed' : ''}`}
              style={{ left: stepLeft(i), top: stepTop(i), height: GROUND - stepTop(i), '--i': i }}
            >
              <button
                type="button"
                className="hb-br-sheet"
                disabled={!can}
                onClick={() => game.openSitting(L.n)}
                title={can ? undefined : none ? TX.spaces.noSheet : TX.spaces.lockedLevel}
                data-di-exam-level={L.n}
                data-di-exam-empty={none ? '' : undefined}
              >
                <b className="hb-br-n">{can ? L.n : <Art html={LOCK} />}</b>
                <strong>{L.title}</strong>
                {points ? (
                  <small>
                    {TX.spaces.minutes(sittings.levelMinutes(L))} · {TX.spaces.points(points)}
                  </small>
                ) : null}
                <span className="hb-br-stars" aria-label={`${stars} sur 3`}>
                  {[1, 2, 3].map((k) => (
                    <i key={k} className={k <= stars ? 'hb-on' : ''} aria-hidden="true">
                      ★
                    </i>
                  ))}
                </span>
                {best ? (
                  <em dir="ltr">
                    {fmt(best.mark)}
                    {' / '}
                    {fmt(best.total)}
                  </em>
                ) : none ? (
                  <em className="hb-br-none">{TX.spaces.noSheet}</em>
                ) : (
                  <em className="hb-br-none">{can ? ' ' : T.locked}</em>
                )}
              </button>
              <span className="hb-br-block" aria-hidden="true" />
            </li>
          );
        })}
      </ol>
      {/* the top: the diploma he climbs to */}
      <div
        className={`hb-br-top${next === null ? ' hb-won' : ''}`}
        style={{ left: stepLeft(levels.length) - 34, top: stepTop(levels.length - 1) - 196 }}
        aria-hidden="true"
      >
        <b>{T.top}</b>
      </div>
      <div
        className="hb-br-z"
        style={{ left: stepLeft(Math.min(zAt, levels.length - 1)) + 130, top: stepTop(Math.min(zAt, levels.length - 1)) - 104 }}
        aria-hidden="true"
      >
        <Art html={zStand(next === null ? 'hb-cheer' : 'hb-zw')} />
      </div>
    </HubStage>
  );
}
