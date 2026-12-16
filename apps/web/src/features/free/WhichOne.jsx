import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Formula } from './Drawings';
import Figure from './Figure';
import Rich from './Rich';

/** Five situations: which theorem, which formula? A wrong choice never gives the right one, it says where to look. `page`:
 * one of content/pages.js. */
export default function WhichOne({ page: { sort, names, sortNo, sortEnd } }) {
  const { t } = useTranslation('free');
  const [at, setAt] = useState(0);
  const [score, setScore] = useState(0);
  const [tries, setTries] = useState([]);
  const all = sort.length;
  const question = sort[at];
  if (!question)
    return (
      <div className="sorter">
        <div className="sorted">
          <p className="lead" role="status">
            <Rich>{`${t('which.score', { score, all })} ${sortEnd}`}</Rich>
          </p>
          <button
            type="button"
            className="btn btn--line"
            onClick={() => {
              setAt(0);
              setScore(0);
            }}
          >
            {t('write.again')}
          </button>
        </div>
      </div>
    );

  const won = tries.includes(question.right);
  const choose = (n) => {
    if (won || tries.includes(n)) return;
    if (n === question.right && !tries.length) setScore(score + 1);
    setTries([...tries, n]);
  };
  return (
    <div className="sorter one">
      <div className="sf">{question.tex ? <Formula>{question.tex}</Formula> : <Figure of={question.figure} big />}</div>
      <div>
        <p className="small">{t('which.count', { n: at + 1, all })}</p>
        <p className="lead">
          <Rich>{question.text}</Rich>
        </p>
        <div className="th3">
          {names.map((name, n) => (
            <button
              key={name}
              type="button"
              className={`btn btn--line ${won && n === question.right ? 'good' : ''}`}
              disabled={!won && tries.includes(n)}
              onClick={() => choose(n)}
            >
              {name}
            </button>
          ))}
        </div>
        <div role="status">
          {tries.length > 0 && (
            <div className={`fb ${won ? 'ok' : ''}`}>
              <Rich>{won ? question.why : sortNo}</Rich>
            </div>
          )}
        </div>
        {won && (
          <button
            type="button"
            className="btn next"
            onClick={() => {
              setTries([]);
              setAt(at + 1);
            }}
          >
            {t(at + 1 < all ? 'which.next' : 'which.end')}
          </button>
        )}
      </div>
    </div>
  );
}
