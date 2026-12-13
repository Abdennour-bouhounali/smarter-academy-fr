import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { requestSignInLink } from '../../services/familyService';
import ParentDoor, { DoorButton, DoorCard, DoorError, doorInputClass } from '../../features/family/ParentDoor';
import { storedParrain } from '../../features/family/share/referralService';

/**
 * /parent/entrer — l'entrée du PARENT (PARENT_SPACE.md §2quater ; écran 1 de docs/reports/mockups/espace-parent.html).
 * Un seul champ : son adresse. Pas de mot de passe : un lien lui est envoyé. La même page sert à la première visite et
 * à toutes les suivantes.
 */
export default function ParentEnter() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.enter'));
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [sentTo, setSentTo] = useState('');

  useEffect(() => {
    if (user?.role === 'parent') navigate('/parent', { replace: true });
  }, [user, navigate]);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      // La phrase sous le bouton EST l'accord : continuer, c'est accepter (une seule action sur l'écran).
      await requestSignInLink(email.trim(), true, storedParrain());
      setSentTo(email.trim());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (sentTo) {
    return (
      <ParentDoor title={t('door.enter.sentTitle')}>
        <DoorCard>
          <p className="text-[15px]">{t('door.enter.sentText', { email: sentTo })}</p>
          <p className="mt-2 text-[13px] text-slate-500">{t('door.enter.sentSpam')}</p>
        </DoorCard>
        <button type="button" onClick={() => setSentTo('')} className="mt-auto min-h-[44px] text-sm font-semibold text-nav-accent underline underline-offset-4">
          {t('door.enter.again')}
        </button>
      </ParentDoor>
    );
  }

  return (
    <ParentDoor title={t('door.enter.title')}>
      <form onSubmit={submit} className="flex flex-1 flex-col gap-3.5">
        <DoorCard>
          <label htmlFor="parent-email" className="block text-[12.5px] font-bold text-[#0B2A6F]">{t('door.enter.emailLabel')}</label>
          <input
            id="parent-email"
            type="email"
            required
            autoFocus
            autoComplete="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={doorInputClass}
          />
          <p className="mt-2 text-[13px] text-slate-500">{t('door.enter.noPassword')}</p>
        </DoorCard>
        <DoorError>{error}</DoorError>
        <DoorButton busy={busy}>{busy ? t('door.enter.sending') : t('door.enter.button')}</DoorButton>
        <p className="text-center text-[12px] text-slate-500">
          <Trans
            t={t}
            i18nKey="door.enter.legal"
            components={{
              terms: <Link to="/cgu" className="underline underline-offset-2" />,
              privacy: <Link to="/confidentialite" className="underline underline-offset-2" />,
            }}
          />
        </p>
      </form>
    </ParentDoor>
  );
}
