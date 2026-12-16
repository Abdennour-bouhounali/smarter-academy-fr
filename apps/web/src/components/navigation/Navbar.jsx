import { useContext, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { navLinks } from '../../data/navigation';
import { needsEmailVerification } from '../../utils/emailVerification';
import { PUBLIC_PAGES } from '../../features/site/publicPages';
import '../../features/site/site.css';

/** Where each role finds its space, and the name of the door. The student and the teacher first prove their address. */
const SPACES = {
  admin: { to: '/admin', label: 'adminSpace' },
  book_manager: { to: '/admin/livres/commandes', label: 'adminSpace' },
  parent: { to: '/parent', label: 'parentSpace' },
  school_admin: { to: '/etablissement', label: 'schoolSpace' },
};

function SpaceLink({ user }) {
  const { t } = useTranslation('nav');
  const unverified = needsEmailVerification(user);
  if (user.role === 'student') {
    return (
      <Link className="btn" to={unverified ? '/verification-email' : '/espace'}>
        {unverified ? t('verifyEmail') : t('mySpace')}
      </Link>
    );
  }
  if (user.role === 'teacher') {
    return (
      <Link className="btn" to={unverified ? '/verification-email' : '/enseignant'}>
        {unverified ? t('verifyEmail') : t('teacherSpace')}
      </Link>
    );
  }
  const space = SPACES[user.role];
  return space ? (
    <Link className="btn" to={space.to}>
      {t(space.label)}
    </Link>
  ) : null;
}

/** The page itself, or a page behind this link: one below its address, or one of the free pages for « Brevet 2027 ». */
const currentOf = ({ path, opens }, pathname) => {
  const here = pathname.replace(/\/+$/, '');
  if (here === path) return 'page';
  const below = here.startsWith(`${path}/`);
  return below || (opens && PUBLIC_PAGES.some((p) => p.path === here && p.ns?.includes(opens))) ? 'true' : undefined;
};

/**
 * The bar of the visitor's pages (docs/architecture/VISITOR_SITE.md).
 *
 * `app-header` is the ANCHOR of the lesson's panels: `useLessonViewport` measures it to place « Ma carte » under the bar
 * (KNOWLEDGE_MAP.md § Header Integration) — keep the id, and the one fixed height (64 px, site.css `.sitebar`).
 * Nothing here starts hidden: this bar is also written in the HTML of every public page.
 */
export default function Navbar() {
  const { t } = useTranslation('nav');
  const { user, logout } = useContext(AuthContext);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const leave = async () => {
    await logout();
    navigate('/');
  };
  // On the parents' pages the door is the parent's.
  const parent = /^\/(parents|brevet-2027-parents)\/?$/.test(pathname);

  const door = user ? (
    <button type="button" className="login" onClick={leave}>
      {t('logout')}
    </button>
  ) : (
    <Link className="login" to="/login">
      {t('login')}
    </Link>
  );

  return (
    <header id="app-header" className="vs sitebar">
      <a className="btn skip" href="#contenu">
        {t('skip')}
      </a>
      <div className={`nav ${open ? 'open' : ''}`}>
        <div className="wrap">
          <Link className="logo" to="/" aria-label={t('marketing:footer.home')}>
            <img src="/brand/logo-horizontal-color.svg" width="103" height="42" alt="" />
          </Link>
          <nav id="site-menu" aria-label={t('main')}>
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path} aria-current={currentOf(link, pathname)}>
                {t(link.labelKey)}
              </Link>
            ))}
            <span className="only-m">{door}</span>
          </nav>
          {door}
          {user ? (
            <SpaceLink user={user} />
          ) : (
            <Link className="btn" to={parent ? '/register?type=parent' : '/register'}>
              {parent ? t('startParent') : t('start')}
            </Link>
          )}
          <button
            type="button"
            className="burger"
            id="mobile-menu-toggle"
            aria-controls="site-menu"
            aria-expanded={open}
            aria-label={open ? t('closeMenu') : t('openMenu')}
            onClick={() => setOpen(!open)}
          >
            <svg viewBox="0 0 26 26" aria-hidden="true">
              <path
                d={open ? 'M4 4l18 18M22 4L4 22' : 'M2 6h22M2 13h22M2 20h22'}
                stroke="#0B1B3F"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
      </div>
    </header>
  );
}
