import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MODELS } from './content/models';
import Figure from './Figure';
import Rich from './Rich';

/** The five pieces of a model answer as they lie on the table: never in their order. */
const PILE = [2, 4, 0, 3, 1];

/** The answer a marker expects, built piece by piece; a piece taken too early says what is missing before it. `of`: a key
 * of content/models.js. */
export default function WriteIt({ of }) {
  const { t } = useTranslation('free');
  const [done, setDone] = useState(0);
  const [wrong, setWrong] = useState(null); // { piece, times }
  const [veil, setVeil] = useState(false);
  const { ask, figure, strips, notYet } = MODELS[of];
  const full = done === strips.length;
  const take = (n) => {
    if (n !== done) return setWrong((was) => ({ piece: n, times: (was?.times ?? 0) + 1 }));
    setWrong(null);
    return setDone(done + 1);
  };
  const said = wrong ? notYet[done] : t(full ? 'write.complete' : done ? 'write.yes' : 'write.first');

  return (
    <>
      <p className="lead gap">
        <Rich>{ask}</Rich> {t('write.touch')}
      </p>
      <div className="write">
        <div className="strips" role="group" aria-label={t('write.pieces')}>
          {full ? (
            <>
              <p className="lead">{t('write.memory')}</p>
              <div className="row">
                <button type="button" className="btn" onClick={() => setVeil(!veil)}>
                  {t(veil ? 'write.compare' : 'write.hide')}
                </button>
                <button
                  type="button"
                  className="btn btn--line"
                  onClick={() => {
                    setDone(0);
                    setVeil(false);
                  }}
                >
                  {t('write.again')}
                </button>
              </div>
            </>
          ) : (
            PILE.filter((n) => n >= done).map((n) => (
              <button
                key={wrong?.piece === n ? `${n}-${wrong.times}` : n}
                type="button"
                className={wrong?.piece === n ? 'piece no' : 'piece'}
                onClick={() => take(n)}
              >
                <span>
                  <Rich>{strips[n][0]}</Rich>
                </span>
              </button>
            ))
          )}
        </div>
        <div className={`model ${full ? 'full' : ''} ${veil ? 'veil' : ''}`}>
          {figure && <Figure of={figure} />}
          <ol>
            {strips.slice(0, done).map(([text, why]) => (
              <li key={text}>
                <span>
                  <Rich>{text}</Rich>
                </span>
                <em>{why}</em>
              </li>
            ))}
          </ol>
          <p className="said" role="status">
            <Rich>{said}</Rich>
          </p>
        </div>
      </div>
    </>
  );
}
