/**
 * « TON PLAN » — /espace/plan (owner, 2026-12-13: « the diagnostic must also be practical: helping the student planning
 * his studies, know every time what to do »; the validated mockup `docs/reports/mockups/boussole-jeu.html`, tab 7).
 * In the port since 2026-12-17 (founder: « redesign all the remaining pages »): his week on the water. Today's session is
 * the cargo on the quay, a crate per step, with ONE key; a buoy per session from Monday to Sunday (a tap says what the
 * day holds, a tap on a free day then moves it); the lighthouse opens the way to the brevet. Then the session itself,
 * ONE crate at a time, and its end.
 *
 * The SERVER decides the plan; every choice is sent (`PUT /plan`, `POST /plan/sessions`…) and the page redraws from its
 * answer. Kept on this device only: which steps of today's session he already went to (sessionStorage, keyed by date).
 */
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import PortStage, { Icon } from '../../features/hub/PortStage';
import { PortHead } from '../../features/hub/PortKit';
import { useHat } from '../../features/hub/useHat';
import PlanScene from '../../features/plan/PlanScene';
import { ParentSheet, VoyageSheet } from '../../features/plan/PlanSheets';
import {
  currentStep,
  dayHolds,
  deferDay,
  departureWords,
  hasPoint,
  isTestEve,
  nextDeparture,
  sessionMinutes,
  sessionsLine,
  stepGo,
  stepLabel,
  tapDay,
  weekLine,
  weekdayName,
  whyLine,
} from '../../features/plan/planModel';
import TestFeeling from '../../features/plan/TestFeeling';
import { readSession, stepTarget, usePlan, writeSession } from '../../features/plan/usePlan';
import { T, bare } from '../../features/plan/text';
import { deferSession, finishSession, savePlan, startSession } from '../../services/planService';
import { fx } from '../../sound/service';
import '../../features/plan/portPlan.css';

