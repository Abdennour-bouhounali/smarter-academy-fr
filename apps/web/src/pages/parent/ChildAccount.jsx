import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { eraseChild, fetchChildData, fetchChildren, reissueAccessCode, withdrawConsent } from '../../services/familyService';
import ParentDoor, { DoorButton, DoorCard, DoorError, doorInputClass } from '../../features/family/ParentDoor';

/**
 * /parent/enfants/:studentId/compte — ce que le parent peut faire du COMPTE de son enfant (PARENT_SPACE.md §2quater) :
 * lui redonner un code d'accès, télécharger ses données, retirer son accord, supprimer le compte. Une courte liste ;
 * chaque ligne ouvre une chose. Les deux gestes qui ferment ou effacent demandent une confirmation sur place, et la
 * suppression le prénom retapé.
 *
 * Réservé au parent qui a donné son accord (`child.guardian`) : un parent seulement invité n'y trouve rien à faire.
 */
export default function ChildAccount() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.childAccount'));
  const { studentId } = useParams();
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [child, setChild] = useState(null);
  const [open, setOpen] = useState(null);
  const [code, setCode] = useState('');
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    fetchChildren(token)
      .then((d) => alive && setChild(d.children.find((c) => String(c.id) === String(studentId)) ?? false))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token, studentId]);

  if (child === false) return <ParentDoor title={t('account.missing')} />;
  if (!child) return <ParentDoor title={t('door.consent.loading')} />;

  const name = child.firstName || '';
  const run = async (action) => {
    setError('');
    setBusy(true);
    try {
      await action();
    } catch (e) {
      setError(t(`errors.${e.reason}`, { defaultValue: e.message }));
    } finally {
      setBusy(false);
    }
  };

  const newCode = () => run(async () => setCode((await reissueAccessCode(token, studentId)).accessCode));
  const download = () => run(async () => {
    const data = await fetchChildData(token, studentId);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `smarter-academy-${name.toLowerCase() || 'enfant'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });
  const withdraw = () => run(async () => {
    await withdrawConsent(token, studentId);
    navigate('/parent', { replace: true });
  });
  const erase = (e) => {
    e.preventDefault();
    return run(async () => {
      await eraseChild(token, studentId, typed);
      navigate('/parent', { replace: true });
    });
  };

  const row = (key, hint) => (
    <button
      type="button"
      onClick={() => { setOpen(open === key ? null : key); setError(''); }}
      aria-expanded={open === key}
      className="flex min-h-[52px] w-full items-center justify-between gap-3 border-b border-[#E1E4F2] py-2.5 text-start last:border-0"
    >
      <span className="text-[14px] font-bold">{t(`account.${key}.title`)}<span className="block text-[12px] font-medium text-slate-500">{hint}</span></span>
      <span aria-hidden="true" className="text-lg text-slate-400">›</span>
    </button>
  );

  return (
    <ParentDoor title={t('account.title', { name })} subtitle={t('account.subtitle')}>
      <Link to={`/parent/enfants/${studentId}`} className="text-[13px] font-semibold text-nav-accent">‹ {t('account.back')}</Link>
      {!child.guardian && <DoorCard><p className="text-[14px]">{t('account.invitedOnly', { name })}</p></DoorCard>}
      {child.guardian && (
        <DoorCard>
          {child.entersByCode && row('code', t('account.code.hint'))}
          {row('data', t('account.data.hint'))}
          {row('withdraw', t('account.withdraw.hint'))}
          {row('erase', t('account.erase.hint'))}
        </DoorCard>
      )}
      <DoorError>{error}</DoorError>

      {open === 'code' && (
        <DoorCard eyebrow={t('account.code.title')}>
          {code
            ? <><p data-access-code className="rounded-xl bg-[#ECEBFE] py-3 text-center font-mono text-2xl font-extrabold tracking-[0.12em] text-[#0B2A6F]">{code}</p><p className="mt-2 text-[12.5px] text-slate-500">{t('door.child.keepIt')}</p></>
            : <><p className="mb-3 text-[13.5px]">{t('account.code.text', { name })}</p><DoorButton type="button" busy={busy} onClick={newCode}>{t('account.code.button')}</DoorButton></>}
        </DoorCard>
      )}
      {open === 'data' && (
        <DoorCard eyebrow={t('account.data.title')}>
          <p className="mb-3 text-[13.5px]">{t('account.data.text')}</p>
          <DoorButton type="button" busy={busy} onClick={download}>{t('account.data.button')}</DoorButton>
        </DoorCard>
      )}
      {open === 'withdraw' && (
        <DoorCard eyebrow={t('account.withdraw.title')}>
          <p className="mb-3 text-[13.5px]">{t('account.withdraw.text', { name })}</p>
          <DoorButton type="button" busy={busy} onClick={withdraw}>{t('account.withdraw.button')}</DoorButton>
        </DoorCard>
      )}
      {open === 'erase' && (
        <DoorCard eyebrow={t('account.erase.title')}>
          <form onSubmit={erase}>
            <p className="text-[13.5px]">{t('account.erase.text', { name })}</p>
            <label className="mt-3 block text-[12.5px] font-bold text-[#0B2A6F]">
              {t('account.erase.label', { name })}
              <input type="text" required autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} className={doorInputClass} />
            </label>
            <div className="mt-3"><DoorButton busy={busy}>{t('account.erase.button')}</DoorButton></div>
          </form>
        </DoorCard>
      )}
    </ParentDoor>
  );
}
