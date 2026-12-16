import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TARGETS, brevetMark, mathsNeeded, mentionOf } from '../../features/free/brevetMark';
import FreePage from '../../features/free/FreePage';
import { PATHS } from '../../features/free/links';
import { num } from '../../features/free/words';

const FIELDS = ['cc', 'fr', 'hg', 'emc', 'sc', 'or', 'ma'];
const FIRST = { cc: 13, fr: 11, hg: 12, emc: 13, sc: 11, or: 14, ma: 10 };

/** /calcul-note-brevet — the mark moves with the seven sliders; and the mark needed in maths for a target. */
export default function CalculNote() {
  const { t } = useTranslation('free');
  const [marks, setMarks] = useState(FIRST);
  const [target, setTarget] = useState(1);
  const mark = brevetMark(marks);
  const needed = mathsNeeded(marks, TARGETS[target]);
  const missing = num(Math.ceil((10 - mark) * 100 - 1e-9) / 100);

  return (
    <FreePage>
      <section className="paper top-sec">
        <div className="wrap">
          <h1 className="h-long">{t('mark.title')}</h1>
          <div className="calc">
            <div className="marks">
              {FIELDS.map((k) => {
                const [name, weight] = t(`mark.fields.${k}`, { returnObjects: true });
                return (
                  <label key={k} className={k === 'ma' ? 'm-ma' : undefined}>
                    <span>
                      {name}
                      <small>{weight}</small>
                    </span>
                    <input
                      type="range"
                      min="0"
                      max="20"
                      step="0.5"
                      value={marks[k]}
                      style={{ '--v': `${marks[k] * 5}%` }}
                      aria-valuetext={num(marks[k])}
                      onChange={(e) => setMarks({ ...marks, [k]: Number(e.target.value) })}
                    />
                    <output>{num(marks[k])}</output>
                  </label>
                );
              })}
            </div>
            <div className="res">
              <p>{t('mark.yours')}</p>
              <p className="big">
                <b>{num(mark)}</b>
                <small>/ 20</small>
              </p>
              <p className="men">{t(`mark.${mentionOf(mark)}`, { points: missing })}</p>
              <h2 className="h-small">{t('mark.need')}</h2>
              <div className="seg aims" role="group" aria-label={t('mark.need')}>
                {t('mark.targets', { returnObjects: true }).map((name, i) => (
                  <button key={name} type="button" aria-pressed={i === target} onClick={() => setTarget(i)}>
                    {name}
                  </button>
                ))}
              </div>
              <p className="needs" role="status">
                {needed <= 0 ? (
                  t('mark.won')
                ) : needed > 20 ? (
                  t('mark.tooMuch')
                ) : (
                  <>
                    <b>{num(needed)}</b> / 20
                  </>
                )}
              </p>
            </div>
          </div>
          <p className="small note">{t('mark.note')}</p>
        </div>
      </section>
      <section className="sec">
        <div className="wrap duo start">
          <h2 className="h-mid">{t('mark.pointTitle')}</h2>
          <div>
            <p className="lead">{t('mark.pointText')}</p>
            <div className="row gap">
              <Link className="btn" to={PATHS.series}>
                {t('mark.go')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </FreePage>
  );
}
