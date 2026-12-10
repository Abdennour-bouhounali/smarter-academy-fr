import { useMemo, useState } from 'react';
import { Bar, Confetti, Key, Rich, Statement } from './parts';
import { T } from './text';

/**
 * « Vers le brevet » — what follows the map. Two SOLVED exercises, read line by line (he watches a full copy being
 * written and sees which lesson each line uses — or, for a line that offers `options`, he CHOOSES the next line among
 * two or three: a wrong one is crossed out and its reason said), then a QUICK QUIZ of one-tap questions with the reason
 * right after. Nothing is evidence, nothing is saved.
 */

/**
 * The order in which `n` choices are shown, dealt anew for each question (owner, 2026-12-02: the right answer must never
 * sit at a place he can learn). The choices keep their index in the unit's data; only the place on the screen changes.
 */
const deal = (n) =>
  Array.from({ length: n }, (_, k) => [Math.random(), k])
    .sort((u, w) => u[0] - w[0])
    .map((p) => p[1]);

/** The picture of a solved exercise is the UNIT's (`picture.draw`, given its data and `shown`, the lines written). */
export function Picture({ picture, shown }) {
  const { draw: Draw, ...data } = picture;
  return <Draw {...data} shown={shown} />;
}

/**
 * The copy of one solved exercise, line after line. A line with `options` ([{ t, ok, why }], one `ok`) waits for the
 * student's choice: `pick(k)` writes it when right, crosses it out and says why when not.
 */
export function useCopy(ex, play) {
  const [shown, setShown] = useState(0);
  const [crossed, setCrossed] = useState([]);
  const [said, setSaid] = useState(null);
  const full = shown === ex.lines.length;
  const asking = full ? null : (ex.lines[shown].options ?? null);
  const reveal = () => {
    setShown((v) => v + 1);
    setCrossed([]);
    setSaid(null);
    play('good');
  };
  const pick = (k) => {
    if (asking[k].ok) reveal();
    else {
      setCrossed((c) => [...c, k]);
      setSaid(asking[k].why);
      play('bad');
    }
  };
  const restart = () => {
    setShown(0);
    setCrossed([]);
    setSaid(null);
  };
  const intro = ex.lines.some((l) => l.options) ? T.solvedPick : T.solvedIntro;
  const say = said ?? (shown ? ex.lines[shown - 1].why : intro);
  return { shown, full, asking, crossed, said, say, reveal, pick, restart };
}

