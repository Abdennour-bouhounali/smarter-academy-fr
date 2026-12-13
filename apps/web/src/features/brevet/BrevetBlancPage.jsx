/**
 * « BREVET BLANC » — /espace/brevet-blanc (owner's map, 2026-12-13: « Espace brevet: exercises in the exam's format and a
 * countdown to 28 June. Mock exams by April. »). A paper assembled from the exam-format sheets of the banks, across the
 * chapters his class has seen (« Ma boussole › Ta classe »), else all chapters with content — and the screen says which.
 * Its shape is the 2027 paper's: part 1 automatisms without a calculator, part 2 problems, marked on 20; its length is
 * a « mini brevet blanc » of about 45 minutes, because the bank's sheets are shorter than a brevet's exercises
 * (assemble.js). Four screens on the hub's stage (beside the nav bar, nothing scrolls):
 *   home        the countdown, what this paper is, which chapters, « Commencer » or « Reprendre », his last mark;
 *   sit         one exercise per page, the answers in the practice space's own fields, NO verdict, no hint; a clock he
 *               can hide, which never ends anything (« le temps conseillé est écoulé, tu peux finir »); « Je reviens plus
 *               tard » keeps everything on this device (store.js);
 *   result      the copy in the brevet's shape — points per exercise and per part, the total on 20, the chapters to take
 *               back with ONE door to « Ton plan »;
 *   correction  every exercise's correction, only after the hand-in: his answer, its points, the bank's model solution.
 * Each answered step goes to the practice engine exactly as a lesson's sitting sends it (`kit/bankEvidence.js`): the
 * server re-computes the verdict.
 */
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { isFeatureOn } from '../../config/features';
import { fetchCompass } from '../../services/compassService';
import HubStage, { Art, Scene } from '../hub/HubStage';
import { skyScene, zFace } from '../hub/doorArt';
import MathText from '../../lessons/common/components/MathText';
import ProblemTable from '../../lessons/common/components/ProblemTable';
import StatementFigure from '../../lessons/common/components/StatementFigure';
import Fit from '../../lessons/common/gameworld/kit/Fit';
import { Field } from '../../lessons/common/gameworld/kit/ExamSitting';
import { flushSittings, sendSitting, uuid } from '../../lessons/common/gameworld/kit/bankEvidence';
import { useMusic } from '../../sound/useSound';
import { advisedMinutes, assemblePaper, paperFromRefs, refsOf, scopeOf, SCALE } from './assemble';
import { brevetCatalogue, chaptersOf, loadSheet } from './catalogue';
import Countdown from './Countdown';
import { dealChoices, emptyExercises, exercisesOf, fmt, markOf, modelOf, paperView, resultOf, sheetsOf, writtenOf, answered } from './paper';
import { pushHistory, readCurrent, readHistory, usedIds, writeCurrent } from './store';
import { useExamDate } from './useExamDate';
import '../../lessons/common/gameworld/kit/examSitting.css';
import './brevet.css';

const clock = (s) => `${Math.floor(s / 60)}${' '}min`;
const FAST = () => import.meta.env.DEV && typeof window !== 'undefined' && window.__paperFast;

/** The view of a stored paper, its choice lists dealt anew. */
function viewOf(paper, catalogue) {
  const by = new Map(catalogue.map((l) => [l.lesson, l]));
  const view = paperView(paper, (lesson) => by.get(lesson) ?? {});
  return { ...view, parts: view.parts.map((p) => ({ ...p, exercises: p.exercises.map((e) => ({ ...e, questions: e.questions.map((q) => dealChoices(q)) })) })) };
}

