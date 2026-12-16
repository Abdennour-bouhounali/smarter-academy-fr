/**
 * « AUJOURD'HUI » LED BY THE BOARD (owner, 2026-12-13: « so the Aujourd'hui page must be updated »; the mockup
 * `docs/reports/mockups/boussole-jeu.html`, tab 8). The first thing on his home is the compact board — a session day
 * (ONE button), « c'est fait » (the next departure, nothing due), a missed session (two ways out, never a reproach), a
 * rest day (his lesson stays the main button), not ready (ONE card to « Ma boussole ») — and under it « Cette semaine ».
 * His lesson is always one tap away. Above the board, a small door « Contrôle demain ? 15 minutes › » (/espace/controle);
 * the day after a test he announced, Zéro's bubble asks how it went (TestFeeling). Drawn inside HubHome's stage; the
 * facts are the server's.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import MathLabel from '../../lessons/common/components/MathLabel';
import { Zero } from '../hub/HubStage';
import { deferSession } from '../../services/planService';
import { fx } from '../../sound/service';
import { Board, Posts, WeekPills } from './DepartureBoard';
import {
  deferDay,
  departureWords,
  homeState,
  isTestEve,
  nextDeparture,
  sessionMinutes,
  stepsSummary,
  weekdayName,
} from './planModel';
import { T } from './text';
import { featureState } from '../access/featureAccess';
import { useFeatureAccess } from '../../hooks/useFeatureAccess';
import TestFeeling from './TestFeeling';

const BOX = { left: 330, top: 100, width: 992, height: 360 };

export default function HomeBoard({ plan, setPlan, token, lesson, mapTo, mapLabel }) {
  const [busy, setBusy] = useState(false);
  // Administration › Accès : « Contrôle demain » fermé n'a pas de porte.
  const eveOpen = featureState(useFeatureAccess().summary, 'test_eve').enabled;
  const state = homeState(plan);
  const now = plan.now ?? {};
  const dep = nextDeparture(plan);
  const minutes = sessionMinutes(now.steps, plan.minutes ?? 15);
  const week = plan.week ?? { done: 0, total: 3, sessions: [] };

  const later = state === 'missed' ? deferDay(plan) : null;
  const defer = async () => {
    if (busy || !later) return;
    setBusy(true);
    fx('press');
    try {
      const next = await deferSession(token, later);
      if (next) setPlan(next);
    } catch {
      /* the board stays as it was: he can try again */
    } finally {
      setBusy(false);
    }
  };

  const bubble = {
    session: T.zero.homeSession(now.unit?.title ?? '', minutes),
    done: dep ? T.zero.homeDone(weekdayName(dep.date)) : T.zero.homeDoneNoNext,
    missed: T.zero.homeMissed(weekdayName(now.missedOn ?? plan.today)),
    rest: T.zero.homeRest,
    notReady: T.zero.homeNotReady,
  }[state];

  const lessonLink = (cls, label, extra = {}) =>
    lesson && (
      <Link className={cls} to={lesson.to} onClick={lesson.go} data-home-lesson-link {...extra}>
        {label}
      </Link>
    );

  const planLink = (
    <Link className="pl-link" to="/espace/plan" data-home-plan-open>
      {T.openPlan}
    </Link>
  );
  let body;
  if (state === 'session') {
    body = (
      <div className="pl-one" data-home-board="session">
        <span className="pl-kick">{T.atQuayN(now.number ?? 1)}</span>
        <h3 className="pl-h" title={now.unit?.title}>
          {now.unit?.title}
        </h3>
        <p className="pl-p">{stepsSummary(now.steps, minutes)}</p>
        <span className="pl-fill" />
        <div className="pl-row">
          <Link
            className="pl-go pl-big pl-pulse"
            to="/espace/plan?go=1"
            onClick={() => fx('press')}
            data-home-plan-start
          >
            {T.start}
          </Link>
          <span className="pl-fill" />
          {planLink}
        </div>
      </div>
    );
  } else if (state === 'done') {
    body = (
      <div className="pl-one" data-home-board="done">
        <span className="pl-kick">{T.todayKick}</span>
        <h3 className="pl-h pl-ok">{T.doneHome}</h3>
        <p className="pl-p">
          {dep && <>{T.nextDep(departureWords(dep))} </>}
          {T.nothingDue}
        </p>
        <span className="pl-fill" />
        <div className="pl-row">
          <Link className="pl-quiet" to="/espace/jeux" data-home-plan-play>
            {T.play}
          </Link>
          {lessonLink('pl-quiet', T.freeLesson)}
          <span className="pl-fill" />
          {planLink}
        </div>
      </div>
    );
  } else if (state === 'missed') {
    body = (
      <div className="pl-one" data-home-board="missed">
        <span className="pl-kick">{T.todayKick}</span>
        <h3 className="pl-h">{T.missedTitle(weekdayName(now.missedOn ?? plan.today))}</h3>
        <p className="pl-p">{T.missedBody}</p>
        <span className="pl-fill" />
        <div className="pl-row">
          <Link className="pl-go pl-big" to="/espace/plan?go=1" onClick={() => fx('press')} data-home-plan-now>
            {T.missedNow(plan.minutes ?? 15)}
          </Link>
          {later && (
            <button type="button" className="pl-quiet" disabled={busy} onClick={defer} data-home-plan-defer>
              {T.missedLater(weekdayName(later))}
            </button>
          )}
          <span className="pl-fill" />
          {planLink}
        </div>
      </div>
    );
  } else if (state === 'notReady') {
    body = (
      <div className="pl-one" data-home-board="notReady">
        <span className="pl-kick">{T.line}</span>
        <h3 className="pl-h">{T.notReadyBody}</h3>
        <p className="pl-p">{T.notReadyTitle}.</p>
        <span className="pl-fill" />
        <Link
          className="pl-go pl-big pl-pulse"
          to="/espace/boussole"
          onClick={() => fx('press')}
          data-home-plan-boussole
        >
          {T.notReadyGo}
        </Link>
      </div>
    );
  } else {
    // a rest day: nothing is due, his lesson is the main button
    body = (
      <>
        <div className="pl-colA" data-home-board="rest" style={{ width: 470 }}>
          <span className="pl-kick">{T.todayKick}</span>
          <h3 className="pl-h" style={{ fontSize: 34 }}>
            {T.restTitle}
          </h3>
          {dep && <p className="pl-p">{T.nextDep(departureWords(dep))}</p>}
          <span className="pl-fill" />
          {(plan?.now?.steps ?? []).length > 0 && (
            <Link className="pl-quiet" to="/espace/plan?go=1" data-home-extra>
              {T.restGo(plan?.minutes ?? 15)}
            </Link>
          )}
          <Link className="pl-link" to="/espace/plan" data-home-plan-open>
            {T.openPlan}
          </Link>
        </div>
        <div className="pl-colB" style={{ justifyContent: 'center', gap: 6 }}>
          {lesson && (
            <>
              <span className="pl-kick">{T.current.toUpperCase()}</span>
              <h3 className="pl-h" style={{ fontSize: 30 }}>
                <MathLabel>{lesson.title}</MathLabel>
              </h3>
              {lesson.line && (
                <p className="pl-mut" style={{ fontSize: 16 }}>
                  {lesson.line}
                </p>
              )}
              <span style={{ height: 16 }} />
              <div className="hb-playwrap" style={{ position: 'relative', width: 380, height: 84 }} data-home-hero>
                <Link
                  className="hb-play"
                  style={{ height: 84, fontSize: 38 }}
                  to={lesson.to}
                  onClick={lesson.go}
                  data-home-lesson={lesson.started ? 'resume' : 'start'}
                >
                  <i />
                  {lesson.started ? T.resume : T.begin}
                </Link>
              </div>
            </>
          )}
        </div>
      </>
    );
  }

  // before his compass the line has no stops: no count, no departures
  const sessions = state === 'notReady' ? [] : (week.sessions ?? []);
  // the second row: the week's three departures, and his lesson (or, on a rest day, the map: the lesson is above)
  const side =
    state === 'rest' || !lesson ? (
      <div className="pl-lesson hb-pop" style={{ left: 944, width: 378, '--d': 700 }} data-home-map-card>
        <Link className="hb-btn hb-y" to={mapTo} data-home-map>
          {mapLabel}
        </Link>
      </div>
    ) : (
      <div
        className="pl-lesson hb-pop"
        style={{ left: sessions.length ? 944 : 44, width: sessions.length ? 378 : 620, '--d': 700 }}
        data-home-hero
      >
        <span className="pl-lt">
          <small>{T.current}</small>
          <b title={lesson.title}>
            <MathLabel>{lesson.title}</MathLabel>
          </b>
        </span>
        {lessonLink(state === 'done' ? 'pl-go' : 'pl-quiet pl-sm', `${lesson.started ? T.resume : T.begin} ▶`, {
          'data-home-lesson': lesson.started ? 'resume' : 'start',
          style: { height: 46, fontSize: 18, padding: '0 16px', alignSelf: 'center', flex: 'none' },
        })}
      </div>
    );

  return (
    <>
      <div className="pl-say hb-pop" style={{ left: 36, top: plan.testAfter ? 70 : 196, '--d': 900 }} data-home-say>
        {plan.testAfter ? <TestFeeling plan={plan} token={token} setPlan={setPlan} /> : bubble}
      </div>
      <Zero
        className="hb-pop"
        style={{ position: 'absolute', left: 26, top: 340, width: 262, zIndex: 2, '--d': 300 }}
        wave
      />
      <Posts {...BOX} down={120} />
      <Board
        title={T.line}
        done={week.done ?? 0}
        total={week.total ?? 3}
        count={state !== 'notReady'}
        style={{ ...BOX, '--d': 200 }}
        data-home-board-state={state}
      >
        {body}
      </Board>
      {sessions.length > 0 && (
        <WeekPills
          sessions={sessions}
          today={plan.today}
          test={plan.test}
          style={{ right: 442, '--d': 600 }}
          data-home-where
        />
      )}
      {side}
      {eveOpen && !(state === 'session' && isTestEve(plan)) && (
        // « Contrôle demain ? 15 minutes. » — small, above the board, never beside its ONE main button
        <Link
          className="pl-evecard hb-pop"
          style={{ right: 44, top: 38, '--d': 800 }}
          to="/espace/controle"
          onClick={() => fx('press')}
          data-home-eve
        >
          {T.eve.homeCard} <em>{T.eve.homeCardLine}</em>
        </Link>
      )}
    </>
  );
}
