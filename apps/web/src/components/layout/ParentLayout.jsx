import { Suspense, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CalendarCheck, ListChecks, UserRound } from 'lucide-react';
import ScrollToTop from '../common/ScrollToTop';
import { AuthContext } from '../../context/AuthContext';
import { fetchChildren } from '../../services/familyService';
import { gradeName } from '../../features/family/gradeName';

const TABS = [
  { to: '/parent', end: true, icon: CalendarCheck, key: 'nav.today' },
  { to: '/parent/chapitres', end: false, icon: ListChecks, key: 'nav.chapters' },
  { to: '/parent/compte', end: false, icon: UserRound, key: 'nav.account' },
];

const CHILD_KEY = 'smarter_parent_child';
const SKY = 'linear-gradient(170deg, #E6E1FB 0%, #F3E6F4 55%, #FDEADD 100%)';

/**
 * La coquille de « Espace parent » (PARENT_SPACE.md §2quater, §4ter ; maquette docs/reports/mockups/espace-parent.html).
 *
 * TROIS endroits, pas un de plus : « Aujourd'hui » (rien à décider), « Chapitres » (où il en est), « Compte » (tout
 * ce qui est rare). Téléphone d'abord : le parent arrive du courriel du dimanche. Une colonne de lecture, les trois
 * onglets en bas sous le pouce.
 *
 * Les enfants liés sont lus UNE fois ici et donnés aux pages par le contexte de l'<Outlet> : `{ children, child,
 * selectChild, reload, loadError }`. Avec plusieurs enfants, on choisit lequel on suit en haut ; le choix est gardé
 * sur l'appareil. Le rôle est vérifié par ProtectedRoute ; la vraie porte reste le serveur (can:parent + lien actif).
 */
export default function ParentLayout() {
  const { t } = useTranslation('family');
  const { token } = useContext(AuthContext);
  const [children, setChildren] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [childId, setChildId] = useState(() => Number(localStorage.getItem(CHILD_KEY)) || null);

  const reload = useCallback(() => {
    fetchChildren(token)
      .then((d) => {
        setChildren(d.children);
        setLoadError(null);
      })
      .catch((e) => setLoadError(e.message));
  }, [token]);
  useEffect(reload, [reload]);

  const child = useMemo(() => children?.find((c) => c.id === childId) ?? children?.[0] ?? null, [children, childId]);
  const selectChild = useCallback((id) => {
    setChildId(id);
    localStorage.setItem(CHILD_KEY, String(id));
  }, []);
  const context = useMemo(() => ({ children, child, selectChild, reload, loadError }), [children, child, selectChild, reload, loadError]);

  return (
    <div className="min-h-screen bg-[#F5F4FB] font-inter text-[#0B1B3F]">
      <ScrollToTop />
      <div className="mx-auto flex min-h-screen w-full max-w-2xl flex-col bg-[#FAFAFE] sm:shadow-xl">
        <header className="flex min-h-[56px] items-center gap-3 px-4 py-2" style={{ background: SKY }}>
          <Link to="/parent" className="flex flex-shrink-0 items-center" aria-label={t('nav.spaceName')}>
            <img src="/brand/mark-color.svg" width="200" height="200" decoding="async" alt="" className="h-7 w-7" />
          </Link>
          {children && children.length > 1 ? (
            <label className="flex min-w-0 flex-1 items-center">
              <span className="sr-only">{t('nav.child')}</span>
              <select
                value={child?.id ?? ''}
                onChange={(e) => selectChild(Number(e.target.value))}
                className="min-h-[44px] max-w-full truncate rounded-xl border border-white/70 bg-white/70 px-3 font-space text-sm font-bold text-[#0B2A6F]"
                data-child-select
              >
                {children.map((c) => (
                  <option key={c.id} value={c.id}>{c.firstName}{c.grade ? ` · ${gradeName(c.grade)}` : ''}</option>
                ))}
              </select>
            </label>
          ) : (
            <p className="min-w-0 flex-1 truncate font-space text-sm font-bold text-[#0B2A6F]" data-child-name>
              {child ? `${child.firstName}${child.grade ? ` · ${gradeName(child.grade)}` : ''}` : t('nav.spaceName')}
            </p>
          )}
        </header>
        <main className="flex-1 px-4 pb-24 pt-4">
          <Suspense fallback={<div className="h-64" />}>
            <Outlet context={context} />
          </Suspense>
        </main>
        <nav
          aria-label={t('nav.spaceName')}
          className="fixed inset-x-0 bottom-0 z-30 mx-auto grid w-full max-w-2xl grid-cols-3 border-t border-[#E1E4F2] bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
        >
          {TABS.map(({ to, end, icon: Icon, key }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-0.5 text-[11.5px] font-bold ${isActive ? 'text-nav-accent' : 'text-slate-500'}`
              }
            >
              <Icon size={20} aria-hidden="true" />
              {t(key)}
            </NavLink>
          ))}
        </nav>
      </div>
    </div>
  );
}