export default function BrevetBlancPage() {
  const { t } = useTranslation('brevet');
  useDocumentMeta(t('meta'));
  const { token } = useContext(AuthContext);
  const exam = useExamDate();
  const catalogue = useMemo(() => brevetCatalogue('3e'), []);
  const [classUnits, setClassUnits] = useState(undefined); // undefined: asking; null: not said
  const [scope, setScope] = useState(null); // 'class' | 'all'
  const [screen, setScreen] = useState('home');
  const [current, setCurrent] = useState(() => readCurrent());
  const [history, setHistory] = useState(() => readHistory());
  const [view, setView] = useState(null);
  const [failed, setFailed] = useState(false);
  const [review, setReview] = useState(null); // { view, answers, result }

  // copies of earlier sittings still waiting to be sent go now (as when a lesson's exam space opens)
  useEffect(() => {
    if (token) flushSittings(token).catch(() => {});
  }, [token]);

  useEffect(() => {
    if (!token || !isFeatureOn('compass')) {
      setClassUnits(null);
      return undefined;
    }
    let live = true;
    fetchCompass(token).then(
      (c) => live && setClassUnits(Array.isArray(c?.profile?.units) ? c.profile.units : null),
      () => live && setClassUnits(null),
    );
    return () => {
      live = false;
    };
  }, [token]);

  const classScope = useMemo(
    () => (classUnits && classUnits.length ? scopeOf(catalogue, classUnits) : []),
    [catalogue, classUnits],
  );
  const allScope = useMemo(() => scopeOf(catalogue, null), [catalogue]);
  const classOk = classScope.length >= 4;
  const chosen = scope ?? (classOk ? 'class' : 'all');
  const lessons = chosen === 'class' && classOk ? classScope : allScope;

  const start = async () => {
    setScreen('loading');
    setFailed(false);
    const seed = `${Date.now()}`;
    const paper = await assemblePaper({ seed, lessons, used: usedIds(), load: loadSheet }).catch(() => null);
    if (!paper) {
      setFailed(true);
      setScreen('home');
      return;
    }
    const c = {
      seed,
      scope: chosen,
      refs: refsOf(paper),
      advised: advisedMinutes(paper),
      answers: {},
      page: 0,
      elapsed: 0,
      hideClock: false,
      startedAt: new Date().toISOString(),
    };
    writeCurrent(c);
    setCurrent(c);
    setView(viewOf(paper, catalogue));
    setScreen('sit');
  };

  const resume = async () => {
    setScreen('loading');
    const paper = await paperFromRefs(current.seed, current.refs, loadSheet).catch(() => null);
    if (!paper) {
      // a sheet of the bank is gone: this paper cannot be sat again — it is let go, never half-shown
      writeCurrent(null);
      setCurrent(null);
      setFailed(true);
      setScreen('home');
      return;
    }
    setView(viewOf(paper, catalogue));
    setScreen('sit');
  };

  const readCorrection = async (h) => {
    setScreen('loading');
    const paper = await paperFromRefs(h.seed, h.refs, loadSheet).catch(() => null);
    if (!paper) {
      setFailed(true);
      setScreen('home');
      return;
    }
    const v = viewOf(paper, catalogue);
    setReview({ view: v, answers: h.answers ?? {}, result: resultOf(v, h.answers ?? {}) });
    setScreen('result');
  };

  const handIn = (answers) => {
    const result = resultOf(view, answers);
    const entry = { at: new Date().toISOString(), seed: current.seed, refs: current.refs, answers, total: result.total, scale: SCALE };
    pushHistory(entry);
    writeCurrent(null);
    setCurrent(null);
    setHistory(readHistory());
    setReview({ view, answers, result });
    setScreen('result');
    // every answered step, a first and only try, to the practice engine — one copy per exercise (its lesson, its level)
    const sheets = sheetsOf(view, answers, uuid);
    (async () => {
      for (const s of sheets) await sendSitting(token, s);
    })();
  };

  const leave = (state) => {
    const c = { ...current, ...state };
    writeCurrent(c);
    setCurrent(c);
    setScreen('home');
  };

  if (screen === 'sit' && view && current)
    return <Sitting view={view} saved={current} onLeave={leave} onHandIn={handIn} t={t} />;
  if (screen === 'result' && review) return <Result review={review} onCorrection={() => setScreen('correction')} onHome={() => setScreen('home')} t={t} />;
  if (screen === 'correction' && review) return <Correction review={review} onBack={() => setScreen('result')} t={t} />;
  return (
    <Home
      t={t}
      exam={exam}
      loading={screen === 'loading' || classUnits === undefined}
      failed={failed}
      current={current}
      last={history[0] ?? null}
      chosen={chosen}
      classOk={classOk}
      classSaid={Boolean(classUnits && classUnits.length)}
      setScope={setScope}
      chapters={chaptersOf(lessons)}
      onStart={start}
      onResume={resume}
      onCorrection={readCorrection}
    />
  );
}

/* ───────────────────────────── home ───────────────────────────── */

