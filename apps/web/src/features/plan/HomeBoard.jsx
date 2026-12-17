/**
 * « AUJOURD'HUI » LED BY HIS PLAN (owner, 2026-12-13: « so the Aujourd'hui page must be updated »; in the port since
 * 2026-12-17) — the words on the left of the quay: a session day (ONE big key), « c'est fait » (the next departure,
 * nothing due), a missed session (two ways out, never a reproach), a rest day (his lesson is the big key), not ready
 * (ONE key to « Ma boussole »). His lesson is always one tap away: its house stands beside these words. The day after a
 * test he announced, a light question asks how it went (TestFeeling). The facts are the server's.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../hub/PortStage';
import { headSize } from '../hub/portArt';
import { deferSession } from '../../services/planService';
import { fx } from '../../sound/service';
import { deferDay, departureWords, homeState, nextDeparture, sessionMinutes, stepsSummary, weekdayName } from './planModel';
import { T } from './text';
import TestFeeling from './TestFeeling';

const press = () => fx('press');
/** The words of the keys end with « ▶ » or « › », start with « ✔ »: here the key draws its own icon. */
const bare = (words) => words.replace(/\s*[▶›✔]\s*/g, '');

/**
 * @param {{ to: string, go: Function, title: string, line: string, started: boolean }|null} lesson  his lesson
 * @param {React.ReactNode} hello  « Salut ! »
 */
export default function HomeBoard({ plan, setPlan, token, lesson, mapTo, mapLabel, hello }) {
  const [busy, setBusy] = useState(false);
  const state = homeState(plan);
  const now = plan.now ?? {};
  const dep = nextDeparture(plan);
  const later = state === 'missed' ? deferDay(plan) : null;
  const defer = async () => {
    if (busy || !later) return;
    setBusy(true);
    press();
    try {
      const next = await deferSession(token, later);
      if (next) setPlan(next);
    } catch {
      /* the board stays as it was: he can try again */
    } finally {
      setBusy(false);
    }
  };

  const key = (words, to, extra) => (
    <Link className="pt-go" to={to} onClick={press} {...extra}>
      <Icon id="play" />
      {bare(words)}
    </Link>
  );
  const lessonKey = lesson && (
    <span data-home-hero>
      <Link className="pt-go" to={lesson.to} onClick={lesson.go} data-home-lesson={lesson.started ? 'resume' : 'start'}>
        <Icon id="play" />
        {lesson.started ? T.resume : T.begin}
      </Link>
    </span>
  );
  const lessonLink = lesson && (
    <Link
      className="pt-link"
      to={lesson.to}
      onClick={lesson.go}
      data-home-lesson={lesson.started ? 'resume' : 'start'}
      data-home-lesson-link
      data-home-hero
    >
      {state === 'done' ? T.freeLesson : lesson.started ? T.resumeLesson : T.beginLesson}
    </Link>
  );
  const planLink = (
    <Link className="pt-link" to="/espace/plan" data-home-plan-open>
      {bare(T.openPlan)}
    </Link>
  );
  const mapLink = (
    <Link className="pt-link" to={mapTo} data-home-map>
      {mapLabel}
    </Link>
  );

  const say = {
    session: () => ({
      title: now.unit?.title ?? '',
      line: stepsSummary(now.steps, sessionMinutes(now.steps, plan.minutes ?? 15)),
      key: key(T.start, '/espace/plan?go=1', { 'data-home-plan-start': '' }),
      links: [lessonLink, planLink],
    }),
    done: () => ({
      title: bare(T.doneHome),
      line: `${dep ? `${T.nextDep(departureWords(dep))} ` : ''}${T.nothingDue}`,
      key: key(T.play, '/espace/jeux', { 'data-home-plan-play': '' }),
      links: [lessonLink, planLink],
    }),
    missed: () => ({
      title: T.missedTitle(weekdayName(now.missedOn ?? plan.today)),
      line: T.missedBody,
      key: key(T.missedNow(plan.minutes ?? 15), '/espace/plan?go=1', { 'data-home-plan-now': '' }),
      second: later && (
        <button type="button" className="pt-go pt-quiet" disabled={busy} onClick={defer} data-home-plan-defer>
          {T.missedLater(weekdayName(later))}
        </button>
      ),
      links: [lessonLink, planLink],
    }),
    notReady: () => ({
      title: T.homeNotReadyTitle,
      line: T.notReadyBody,
      key: key(T.notReadyGo, '/espace/boussole', { 'data-home-plan-boussole': '' }),
      links: [lessonLink, mapLink],
    }),
    // a rest day: nothing is due, his lesson is the big key
    rest: () => ({
      title: T.restTitle,
      line: dep ? T.nextDep(departureWords(dep)) : '',
      key: lessonKey,
      links: [
        (now.steps ?? []).length > 0 && (
          <Link className="pt-link" to="/espace/plan?go=1" data-home-extra>
            {bare(T.restGo(plan.minutes ?? 15))}
          </Link>
        ),
        planLink,
        mapLink,
      ],
    }),
  }[state]();

  return (
    <section className="pt-words" data-home-board-state={state} data-home-board={state}>
      {hello}
      <h1 style={{ fontSize: headSize(say.title) }}>{say.title}</h1>
      <p aria-live="polite" data-home-say>
        {say.line}
      </p>
      <div className="pt-row">
        {say.key}
        {say.second}
      </div>
      <div className="pt-row pt-links">
        {say.links.filter(Boolean).map((link, k) => (
          <span key={k}>{link}</span>
        ))}
      </div>
      {plan.testAfter && <TestFeeling plan={plan} token={token} setPlan={setPlan} look="pt" />}
    </section>
  );
}
