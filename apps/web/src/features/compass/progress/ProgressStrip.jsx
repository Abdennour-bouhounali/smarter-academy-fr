/**
 * « Avant → Maintenant » on « Ta carte du brevet » (mockup boussole-jeu.html, tab 9 « Deux mois après »): his starting
 * point's counts, today's counts, as pills; a chapter that went down is one calm amber chip « À reprendre ». Mounted
 * only when the server's `progress` has a move (`hasProgress`). Never a score, never a ranking.
 */
import { useTranslation } from 'react-i18next';
import { shortTitle } from '../journey/journeyModel';
import { dayMonth, hasProgress, movedUnits } from './progressModel';
import './progress.css';

function Counts({ side, t }) {
  return (
    <span className="cjp-counts">
      <span className="cjp-pill is-ready">{t('progress.ready', { count: side.ready })}</span>
      <span className="cjp-pill is-almost">{t('progress.almost', { count: side.almost })}</span>
    </span>
  );
}

export default function ProgressStrip({ progress }) {
  const { t } = useTranslation('compass');
  if (!hasProgress(progress)) return null;
  const down = movedUnits(progress).filter((u) => u.way === 'down');
  return (
    <div className="cjp-strip cj-card cj-rise" style={{ '--d': 600 }} data-cj-progress role="group" aria-label={t('progress.label')}>
      <span className="cjp-side">
        <span className="cjp-kick">{t('progress.before', { date: dayMonth(progress.first.date) })}</span>
        <Counts side={progress.first} t={t} />
      </span>
      <span className="cjp-arrow" aria-hidden="true">
        ➜
      </span>
      <span className="cjp-side">
        <span className="cjp-kick">{t('progress.now')}</span>
        <Counts side={progress.last} t={t} />
      </span>
      {down.length > 0 && (
        <span className="cjp-again" data-cj-progress-again={down.map((u) => u.code).join(' ')}>
          {t('progress.again', { list: down.slice(0, 2).map((u) => shortTitle(u.title)).join(', ') })}
          {down.length > 2 ? ` +${down.length - 2}` : ''}
        </span>
      )}
    </div>
  );
}
