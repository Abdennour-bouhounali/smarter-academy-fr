import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import Puzzle from '../features/site/Puzzle';

const WAYS = [
  { to: '/programme', key: 'programme' },
  { to: '/methode', key: 'method' },
  { to: '/parents', key: 'parents' },
  { to: '/contact', key: 'contact' },
];

/** A wrong address. The server answers it with a real 404 and this same page (`share/404.html`, VISITOR_SITE.md §4). */
export default function NotFound() {
  const { t } = useTranslation('marketing');
  return (
    <div className="vs vs-page">
      <section className="hero paper lost">
        <div className="wrap">
          <div>
            <h1>{t('notFound.title')}</h1>
            <p className="lead">{t('notFound.lead')}</p>
            <Link className="btn" to="/">
              {t('notFound.home')}
            </Link>
            <ul className="ways">
              {WAYS.map((way) => (
                <li key={way.to}>
                  <Link className="lnk" to={way.to}>
                    {t(`notFound.${way.key}`)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <Puzzle label={t('notFound.zero')} filled={4} say={t('notFound.zero')} />
        </div>
      </section>
    </div>
  );
}