/** The lines written so far, then — when the next line is to choose — its question and its options. */
export function CopyLines({ ex, copy, k0 = '' }) {
  const { shown, asking, crossed, pick } = copy;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- dealt once per line asked
  const order = useMemo(() => deal(asking?.length ?? 0), [ex, shown, Boolean(asking)]);
  return (
    <>
      {ex.lines.slice(0, shown).map((l, k) => (
        <p className={`vb-ln${k === ex.lines.length - 1 ? ' vb-ln--say' : ''}`} key={`${k0}-${k}`}>
          <span className="vb-tag">{l.tag}</span>
          {l.t}
        </p>
      ))}
      {asking && (
        <div className="vb-pick" key={`${k0}-ask-${shown}`}>
          <p className="vb-pick__q">
            <Rich>{ex.lines[shown].ask}</Rich>
          </p>
          <div className="vb-choices vb-choices--row">
            {order.map((k) => [asking[k], k]).map(([o, k]) => (
              <button
                type="button"
                key={o.t}
                className={`vb-choice${crossed.includes(k) ? ' is-faulty is-crossed' : ''}`}
                data-line-ok={o.ok ? 1 : 0}
                disabled={crossed.includes(k)}
                onClick={() => pick(k)}
              >
                {o.t}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}

export function Solved({ unit, play, onDone }) {
  const [e, setE] = useState(0);
  const ex = unit.solved[e];
  const copy = useCopy(ex, play);
  const { shown, full, asking } = copy;
  const last = e === unit.solved.length - 1;

  const next = () => {
    if (!full) {
      copy.reveal();
      return;
    }
    if (last) {
      onDone();
      return;
    }
    setE(e + 1);
    copy.restart();
    play('tap');
  };

  return (
    <>
      <div className="vb-main">
        <div className="vb-col">
          <div className="vb-panel">
            <div className="vb-count">{T.solvedCount(e + 1, unit.solved.length)}</div>
            <Statement text={ex.text} />
          </div>
          <div className="vb-panel vb-copy">
            <h4>{T.copy}</h4>
            <CopyLines ex={ex} copy={copy} k0={e} />
          </div>
        </div>
        <div className="vb-panel vb-stage vb-stage--center" key={e}>
          <Picture picture={ex.picture} shown={shown} />
        </div>
      </div>
      <Bar mood={full ? 'win' : copy.said ? 'think' : 'idle'} say={copy.say}>
        {!asking && (
          <Key kind={full ? 'go' : 'main'} onClick={next}>
            {!full ? T.nextLine : last ? T.toQuiz : T.nextExercise}
          </Key>
        )}
      </Bar>
    </>
  );
}

/** The end of the quiz: the stamp, the count, the lessons to look at again. */
export function QuizEnd({ unit, right, missed }) {
  return (
    <div className="vb-main">
      <div className="vb-end">
        <div className="vb-stamp">
          <b>{unit.title}</b>
          <span>{T.title}</span>
        </div>
      </div>
      <div className="vb-panel vb-stage vb-stage--center">
        <p className="vb-q">{T.quizScore(right, unit.quiz.length)}</p>
        {missed.length === 0 ? (
          <p className="vb-fact is-ok">{T.quizAll}</p>
        ) : (
          <>
            <h4>{T.quizReview}</h4>
            <ul className="vb-list">
              {unit.lessons
                .filter((l) => missed.includes(l.id))
                .map((l) => (
                  <li key={l.id}>{l.title}</li>
                ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}

export function Quiz({ unit, play, onPoints, onMap, onSummary = null }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState(null);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState([]);
  const [round, setRound] = useState(0);
  const total = unit.quiz.length;
  const over = i === total;
  const q = unit.quiz[i];
  // eslint-disable-next-line react-hooks/exhaustive-deps -- dealt once per question shown
  const order = useMemo(() => deal(q?.choices.length ?? 0), [unit, i, round]);

  const pick = (k) => {
    if (picked !== null) return;
    setPicked(k);
    if (q.choices[k].ok) {
      setRight(right + 1);
      onPoints(10);
      play('good');
    } else {
      setMissed((m) => (m.includes(q.lesson) ? m : [...m, q.lesson]));
      play('bad');
    }
  };
  const next = () => {
    setI(i + 1);
    setPicked(null);
    if (i + 1 === total) play('win');
  };
  const again = () => {
    setI(0);
    setPicked(null);
    setRight(0);
    setMissed([]);
    setRound(round + 1);
  };

  if (over) {
    return (
      <>
        <QuizEnd unit={unit} right={right} missed={missed} />
        <Bar mood="win" say={T.quizEnd}>
          <Key onClick={again}>{T.again}</Key>
          <Key kind="go" onClick={onMap}>
            {T.toMap}
          </Key>
          {onSummary && (
            <Key onClick={onSummary} data-vb-summary>
              {T.summary}
            </Key>
          )}
        </Bar>
        <Confetti run={round + 1} />
      </>
    );
  }

  const ok = picked !== null && q.choices[picked].ok;
  return (
    <>
      <div className="vb-main vb-main--one">
        <div className="vb-panel vb-quiz" key={`${round}-${i}`}>
          <div className="vb-count">{T.quizCount(i + 1, total)}</div>
          <p className="vb-question">
            <Rich>{q.q}</Rich>
          </p>
          <div className="vb-choices vb-choices--row">
            {order.map((k) => [q.choices[k], k]).map(([c, k]) => (
              <button
                type="button"
                key={c.t}
                className={`vb-choice${picked !== null && c.ok ? ' is-ok' : ''}${picked === k && !c.ok ? ' is-faulty' : ''}`}
                disabled={picked !== null}
                onClick={() => pick(k)}
              >
                {c.t}
              </button>
            ))}
          </div>
          {picked !== null && (
            <p className={`vb-fact ${ok ? 'is-ok' : 'is-bad'}`}>
              <Rich>{q.why}</Rich>
            </p>
          )}
        </div>
      </div>
      <Bar
        mood={picked === null ? 'idle' : ok ? 'win' : 'think'}
        say={picked === null ? T.quizIntro(total) : ok ? T.quizRight[i % T.quizRight.length] : T.quizWrong}
      >
        {picked !== null && (
          <Key kind="go" onClick={next}>
            {i + 1 === total ? T.quizSee : T.next}
          </Key>
        )}
      </Bar>
    </>
  );
}
