/**
 * THE END OF A SESSION, DRAWN (founder, 2026-12-17; docs/architecture/STUDENT_HUB.md §0bis): what he did, his medals and
 * the one way on at the left; what resisted and where he is now at the right. The student's page on a wide window; the
 * page that loads everything is PracticeSummary.jsx.
 */
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { DocHead, DocSea, portDoc } from '../hub/PortDoc';
import MISCONCEPTIONS from '../../../../../content/practice/misconceptions.json';
import { PortMedal, PortPoint } from './PortPracticeHub';
import RichText from './RichText';
import './portPractice.css';

const MEDALS = ['gold', 'silver', 'bronze'];

export default function PortPracticeSummary({ lessonCode, level, lessonTitle, summary, learningPoints, medals }) {
  const { t } = useTranslation('student');
  const stat = (key, value) => (
    <p className="pd-stat" data-practice-stat={key}>
      <b>{value}</b>
      <span>{t(`practice.${key}`)}</span>
    </p>
  );
  const misconceptions = Object.entries(summary.misconceptions ?? {});
  return (
    <div className={portDoc('summary')}>
      <div>
        <DocHead zero="cheer" title={t('practice.sessionDone')} sub={t('practice.summaryTitle', { level, lesson: lessonTitle })} />
        <div className="pd-two">
          <div className="pd-did">
            <section className="pd-card">
              <div className="pd-stats pd-judged">
                {stat('statCorrect', summary.correctCount ?? 0)}
                {stat('statPartial', summary.partialCount ?? 0)}
                {stat('statIncorrect', summary.incorrectCount ?? 0)}
              </div>
              <div className="pd-stats">
                {stat('statExercises', summary.exercisesAttempted ?? 0)}
                {stat('statQuestions', summary.questionsAnswered ?? 0)}
                {stat('statHints', summary.hintsUsed ?? 0)}
                {typeof summary.successRate === 'number' && stat('statSuccessRate', `${Math.round(summary.successRate)} %`)}
              </div>
              {medals && (
                <div className="pd-won" data-summary-medals>
                  <h2>{t('practice.medals.trayTitle')}</h2>
                  <p aria-label={t('practice.medals.trayLabel', medals)}>
                    {MEDALS.map((m) => (
                      <span key={m} aria-hidden="true">
                        <PortMedal medal={m} /> <b>{medals[m] ?? 0}</b>
                      </span>
                    ))}
                  </p>
                </div>
              )}
            </section>
            <p className="pd-ways">
              <Link to={`/espace/pratique/${lessonCode}`} className="pt-key pt-main">
                {t('practice.keepPracticing')}
              </Link>
              <Link to="/espace/cours" className="pt-link">
                {t('practice.myCourses')}
              </Link>
            </p>
          </div>
          <div className="pd-known">
            {misconceptions.length > 0 && (
              <section className="pd-resisted">
                <h2>{t('practice.whatResisted')}</h2>
                <ul>
                  {misconceptions.map(([id, count]) => (
                    <li key={id}>
                      <RichText>{MISCONCEPTIONS[id]?.label ?? id}</RichText>
                      {count > 1 && <b> {t('practice.timesCount', { count })}</b>}
                    </li>
                  ))}
                </ul>
                <p>{t('practice.resistedHint')}</p>
              </section>
            )}
            <section>
              <h2>{t('practice.yourKnowledgeNow')}</h2>
              <ul className="pt-points">
                {learningPoints.map((lp) => (
                  <PortPoint key={lp.code} point={lp} />
                ))}
              </ul>
            </section>
          </div>
        </div>
      </div>
      <DocSea />
    </div>
  );
}
