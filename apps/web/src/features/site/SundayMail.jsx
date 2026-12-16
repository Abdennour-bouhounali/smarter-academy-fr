import { useTranslation } from 'react-i18next';
import site from 'virtual:site-chapters';
import { YEAR } from './year';

/**
 * The Sunday e-mail in a phone, in the REAL order and the real words of `ParentWeeklyReportNotification::toMail` and
 * `WeekHeadline` (apps/api) — `ParentsLanding.test.jsx` compares them. Marked « Exemple »: the child and the numbers are
 * invented (`year.js`).
 */
export default function SundayMail({ week }) {
  const { t } = useTranslation('parents');
  const { sessions, ready, won, day, from } = YEAR[week];
  const { chapters } = site;
  const lesson = chapters[won ? ready - 1 : Math.min(ready, chapters.length - 1)].first;
  return (
    <figure className="mailbox">
      <div className="phone">
        <div className="mail">
          <div className="top">
            <b>{t(`mail.subject.${sessions}`)}</b>
            <span>{t('mail.from', { day })}</span>
          </div>
          <div className="in">
            <p>
              <span className="tag">{t('mail.badge')}</span>
            </p>
            <p>{t('mail.greeting')}</p>
            <p className="v">{t(`mail.verdict.${sessions}`)}</p>
            <p className="small">{t('mail.period', { from, to: day })}</p>
            {sessions > 0 && (
              <>
                <p>
                  <b>{t('mail.workLabel')}</b> {t('mail.work', { count: sessions, minutes: sessions * 15 })}
                </p>
                <p>
                  <b>{t('mail.acquiredLabel')}</b>
                  <br />
                  {t('mail.acquired', { title: lesson.title, count: lesson.points })}
                </p>
              </>
            )}
            <div>
              <p>
                <b>{t('mail.brevetLabel')}</b> {t('mail.brevet', { count: ready })}
              </p>
              <div className="m13" aria-hidden="true">
                {chapters.map((chapter, i) => (
                  <i key={chapter.code} className={i < ready ? 'ok' : ''} />
                ))}
              </div>
            </div>
            <p>
              <b>{t('mail.nextLabel')}</b> {chapters[Math.min(ready, chapters.length - 1)].title}.
            </p>
            <p className="tell">
              <span>{t('mail.sayLabel')}</span> « {t(`mail.say.${sessions}`)} »
            </p>
            <p className="fake-btn">{t('mail.button')}</p>
            <p className="small">{t('mail.stop')}</p>
            <p className="small">{t('mail.signature')}</p>
          </div>
        </div>
      </div>
      <figcaption className="small">{t('mail.caption')}</figcaption>
    </figure>
  );
}
