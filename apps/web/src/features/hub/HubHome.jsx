/**
 * THE STUDENT'S HOME (the hub's first screen; owner, 2026-12-09) — one obvious thing to do: « Continuer ». The lesson he
 * is in is a poster of its street, Zéro arrives on his bike, the trail below says where he comes from and what is next,
 * and the map of his class is one tap away. Since 2026-12-10 the student has no way to the plain home (owner: « the student do not need the old style anymore »).
 * The page invents nothing: the lesson comes from `getResumeLesson` (StudentHome), the states from `useLessonState`.
 */
import { useContext, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { courseLevels, getUnitOfLesson } from '@smarter-academy/core';
import MathLabel from '../../lessons/common/components/MathLabel';
import { worldPath } from '../../lessons/lessonEntry';
import { lessonPackFlags } from '../../lessons/registry';
import HubStage, { Art, LaunchCard, Scene, Zero } from './HubStage';
import HubWelcome from './HubWelcome';
import { homeBands, homeScene, ico, lessonPoster, pip } from './hubArt';
import { lessonIcon, lessonsOfUnit, stepLine, titleSize, unitsOfGrade } from './hubData';
import { useLaunch } from './useLaunch';
import { useLessonState } from './useLessonState';
import { useStoryName } from './useStoryName';
import { sayToday } from '../../sound/hubVoice';
import { AuthContext } from '../../context/AuthContext';
import { usePlan } from '../plan/usePlan';
import HomeBoard from '../plan/HomeBoard';

const T = {
  hello: (name) => (name ? `Salut ${name} !` : 'Salut !'),
  current: 'Ta leçon en cours',
  next: 'Ta prochaine leçon',
  resume: 'Continuer',
  start: 'Commencer',
  map: (grade) => `La carte de ${grade}`,
  done: (n) => (n > 0 ? `${n} leçon${n > 1 ? 's' : ''} finie${n > 1 ? 's' : ''}` : 'Ton voyage commence'),
  doing: (n) => (n > 0 ? `${n} leçon${n > 1 ? 's' : ''} en cours` : ''),
  zeroBack: 'On reprend où on en était ?',
  zeroNew: 'Une leçon t’attend. Tu viens ?',
  zeroNone: 'Les leçons de ta classe arrivent bientôt.',
  none: 'Aucune leçon à jouer pour l’instant',
  noneHint: 'Regarde la carte : tu y verras ce qui arrive.',
};

export default function HubHome({ name, gradeId, gradeLabel, classLine, resume, mapTo, refresh = 0, planOn = false }) {
  const stateOf = useLessonState();
  // « Ton plan » first (owner, 2026-12-13; mockup boussole-jeu.html, tab 8) when « Ma boussole » is on: a failed or
  // absent plan leaves this home exactly as it was
  const { token: authToken } = useContext(AuthContext);
  const { plan, setPlan, status: planStatus } = usePlan(authToken, planOn);
  const board = planStatus === 'ready' && plan?.enabled !== false;
  const waiting = planStatus === 'loading';
  const { launching, launch } = useLaunch();
  const scene = useMemo(() => homeBands() + homeScene(), []);
  const poster = useMemo(() => lessonPoster(560, 172), []);
  const lesson = resume?.course ?? null;
  const story = useStoryName(lesson?.id ?? null);

  // the trail: the last lessons he finished, the one he is in, the one after — read from his class's year
  const trail = useMemo(() => {
    const grade = courseLevels.flatMap((level) => level.grades).find((g) => g.id === gradeId);
    const flat = unitsOfGrade(grade).flatMap((unit) => lessonsOfUnit(unit).map((item) => ({ lesson: item, unit })));
    const rows = flat.map((row) => ({ ...row, state: stateOf(row.lesson) }));
    const finished = rows.filter((row) => row.state.kind === 'done');
    const at = rows.findIndex((row) => row.lesson.id === lesson?.id);
    const after = rows.slice(at + 1).find((row) => row.state.kind === 'todo') ?? null;
    return {
      before: [...finished].sort((a, b) => a.state.last - b.state.last).slice(-2),
      now: at === -1 ? null : rows[at],
      after,
      done: finished.length,
      doing: rows.filter((row) => row.state.kind === 'now').length,
    };
    // `refresh`: the progress is read from storage; StudentHome bumps it when the server's rows are merged
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeId, lesson?.id, stateOf, refresh]);

  const state = lesson ? stateOf(lesson) : null;
  const started = Boolean(state && (state.kind === 'now' || state.kind === 'done'));
  const unit = lesson ? getUnitOfLesson(lesson.id) : null;
  const hasWorld = Boolean(lesson && lessonPackFlags(lesson.id).world);
  // a lesson with a world is launched straight into it; any other opens where « Continuer » always sent it
  const to = lesson ? (hasWorld ? worldPath(lesson.path) : resume.resumePath) : mapTo;
  const title = story ?? lesson?.title ?? '';
  const sub = story ? lesson.title : (unit?.title ?? '');
  const line = state ? stepLine(started ? state.done : 0, state.total) : '';
  const size = titleSize(title, { max: 38, min: 19, width: 300 });
  const go = (event) => hasWorld && launch(event, to, lesson.id, title);
  // Zéro says what the screen says (founder, 2026-12-10: « Aujourd'hui » speaks by default): the poster's tag, the
  // lesson's title, his bubble — never the student's name (sound/hubVoice.js)
  const lessonId = lesson?.id ?? null;
  // on the board's days his bubble says the board's sentence, which no recorded clip says: Zéro stays silent there
  useEffect(() => (board || waiting ? undefined : sayToday({ lessonId, started })), [lessonId, started, board, waiting]);
  const token = (row, kind) => (
    <span className={`hb-tok${kind === 'now' ? ' hb-now' : kind === 'next' ? ' hb-next' : ''}`} title={row.lesson.title} key={row.lesson.id}>
      <Art className="hb-m" html={ico(lessonIcon(row.lesson, lessonPackFlags(row.lesson.id).world, row.unit))} />
      <span className="hb-s">{kind === 'done' && <Art html={pip.done()} />}</span>
    </span>
  );
  const tokens = [
    ...trail.before.map((row) => token(row, 'done')),
    trail.now && trail.now.state.kind !== 'done' && token(trail.now, 'now'),
    trail.after && token(trail.after, 'next'),
  ].filter(Boolean);

  if (board || waiting) {
    return (
      <HubStage
        screen="accueil"
        launching={launching}
        data-student-home
        data-home-plan={waiting ? 'loading' : 'board'}
        after={lesson ? <LaunchCard title={title} line={line} shown={launching} /> : null}
      >
        <Scene html={scene} />
        <div className="hb-greet" style={{ top: 22 }}>
          <h1 className="hb-toon hb-hello hb-pop" style={{ '--d': 100, fontSize: 46 }}>
            {T.hello(name)}
          </h1>
          {classLine && (
            <span className="hb-chip hb-pop" style={{ '--d': 220 }}>
              {classLine}
            </span>
          )}
        </div>
        {board && (
          <HomeBoard
            plan={plan}
            setPlan={setPlan}
            token={authToken}
            lesson={lesson ? { to, go, title, sub, line, started } : null}
            mapTo={mapTo}
            mapLabel={T.map(gradeLabel)}
          />
        )}
        {!board && <Zero className="hb-pop" style={{ position: 'absolute', left: 26, top: 340, width: 262, zIndex: 2 }} />}
        <HubWelcome />
      </HubStage>
    );
  }

  return (
    <HubStage
      screen="accueil"
      launching={launching}
      data-student-home
      after={lesson ? <LaunchCard title={title} line={line} shown={launching} /> : null}
    >
      <Scene html={scene} />
      <div className="hb-hud">
        <span className="hb-sp" />
      </div>
      <div className="hb-greet">
        <h1 className="hb-toon hb-hello hb-pop" style={{ '--d': 100 }}>
          {T.hello(name)}
        </h1>
        {classLine && (
          <span className="hb-chip hb-klass hb-pop" style={{ '--d': 220 }}>
            {classLine}
          </span>
        )}
      </div>

      <div data-home-today>
        {lesson ? (
          <>
            <Link
              className="hb-poster hb-pop"
              style={{ '--d': 280 }}
              to={to}
              onClick={go}
              tabIndex={-1}
              aria-hidden="true"
            >
              <Art as="svg" viewBox="0 0 560 172" preserveAspectRatio="xMidYMid slice" html={poster} />
              <span className="hb-tag">{started ? T.current : T.next}</span>
              <span className="hb-txt">
                <span>
                  <h2 style={{ fontSize: size }}>
                    <MathLabel>{title}</MathLabel>
                  </h2>
                  {size >= 24 && sub && (
                    <span className="hb-sub">
                      <MathLabel>{sub}</MathLabel>
                    </span>
                  )}
                </span>
                {state.total > 0 && (
                  <span className="hb-st">
                    {line}
                    {state.total <= 8 && (
                      <span className="hb-steps">
                        {Array.from({ length: state.total }, (_, k) => (
                          <span key={k} className={k < state.done ? 'hb-ok' : k === state.done && started ? 'hb-now' : ''} />
                        ))}
                      </span>
                    )}
                  </span>
                )}
              </span>
            </Link>
            <div className="hb-playwrap hb-pop" style={{ left: 70, top: 456, width: 560, '--d': 620 }} data-home-hero>
              <Link className="hb-play" to={to} onClick={go} data-home-lesson={lesson.id}>
                <i />
                {started ? T.resume : T.start}
              </Link>
            </div>
          </>
        ) : (
          <div className="hb-slate hb-pop" style={{ left: 70, top: 190, width: 520, '--d': 280 }} data-home-empty>
            <b style={{ display: 'block', fontSize: 26 }}>{T.none}</b>
            {T.noneHint}
          </div>
        )}
      </div>

      <div className="hb-trail hb-pop" style={{ '--d': 820 }} data-home-where>
        {tokens.flatMap((node, k) => (k ? [<span className="hb-link" key={`link-${k}`} />, node] : [node]))}
        <span className="hb-sum">
          {T.done(trail.done)}
          {T.doing(trail.doing) && <small>{T.doing(trail.doing)}</small>}
        </span>
        <Link className="hb-btn hb-y" to={mapTo} data-home-map>
          {T.map(gradeLabel)}
        </Link>
      </div>

      <Zero className="hb-z-home" wave />
      <div className="hb-bubble hb-b-home hb-pop" style={{ '--d': 1900 }}>
        {!lesson ? T.zeroNone : started ? T.zeroBack : T.zeroNew}
      </div>
      <HubWelcome />
    </HubStage>
  );
}