export default function PlanPage() {
  useDocumentMeta('Ton plan');
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { plan, setPlan, status, reload } = usePlan(token);
  const [busy, setBusy] = useState(false);
  const [say, setSay] = useState('');
  const [picked, setPicked] = useState(null);
  const [looked, setLooked] = useState(null); // the day he tapped last: Zéro says what it holds
  const [panel, setPanel] = useState(null); // 'parent' | 'voyage'
  const [hat] = useHat();
  const [sess, setSess] = useState({ started: false, ticked: [] });
  const [party, setParty] = useState(false);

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
    setLooked(r.weekdays || r.say === '' ? null : weekday);
    setSay(r.say);
    fx('press');
    if (r.weekdays) act(() => savePlan(token, { weekdays: r.weekdays }));
  };

  const closePanel = () => {
    fx('close');
    setPanel(null);
  };

  const dep = plan ? nextDeparture(plan) : null;
  const week = plan?.week ?? { done: 0, total: 3, sessions: [] };
  const test = plan?.test ?? null;
  const running = state === 'session' && started && !isDone;
  const view = !plan
    ? null
    : plan.ready === false
      ? 'notReady'
      : running
        ? 'session'
        : { session: 'session-ready', done: 'done', missed: 'missed' }[state] ?? 'rest';
  const onWater = view !== null && view !== 'notReady' && view !== 'session'; // his week is drawn

  const zeroLine = (() => {
    if (status === 'error' || say === 'error') return T.zero.error;
    if (view === 'notReady') return T.zero.notReady;
    if (say && typeof T.zero[say] === 'string' && !(say === 'session' && isDone)) return T.zero[say];
    if (isDone) return dep ? T.zero.done(weekdayName(dep.date)) : T.zero.doneNoNext;
    if (running) return T.zero.session;
    return T.zero.plan;
  })();
  const day = onWater && looked !== null ? weekLine(plan).find((d) => d.weekday === looked) : null;

  const minutes = (value, onPick, label) => <Minutes value={value} busy={busy} onPick={onPick} label={label} />;
  const planMinutes = () => minutes(plan.minutes, (m) => act(() => savePlan(token, { minutes: m })));
  const free = (
    <Link className="pt-link" to="/espace/cours" data-plan-free>
      {T.freeLesson}
    </Link>
  );
  // one line when it holds in the column, else two
  const title = (text) => {
    const size = Math.floor(510 / (text.length * 0.47));
    return <h2 style={{ fontSize: size >= 36 ? Math.min(46, size) : 40 }}>{text}</h2>;
  };

  const step = steps[cur];
  const body = {
    notReady: () => (
      <>
        {title(T.homeNotReadyTitle)}
        <p>{T.notReadyBody}</p>
        <div className="pt-row">
          <Link className="pt-go" to="/espace/boussole" onClick={() => fx('press')} data-plan-boussole>
            <Icon id="play" />
            {bare(T.notReadyGo)}
          </Link>
        </div>
        <p className="pt-links">
          <Link className="pt-link" to="/espace/controle" data-plan-eve-door>
            {bare(T.eve.notReadyLink)}
          </Link>
        </p>
      </>
    ),
    session: () => (
      <>
        <p className="pt-kick" data-plan-eve={isTestEve(plan) ? '1' : undefined}>
          {isTestEve(plan) ? T.testEveKick : T.atQuayN(now.number ?? 1)}
        </p>
        {title(now.unit?.title ?? '')}
        {step ? (
          <>
            <p>
              <b>{T.holds(T.sessionOf(cur + 1, steps.length), '')}</b>
              {stepLabel(step)}
            </p>
            {cur === 0 &&
              minutes(sessionMinutes(steps, plan.minutes), (m) => act(() => startSession(token, m)), T.moreTime)}
            <div className="pt-row">
              <button type="button" className="pt-go" onClick={() => goStep(cur)} data-plan-step-go={step.kind}>
                <Icon id="play" />
                {bare(stepGo(step))}
              </button>
            </div>
          </>
        ) : (
          <p>{T.arrived}</p>
        )}
      </>
    ),
    'session-ready': () => {
      const why = whyLine(now.why, { test });
      return (
        <>
          <p className="pt-kick">{T.atQuay}</p>
          {title(now.unit?.title ?? '')}
          {why && <p>{why}</p>}
          {planMinutes()}
          <div className="pt-row">
            <button type="button" className="pt-go" disabled={busy} onClick={start} data-plan-start>
              <Icon id="play" />
              {bare(T.start)}
            </button>
          </div>
        </>
      );
    },
    done: () => (
      <>
        <p className="pt-kick">{T.todayKick}</p>
        {title(T.doneTitle)}
        {now?.unit?.title && now.unit.state && (
          <p>
            {T.doneMap(now.unit.title)} <b>{STATE_WORDS[now.unit.state] ?? ''}</b> {T.doneOnMap}
          </p>
        )}
        <p>
          {T.doneToday} {dep && T.nextDep(departureWords(dep))}
        </p>
        {plan.checked === false && (
          <p data-plan-boussole-line>
            {T.boussoleLine}{' '}
            <Link className="pt-link" to="/espace/boussole" data-plan-boussole>
              {bare(T.boussoleLink)}
            </Link>
          </p>
        )}
        <div className="pt-row">
          <Link className="pt-go" to="/espace/jeux" onClick={() => fx('press')} data-plan-play>
            <Icon id="play" />
            {T.play}
          </Link>
          {free}
        </div>
      </>
    ),
    missed: () => (
      <>
        <p className="pt-kick">{T.todayKick}</p>
        {title(T.missedTitle(weekdayName(now.missedOn ?? today)))}
        <p>{T.missedBody}</p>
        <div className="pt-row">
          <button type="button" className="pt-go" disabled={busy} onClick={start} data-plan-now>
            <Icon id="play" />
            {bare(T.missedNow(plan.minutes ?? 15))}
          </button>
          {deferDay(plan) && (
            <button
              type="button"
              className="pt-go pt-quiet"
              disabled={busy}
              onClick={() => act(() => deferSession(token, deferDay(plan)))}
              data-plan-defer
            >
              {T.missedLater(weekdayName(deferDay(plan)))}
            </button>
          )}
        </div>
      </>
    ),
    rest: () => (
      <>
        <p className="pt-kick">{T.todayKick}</p>
        {title(T.restTitle)}
        {dep && <p>{T.nextDep(departureWords(dep))}</p>}
        {planMinutes()}
        <div className="pt-row">
          {steps.length > 0 && (
            <button type="button" className="pt-go" disabled={busy} onClick={start} data-plan-start="extra">
              <Icon id="play" />
              {bare(T.restGo(plan.minutes ?? 15))}
            </button>
          )}
          {free}
        </div>
      </>
    ),
  }[view];

  return (
    <PortStage screen="plan" data-plan-page data-plan-status={status}>
      <PlanScene
        plan={plan}
        view={view}
        steps={steps}
        current={cur}
        hat={hat}
        picked={picked}
        fresh={party}
        onTap={onTap}
        onBrevet={() => {
          fx('open');
          setPanel('voyage');
        }}
      />
      <PortHead back={{ to: '/espace', label: T.back }} title={T.title}>
        {plan && plan.ready !== false && (
          <>
            <button
              type="button"
              className="pt-link"
              onClick={() => {
                fx('open');
                setPanel('parent');
              }}
              data-plan-parent
            >
              {T.parentLink}
            </button>
            {!running && (
              <Link
                className={`pt-knob${test ? ' pt-noted' : ''}`}
                to="/espace/controle"
                onClick={() => fx('press')}
                title={test ? T.testSetTitle(test.unit?.title ?? '', weekdayName(test.on)) : T.testHint}
                data-plan-test
              >
                {test && <Icon id="ok" />}
                {test ? bare(T.testSet(weekdayName(test.on))) : T.testAsk}
              </Link>
            )}
          </>
        )}
      </PortHead>

      <section
        className="pt-berth"
        data-plan-board
        data-plan-state={view ?? undefined}
        data-plan-minutes={plan ? sessionMinutes(steps, plan.minutes) : undefined}
      >
        {body?.()}
      </section>

      {plan?.testAfter && !running ? (
        <div className="pt-plan-feel" data-plan-say>
          <TestFeeling plan={plan} token={token} setPlan={setPlan} />
        </div>
      ) : (
        <div className={`pt-card pt-plan-say${running ? ' pt-right-of' : ''}`} aria-live="polite" data-plan-say>
          {day && <b>{dayHolds(day, today)}</b>} {zeroLine}
          {status === 'error' && (
            <button type="button" className="pt-link" onClick={reload}>
              {T.retry}
            </button>
          )}
        </div>
      )}
      {view && view !== 'notReady' && (
        <p className="pt-plan-count" data-plan-count={`${week.done ?? 0}/${week.total ?? 3}`}>
          {T.week(sessionsLine(week.done ?? 0, week.total ?? 3))}
        </p>
      )}

      {plan && plan.ready !== false && (
        <VoyageSheet plan={plan} open={panel === 'voyage'} onClose={closePanel} />
      )}
      {panel === 'parent' && <ParentSheet token={token} onClose={closePanel} />}
    </PortStage>
  );
}

const STATE_WORDS = { ready: 'prêt', almost: 'presque', to_work: 'à travailler', not_measured: 'pas mesuré' };

/** « Tu as combien de temps ? » 5, 15 or 30 minutes — the server redraws the steps. */
function Minutes({ value, busy, onPick, label = T.howLong }) {
  return (
    <div className="pt-lens" role="group" aria-label={label} data-plan-lens>
      <span>{label}</span>
      {[5, 15, 30].map((m) => (
        <button
          key={m}
          type="button"
          aria-pressed={value === m}
          disabled={busy}
          onClick={() => value !== m && (fx('press'), onPick(m))}
          data-plan-len={m}
        >
          {T.min(m)}
        </button>
      ))}
    </div>
  );
}
