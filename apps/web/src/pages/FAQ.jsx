import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import site from 'virtual:site-chapters';
import Questions from '../features/site/Questions';
import { usePayments } from '../context/PaymentsContext';

/** Question and answer: `marketing:faq.items.<id>.q` / `.a`. */
const GROUPS = {
  start: ['free', 'activation', 'noCard', 'premiumVisible', 'levels', 'device', 'email'],
  learn: ['programme', 'time', 'progress'],
  follow: ['parents', 'teacher', 'remove'],
};
// The answers about a paid access: only while payments are open. Closed, « free » becomes « free for now »
// (FRANCE_REBUILD_PLAN.md §4ter: the public copy says what is true at the time).
const PAID = new Set(['free', 'activation', 'noCard', 'premiumVisible']);
const idsOf = (group, paymentsOpen) =>
  paymentsOpen
    ? GROUPS[group]
    : GROUPS[group].flatMap((id) => (id === 'free' ? ['freeNow'] : PAID.has(id) ? [] : [id]));

export default function FAQ() {
  const { t } = useTranslation('marketing');
  const { paymentsOpen } = usePayments();
  const numbers = { count: site.lessonCount, chapters: site.chapters.length };

  return (
    <div className="vs vs-page">
      <section className="paper top-sec">
        <div className="wrap">
          <h1>{t('faq.title')}</h1>
          <p className="lead gap">
            {t('faq.lead')} <Link to="/contact">{t('faq.write')}</Link>
            {t('faq.leadEnd')}
          </p>
        </div>
      </section>
      <div className="wrap narrow faq" id="faq">
        {Object.keys(GROUPS).map((group, i) => (
          <section key={group}>
            <h2>{t(`faq.groups.${group}`)}</h2>
            <Questions
              openFirst={i === 0}
              items={idsOf(group, paymentsOpen).map((id) => ({
                id,
                q: t(`faq.items.${id}.q`),
                a: t(`faq.items.${id}.a`, numbers),
              }))}
            />
          </section>
        ))}
      </div>
    </div>
  );
}