function Home({ t, exam, loading, failed, current, last, chosen, classOk, classSaid, setScope, chapters, onStart, onResume, onCorrection }) {
  const scene = useMemo(() => skyScene(668), []);
  const names = chapters.map((c) => c.title);
  const shownNames = names.length > 4 ? `${names.slice(0, 4).join(', ')}${t('home.andMore', { count: names.length - 4 })}` : names.join(', ');
  const doneSteps = current ? Object.keys(current.answers ?? {}).length : 0;
  return (
    <HubStage screen="brevet-blanc" data-brevet-blanc="home">
      <Scene html={scene} />
      <div className="hb-hud">
        <h1 className="hb-toon bb-title">{t('title')}</h1>
        <span className="hb-chip bb-mini">{t('home.mini')}</span>
      </div>

      <section className="bb-home-paper hb-pop" data-brevet-format>
        <h2>{t('home.what')}</h2>
        <ol className="bb-parts">
          <li>
            <b>{t('home.part1')}</b>
            <span>{t('home.part1Line')}</span>
          </li>
          <li>
            <b>{t('home.part2')}</b>
            <span>{t('home.part2Line')}</span>
          </li>
        </ol>
        <p className="bb-honest">{t('home.honest')}</p>
        <div className="bb-scope" role="radiogroup" aria-label={t('home.scope')}>
          <button
            type="button"
            role="radio"
            aria-checked={chosen === 'class'}
            disabled={!classOk}
            className={`bb-pill${chosen === 'class' ? ' bb-on' : ''}`}
            onClick={() => setScope('class')}
            data-brevet-scope="class"
          >
            {t('home.scopeClass')}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={chosen === 'all'}
            className={`bb-pill${chosen === 'all' ? ' bb-on' : ''}`}
            onClick={() => setScope('all')}
            data-brevet-scope="all"
          >
            {t('home.scopeAll')}
          </button>
        </div>
        <p className="bb-scope-line" data-brevet-scope-line={chosen}>
          {chosen === 'class'
            ? t('home.onClass', { list: shownNames })
            : classSaid
              ? classOk
                ? t('home.onAll', { list: shownNames })
                : t('home.classTooSmall')
              : t('home.classNotSaid')}
        </p>
      </section>

      <aside className="bb-home-side">
        <Countdown exam={exam} className="hb-pop" />
        <div className="bb-say">
          <Art className="bb-face" html={zFace()} />
          <p className="hb-bub" data-brevet-say>
            {failed ? t('home.failed') : current ? t('home.resumeSay', { count: doneSteps }) : t('home.say')}
          </p>
        </div>
        {current ? (
          <button type="button" className="hb-btn hb-y bb-go" onClick={onResume} disabled={loading} data-brevet-resume>
            <i className="hb-tri" aria-hidden="true" /> {t('home.resume')}
          </button>
        ) : (
          <button type="button" className="hb-btn hb-y bb-go" onClick={onStart} disabled={loading} data-brevet-start>
            <i className="hb-tri" aria-hidden="true" /> {loading ? t('home.preparing') : t('home.start')}
          </button>
        )}
        {last && !current && (
          <p className="bb-last" data-brevet-last>
            {t('home.last', { mark: fmt(last.total), scale: last.scale ?? SCALE })}{' '}
            <button type="button" className="bb-link" onClick={() => onCorrection(last)} data-brevet-last-open>
              {t('home.lastOpen')}
            </button>
          </p>
        )}
      </aside>
    </HubStage>
  );
}

/* ───────────────────────────── the sitting ───────────────────────────── */

/** A statement of the bank: its figure, its paragraphs, its formulas, its table. */
function Statement({ e }) {
  return (
    <>
      {e.figure && (
        <div className="bb-figure">
          <StatementFigure {...e.figure} maxWidth="100%" />
        </div>
      )}
      {e.statement.split('\n\n').map((p, i) => (
        <div key={i} className="bb-statement">
          <MathText>{p}</MathText>
        </div>
      ))}
      {e.formulas.length > 0 && (
        <p className="bb-formulas">
          {e.formulas.map((f) => (
            <MathText key={f}>{`$${f}$`}</MathText>
          ))}
        </p>
      )}
      {e.table && <ProblemTable {...e.table} />}
    </>
  );
}

const Num = ({ q }) => (
  <b className="bb-n">
    {Number(q.step) || q.step})
    {q.sub && ` ${q.sub})`}
  </b>
);

