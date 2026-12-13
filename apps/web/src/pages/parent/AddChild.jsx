import { useContext, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { addChild } from '../../services/familyService';
import ParentDoor, { DoorButton, DoorCard, DoorError, DoorList, doorInputClass } from '../../features/family/ParentDoor';

const GRADES = ['6e', '5e', '4e', '3e'];

/**
 * /parent/enfant — le parent crée l'accès de son enfant (PARENT_SPACE.md §2quater ; écrans 2 et 3 de
 * docs/reports/mockups/espace-parent.html). Trois réponses, un bouton, et ce bouton EST son accord. L'écran suivant
 * montre le code d'accès — la seule fois où il s'affiche — et dit ce qui se passe ensuite.
 */
export default function AddChild() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.addChild'));
  const { token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [firstName, setFirstName] = useState('');
  const [grade, setGrade] = useState('3e');
  const [birthDate, setBirthDate] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState(null);
  const [copied, setCopied] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await addChild(token, { firstName: firstName.trim(), grade, birthDate });
      setCreated({ name: data.child.firstName, code: data.accessCode });
    } catch (err) {
      setError(t(`errors.${err.reason}`, { defaultValue: err.message }));
    } finally {
      setBusy(false);
    }
  };

  if (created) {
    const copy = async () => {
      try {
        await navigator.clipboard.writeText(created.code);
        setCopied(true);
      } catch {
        // Presse-papiers refusé : le code est à l'écran, il se recopie.
      }
    };
    return (
      <ParentDoor title={t('door.child.readyTitle', { name: created.name })} subtitle={t('door.child.readySubtitle')}>
        <button
          type="button"
          onClick={copy}
          aria-label={t('door.child.copy')}
          data-access-code
          className="rounded-xl bg-[#ECEBFE] py-4 text-center font-mono text-[26px] font-extrabold tracking-[0.12em] text-[#0B2A6F]"
        >
          {created.code}
        </button>
        <p className="text-center text-[12.5px] text-slate-500" aria-live="polite">{copied ? t('door.child.copied') : t('door.child.keepIt')}</p>
        <DoorCard eyebrow={t('door.child.nextTitle')}>
          <DoorList items={t('door.child.next', { returnObjects: true, name: created.name })} />
        </DoorCard>
        <DoorButton type="button" onClick={() => navigate('/parent', { replace: true })}>{t('door.child.done')}</DoorButton>
      </ParentDoor>
    );
  }

  return (
    <ParentDoor title={t('door.child.title')} subtitle={t('door.child.subtitle')}>
      <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5">
        <label className="block text-[12.5px] font-bold text-[#0B2A6F]">
          {t('door.child.firstName')}
          <input type="text" required autoFocus autoComplete="off" maxLength={50} value={firstName} onChange={(e) => setFirstName(e.target.value)} className={doorInputClass} />
        </label>
        <fieldset>
          <legend className="text-[12.5px] font-bold text-[#0B2A6F]">{t('door.child.grade')}</legend>
          <div className="mt-1.5 flex gap-2">
            {GRADES.map((g) => (
              <button
                key={g}
                type="button"
                aria-pressed={grade === g}
                onClick={() => setGrade(g)}
                className={`min-h-[44px] flex-1 rounded-[10px] border-[1.5px] font-bold transition ${grade === g ? 'border-nav-accent bg-nav-accent text-white' : 'border-[#C9CEE4] bg-white text-[#0B1B3F]'}`}
              >
                {g}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="block text-[12.5px] font-bold text-[#0B2A6F]">
          {t('door.child.birth')}
          <input type="date" required max={new Date().toISOString().slice(0, 10)} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className={doorInputClass} />
        </label>
        <p className="text-[13px] text-slate-500">
          {firstName.trim() ? t('door.child.agree', { name: firstName.trim() }) : t('door.child.agreeNoName')}{' '}
          <Link to="/confidentialite" className="underline underline-offset-2">{t('door.child.what')}</Link>
        </p>
        <DoorError>{error}</DoorError>
        <DoorButton busy={busy}>{busy ? t('door.child.creating') : t('door.child.button')}</DoorButton>
      </form>
    </ParentDoor>
  );
}
