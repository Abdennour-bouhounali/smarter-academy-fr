/**
 * « BREVET BLANC » — /espace/brevet-blanc (owner's map, 2026-12-13: « Espace brevet: exercises in the exam's format and a
 * countdown to 28 June. Mock exams by April. »). A paper assembled from the exam-format sheets of the banks, across the
 * chapters his class has seen (« Ma boussole › Ta classe »), else all chapters with content — and the screen says which.
 * Its shape is the 2027 paper's: part 1 automatisms without a calculator, part 2 problems, marked on 20; its length is
 * a « mini brevet blanc » of about 45 minutes, because the bank's sheets are shorter than a brevet's exercises
 * (assemble.js). Four screens on the port's stage (founder, 2026-12-17; beside the nav bar, nothing scrolls):
 *   home        the exam desk: the paper's first page, which chapters, « Commencer » or « Reprendre », his last mark, the
 *               calendar of the countdown;
 *   sit         the copy alone, no scene: one exercise per page, the answers in the practice space's own fields, NO verdict, no hint; a clock he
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
import PortStage, { Draw, Icon, Scene, ZeroArt } from '../hub/PortStage';
import { PortHead } from '../hub/PortKit';
import { desk } from '../hub/portArt';
import { useHat } from '../hub/useHat';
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
import { calculator, eraser, pencil, underPaper } from './examDeskArt';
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

/** Where the paper lies on the desk. */
const PAPER = { x: 430, y: 74, w: 468, h: 590 };

const Calculator = ({ allowed }) => (
  <svg viewBox="0 0 56 64" aria-hidden="true" dangerouslySetInnerHTML={{ __html: calculator(allowed) }} />
);

function Home({ t, exam, loading, failed, current, last, chosen, classOk, classSaid, setScope, chapters, onStart, onResume, onCorrection }) {
  const names = chapters.map((c) => c.title);
  const shownNames = names.length > 4 ? `${names.slice(0, 4).join(', ')}${t('home.andMore', { count: names.length - 4 })}` : names.join(', ');
  const doneSteps = current ? Object.keys(current.answers ?? {}).length : 0;
  return (
    <PortStage screen="brevet-blanc" data-brevet-blanc="home">
      <Scene aria-hidden="true">
        <Draw html={desk() + underPaper(PAPER.x, PAPER.y, PAPER.w, PAPER.h) + pencil(1068, 560) + eraser(1120, 640)} />
      </Scene>
      <PortHead back={{ to: '/espace/entrainement', label: t('home.back') }} title={t('title')} />

      <div className="pt-bb-do">
        <p className="pt-bb-say" data-brevet-say>
          {failed ? t('home.failed') : current ? t('home.resumeSay', { count: doneSteps }) : t('home.say')}
        </p>
        {current ? (
          <button type="button" className="pt-go" onClick={onResume} disabled={loading} data-brevet-resume>
            <Icon id="play" /> {t('home.resume')}
          </button>
        ) : (
          <button type="button" className="pt-go" onClick={onStart} disabled={loading} data-brevet-start>
            {!loading && <Icon id="play" />} {loading ? t('home.preparing') : t('home.start')}
          </button>
        )}
        {last && !current && (
          <p data-brevet-last>
            {t('home.last', { mark: fmt(last.total), scale: last.scale ?? SCALE })}{' '}
            <button type="button" className="pt-link" onClick={() => onCorrection(last)} data-brevet-last-open>
              {t('home.lastOpen')}
            </button>
          </p>
        )}
      </div>
      <Countdown exam={exam} className="pt-bb-count" />

      <section className="pt-card pt-bb-paper" style={{ left: PAPER.x, top: PAPER.y, width: PAPER.w, height: PAPER.h }} data-brevet-format>
        <h2>{t('home.mini')}</h2>
        <p>{t('home.what')}</p>
        <ol>
          <li>
            <Calculator allowed={false} />
            <span>
              <b>{t('home.part1')}</b>
              {t('home.part1Line')}
            </span>
          </li>
          <li>
            <Calculator allowed />
            <span>
              <b>{t('home.part2')}</b>
              {t('home.part2Line')}
            </span>
          </li>
        </ol>
        <p className="pt-mut">{t('home.honest')}</p>
      </section>

      <div className="pt-bb-scope">
        <h2>{t('home.scope')}</h2>
        <div role="radiogroup" aria-label={t('home.scope')}>
          <button
            type="button"
            role="radio"
            aria-checked={chosen === 'class'}
            disabled={!classOk}
            onClick={() => setScope('class')}
            data-brevet-scope="class"
          >
            <i /> {t('home.scopeClass')}
          </button>
          <button type="button" role="radio" aria-checked={chosen === 'all'} onClick={() => setScope('all')} data-brevet-scope="all">
            <i /> {t('home.scopeAll')}
          </button>
        </div>
        <p data-brevet-scope-line={chosen}>
          {chosen === 'class'
            ? t('home.onClass', { list: shownNames })
            : classSaid
              ? classOk
                ? t('home.onAll', { list: shownNames })
                : t('home.classTooSmall')
              : t('home.classNotSaid')}
        </p>
      </div>
    </PortStage>
  );
}

