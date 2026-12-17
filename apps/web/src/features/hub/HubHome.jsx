/**
 * THE STUDENT'S HOME: ZÉRO'S BOAT WAITS AT THE QUAY (founder, 2026-12-17: « Today: A », with « the universal scene ») —
 * one obvious thing to do on the left, in words; on the right the house of his lesson, its windows lit as far as he went,
 * a lamp on the quay per step of the lesson; Zéro in his boat. With a plan (« Ma boussole ») the words are the plan's
 * (HomeBoard) and his sessions of the week are buoys on the water. The page invents nothing: the lesson comes from
 * `getResumeLesson` (StudentHome), the states from `useLessonState`, the week from `GET /plan`.
 */
import { useContext, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { courseLevels, getUnitOfLesson } from '@smarter-academy/core';
import MathLabel from '../../lessons/common/components/MathLabel';
import { worldPath } from '../../lessons/lessonEntry';
import { lessonPackFlags } from '../../lessons/registry';
import HubWelcome from './HubWelcome';
import PortStage, { Draw, Icon, Scene } from './PortStage';
import { HOME_HOUSE, boat, buoy, cloud, harbour, headSize, house, lamps } from './portArt';
import { lessonsOfUnit, stepLine, unitsOfGrade } from './hubData';
import { useHat } from './useHat';
import { useLaunch } from './useLaunch';
import { useLessonState } from './useLessonState';
import { useStoryName } from './useStoryName';
import { sayToday } from '../../sound/hubVoice';
import { fx } from '../../sound/service';
import { AuthContext } from '../../context/AuthContext';
import { featureState } from '../access/featureAccess';
import { useFeatureAccess } from '../../hooks/useFeatureAccess';
import { usePlan } from '../plan/usePlan';
import { departure, homeState, isTestEve, sessionsLine } from '../plan/planModel';
import { T as P } from '../plan/text';
import HomeBoard from '../plan/HomeBoard';

const s = (n) => (n > 1 ? 's' : '');
const T = {
  hello: 'Salut !',
  current: 'Ta leçon en cours',
  next: 'Ta prochaine leçon',
  resume: 'Continuer',
  start: 'Commencer',
  another: 'Choisir une autre leçon',
  map: 'Voir toutes tes leçons',
  done: (n) => (n > 0 ? `${n} leçon${s(n)} finie${s(n)}` : 'Ton voyage commence'),
  zeroBack: 'On reprend où on en était ?',
  zeroNew: 'Une leçon t’attend. Tu viens ?',
  zeroNone: 'Les leçons de ta classe arrivent bientôt.',
  none: 'Aucune leçon à jouer pour l’instant',
  week: 'Cette semaine',
  soon: 'Bientôt',
};

export default function HubHome({ gradeId, resume, mapTo, refresh = 0, planOn = false }) {
  const stateOf = useLessonState();
  // « Ton plan » first (owner, 2026-12-13) when « Ma boussole » is on: a failed or absent plan leaves the lesson first
  const { token } = useContext(AuthContext);
  const { plan, setPlan, status } = usePlan(token, planOn);
  const board = status === 'ready' && plan?.enabled !== false;
  const waiting = status === 'loading';
  // Administration › Accès : « Contrôle demain » fermé n'a pas de porte
  const eveOpen = featureState(useFeatureAccess().summary, 'test_eve').enabled;
  const { launching, launch } = useLaunch();
  const [hat] = useHat();
  const lesson = resume?.course ?? null;
  const story = useStoryName(lesson?.id ?? null);

  const finished = useMemo(() => {
    const grade = courseLevels.flatMap((level) => level.grades).find((g) => g.id === gradeId);
    return unitsOfGrade(grade)
      .flatMap((unit) => lessonsOfUnit(unit))
      .filter((item) => stateOf(item).kind === 'done').length;
    // `refresh`: the progress is read from storage; StudentHome bumps it when the server's rows are merged
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeId, stateOf, refresh]);

  const state = lesson ? stateOf(lesson) : null;
  const started = Boolean(state && (state.kind === 'now' || state.kind === 'done'));
  const place = lesson ? lessonsOfUnit(getUnitOfLesson(lesson.id)).findIndex((item) => item.id === lesson.id) : 0;
  const hasWorld = Boolean(lesson && lessonPackFlags(lesson.id).world);
  // a lesson with a world is launched straight into it; any other opens where « Continuer » always sent it
  const to = lesson ? (hasWorld ? worldPath(lesson.path) : resume.resumePath) : mapTo;
  const line = state ? stepLine(started ? state.done : 0, state.total) : '';
  // the launch card, and the loading screen after it, say the story's name: it is the first thing the lesson shows
  const title = story ?? lesson?.title ?? '';
  const go = (event) => {
    fx('press');
    if (hasWorld) launch(event, to, lesson.id, title);
  };

  // Zéro says what the screen says (founder, 2026-12-10: « Aujourd'hui » speaks by default) — never the student's name
  const lessonId = lesson?.id ?? null;
  // on the board's days: « Salut ! » alone (founder, 2026-12-15)
  useEffect(
    () => (waiting ? undefined : sayToday(board ? { board } : { lessonId, started })),
    [lessonId, started, board, waiting],
  );

  const sessions = board && homeState(plan) !== 'notReady' ? (plan.week?.sessions ?? []) : [];
  const building = useMemo(
    () =>
      house({
        k: place,
        number: place + 1,
        title: lesson?.title ?? T.soon,
        kind: !lesson ? 'soon' : state.kind === 'done' ? 'done' : 'now',
        percent: state?.percent ?? 0,
        ...HOME_HOUSE,
      }),
    [place, lesson, state?.kind, state?.percent],
  );
  const hello = <p className="pt-hello">{T.hello}</p>;

  return (
    <PortStage
      screen="accueil"
      iris={[HOME_HOUSE.x + HOME_HOUSE.w / 2, 530]}
      launching={launching}
      card={lesson ? { title, line } : null}
      data-student-home
      data-home-plan={waiting ? 'loading' : board ? 'board' : undefined}
    >
      <Scene>
        <Draw html={cloud(660, 120, 0.8) + cloud(1160, 190, 0.6) + harbour(660, sessions.length > 0 ? 520 : undefined)} aria-hidden="true" />
        {lesson ? (
          <Link to={to} onClick={go} className="pt-hot" tabIndex={-1} aria-hidden="true">
            <Draw html={building} />
          </Link>
        ) : (
          <Draw html={building} aria-hidden="true" />
        )}
        {lesson && <Draw html={lamps(state.total, started ? state.done : 0)} role="img" aria-label={line} />}
        <g className="pt-boat" style={{ transform: `translate(${launching ? HOME_HOUSE.x + HOME_HOUSE.w / 2 : 578}px, 652px)` }} aria-hidden="true">
          <Draw className="pt-bob" html={boat(hat)} />
        </g>
        {sessions.length > 0 && (
          <Link to="/espace/plan" className="pt-hot" aria-label={`${T.week}, ${sessionsLine(plan.week.done ?? 0, plan.week.total ?? sessions.length)}`} data-home-where>
            <text className="pt-v pt-week" x="46" y="580">
              {T.week} : {sessionsLine(plan.week.done ?? 0, plan.week.total ?? sessions.length)}
            </text>
            {sessions.slice(0, 5).map((item, k) => {
              const d = departure(item, plan.today, plan.test);
              const tone = item.state === 'done' || item.state === 'missed' ? item.state : item.date === plan.today ? 'today' : 'planned';
              return <Draw key={item.date} data-home-session={tone} html={buoy(88 + k * (sessions.length > 3 ? 92 : 124), 648, d.day, tone)} />;
            })}
          </Link>
        )}
      </Scene>

      {board ? (
        <HomeBoard
          plan={plan}
          setPlan={setPlan}
          token={token}
          lesson={lesson ? { to, go, title, line, started } : null}
          mapTo={mapTo}
          mapLabel={T.map}
          hello={hello}
        />
      ) : waiting ? (
        <section className="pt-words">{hello}</section>
      ) : (
        <section className="pt-words" data-home-today>
          {hello}
          {lesson ? (
            <>
              <p className="pt-tag">
                {started ? T.current : T.next}
                {line && ` · ${line}`}
              </p>
              <h1 style={{ fontSize: headSize(lesson.title) }}>
                <MathLabel>{lesson.title}</MathLabel>
              </h1>
              <p>{started ? T.zeroBack : T.zeroNew}</p>
              <div className="pt-row" data-home-hero>
                <Link className="pt-go" to={to} onClick={go} data-home-lesson={lesson.id}>
                  <Icon id="play" />
                  {started ? T.resume : T.start}
                </Link>
                <Link className="pt-link" to={mapTo} data-home-map>
                  {T.another}
                </Link>
              </div>
            </>
          ) : (
            <div data-home-empty>
              <h1>{T.none}</h1>
              <p>{T.zeroNone}</p>
              <div className="pt-row">
                <Link className="pt-go" to={mapTo} data-home-map>
                  {T.map}
                </Link>
              </div>
            </div>
          )}
          <p className="pt-count" data-home-where>
            {T.done(finished)}
          </p>
        </section>
      )}
      {board && eveOpen && !(homeState(plan) === 'session' && isTestEve(plan)) && (
        // « Contrôle demain ? 15 minutes. » — small, away from the ONE big key
        <Link className="pt-knob pt-eve" to="/espace/controle" onClick={() => fx('press')} data-home-eve>
          {P.eve.homeCard} <em>{P.eve.homeCardLine.replace(/\s*›/, '')}</em>
        </Link>
      )}
      <HubWelcome />
    </PortStage>
  );
}
