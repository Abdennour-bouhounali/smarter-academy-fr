/**
 * « TON PLAN » — /espace/plan (owner, 2026-12-13: « the diagnostic must also be practical: helping the student planning
 * his studies, know every time what to do »; the validated mockup `docs/reports/mockups/boussole-jeu.html`, tab 7).
 * The departures board stands in the street with Zéro beside it: today's session « à quai » (how long, why this chapter,
 * its steps, « Commencer »), his three days on the week's line (tap a session, then a free day), the next departures,
 * « J'ai un contrôle bientôt », the strip to the brevet. Then the session itself, ONE station at a time, and its end.
 *
 * The SERVER decides the plan; every choice is sent (`PUT /plan`, `POST /plan/sessions`…) and the board redraws from its
 * answer. Kept on this device only: which steps of today's session he already went to (sessionStorage, keyed by date).
 */
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { courseLevels } from '@smarter-academy/core';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import HubStage, { Scene, Zero } from '../../features/hub/HubStage';
import { streetBands, streetScene } from '../../features/hub/hubArt';
import { unitsOfGrade } from '../../features/hub/hubData';
import { Board, BrevetStrip, Departures, Posts, ResultChip, WeekLine } from '../../features/plan/DepartureBoard';
import {
  currentStep,
  dayChip,
  deferDay,
  departureWords,
  detailRows,
  hasPoint,
  nextDeparture,
  sessionMinutes,
  stepGo,
  stepLabel,
  tapDay,
  testDays,
  upcoming,
  weekdayName,
  whyLine,
} from '../../features/plan/planModel';
import QuestionText from '../../features/plan/QuestionText';
import { readSession, stepTarget, usePlan, writeSession } from '../../features/plan/usePlan';
import { T } from '../../features/plan/text';
import { deferSession, fetchCompassDetail, finishSession, savePlan, startSession } from '../../services/planService';
import { fx } from '../../sound/service';

const BOARD = { left: 300, top: 62, width: 1022, height: 420 };
const PER_PAGE = 4;

