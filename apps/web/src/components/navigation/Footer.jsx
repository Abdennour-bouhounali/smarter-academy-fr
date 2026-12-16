import { useContext } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { navLinks } from '../../data/navigation';
import { CONTACT_EMAIL } from '../../data/contact';

/** The last word of a page: `marketing:footer.cta.<key>`, where it leads, and how Zéro stands there. */
const CTA = {
  '/': { key: 'home' },
  '/parents': { key: 'parents', to: '/register?type=parent' },
  '/methode': { key: 'method', zero: 'cheer' },
  '/programme': { key: 'programme' },
  '/about': { key: 'about' },
  '/faq': { key: 'faq' },
};

const LINKS = [
  { to: '/faq', key: 'faq' },
  { to: '/contact', key: 'contact' },
  { to: '/protection', key: 'device' },
  { to: '/code', key: 'code' },
  { to: '/mentions-legales', key: 'legalNotice' },
  { to: '/confidentialite', key: 'privacy' },
  { to: '/cgu', key: 'terms' },
];

/**
 * The end of every visitor page: the blue of the opening film, one call to act (only for a visitor, only where the page
 * has one), then the links of the whole site — a robot finds every public page from here.
 */
export default function Footer() {
  const { t } = useTranslation('marketing');
  const { user } = useContext(AuthContext);
  const { pathname } = useLocation();
  const cta = user ? null : CTA[pathname.replace(/(.)\/$/, '$1')];
  const to = cta?.to ?? '/register';

  return (
    <div className="vs">
      <footer className="end">
        {cta && (
          <div className="wrap cta">
            <div className="word-end">
              <h2>{t(`footer.cta.${cta.key}.title`)}</h2>
              <p className="lead">{t(`footer.cta.${cta.key}.lead`)}</p>
              <Link className="btn btn--white" to={to}>
                {t(`footer.cta.${cta.key}.go`)}
              </Link>
            </div>
            <img
              className="zero"
              src={`/brand/zero-${cta.zero ?? 'hello'}.svg`}
              width="330"
              height="350"
              loading="lazy"
              alt=""
            />
          </div>
        )}
        <div className="foot">
          <div className="wrap">
            <Link className="logo" to="/" aria-label={t('footer.home')}>
              <img src="/brand/logo-horizontal-white.svg" width="108" height="44" loading="lazy" alt="" />
            </Link>
            <nav aria-label={t('footer.aria')}>
              <ul>
                {navLinks.map((link) => (
                  <li key={link.path}>
                    <Link to={link.path}>{t(`nav:${link.labelKey}`)}</Link>
                  </li>
                ))}
                {LINKS.map((link) => (
                  <li key={link.to}>
                    <Link to={link.to}>{t(`footer.links.${link.key}`)}</Link>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </li>
              </ul>
            </nav>
            <p className="small">{t('footer.rights', { year: new Date().getFullYear() })}</p>
          </div>
        </div>
      </footer>
      {cta && (
        <div className="dockcta">
          <Link className="btn" to={to}>
            {t(`footer.cta.${cta.key}.go`)}
          </Link>
        </div>
      )}
    </div>
  );
}
