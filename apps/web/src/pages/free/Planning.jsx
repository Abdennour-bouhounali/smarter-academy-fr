import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CHAPTERS } from '../../features/free/chapters';
import ChapterWall from '../../features/free/ChapterWall';
import FreePage from '../../features/free/FreePage';
import { Sheet } from '../../features/free/Sheets';
import { planOf } from '../../features/free/weeks';
import { dayName } from '../../features/free/words';
import { storage } from '../../utils/storage';

const KEY = 'sa:libre:planning';
const saved = () => {
  try {
    const { known, per } = JSON.parse(storage.getItem(KEY));
    return {
      known: known.filter((code) => CHAPTERS.some((c) => c.code === code)),
      per: per >= 2 && per <= 5 ? per : 3,
    };
  } catch {
    return { known: [], per: 3 };
  }
};

/** /planning-revision-brevet — the weeks until 28 June, made from the chapters the pupil does not know yet; one page to print. */
export default function Planning() {
  const { t } = useTranslation('free');
  const [{ known, per }, setPlan] = useState(saved);
  const change = (next) => {
    const plan = { known, per, ...next };
    storage.setItem(KEY, JSON.stringify(plan));
    setPlan(plan);
  };
  const toggle = (code) => change({ known: known.includes(code) ? known.filter((c) => c !== code) : [...known, code] });

  const rows = planOf(
    CHAPTERS.filter((c) => !known.includes(c.code)).map((c) => c.title),
    new Date(),
  );
  const said = ({ kind, chapters, n }) => {
    if (kind === 'new') return chapters.join(' ; ');
    if (kind === 'practice') return t('planning.exercises', { chapter: chapters[0] });
    return t(`planning.${kind}.${n}`);
  };

  return (
    <FreePage>
      <section className="paper top-sec">
        <div className="wrap">
          <h1 className="h-long">{t('planning.title')}</h1>
          <div className="planner">
            <div>
              <h2 className="h-small">{t('planning.know')}</h2>
              <ChapterWall
                className="small13"
                tile={(c, inside) => (
                  <button
                    key={c.code}
                    type="button"
                    style={{ '--c': c.color }}
                    aria-pressed={known.includes(c.code)}
                    onClick={() => toggle(c.code)}
                  >
                    {inside}
                  </button>
                )}
              />
              <h2 className="h-small up">{t('planning.per')}</h2>
              <div className="seg" role="group" aria-label={t('planning.per')}>
                {[2, 3, 4, 5].map((n) => (
                  <button key={n} type="button" aria-pressed={n === per} onClick={() => change({ per: n })}>
                    {n}
                  </button>
                ))}
              </div>
              <p className="small note">{t('planning.note')}</p>
              <div className="row tools">
                <button type="button" className="btn" onClick={() => window.print()}>
                  {t('planning.print')}
                </button>
              </div>
            </div>
            <div className="planbox fr-print">
              <Sheet title={t('sheets.plan')}>
                <table className="pl">
                  <thead>
                    <tr>
                      <th>{t('planning.week')}</th>
                      <th>{t('planning.work')}</th>
                      <th>{t('planning.sessions', { count: per })}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((row) => (
                      <tr key={row.day.getTime()} className={row.kind}>
                        <td>{dayName(row.day)}</td>
                        <td>{said(row)}</td>
                        <td>
                          {Array.from({ length: per }, (_, i) => (
                            <i key={i} />
                          ))}
                        </td>
                      </tr>
                    ))}
                    <tr className="day">
                      <td>28 juin</td>
                      <td colSpan="2">{t('planning.day')}</td>
                    </tr>
                  </tbody>
                </table>
              </Sheet>
            </div>
          </div>
        </div>
      </section>
    </FreePage>
  );
}