export default function PlanPage() {
  useDocumentMeta('Ton plan');
  const { token, user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { plan, setPlan, status, reload } = usePlan(token);
  const [busy, setBusy] = useState(false);
  const [say, setSay] = useState('');
  const [picked, setPicked] = useState(null);
  const [panel, setPanel] = useState(null); // 'test' | 'parent'
  const [sess, setSess] = useState({ started: false, ticked: [] });
  const [party, setParty] = useState(false);
  const scene = useMemo(() => streetBands() + streetScene(55, 21, 1150, 150, 70), []);

  const today = plan?.today ?? null;
  const now = plan?.now ?? null;
  const steps = useMemo(() => now?.steps ?? [], [now]);
  const unitCode = now?.unit?.code ?? null;
  const state = now?.state ?? 'none';
  const isDone = state === 'done';
  const started = sess.started || isDone;
  // the point's tick counts once the server has it: until then the point stays the current station
  const ticked = sess.ticked.filter((i) => steps[i]?.kind !== 'point' || isDone);
  const cur = currentStep(steps, ticked);

  useEffect(() => {
    if (today) setSess(readSession(today));
  }, [today]);

  const act = useCallback(
    async (fn, after) => {
      if (busy) return null;
      setBusy(true);
      try {
        const next = await fn();
        if (next) setPlan(next);
        after?.(next);
        return next;
      } catch (e) {
        setSay(e?.code === 'plan_point_required' ? 'session' : 'error');
        return null;
      } finally {
        setBusy(false);
      }
    },
    [busy, setPlan],
  );

  const start = useCallback(
    () =>
      act(
        () => startSession(token, plan?.minutes ?? 15),
        (next) => {
          const d = next?.today ?? today;
          const v = { started: true, ticked: [] };
          writeSession(d, v);
          setSess(v);
          setSay('session');
          fx('press');
        },
      ),
    [act, token, plan?.minutes, today],
  );

  // ?go=1 (« Commencer » on « Aujourd'hui »): the session starts at once
  const goDone = useRef(false);
  useEffect(() => {
    if (status !== 'ready' || goDone.current || params.get('go') !== '1') return;
    goDone.current = true;
    const next = new URLSearchParams(params);
    next.delete('go');
    setParams(next, { replace: true });
    if ((state === 'session' || state === 'missed' || state === 'rest') && !readSession(today).started) start();
  }, [status, params, setParams, state, today, start]);

  // ?fait=1 back from the point, or every step gone to without a point: the end of the session
  const endDone = useRef(false);
  useEffect(() => {
    if (status !== 'ready' || endDone.current || !plan?.ready) return;
    const back = params.get('fait') === '1';
    if (back && isDone) {
      endDone.current = true;
      setParty(true);
      fx('reward');
      return;
    }
    if (state === 'session' && sess.started && steps.length && !hasPoint(steps) && cur >= steps.length) {
      endDone.current = true;
      act(
        () => finishSession(token),
        (next) => {
          if (next?.now?.state === 'done') {
            setParty(true);
            fx('reward');
          }
        },
      );
    }
  }, [status, plan?.ready, params, isDone, state, sess.started, steps, cur, act, token]);

  if (status === 'off' || (plan && plan.enabled === false)) return <Navigate to="/espace" replace />;

  const goStep = (k) => {
    const v = { started: true, ticked: [...new Set([...sess.ticked, k])] };
    writeSession(today, v);
    setSess(v);
    fx('press');
    navigate(stepTarget(steps[k], unitCode));
  };

  const onTap = (weekday) => {
    const r = tapDay(plan.days, picked, weekday, { started, weekdays: plan.weekdays });
    setPicked(r.selected);
    setSay(r.say);
    fx('press');
    if (r.weekdays) act(() => savePlan(token, { weekdays: r.weekdays }));
  };

  const dep = plan ? nextDeparture(plan) : null;
  const week = plan?.week ?? { done: 0, total: 3, sessions: [] };
  const zeroLine = (() => {
    if (status === 'error' || say === 'error') return T.zero.error;
    if (plan && plan.ready === false) return T.zero.notReady;
    if (isDone) return dep ? T.zero.done(weekdayName(dep.date)) : T.zero.doneNoNext;
    if (say && T.zero[say] && typeof T.zero[say] === 'string') return T.zero[say];
    if (started && state === 'session') return T.zero.session;
    return T.zero.plan;
  })();

  const session = state === 'session' && started && !isDone;

  let body = null;
  if (plan && plan.ready === false) {
    body = (
      <div className="pl-one" data-plan-state="notReady">
        <span className="pl-kick">{T.line}</span>
        <h3 className="pl-h">{T.notReadyTitle}</h3>
        <p className="pl-p">{T.notReadyBody}</p>
        <span className="pl-fill" />
        <Link className="pl-go pl-big pl-pulse" to="/espace/boussole" data-plan-boussole>
          {T.notReadyGo}
        </Link>
      </div>
    );
  } else if (plan && session) {
    const step = steps[cur];
    body = (
      <div className="pl-one" data-plan-state="session">
        <span className="pl-kick">
          {T.atQuayN(now.number ?? 1)} · {now.unit?.title}
        </span>
        <div className="pl-stations" data-plan-stations>
          {steps.map((s, k) => (
            <div
              key={k}
              className={`pl-st${k < cur ? ' pl-past' : k === cur ? ' pl-cur' : ''}`}
              data-plan-station={k}
              data-plan-station-state={k < cur ? 'past' : k === cur ? 'current' : 'next'}
            >
              <i>{k < cur ? '✔' : k + 1}</i>
              <span>{stepLabel(s)}</span>
              <em>{T.min(s.minutes ?? 0)}</em>
            </div>
          ))}
        </div>
        <span className="pl-fill" />
        {step ? (
          <div className="pl-row">
            <span className="pl-p" style={{ marginTop: 0, flex: 1 }}>
              <b>{T.sessionOf(cur + 1, steps.length)}</b> · {stepLabel(step)}
            </span>
            <button
              type="button"
              className="pl-go pl-big pl-pulse"
              onClick={() => goStep(cur)}
              data-plan-step-go={step.kind}
            >
              {stepGo(step)}
            </button>
          </div>
        ) : (
          <p className="pl-p">{T.arrived}</p>
        )}
      </div>
    );
  } else if (plan) {
    const test = plan.test ?? null;
    let colA;
    if (isDone) {
      colA = (
        <div className="pl-colA" data-plan-state="done">
          <span className="pl-kick">{T.todayKick}</span>
          <h3 className="pl-h pl-ok" style={{ fontSize: 36, marginTop: 6 }}>
            {T.doneTitle}
          </h3>
          {now?.unit?.title && now.unit.state && (
            <p className="pl-p" style={{ fontSize: 18 }}>
              {T.doneMap(now.unit.title)} <b style={{ color: '#2a50c8' }}>{STATE_WORDS[now.unit.state] ?? ''}</b>{' '}
              {T.doneOnMap}
            </p>
          )}
          <p className="pl-p" style={{ fontSize: 18 }}>
            <b>{T.doneToday}</b>
          </p>
          {dep && (
            <p className="pl-p" style={{ fontSize: 17 }}>
              {T.nextDep(departureWords(dep))}
            </p>
          )}
          <span className="pl-fill" />
          <div className="pl-row">
            <Link className="pl-quiet" to="/espace/jeux" data-plan-play>
              {T.play}
            </Link>
            <Link className="pl-quiet" to="/espace/cours" data-plan-free>
              {T.freeLesson}
            </Link>
          </div>
        </div>
      );
    } else if (state === 'missed') {
      colA = (
        <div className="pl-colA" data-plan-state="missed">
          <span className="pl-kick">{T.todayKick}</span>
          <h3 className="pl-h">{T.missedTitle(weekdayName(now.missedOn ?? today))}</h3>
          <p className="pl-p" style={{ fontSize: 18 }}>
            {T.missedBody}
          </p>
          <span className="pl-fill" />
          <div className="pl-row">
            <button type="button" className="pl-go" disabled={busy} onClick={start} data-plan-now>
              {T.missedNow(plan.minutes ?? 15)}
            </button>
            {deferDay(plan) && (
              <button
                type="button"
                className="pl-quiet"
                disabled={busy}
                onClick={() => act(() => deferSession(token, deferDay(plan)))}
                data-plan-defer
              >
                {T.missedLater(weekdayName(deferDay(plan)))}
              </button>
            )}
          </div>
        </div>
      );
    } else if (state === 'session') {
      const why = whyLine(now.why, { test });
      colA = (
        <div className="pl-colA" data-plan-state="session-ready">
          <span className="pl-kick">{T.atQuay}</span>
          <h3 className="pl-h" title={now.unit?.title}>
            {now.unit?.title}
          </h3>
          {why && <p className="pl-why">{why}</p>}
          <Minutes plan={plan} busy={busy} onPick={(m) => act(() => savePlan(token, { minutes: m }))} />
          {steps.map((s, k) => (
            <div key={k} className="pl-step" data-plan-step={s.kind}>
              <i>{k + 1}</i>
              <span>{stepLabel(s)}</span>
              <em>{T.min(s.minutes ?? 0)}</em>
            </div>
          ))}
          <span className="pl-fill" />
          <button type="button" className="pl-go pl-pulse" disabled={busy} onClick={start} data-plan-start>
            {T.start}
          </button>
        </div>
      );
    } else {
      colA = (
        <div className="pl-colA" data-plan-state="rest">
          <span className="pl-kick">{T.todayKick}</span>
          <h3 className="pl-h">{T.restTitle}</h3>
          {dep && (
            <p className="pl-p" style={{ fontSize: 18 }}>
              {T.nextDep(departureWords(dep))}
            </p>
          )}
          <Minutes plan={plan} busy={busy} onPick={(m) => act(() => savePlan(token, { minutes: m }))} />
          <span className="pl-fill" />
          {steps.length > 0 && (
            <button type="button" className="pl-go" disabled={busy} onClick={start} data-plan-start="extra">
              {T.restGo(plan?.minutes ?? 15)}
            </button>
          )}
          <Link className="pl-quiet" to="/espace/cours" data-plan-free>
            {T.freeLesson}
          </Link>
        </div>
      );
    }
    body = (
      <>
        {colA}
        <div className="pl-colB">
          <span className="pl-kick">{T.threeDays}</span>
          <WeekLine days={plan.days ?? []} picked={picked} onTap={onTap} />
          <span className="pl-kick">{T.nextDeps}</span>
          <Departures sessions={upcoming(plan)} today={today} test={test} />
          <span className="pl-fill" />
          <div className="pl-row">
            <button
              type="button"
              className={`pl-quiet pl-sm${test ? ' pl-sel' : ''}`}
              onClick={() => setPanel('test')}
              title={test ? T.testSetTitle(test.unit?.title ?? '', weekdayName(test.on)) : undefined}
              data-plan-test
            >
              {test ? T.testSet(weekdayName(test.on)) : T.testAsk}
            </button>
            <span className="pl-mut">{test ? T.testOnHint : T.testHint}</span>
          </div>
        </div>
      </>
    );
  }

  return (
    <HubStage screen="plan" data-plan-page data-plan-status={status}>
      <Scene html={scene} />
      <div className="pl-say hb-pop" style={{ left: 36, top: 186, '--d': 500 }} data-plan-say>
        {zeroLine}
        {status === 'error' && (
          <button type="button" className="pl-link" style={{ display: 'block', marginTop: 8 }} onClick={reload}>
            {T.retry}
          </button>
        )}
      </div>
      <Zero className="pl-zero" style={{ position: 'absolute', left: 26, top: 336, width: 262, zIndex: 2 }} />
      {plan && plan.ready !== false && (
        <div className="pl-corner">
          <button type="button" className="pl-link" onClick={() => setPanel('parent')} data-plan-parent>
            {T.parentLink}
          </button>
        </div>
      )}
      <Posts {...BOARD} />
      <Board
        title={session ? T.line : T.lineWeek}
        done={week.done ?? 0}
        total={week.total ?? 3}
        fresh={party}
        count={!!plan && plan.ready !== false}
        style={{ left: BOARD.left, top: BOARD.top, width: BOARD.width, height: BOARD.height, '--d': 150 }}
        data-plan-board
        data-plan-minutes={plan ? sessionMinutes(steps, plan.minutes) : undefined}
      >
        {body}
      </Board>
      {plan?.exam && plan.ready !== false && <BrevetStrip periods={plan.periods} today={today} exam={plan.exam} />}
      {panel === 'test' && plan && (
        <TestPanel
          plan={plan}
          grade={user?.grade}
          busy={busy}
          onClose={() => setPanel(null)}
          onSave={(test) =>
            act(
              () => savePlan(token, { test }),
              () => setPanel(null),
            )
          }
        />
      )}
      {panel === 'parent' && <ParentPanel token={token} onClose={() => setPanel(null)} />}
    </HubStage>
  );
}

const STATE_WORDS = { ready: 'prêt', almost: 'presque', to_work: 'à travailler', not_measured: 'pas mesuré' };

/** « Tu as combien de temps ? » 5, 15 or 30 minutes — the server redraws the steps. */
function Minutes({ plan, busy, onPick }) {
  return (
    <div className="pl-lens" data-plan-lens>
      {T.howLong}&nbsp;
      {[5, 15, 30].map((m) => (
        <button
          key={m}
          type="button"
          className={`pl-len${plan.minutes === m ? ' pl-on' : ''}`}
          aria-pressed={plan.minutes === m}
          disabled={busy}
          onClick={() => plan.minutes !== m && (fx('press'), onPick(m))}
          data-plan-len={m}
        >
          {T.min(m)}
        </button>
      ))}
    </div>
  );
}

/** « J'ai un contrôle bientôt » — ONE panel: the chapter (his grade's), the day (the next 14 days), no typed date. */
function TestPanel({ plan, grade, busy, onClose, onSave }) {
  const units = useMemo(() => unitsOfGrade(courseLevels.flatMap((l) => l.grades).find((g) => g.id === grade)), [grade]);
  const [unit, setUnit] = useState(plan.test?.unit?.code ?? null);
  const [on, setOn] = useState(plan.test?.on ?? null);
  const days = testDays(plan.today);
  return (
    <div className="pl-veil" onClick={(e) => e.target === e.currentTarget && onClose()} data-plan-test-panel>
      <div className="pl-panel" role="dialog" aria-modal="true" aria-label={T.testTitle}>
        <h2>{T.testTitle}</h2>
        <h3>{T.testChapter}</h3>
        <div className="pl-chips pl-units">
          {units.map((u) => (
            <button
              key={u.id}
              type="button"
              className={`pl-chip${unit === u.id ? ' pl-on' : ''}`}
              title={u.title}
              onClick={() => (fx('press'), setUnit(u.id))}
              data-plan-test-unit={u.id}
            >
              {u.title}
            </button>
          ))}
        </div>
        <h3>{T.testDay}</h3>
        <div className="pl-chips pl-days">
          {days.map((d) => (
            <button
              key={d}
              type="button"
              className={`pl-chip${on === d ? ' pl-on' : ''}`}
              onClick={() => (fx('press'), setOn(d))}
              data-plan-test-day={d}
            >
              {dayChip(d)}
            </button>
          ))}
        </div>
        <div className="pl-foot">
          <button
            type="button"
            className="pl-go"
            disabled={busy || !unit || !on}
            onClick={() => onSave({ unit, on })}
            data-plan-test-save
          >
            {T.testSave}
          </button>
          {plan.test && (
            <button
              type="button"
              className="pl-quiet pl-sm"
              disabled={busy}
              onClick={() => onSave(null)}
              data-plan-test-cancel
            >
              {T.testCancel}
            </button>
          )}
          <span className="pl-sp" />
          <button type="button" className="pl-link" onClick={onClose} data-plan-test-close>
            {T.close}
          </button>
        </div>
      </div>
    </div>
  );
}

/** « Ce que voit ton parent » — each question and its result, a page at a time, never what he typed. */
function ParentPanel({ token, onClose }) {
  const [rows, setRows] = useState(null);
  const [page, setPage] = useState(0);
  useEffect(() => {
    let alive = true;
    fetchCompassDetail(token)
      .then((d) => alive && setRows(detailRows(d.checks)))
      .catch(() => alive && setRows([]));
    return () => {
      alive = false;
    };
  }, [token]);
  const pages = Math.max(1, Math.ceil((rows?.length ?? 0) / PER_PAGE));
  const at = Math.min(page, pages - 1);
  const shown = (rows ?? []).slice(at * PER_PAGE, at * PER_PAGE + PER_PAGE);
  return (
    <div className="pl-veil" onClick={(e) => e.target === e.currentTarget && onClose()} data-plan-parent-panel>
      <div className="pl-panel" role="dialog" aria-modal="true" aria-label={T.parentTitle} style={{ width: 860 }}>
        <h2>{T.parentTitle}</h2>
        <p className="pl-mut" style={{ fontSize: 16.5 }}>
          {T.parentLead}
        </p>
        {rows && rows.length === 0 && <p className="pl-p">{T.parentNone}</p>}
        <div className="pl-qs">
          {shown.map((r) => (
            <div key={r.key} className="pl-q" data-plan-question>
              <ResultChip result={r.result} />
              <div className="pl-qt">
                <small>{r.unit?.title}</small>
                <QuestionText content={r.content} />
              </div>
            </div>
          ))}
        </div>
        <div className="pl-foot">
          {pages > 1 && (
            <div className="pl-pager" data-plan-pager>
              <button type="button" disabled={at === 0} onClick={() => setPage(at - 1)} aria-label={T.prev}>
                ‹
              </button>
              <span>{T.page(at + 1, pages)}</span>
              <button type="button" disabled={at >= pages - 1} onClick={() => setPage(at + 1)} aria-label={T.next}>
                ›
              </button>
            </div>
          )}
          <span className="pl-sp" />
          <button type="button" className="pl-go" onClick={onClose} data-plan-parent-close>
            {T.close}
          </button>
        </div>
      </div>
    </div>
  );
}
