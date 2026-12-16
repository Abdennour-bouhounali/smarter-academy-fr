import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, ExternalLink, Menu, Search, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { getDisplayName, getInitials } from '../../utils/userDisplay';
import { ADMIN_GRADIENT } from '../../pages/admin/adminUi';

/**
 * LA BARRE DU PANNEAU : les espaces, et rien d'autre (ADMIN_PANEL_ARCHITECTURE.md §4). Huit portes au plus, toujours
 * toutes visibles à 1366×768, sans défilement : passer de la technique aux livres est UN clic. Les pages d'un espace
 * sont ses onglets (`AdminTopBar`).
 *
 * Même chrome que la barre de l'espace élève — fond blanc, bordure `slate-200`, pastille active en dégradé — et l'accent
 * du rôle (violet → bleu). Revenir dans un espace rouvre la page qu'on y avait laissée (`hrefOf`).
 */
export default function AdminSidebar({ spaces, here, hrefOf, signals }) {
  const { t } = useTranslation('admin');
  const { t: tNav } = useTranslation('nav');
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <aside className="sa-workspace-sidebar hidden lg:flex lg:flex-col fixed top-0 start-0 bottom-0 z-40 w-24 bg-white border-e border-slate-200">
      {/* Une MARQUE, pas une porte : « Voir le site » est en bas, explicite. */}
      <div className="flex h-14 shrink-0 items-center justify-center border-b border-slate-100">
        <img src="/brand/mark-color.svg" width="200" height="200" decoding="async" alt="Smarter Academy" className="h-8 w-8" />
      </div>

      <nav aria-label={tNav('adminSpace')} className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 py-3">
        {spaces.map((space) => {
          const active = here?.space.id === space.id;
          const waiting = signals?.[space.signal] ?? 0;
          return (
            <Link
              key={space.id}
              to={hrefOf(space)}
              aria-current={active ? 'true' : undefined}
              data-admin-space={space.id}
              className={`relative flex min-h-[58px] flex-col items-center justify-center gap-1 rounded-xl font-inter text-[12px] font-semibold leading-none transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
                active ? 'text-white shadow-sm' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
              style={active ? { background: ADMIN_GRADIENT } : undefined}
            >
              <space.icon size={20} />
              <span>{t(space.labelKey)}</span>
              {waiting > 0 && <Waiting count={waiting} className="absolute top-1 end-1.5" />}
            </Link>
          );
        })}
      </nav>

      <div className="flex shrink-0 flex-col items-center gap-1 border-t border-slate-100 py-2">
        <Link
          to="/admin/compte"
          title={`${getDisplayName(user)} — ${t('nav.accountProfile')}`}
          aria-label={t('nav.accountProfile')}
          className="flex h-9 w-9 items-center justify-center rounded-full font-space text-xs font-bold text-white"
          style={{ background: ADMIN_GRADIENT }}
        >
          {getInitials(user)}
        </Link>
        <div className="flex">
          <Link to="/" title={t('common.seeSite')} aria-label={t('common.seeSite')} className={ICON_BTN}>
            <ExternalLink size={15} />
          </Link>
          <button type="button" onClick={handleLogout} title={tNav('logout')} aria-label={tNav('logout')} className={ICON_BTN}>
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}

const ICON_BTN = 'flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700';

/** Ce qui attend une décision. Le nombre est dit, pas seulement une couleur. */
function Waiting({ count, className = '' }) {
  const { t } = useTranslation('admin');
  return (
    <span
      title={t('spaces.waiting', { count })}
      aria-label={t('spaces.waiting', { count })}
      className={`min-w-[18px] rounded-full bg-amber-100 px-1 text-center font-inter text-[11px] font-bold leading-[18px] text-amber-800 ${className}`}
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}

/**
 * LE HAUT DE L'ESPACE, sur ordinateur : son nom, ses pages en onglets, « Aller à… ». Collé en haut : changer de page ne
 * demande jamais de remonter.
 */
export function AdminTopBar({ here, signals, onSearch }) {
  const { t } = useTranslation('admin');
  if (!here) return null;

  return (
    <header className="sticky top-0 z-30 hidden h-14 items-center gap-5 border-b border-slate-200 bg-white px-6 lg:flex" data-admin-topbar>
      <p className="shrink-0 font-space text-base font-bold text-slate-900">{t(here.space.labelKey)}</p>
      <nav aria-label={t(here.space.labelKey)} className="flex h-full min-w-0 flex-1 items-stretch gap-1 overflow-x-auto">
        {here.space.links.length > 1 && here.space.links.map((link) => {
          const active = link === here.link;
          const waiting = signals?.[link.signal] ?? 0;
          return (
            <Link
              key={link.path}
              to={link.path}
              aria-current={active ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap border-b-2 border-t-2 border-t-transparent px-2.5 font-inter text-[14px] font-semibold transition-colors ${
                active ? 'border-b-violet-600 text-violet-700' : 'border-b-transparent text-slate-500 hover:text-slate-900'
              }`}
            >
              {t(link.labelKey)}
              {waiting > 0 && <Waiting count={waiting} />}
            </Link>
          );
        })}
      </nav>
      <button
        type="button"
        onClick={onSearch}
        data-admin-palette-open
        className="flex h-9 shrink-0 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 font-inter text-[14px] text-slate-500 transition-colors hover:border-slate-300 hover:bg-white hover:text-slate-800"
      >
        <Search size={15} />
        {t('palette.open')}
        <kbd className="rounded border border-slate-200 bg-white px-1.5 font-inter text-[11px] font-semibold text-slate-400">Ctrl K</kbd>
      </button>
    </header>
  );
}

/** Sous 1024 px : une barre haute et un tiroir qui montre les espaces et leurs pages. */
export function AdminMobileBar({ spaces, here, onSearch }) {
  const { t } = useTranslation('admin');
  const { t: tNav } = useTranslation('nav');
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <header className="fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex min-w-0 items-center gap-2">
          <img src="/brand/mark-color.svg" width="200" height="200" decoding="async" alt="Smarter Academy" className="h-8 w-8 flex-shrink-0" />
          <span className="truncate font-space text-sm font-bold text-slate-900">
            {here ? t(here.space.labelKey) : tNav('adminSpace')}
          </span>
        </div>
        <div className="flex">
          <button type="button" onClick={onSearch} aria-label={t('palette.title')} className={ICON_BTN}>
            <Search size={18} />
          </button>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-label={open ? t('common.closeMenu') : t('common.openMenu')}
            className={ICON_BTN}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </header>

      {open && (
        <nav className="fixed inset-x-0 top-14 bottom-0 z-40 overflow-y-auto bg-white px-4 py-4">
          {spaces.map((space) => (
            <div key={space.id} className="mb-4 last:mb-0">
              <p className="flex items-center gap-2 px-2 pb-1 font-space text-sm font-bold text-slate-900">
                <space.icon size={16} className="text-slate-400" /> {t(space.labelKey)}
              </p>
              {space.links.map((link) => {
                const active = link === here?.link;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    onClick={() => setOpen(false)}
                    aria-current={active ? 'page' : undefined}
                    className={`flex min-h-[44px] items-center rounded-xl px-3.5 font-inter text-sm font-medium ${
                      active ? 'bg-violet-50 text-violet-700' : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {t(link.labelKey)}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
      )}
    </div>
  );
}