/* ───────────────────────────── the sitting ───────────────────────────── */

/** A statement of the bank: its figure, its paragraphs, its formulas, its table. */
function Statement({ e }) {
  return (
    <>
      {e.figure && (
        <div className="pt-bb-figure">
          <StatementFigure {...e.figure} maxWidth="100%" />
        </div>
      )}
      {e.statement.split('\n\n').map((p, i) => (
        <div key={i} className="pt-bb-statement">
          <MathText>{p}</MathText>
        </div>
      ))}
      {e.formulas.length > 0 && (
        <p className="pt-bb-formulas">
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
  <b className="pt-bb-n">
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
    <PortStage screen="brevet-blanc" data-brevet-blanc="sit">
      <header className="pt-bb-bar">
        <h1>{t('title')}</h1>
        {hideClock ? (
          <button type="button" className="pt-link" onClick={() => setHideClock(false)} data-brevet-clock-show>
            {t('sit.showClock')}
          </button>
        ) : (
          <span className="pt-bb-clock" data-brevet-clock={elapsed}>
            {t('sit.clock', { spent: clock(elapsed), advised: clock(advised) })}
            <button type="button" className="pt-link" onClick={() => setHideClock(true)} data-brevet-clock-hide>
              {t('sit.hideClock')}
            </button>
          </span>
        )}
        <span className="pt-bb-gap" />
        <button type="button" className="pt-key" onClick={() => onLeave(state.current)} data-brevet-leave>
          {t('sit.leave')}
        </button>
        <button type="button" className="pt-key pt-main" onClick={askHand} data-brevet-hand>
          {t('sit.hand')}
        </button>
      </header>

      <nav className="pt-bb-pips" aria-label={t('sit.pages')}>
        {view.parts.map((p) => (
          <div key={p.key}>
            <span>{p.key === 'auto' ? t('sit.part1') : t('sit.part2')}</span>
            {p.exercises.map((x) => {
              const i = all.indexOf(x);
              return (
                <button
                  key={x.id}
                  type="button"
                  className={`${doneOf(x) === typedOf(x).length ? 'pt-all' : ''}${ask?.empty?.includes(i) ? ' pt-empty' : ''}`}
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
        <p className="pt-bb-note" role="status" data-brevet-time-over>
          {t('sit.timeOver')}
        </p>
      )}

      {all.map((x, i) => (
        <section key={x.id} className="pt-card pt-bb-copy" hidden={i !== page} data-brevet-sheet={x.id}>
          <header className="pt-bb-band">
            <b>{label(x)}</b>
            <span>{t('sit.points', { count: x.points, points: fmt(x.points) })}</span>
            <em data-brevet-calc={x.calculator ? 'on' : 'off'}>
              <Calculator allowed={x.calculator} />
              {x.calculator ? t('sit.calcOn') : t('sit.calcOff')}
            </em>
          </header>
          <div className="pt-bb-cols">
            <Fit floor={12} min={0.6} className="pt-bb-fit">
              <Statement e={x} />
            </Fit>
            <Fit floor={12} min={0.6} className="pt-bb-fit">
              <ol className="pt-bb-steps">
                {x.questions.map((q) => (
                  <li key={q.id} data-brevet-step={q.id}>
                    <div className="pt-bb-ask">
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

      <footer className="pt-bb-foot">
        <button type="button" className="pt-key" disabled={page === 0} onClick={() => go(page - 1)} data-brevet-prev>
          <Icon id="left" /> {t('sit.prev')}
        </button>
        <span className="pt-bb-where">{part.key === 'auto' ? t('sit.part1') : t('sit.part2')}</span>
        {ask?.empty ? (
          <span className="pt-card pt-bb-askbox" role="status" data-brevet-empty={ask.empty.join(',')}>
            {t('sit.emptyLeft', { list: ask.empty.map((i) => label(all[i])).join(', '), count: ask.empty.length })}
            <button type="button" className="pt-key" onClick={() => go(ask.empty[0])} data-brevet-empty-go>
              {t('sit.emptyGo')}
            </button>
          </span>
        ) : ask?.sure ? (
          <span className="pt-card pt-bb-askbox" role="status">
            {t('sit.sure')}
            <button
              type="button"
              className="pt-key pt-main"
              onClick={() => {
                handed.current = true;
                onHandIn(answers);
              }}
              data-brevet-hand-yes
            >
              {t('sit.yes')}
            </button>
            <button type="button" className="pt-key" onClick={() => setAsk(null)} data-brevet-hand-no>
              {t('sit.no')}
            </button>
          </span>
        ) : (
          <button type="button" className="pt-key" disabled={page === all.length - 1} onClick={() => go(page + 1)} data-brevet-next>
            {t('sit.next')} <Icon id="right" />
          </button>
        )}
      </footer>
    </PortStage>
  );
}

/* ───────────────────────────── the result ───────────────────────────── */

function Result({ review, onCorrection, onHome, t }) {
  const [hat] = useHat();
  const { result } = review;
  const planOn = isFeatureOn('compass');
  const good = result.takeBack.length === 0;
  return (
    <PortStage screen="brevet-blanc" data-brevet-blanc="result">
      <Scene aria-hidden="true">
        <Draw html={desk() + underPaper(40, 112, 748, 568)} />
      </Scene>
      <header className="pt-head">
        <button type="button" className="pt-link pt-back" onClick={onHome} data-brevet-home>
          {t('title')}
        </button>
        <h1>{t('result.title')}</h1>
      </header>
      <section className="pt-card pt-bb-marked" data-brevet-result={result.total}>
        <div className="pt-bb-top">
          <p className="pt-bb-mark">
            <b>{fmt(result.total)}</b> / {result.scale}
          </p>
          <p className="pt-bb-bothparts">
            {result.parts.map((p) => (
              <span key={p.key}>
                {p.key === 'auto' ? t('sit.part1') : t('sit.part2')}
                <b>
                  {fmt(p.got)}
                  {'\u00a0'}/{'\u00a0'}
                  {p.points}
                </b>
              </span>
            ))}
          </p>
        </div>
        <ul>
          {result.exercises.map((x) => (
            <li key={x.id} data-brevet-line={x.id}>
              <span>
                {x.part === 'auto' ? t('sit.autoShort', { n: x.n }) : t('sit.probShort', { n: x.n })}
                <small className="pt-one">{x.unitTitle}</small>
              </span>
              <i aria-hidden="true">
                <u style={{ width: `${x.points ? (x.got / x.points) * 100 : 0}%` }} />
              </i>
              <b>
                {fmt(x.got)}
                {'\u00a0'}/{'\u00a0'}
                {fmt(x.points)}
              </b>
            </li>
          ))}
        </ul>
      </section>
      <aside className="pt-bb-after" data-brevet-takeback={result.takeBack.length}>
        <h2>{good ? t('result.allGood') : t('result.takeBack')}</h2>
        {!good && (
          <ul>
            {result.takeBack.slice(0, 4).map((c) => (
              <li key={c.unit}>{c.title}</li>
            ))}
          </ul>
        )}
        <div className="pt-keys">
          {planOn && (
            <Link to="/espace/plan" className="pt-go" data-brevet-plan>
              <Icon id="play" /> {t('result.plan')}
            </Link>
          )}
          <button type="button" className="pt-key" onClick={onCorrection} data-brevet-correction>
            {t('result.correction')}
          </button>
        </div>
      </aside>
      <ZeroArt pose={good ? 'cheer' : 'hello'} hat={hat} className="pt-bb-z" />
    </PortStage>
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
    <PortStage screen="brevet-blanc" data-brevet-blanc="correction">
      <header className="pt-bb-bar">
        <button type="button" className="pt-link" onClick={onBack} data-brevet-back>
          {t('correction.back')}
        </button>
        <h1>{t('correction.title')}</h1>
      </header>
      <nav className="pt-bb-pips" aria-label={t('sit.pages')}>
        {review.view.parts.map((p) => (
          <div key={p.key}>
            <span>{p.key === 'auto' ? t('sit.part1') : t('sit.part2')}</span>
            {p.exercises.map((x) => {
              const i = all.indexOf(x);
              return (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => turn(i)}
                  aria-label={label(x)}
                  aria-current={i === page ? 'page' : undefined}
                  data-brevet-correction-page={i}
                >
                  {x.n}
                </button>
              );
            })}
          </div>
        ))}
      </nav>
      <section className="pt-card pt-bb-copy" data-brevet-correction-sheet={e.id}>
        <header className="pt-bb-band">
          <b>{label(e)}</b>
          <span>{e.unitTitle}</span>
          <em>
            {fmt(e.questions.reduce((sum, x) => sum + got(x), 0))}{'\u00a0'}/{'\u00a0'}{fmt(e.points)}
          </em>
        </header>
        <div className="pt-bb-cols">
          <Fit key={`l${e.id}`} floor={12} min={0.6} className="pt-bb-fit">
            <Statement e={e} />
            <ol className="pt-bb-asked">
              {e.questions.map((x, k) => (
                <li key={x.id}>
                  <button
                    type="button"
                    className="pt-bb-pick"
                    aria-pressed={x === q}
                    onClick={() => setStep(k)}
                    data-brevet-correction-step={k}
                  >
                    <span>
                      <Num q={x} /> <MathText>{x.text}</MathText>
                    </span>
                    {!x.paper && (
                      <b className={`pt-chip ${got(x) >= x.points ? 'pt-h1' : 'pt-h3'}`} data-brevet-step-mark={got(x)}>
                        {fmt(got(x))}{'\u00a0'}/{'\u00a0'}{fmt(x.points)}
                      </b>
                    )}
                  </button>
                </li>
              ))}
            </ol>
          </Fit>
          <Fit key={`r${e.id}-${q.id}`} floor={12} min={0.6} className="pt-bb-fit">
            <div className="pt-bb-corr" data-brevet-correction-of={q.id}>
              <div className="pt-bb-ask">
                <Num q={q} /> {q.lead && <MathText>{q.lead}</MathText>} <MathText>{q.text}</MathText>
              </div>
              <div className="pt-bb-his">
                <span>{t('correction.his')}</span>{' '}
                {q.paper ? <i>{t('correction.onPaper')}</i> : w ? <span className="pt-bb-ink"><MathText>{w}</MathText></span> : <i>{t('correction.none')}</i>}
              </div>
              <div className="pt-bb-model">
                <span>{t('correction.model')}</span>
                {modelOf(q).map((line, k) => (
                  <div key={k} className="pt-bb-model-line">
                    <MathText>{line}</MathText>
                  </div>
                ))}
              </div>
            </div>
          </Fit>
        </div>
      </section>
    </PortStage>
  );
}
