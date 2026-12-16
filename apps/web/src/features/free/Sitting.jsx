import { Fragment, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { paperOf } from './content/papers';
import AnswerBox from './AnswerBox';
import Figure from './Figure';
import MarkPage from './MarkPage';
import Rich from './Rich';
import { ExamRules, ExerciseText } from './Sheets';
import { paperLinks } from './links';
import { lineKey, part2 } from './marking';
import { num, spaced } from './words';

const two = (n) => String(n).padStart(2, '0');
const clock = (s) =>
  `${s >= 3600 ? `${Math.floor(s / 3600)} h ` : ''}${two(Math.floor((s % 3600) / 60))}:${two(s % 60)}`;

/**
 * The time left. It runs while the page is open, and is kept on the copy every five seconds: a page opened again goes on
 * from there. At zero the copy is collected.
 */
function Clock({ from, onKeep, onEnd }) {
  const { t } = useTranslation('free');
  const [left, setLeft] = useState(from);
  const act = useRef({});
  act.current = { onKeep, onEnd };
  useEffect(() => {
    const until = Date.now() + from * 1000;
    let kept = from;
    let timer = 0;
    const now = () => Math.max(0, Math.ceil((until - Date.now()) / 1000));
    const beat = () => {
      const s = now();
      setLeft(s);
      if (kept - s >= 5) {
        kept = s;
        act.current.onKeep(s);
      }
      if (s === 0) {
        clearInterval(timer);
        act.current.onEnd();
      }
    };
    timer = setInterval(beat, 500);
    return () => clearInterval(timer);
    // `from` is read once: the clock then counts by itself
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <span className={`clock ${left <= 120 ? 'low' : ''}`} role="timer" aria-label={t('sit.timer')}>
      <b>{clock(left)}</b>
    </span>
  );
}

function Bar({ kind, title, children }) {
  const { t } = useTranslation('free');
  return (
    <header className="sitbar">
      <Link className="quit" to={paperLinks(kind).to}>
        {t('sit.quit')}
      </Link>
      <h1>{title}</h1>
      {children}
    </header>
  );
}

/** Part 1: short answers on a copy that is collected. Nothing says what is right before the end, as on the day. */
function PartOne({ sitting }) {
  const { t } = useTranslation('free');
  const { kind, copy, update, go, finish } = sitting;
  const { exam, official, number, questions } = paperOf(kind);
  const [gone, setGone] = useState(false);
  const form = useRef(null);
  const leaving = useRef(0);
  useEffect(() => () => clearTimeout(leaving.current), []);

  const give = () => {
    if (gone) return;
    setGone(true);
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    leaving.current = setTimeout(
      () => {
        if (!exam) return finish({ given: true });
        update({ given: true });
        return go('partie-2', { replace: true });
      },
      calm ? 0 : 620,
    );
  };
  const write = (i) => (value) =>
    update((was) => {
      const answers = [...was.answers];
      answers[i] = value;
      return { answers };
    });
  /** Enter goes to the next answer: a copy is never given by mistake. */
  const next = (e) => {
    if (e.key !== 'Enter' || !e.target.matches('.inp')) return;
    e.preventDefault();
    const fields = [...form.current.querySelectorAll('.inp, button[type="submit"]')];
    fields[fields.indexOf(e.target) + 1].focus();
  };

  return (
    <div className="sit">
      <Bar kind={kind} title={t(exam ? 'sit.part1' : 'sit.seriesName', { number })}>
        <Clock from={copy.left.one} onKeep={(one) => update((was) => ({ left: { ...was.left, one } }))} onEnd={give} />
      </Bar>
      <form
        ref={form}
        className={`copy ${gone ? 'gone' : ''}`}
        onKeyDown={next}
        onSubmit={(e) => {
          e.preventDefault();
          give();
        }}
      >
        <div className="copyhead">
          <b>{t(exam ? paperLinks(kind).name : 'sit.seriesShort', { number })}</b>
          <span>{t(exam ? 'sit.examHead' : 'sit.seriesHead')}</span>
        </div>
        {exam && <ExamRules part={1} official={official} />}
        <ol className="qs">
          {questions.map((q, i) => (
            <li key={q.text}>
              <p>
                <Rich>{q.text}</Rich>
              </p>
              {q.figure && <Figure of={q.figure} />}
              <AnswerBox question={q} value={copy.answers[i]} onChange={write(i)} label={t('answer', { n: i + 1 })} />
            </li>
          ))}
        </ol>
        <div className="copyend">
          <button className="btn" type="submit">
            {t('sit.give')}
          </button>
          <p className="small">{t(exam ? 'sit.noReturn' : 'sit.seeNow')}</p>
        </div>
      </form>
    </div>
  );
}

/** Part 2: the three exercises to read, and a real sheet of paper to write on. */
function PartTwo({ sitting }) {
  const { t } = useTranslation('free');
  const { kind, copy, update, go, finish } = sitting;
  const { official, exercises } = paperOf(kind);
  const correct = () => {
    update({ correcting: true });
    go('correction', { replace: true });
  };
  return (
    <div className="sit">
      <Bar kind={kind} title={t('sit.part2')}>
        <Clock
          from={copy.left.two}
          onKeep={(left) => update((was) => ({ left: { ...was.left, two: left } }))}
          onEnd={correct}
        />
      </Bar>
      <div className="table">
        <div className="copy">
          <ExamRules part={2} official={official} />
          {exercises.map((e, i) => (
            <Fragment key={e.title}>
              <ExerciseText exercise={e} number={i + 1} />
              {e.annex && <p className="small">{t('sit.annex')}</p>}
            </Fragment>
          ))}
        </div>
        <aside className="desk">
          <img src="/brand/zero-think.svg" width="120" height="127" alt="" />
          <h2 className="h-small">{t('sit.sheet')}</h2>
          <p>{t('sit.sheetText')}</p>
          <button type="button" className="btn" onClick={correct}>
            {t('sit.done')}
          </button>
          <button type="button" className="lnk" onClick={() => finish({ short: true })}>
            {t('sit.short')}
          </button>
        </aside>
      </div>
    </div>
  );
}

function Line({ on, onToggle, line: [text, worth] }) {
  return (
    <button type="button" className="ln" aria-pressed={on} onClick={onToggle}>
      <i />
      <span>
        <Rich>{text}</Rich>
      </span>
      <em>{num(worth)}</em>
    </button>
  );
}

/** The red pen: the pupil ticks what is on the sheet, line by line, as a marker does. */
function RedPen({ sitting }) {
  const { t } = useTranslation('free');
  const { kind, copy, update, finish } = sitting;
  const { official, exercises, writing } = paperOf(kind);
  const got = part2(copy);
  const total = got.exercises.reduce((a, b) => a + b, 0) + got.writing;
  const tick = (group, key) => () => update((was) => ({ [group]: { ...was[group], [key]: !was[group][key] } }));
  return (
    <div className="sit">
      <Bar kind={kind} title={t('sit.red')}>
        <span className="redsum" role="status">
          <b>{num(total)}</b> / 14
        </span>
      </Bar>
      <div className="copy red">
        <p className="lead">{t('sit.redLead')}</p>
        {official && <p className="small">{t('reference.split')}</p>}
        {exercises.map((e, i) => (
          <section key={e.title} className="exo">
            <h3>
              <span>{t('exercise', { n: i + 1 })}</span> {spaced(e.title)}{' '}
              <em>{`${num(got.exercises[i])}\u00a0/\u00a0${e.points}`}</em>
            </h3>
            {e.figure && <Figure of={e.figure} />}
            {e.questions.map((q, j) => (
              <div key={q.n} className="cq">
                <p>
                  <b>{q.n}</b> <Rich>{q.text}</Rich>
                </p>
                {q.figure && <Figure of={q.figure} />}
                {q.lines.map((line, k) => {
                  const key = lineKey(i, j, k);
                  return <Line key={key} line={line} on={Boolean(copy.lines[key])} onToggle={tick('lines', key)} />;
                })}
              </div>
            ))}
          </section>
        ))}
        <section className="exo">
          <h3>
            <span>{t('writing')}</span> <em>{num(got.writing)} / 2</em>
          </h3>
          <div className="cq">
            {writing.map((line, i) => (
              <Line key={line[0]} line={line} on={Boolean(copy.writing[i])} onToggle={tick('writing', i)} />
            ))}
          </div>
        </section>
        <div className="copyend">
          <button type="button" className="btn" onClick={() => finish({ short: false })}>
            {t('sit.see')}
          </button>
        </div>
      </div>
    </div>
  );
}

const STEPS = { 'partie-1': PartOne, 'partie-2': PartTwo, correction: RedPen, note: MarkPage };

/** A copy from the first question to the mark. `sitting`: what `useCopy` returns, on one of its steps. */
export default function Sitting({ sitting }) {
  const Step = STEPS[sitting.step];
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [sitting.step]);
  return <Step sitting={sitting} />;
}
