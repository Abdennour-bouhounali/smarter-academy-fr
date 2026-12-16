import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import AdminSidebar, { AdminMobileBar, AdminTopBar } from '../admin/AdminSidebar';
import AdminPalette from '../admin/AdminPalette';
import ScrollToTop from '../common/ScrollToTop';
import { AuthContext } from '../../context/AuthContext';
import { adminSpacesFor, locateAdmin } from '../../data/adminNavigation';
import { fetchSignals } from '../../services/admin/usageService';

/**
 * Le cadre du panneau d'administration : la barre des espaces, les onglets de l'espace ouvert, la page
 * (ADMIN_PANEL_ARCHITECTURE.md §4). Le fond est celui du produit (`#FAFAFA`), sans les halos animés de l'espace élève :
 * ce qu'on pose dessus est dense.
 *
 * `.sa-workspace-main` réserve la largeur de la barre (`--sa-sidebar-w`) du côté de début.
 */
export default function AdminLayout() {
  const { user, token } = useContext(AuthContext);
  const { pathname, search } = useLocation();
  const role = user?.role;
  const spaces = useMemo(() => adminSpacesFor(role), [role]);
  const here = locateAdmin(spaces, pathname);
  const [searching, setSearching] = useState(false);
  const [signals, setSignals] = useState(null);

  // La page laissée dans chaque espace : y revenir la rouvre, filtres compris. L'espace ouvert, lui, ramène à son début.
  const left = useRef({});
  const hereId = here?.space.id;
  useEffect(() => {
    if (hereId) left.current[hereId] = pathname + search;
  }, [hereId, pathname, search]);
  const hrefOf = (space) => (space.id !== hereId && left.current[space.id]) || space.links[0].path;

  // Les pastilles : relues à chaque changement d'espace ; une panne n'en montre aucune, jamais une erreur.
  useEffect(() => {
    if (!token || role !== 'admin') return undefined;
    let live = true;
    fetchSignals(token).then((counts) => live && setSignals(counts)).catch(() => {});
    return () => { live = false; };
  }, [token, role, hereId]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearching((open) => !open);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const openSearch = () => setSearching(true);
  const closeSearch = useCallback(() => setSearching(false), []);

  return (
    <div className="relative min-h-screen bg-[#FAFAFA]">
      <ScrollToTop />
      <AdminSidebar spaces={spaces} here={here} hrefOf={hrefOf} signals={signals} />
      <AdminMobileBar spaces={spaces} here={here} onSearch={openSearch} />

      <main className="sa-workspace-main relative z-10 min-h-screen pt-14 lg:pt-0" style={{ '--sa-sidebar-w': '96px' }}>
        <AdminTopBar here={here} signals={signals} onSearch={openSearch} />
        <Outlet />
      </main>
      {searching && <AdminPalette spaces={spaces} canSearchStudents={role === 'admin'} onClose={closeSearch} />}
    </div>
  );
}
