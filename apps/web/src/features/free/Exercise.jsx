import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { isEmpty, isRight } from './answer';
import AnswerBox from './AnswerBox';
import Figure from './Figure';
import Rich from './Rich';

/** One exercise of a chapter page: an answer to check, then the written correction. `bad` / `badPick`: what is said of a
 * wrong answer, typed or chosen. */
export default function Exercise({ exercise, number, bad, badPick }) {
  const { t } = useTranslation('free');
  const [value, setValue] = useState(undefined);
  const [judged, setJudged] = useState(null); // 'empty' | 'bad' | 'good'
  const judge = (e) => {
    e.preventDefault();
    setJudged(isEmpty(exercise.answer, value) ? 'empty' : isRight(exercise.answer, value) ? 'good' : 'bad');
  };
  return (
    <li>
      <p className="lv">{exercise.level}</p>
      <div className={exercise.figure ? 'withfig' : undefined}>
        <p>
          <Rich>{exercise.text}</Rich>
        </p>
        {exercise.figure && <Figure of={exercise.figure} />}
      </div>
      <form className="ansrow" onSubmit={judge}>
        <AnswerBox
          question={exercise}
          value={value}
          label={t('answer', { n: number })}
          onChange={(v) => {
            setValue(v);
            setJudged(null);
          }}
        />
        <button type="submit" className="btn">
          {t('chapter.check')}
        </button>
      </form>
      <div role="status">
        {judged && (
          <div className={`fb ${judged === 'good' ? 'ok' : ''}`}>
            <Rich>{judged === 'bad' ? (exercise.answer.pick ? badPick : bad) : t(`chapter.${judged}`)}</Rich>
          </div>
        )}
      </div>
      <details>
        <summary>{t('chapter.solution')}</summary>
        <ul className="sol">
          {exercise.lines.map((l) => (
            <li key={l}>
              <Rich>{l}</Rich>
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}