function Sitting({ view, saved, onLeave, onHandIn, t }) {
  useMusic('brevet-blanc', { track: null }); // an exam is silent (SOUND.md), as a lesson's sitting is
  const all = useMemo(() => exercisesOf(view), [view]);
  const [answers, setAnswers] = useState(saved.answers ?? {});
  const [page, setPage] = useState(Math.min(saved.page ?? 0, all.length - 1));
  const [elapsed, setElapsed] = useState(saved.elapsed ?? 0);
  const [hideClock, setHideClock] = useState(Boolean(saved.hideClock));
  const [ask, setAsk] = useState(null); // null | { empty: number[] } | { sure: true }
  const reminded = useRef(false);
  const handed = useRef(false);
  const advised = (saved.advised ?? advisedMinutes(view)) * 60;
  const state = useRef({});
  state.current = { answers, page, elapsed, hideClock };

  // the clock runs while the page is in front of him; it never ends anything
  useEffect(() => {
    const id = setInterval(() => {
      if (typeof document === 'undefined' || document.visibilityState === 'visible') setElapsed((s) => s + (FAST() ? 60 : 1));
    }, 1000);
    return () => clearInterval(id);
  }, []);
  // kept on this device at every change, and every few seconds of the clock
  useEffect(() => {
    writeCurrent({ ...saved, answers, page, hideClock, elapsed: state.current.elapsed });
  }, [answers, page, hideClock]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (elapsed % 5 === 0) writeCurrent({ ...saved, ...state.current });
  }, [elapsed]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const keep = () => !handed.current && writeCurrent({ ...saved, ...state.current });
    window.addEventListener('pagehide', keep);
    return () => {
      window.removeEventListener('pagehide', keep);
      keep();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const e = all[page];
  const part = view.parts.find((p) => p.key === e.part);
  const over = elapsed >= advised;
  const typedOf = (x) => x.questions.filter((q) => !q.paper);
  const doneOf = (x) => typedOf(x).filter((q) => answered(q, answers[q.id])).length;
  const go = (i) => {
    setAsk(null);
    setPage(Math.max(0, Math.min(all.length - 1, i)));
  };
  const askHand = () => {
    const empty = reminded.current ? [] : emptyExercises(view, answers).filter((i) => i !== page);
    if (empty.length) {
      reminded.current = true;
      setAsk({ empty });
      return;
    }
    setAsk({ sure: true });
  };
  const label = (x) => (x.part === 'auto' ? t('sit.autoShort', { n: x.n }) : t('sit.probShort', { n: x.n }));

  return (
    <HubStage screen="brevet-blanc" data-brevet-blanc="sit">
      <div className="bb-desk" aria-hidden="true" />
      <div className="hb-hud bb-sit-hud">
        <h1 className="hb-toon bb-title bb-title-s">{t('title')}</h1>
        {hideClock ? (
          <button type="button" className="hb-btn bb-small" onClick={() => setHideClock(false)} data-brevet-clock-show>
            {t('sit.showClock')}
          </button>
        ) : (
          <span className="hb-chip bb-clock" data-brevet-clock={elapsed}>
            {t('sit.clock', { spent: clock(elapsed), advised: clock(advised) })}
            <button type="button" className="bb-link" onClick={() => setHideClock(true)} data-brevet-clock-hide>
              {t('sit.hideClock')}
            </button>
          </span>
        )}
        <span className="hb-sp" />
        <button type="button" className="hb-btn bb-small" onClick={() => onLeave(state.current)} data-brevet-leave>
          {t('sit.leave')}
        </button>
        <button type="button" className="hb-btn hb-y bb-small" onClick={askHand} data-brevet-hand>
          {t('sit.hand')}
        </button>
      </div>

      <nav className="bb-tabs" aria-label={t('sit.pages')}>
        {view.parts.map((p) => (
          <div key={p.key} className="bb-tabgroup">
            <span>{p.key === 'auto' ? t('sit.part1') : t('sit.part2')}</span>
            {p.exercises.map((x) => {
              const i = all.indexOf(x);
              return (
                <button
                  key={x.id}
                  type="button"
                  className={`bb-tab${i === page ? ' bb-on' : ''}${ask?.empty?.includes(i) ? ' bb-empty' : ''}`}
                  onClick={() => go(i)}
                  aria-current={i === page ? 'page' : undefined}
                  data-brevet-page={i}
                >
                  {x.n}
                  <i>
                    {doneOf(x)}/{typedOf(x).length}
                  </i>
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {over && !hideClock && (
        <p className="bb-note" role="status" data-brevet-time-over>
          {t('sit.timeOver')}
        </p>
      )}

      {all.map((x, i) => (
        <section key={x.id} className="bb-sheet" hidden={i !== page} data-brevet-sheet={x.id}>
          <header className="bb-band">
            <b>{label(x)}</b>
            <span>{t('sit.points', { count: x.points, points: fmt(x.points) })}</span>
            <em className={x.calculator ? 'bb-calc-on' : 'bb-calc-off'}>{x.calculator ? t('sit.calcOn') : t('sit.calcOff')}</em>
          </header>
          <div className="bb-cols">
            <Fit floor={12} min={0.6} className="bb-fit bb-left">
              <Statement e={x} />
            </Fit>
            <Fit floor={12} min={0.6} className="bb-fit bb-right">
              <ol className="bb-steps">
                {x.questions.map((q) => (
                  <li key={q.id} data-brevet-step={q.id}>
                    <div className="bb-ask">
                      <Num q={q} />{' '}
                      {q.lead && (
                        <>
                          <MathText>{q.lead}</MathText>{' '}
                        </>
                      )}
                      <MathText>{q.text}</MathText>
                    </div>
                    <Field q={q} value={answers[q.id]} onChange={(v) => setAnswers((a) => ({ ...a, [q.id]: v }))} />
                  </li>
                ))}
              </ol>
            </Fit>
          </div>
        </section>
      ))}

      <footer className="bb-foot">
        <button type="button" className="hb-btn bb-small" disabled={page === 0} onClick={() => go(page - 1)} data-brevet-prev>
          ‹ {t('sit.prev')}
        </button>
        <span className="bb-where">{part.key === 'auto' ? t('sit.part1') : t('sit.part2')}</span>
        {ask?.empty ? (
          <span className="bb-ask-box" role="status" data-brevet-empty={ask.empty.join(',')}>
            {t('sit.emptyLeft', { list: ask.empty.map((i) => label(all[i])).join(', '), count: ask.empty.length })}
            <button type="button" className="hb-btn bb-small" onClick={() => go(ask.empty[0])} data-brevet-empty-go>
              {t('sit.emptyGo')}
            </button>
          </span>
        ) : ask?.sure ? (
          <span className="bb-ask-box" role="status">
            {t('sit.sure')}
            <button type="button" className="hb-btn hb-y bb-small" onClick={() => {
                handed.current = true;
                onHandIn(answers);
              }}
              data-brevet-hand-yes>
              {t('sit.yes')}
            </button>
            <button type="button" className="hb-btn bb-small" onClick={() => setAsk(null)} data-brevet-hand-no>
              {t('sit.no')}
            </button>
          </span>
        ) : (
          <button type="button" className="hb-btn bb-small" disabled={page === all.length - 1} onClick={() => go(page + 1)} data-brevet-next>
            {t('sit.next')} ›
          </button>
        )}
      </footer>
    </HubStage>
  );
}

/* ───────────────────────────── the result ───────────────────────────── */

function Result({ review, onCorrection, onHome, t }) {
  const scene = useMemo(() => skyScene(668), []);
  const { result } = review;
  const planOn = isFeatureOn('compass');
  return (
    <HubStage screen="brevet-blanc" data-brevet-blanc="result">
      <Scene html={scene} />
      <div className="hb-hud">
        <button type="button" className="hb-btn" onClick={onHome} data-brevet-home>
          ‹ {t('title')}
        </button>
        <h1 className="hb-toon bb-title">{t('result.title')}</h1>
      </div>
      <section className="bb-copy hb-pop" data-brevet-result={result.total}>
        <p className="bb-total">
          <b>{fmt(result.total)}</b>
          <i>/ {result.scale}</i>
        </p>
        <ul className="bb-lines">
          {result.exercises.map((x) => (
            <li key={x.id} data-brevet-line={x.id}>
              <span className="bb-line-name">
                {x.part === 'auto' ? t('sit.autoShort', { n: x.n }) : t('sit.probShort', { n: x.n })}
                <small>{x.unitTitle}</small>
              </span>
              <span className="bb-bar" aria-hidden="true">
                <i style={{ width: `${x.points ? (x.got / x.points) * 100 : 0}%` }} />
              </span>
              <b>
                {fmt(x.got)}{'\u00a0'}/{'\u00a0'}{fmt(x.points)}
              </b>
            </li>
          ))}
        </ul>
        <p className="bb-parts-line">
          {result.parts.map((p) => (
            <span key={p.key}>
              {p.key === 'auto' ? t('sit.part1') : t('sit.part2')}{'\u00a0'}: <b>{fmt(p.got)}{'\u00a0'}/{'\u00a0'}{p.points}</b>
            </span>
          ))}
        </p>
      </section>
      <aside className="bb-result-side">
        <div className="bb-take hb-pop" data-brevet-takeback={result.takeBack.length}>
          <h2>{result.takeBack.length ? t('result.takeBack') : t('result.allGood')}</h2>
          {result.takeBack.length > 0 && (
            <ul>
              {result.takeBack.slice(0, 4).map((c) => (
                <li key={c.unit}>{c.title}</li>
              ))}
            </ul>
          )}
          {planOn && (
            <Link to="/espace/plan" className="hb-btn hb-y bb-go" data-brevet-plan>
              <i className="hb-tri" aria-hidden="true" /> {t('result.plan')}
            </Link>
          )}
        </div>
        <button type="button" className="hb-btn bb-go" onClick={onCorrection} data-brevet-correction>
          {t('result.correction')}
        </button>
      </aside>
    </HubStage>
  );
}

/* ───────────────────────────── the correction (after the sitting only) ───────────────────────────── */

function Correction({ review, onBack, t }) {
  const all = useMemo(() => exercisesOf(review.view), [review]);
  const [page, setPage] = useState(0);
  const [step, setStep] = useState(0);
  const e = all[page];
  const q = e.questions[Math.min(step, e.questions.length - 1)];
  const label = useCallback((x) => (x.part === 'auto' ? t('sit.autoShort', { n: x.n }) : t('sit.probShort', { n: x.n })), [t]);
  const got = (x) => markOf(x, review.answers[x.id]);
  const turn = (i) => {
    setPage(i);
    setStep(0);
  };
  const w = writtenOf(q, review.answers[q.id]);
  return (
    <HubStage screen="brevet-blanc" data-brevet-blanc="correction">
      <div className="bb-desk" aria-hidden="true" />
      <div className="hb-hud bb-sit-hud">
        <button type="button" className="hb-btn bb-small" onClick={onBack} data-brevet-back>
          ‹ {t('correction.back')}
        </button>
        <h1 className="hb-toon bb-title bb-title-s">{t('correction.title')}</h1>
      </div>
      <nav className="bb-tabs">
        {all.map((x, i) => (
          <button
            key={x.id}
            type="button"
            className={`bb-tab bb-tab-wide${i === page ? ' bb-on' : ''}`}
            onClick={() => turn(i)}
            data-brevet-correction-page={i}
          >
            {label(x)}
          </button>
        ))}
      </nav>
      <section className="bb-sheet" data-brevet-correction-sheet={e.id}>
        <header className="bb-band">
          <b>{label(e)}</b>
          <span>{e.unitTitle}</span>
          <em className="bb-calc-on">
            {fmt(e.questions.reduce((sum, x) => sum + got(x), 0))}{'\u00a0'}/{'\u00a0'}{fmt(e.points)}
          </em>
        </header>
        <div className="bb-cols">
          <Fit key={`l${e.id}`} floor={12} min={0.6} className="bb-fit bb-left">
            <Statement e={e} />
            <ol className="bb-steps bb-steps-c">
              {e.questions.map((x, k) => (
                <li key={x.id}>
                  <button
                    type="button"
                    className={`bb-pick${x === q ? ' bb-on' : ''}`}
                    onClick={() => setStep(k)}
                    data-brevet-correction-step={k}
                  >
                    <span>
                      <Num q={x} /> <MathText>{x.text}</MathText>
                    </span>
                    {!x.paper && (
                      <b className={got(x) >= x.points ? 'bb-full' : 'bb-part'} data-brevet-step-mark={got(x)}>
                        {fmt(got(x))}{'\u00a0'}/{'\u00a0'}{fmt(x.points)}
                      </b>
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </Fit>
          <Fit key={`r${e.id}-${q.id}`} floor={12} min={0.6} className="bb-fit bb-right">
            <div className="bb-corr" data-brevet-correction-of={q.id}>
              <div className="bb-ask">
                <Num q={q} /> {q.lead && <MathText>{q.lead}</MathText>} <MathText>{q.text}</MathText>
              </div>
              <div className="bb-his">
                <span>{t('correction.his')}</span>{' '}
                {q.paper ? <i>{t('correction.onPaper')}</i> : w ? <span className="bb-ink"><MathText>{w}</MathText></span> : <i>{t('correction.none')}</i>}
              </div>
              <div className="bb-model">
                <span>{t('correction.model')}</span>
                {modelOf(q).map((line, k) => (
                  <div key={k} className="bb-model-line">
                    <MathText>{line}</MathText>
                  </div>
                ))}
              </div>
            </div>
          </Fit>
        </div>
      </section>
    </HubStage>
  );
}
