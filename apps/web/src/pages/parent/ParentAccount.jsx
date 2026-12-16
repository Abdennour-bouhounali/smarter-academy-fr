import { Suspense, useContext, useState } from 'react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { usePayments } from '../../context/PaymentsContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { updateChild } from '../../services/familyService';
import { gradeName } from '../../features/family/gradeName';
import InviteFamily from '../../features/family/share/InviteFamily';
import AssociationCodeLine from '../../features/access/association/AssociationCodeLine';

const LINE = 'flex min-h-[56px] items-center gap-3 border-b border-[#EEF0F8] px-1 last:border-b-0';

function Line({ to, title, hint }) {
  return (
    <Link to={to} className={`${LINE} hover:bg-slate-50`}>
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-bold">{title}</span>
        {hint && <span className="block text-[12.5px] text-slate-500">{hint}</span>}
      </span>
      <span aria-hidden="true" className="text-slate-400">›</span>
    </Link>
  );
}

function SubscriptionLine() {
  const { t } = useTranslation('billing');
  const { paymentsOpen } = usePayments();
  return (
    <>
      <Line to="/parent/abonnement" title={t('line')} hint={t(paymentsOpen ? 'lineHint' : 'lineHintFree')} />
      {paymentsOpen && <Line to="/parent/groupe" title={t('group.parent.page')} hint={t('group.parent.line')} />}
    </>
  );
}

/**
 * « Compte » (maquette, écran 13 ; PARENT_SPACE.md §2quater) : une liste courte, chaque ligne ouvre UNE chose. Tout ce
 * qui est rare vit ici, pour que les deux autres endroits restent sans réglage. Les droits du parent sur les données
 * de son enfant sont derrière la ligne de l'enfant.
 */
export default function ParentAccount() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.parentAccount'));
  const { token, user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const { children, reload, loadError } = useOutletContext();
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState(null);

  const toggleEmail = async (child) => {
    setBusyId(child.id);
    setError(null);
    try {
      await updateChild(token, child.id, !child.weeklyEmail);
      reload();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusyId(null);
    }
  };

  const leave = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="space-y-3.5 lg:mx-auto lg:max-w-3xl lg:space-y-5" data-parent-account>
      <div>
        <h1 className="font-space text-[22px] font-bold leading-tight">{t('space.account.title')}</h1>
        {user?.email && <p className="mt-1 truncate text-sm text-slate-500">{user.email}</p>}
      </div>
      {(loadError || error) && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">{loadError || error}</p>}

      {(children ?? []).map((child) => (
        <section key={child.id} className="rounded-2xl border border-[#E1E4F2] bg-white px-3" data-account-child={child.id}>
          <Line
            to={child.guardian ? `/parent/enfants/${child.id}/compte` : `/parent/enfants/${child.id}`}
            title={`${child.firstName}${child.grade ? ` · ${gradeName(child.grade)}` : ''}`}
            hint={t(child.guardian ? 'space.account.childLine' : 'space.account.childLineLinked')}
          />
          <div className={LINE}>
            <span className="min-w-0 flex-1">
              <span className="block text-[14.5px] font-bold">{t('space.account.email')}</span>
              <span className="block text-[12.5px] text-slate-500">{t(child.weeklyEmail ? 'space.account.emailOn' : 'space.account.emailOff')}</span>
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={child.weeklyEmail}
              aria-label={t('space.account.emailFor', { name: child.firstName })}
              disabled={busyId === child.id}
              onClick={() => toggleEmail(child)}
              className={`relative h-7 w-12 flex-shrink-0 rounded-full transition disabled:opacity-60 ${child.weeklyEmail ? 'bg-nav-accent' : 'bg-slate-300'}`}
            >
              <span aria-hidden="true" className={`absolute top-0.5 h-6 w-6 rounded-full bg-white shadow transition-all ${child.weeklyEmail ? 'left-[22px]' : 'left-0.5'}`} />
            </button>
          </div>
        </section>
      ))}

      <section className="rounded-2xl border border-[#E1E4F2] bg-white px-3">
        <Line to="/parent/enfant" title={t('space.account.addChild')} />
        <Line to="/parent/lier" title={t('space.account.linkChild')} hint={t('space.account.linkChildHint')} />
        <Suspense fallback={null}><SubscriptionLine /></Suspense>
        <AssociationCodeLine />
        <Line to="/parent/protection" title={t('space.account.guide')} />
      </section>

      <InviteFamily />

      <button type="button" onClick={leave} className="min-h-[48px] w-full rounded-xl text-sm font-bold text-slate-600 hover:bg-slate-100">
        {t('space.account.logout')}
      </button>
    </div>
  );
}
