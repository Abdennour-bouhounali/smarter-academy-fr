/**
 * « BIENVENUE », DRAWN (founder, 2026-12-17; docs/architecture/STUDENT_HUB.md §0bis) — the first screen of a new student:
 * the port's sea, one island per class, one tap. A wide window only; ChooseGrade.jsx keeps the choice, the gates and the
 * plain page of a narrow window. With no class to offer, `onEnter` is the one way in.
 */
import { useTranslation } from 'react-i18next';
import PortStage, { Draw, Scene } from './PortStage';
import { classIsle, openSea } from './welcomeArt';
import { useHat } from './useHat';
import './portKit.css';
import './portWelcome.css';

const PITCH = 296;

export default function PortWelcome({ name, levelTitle, grades, selecting, error, onSelect, onEnter }) {
  const { t } = useTranslation('common');
  const { t: ts } = useTranslation('student');
  const [hat] = useHat();
  const centres = grades.map((_, k) => 629 + (k - (grades.length - 1) / 2) * PITCH);
  return (
    <PortStage screen="bienvenue">
      <Scene aria-hidden="true">
        <Draw html={openSea(centres, hat)} />
      </Scene>
      <header className="pt-head">
        {grades.length > 0 && <p className="pt-chip pt-h2">{ts('chooseGrade.step')}</p>}
        <h1>{t('chooseGradeWelcome', { name })}</h1>
        {grades.length > 0 && <p className="pt-sub">{t('chooseGradeSubtitle')}</p>}
        {error && (
          <p role="alert" className="pt-err">
            {error}
          </p>
        )}
      </header>
      {grades.length > 0 ? (
        <section aria-label={levelTitle}>
          {grades.map((g, k) => (
            <button
              key={g.id}
              type="button"
              className="pt-class"
              style={{ left: centres[k] - 140 }}
              onClick={() => onSelect(g.id)}
              disabled={selecting !== null}
              aria-busy={selecting === g.id}
              data-grade={g.id}
            >
              <svg viewBox="-140 -100 280 200" aria-hidden="true" dangerouslySetInnerHTML={{ __html: classIsle(k, g.soon) }} />
              <span className="pt-class-sign">
                {g.badge && <b aria-hidden="true">{g.badge}</b>}
                <strong>{g.name}</strong>
                <em>{ts(g.soon ? 'chooseGrade.comingSoon' : 'chooseGrade.available')}</em>
                <span>{g.soon ? ts('chooseGrade.comingSoonHint') : g.lessonCount > 0 ? ts('chooseGrade.lessons', { count: g.lessonCount }) : ts('chooseGrade.noLessons')}</span>
              </span>
            </button>
          ))}
          <p className="pt-later">{ts('chooseGrade.changeLater')}</p>
        </section>
      ) : (
        <div className="pt-card pt-nograde">
          <h2>{t('chooseGradeComingSoonTitle')}</h2>
          <p>{t('chooseGradeComingSoonBody')}</p>
          <button type="button" className="pt-go" onClick={onEnter}>
            {t('chooseGradeContinue')}
          </button>
        </div>
      )}
    </PortStage>
  );
}
