import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PAGES } from '../../features/free/content/pages';
import FreePage from '../../features/free/FreePage';
import { CHAPTER_PAGES, PATHS } from '../../features/free/links';
import { SCENES } from '../../features/free/scenes';

/** /3e — the chapters that have a whole page, each with the first picture of its scene. */
export default function Chapitres() {
  const { t } = useTranslation('free');
  return (
    <FreePage>
      <section className="paper top-sec">
        <div className="wrap">
          <h1 className="h-long">{t('chapters.title')}</h1>
          <p className="lead gap">{t('chapters.lead')}</p>
          <ul className="plays">
            {Object.entries(CHAPTER_PAGES).map(([key, { path }]) => (
              <li key={key}>
                <Link to={path}>
                  <img src={SCENES[key].poster} width="1232" height="498" alt="" />
                  <h2 className="h-small">{PAGES[key].name}</h2>
                  <p>{PAGES[key].does}</p>
                </Link>
              </li>
            ))}
          </ul>
          <p className="gap">
            {t('chapters.others')} <Link to={PATHS.exercises}>{t('chapters.exercises')}</Link>
          </p>
        </div>
      </section>
    </FreePage>
  );
}
