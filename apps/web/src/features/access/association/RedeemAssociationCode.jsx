import { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../../context/AuthContext';
import { useDocumentMeta } from '../../../hooks/useDocumentMeta';
import { fetchChildren } from '../../../services/familyService';
import ParentDoor, { DoorButton, DoorCard } from '../../family/ParentDoor';
import { redeemAssociationCode } from './associationService';
import { longDay as longDate } from '../../../utils/longDay';
import { isCompleteCode, shapeCode } from './codeShape';

/** Un mot calme, jamais rouge (parents : pas de rouge) — l'ambre dit « à voir avec l'association ». */
function Notice({ children }) {
  return children ? (
    <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-[13.5px] text-amber-900" data-redeem-error>
      {children}
    </p>
  ) : null;
}

const KNOWN_REASONS = ['invalid', 'full', 'expired', 'guardian_pending'];

/**
 * /parent/code-association — « J'ai un code » (Compte › une ligne). Un écran, une question : le code ; puis, seulement
 * s'il a plusieurs enfants, « Pour quel enfant ? » ; puis un succès calme qui nomme l'association. Le serveur décide de
 * tout (places, dates, accord du parent avant 15 ans) : cette page ne fait que transmettre.
 */
export default function RedeemAssociationCode() {
  const { t } = useTranslation('association');
  useDocumentMeta(t('redeem.meta'));
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [children, setChildren] = useState(null);
  const [code, setCode] = useState('');
  const [step, setStep] = useState('code');
  const [childId, setChildId] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchChildren(token)
      .then((d) => alive && setChildren(d.children ?? []))
      .catch(() => alive && setChildren([]));
    return () => {
      alive = false;
    };
  }, [token]);

  const toAccount = () => navigate('/parent/compte', { replace: true });

  const send = async (studentId) => {
    setBusy(true);
    setError('');
    try {
      const res = await redeemAssociationCode(token, code, studentId);
      setDone(res);
    } catch (err) {
      if (err.status === 429) setError(t('redeem.errors.rate'));
      else if (KNOWN_REASONS.includes(err.reason)) setError(t(`redeem.errors.${err.reason}`));
      else setError(t('redeem.errors.generic'));
      // Le code est faux, plein ou expiré : on revient à LUI, la seule chose à corriger.
      if (err.reason !== 'guardian_pending') setStep('code');
    } finally {
      setBusy(false);
    }
  };

  if (children !== null && children.length === 0) {
    return (
      <ParentDoor title={t('redeem.noChildTitle')} subtitle={t('redeem.noChildText')}>
        <DoorButton type="button" onClick={() => navigate('/parent/enfant')}>{t('redeem.noChildButton')}</DoorButton>
      </ParentDoor>
    );
  }

  if (done) {
    const date = longDate(done.accessUntil);
    return (
      <ParentDoor title={t(done.alreadyCovered ? 'redeem.coveredTitle' : 'redeem.doneTitle')}>
        <DoorCard>
          <div className="flex items-start gap-3" data-redeem-done>
            <span aria-hidden="true" className="grid h-10 w-10 flex-shrink-0 place-items-center rounded-full bg-emerald-50 text-[20px] text-emerald-700">✓</span>
            {done.alreadyCovered ? (
              <p className="text-[14.5px]">{t('redeem.coveredText', { name: done.child.firstName, association: done.association, date })}</p>
            ) : (
              <div>
                <p className="font-space text-[16px] font-bold leading-snug">{t('redeem.doneText', { association: done.association, date })}</p>
                <p className="mt-1 text-[13.5px] text-slate-600">{t('redeem.doneChild', { name: done.child.firstName })}</p>
              </div>
            )}
          </div>
        </DoorCard>
        <DoorButton type="button" onClick={toAccount}>{t('redeem.doneButton')}</DoorButton>
      </ParentDoor>
    );
  }

  if (step === 'child') {
    const chosen = children.find((c) => c.id === childId);
    return (
      <ParentDoor title={t('redeem.childTitle')} subtitle={t('redeem.childSubtitle')}>
        <form
          className="flex flex-1 flex-col gap-3.5"
          onSubmit={(e) => {
            e.preventDefault();
            if (chosen) send(chosen.id);
          }}
        >
          <div className="grid gap-2" role="radiogroup" aria-label={t('redeem.childTitle')}>
            {children.map((c) => (
              <button
                key={c.id}
                type="button"
                role="radio"
                aria-checked={childId === c.id}
                onClick={() => setChildId(c.id)}
                data-redeem-child={c.id}
                className={`min-h-[52px] rounded-xl border-[1.5px] px-4 text-left text-[15px] font-bold transition ${childId === c.id ? 'border-nav-accent bg-[#ECEBFE] text-[#0B2A6F]' : 'border-[#C9CEE4] bg-white text-[#0B1B3F]'}`}
              >
                {c.firstName}
                {c.grade && <span className="ml-2 text-[13px] font-medium text-slate-500">{c.grade}</span>}
              </button>
            ))}
          </div>
          <Notice>{error}</Notice>
          <button type="button" onClick={() => setStep('code')} className="self-start text-[13px] font-bold text-slate-500 underline underline-offset-2">
            {t('redeem.back')}
          </button>
          <DoorButton busy={busy} disabled={!chosen}>
            {busy ? t('redeem.confirming') : chosen ? t('redeem.confirm', { name: chosen.firstName }) : t('redeem.childTitle')}
          </DoorButton>
        </form>
      </ParentDoor>
    );
  }

  const only = children?.length === 1 ? children[0] : null;
  return (
    <ParentDoor title={t('redeem.title')} subtitle={t('redeem.subtitle')}>
      <form
        className="flex flex-1 flex-col gap-3.5"
        onSubmit={(e) => {
          e.preventDefault();
          if (!isCompleteCode(code) || children === null) return;
          if (only) send(only.id);
          else {
            setError('');
            setStep('child');
          }
        }}
      >
        <label className="block text-[12.5px] font-bold text-[#0B2A6F]">
          {t('redeem.codeLabel')}
          <input
            type="text"
            autoFocus
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            inputMode="text"
            placeholder="XXXX-XXXX-XXXX"
            value={code}
            onChange={(e) => setCode(shapeCode(e.target.value))}
            data-redeem-code
            className="mt-1.5 block h-14 w-full rounded-xl border-[1.5px] border-[#C9CEE4] bg-white px-3.5 text-center font-mono text-[22px] font-extrabold tracking-[0.12em] text-[#0B2A6F] placeholder:font-medium placeholder:tracking-[0.12em] placeholder:text-slate-300 focus:border-nav-accent focus:outline-none focus:ring-4 focus:ring-indigo-100"
          />
          <span className="mt-1.5 block text-[12px] font-normal text-slate-500">{t('redeem.codeHint')}</span>
        </label>
        {only && <p className="text-[13.5px] text-slate-600" data-redeem-for>{t('redeem.forChild', { name: only.firstName })}</p>}
        <Notice>{error}</Notice>
        <DoorButton busy={busy} disabled={!isCompleteCode(code) || children === null}>
          {busy ? t('redeem.confirming') : only ? t('redeem.confirm', { name: only.firstName }) : t('redeem.continue')}
        </DoorButton>
      </form>
    </ParentDoor>
  );
}
