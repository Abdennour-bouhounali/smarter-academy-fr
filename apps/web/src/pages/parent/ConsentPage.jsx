import { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Trans, useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { grantConsent, openConsentRequest, refuseConsent } from '../../services/familyService';
import ParentDoor, { DoorButton, DoorCard, DoorError, DoorList } from '../../features/family/ParentDoor';

/**
 * /accord/:token — la page qu'ouvre le courriel envoyé au parent quand son enfant s'est inscrit seul
 * (PARENT_SPACE.md §2quater ; écran 4 de docs/reports/mockups/espace-parent.html).
 *
 * Une seule chose lui est demandée. Son « oui » crée son compte et la connecte ; le refus existe, discret : pour un
 * enfant de moins de 15 ans il supprime le compte, et la page le dit avant. La même page porte l'invitation d'un élève
 * de 15 ans ou plus, où refuser ne supprime rien.
 */
export default function ConsentPage() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('meta.consent'));
  const { token: requestToken } = useParams();
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [request, setRequest] = useState(null);
  const [closed, setClosed] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    let alive = true;
    openConsentRequest(requestToken)
      .then((data) => alive && setRequest(data.request))
      .catch((err) => alive && setClosed(t(`errors.${err.reason}`, { defaultValue: err.message })));
    return () => {
      alive = false;
    };
  }, [requestToken, t]);

  if (closed) {
    return (
      <ParentDoor title={t('door.consent.closedTitle')}>
        <DoorCard><p className="text-[15px]">{closed}</p></DoorCard>
        <p className="mt-auto pb-2 text-center">
          <Link to="/parent/entrer" className="font-bold text-nav-accent underline underline-offset-2">{t('door.consent.toSpace')}</Link>
        </p>
      </ParentDoor>
    );
  }
  if (!request) return <ParentDoor title={t('door.consent.loading')} />;

  const name = request.child.firstName || '';
  const invitation = request.kind === 'invitation';

  if (refused) {
    return (
      <ParentDoor title={t('door.consent.refusedTitle')}>
        <DoorCard><p className="text-[15px]">{invitation ? t('door.consent.declinedText') : t('door.consent.refusedText')}</p></DoorCard>
      </ParentDoor>
    );
  }

  const grant = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await grantConsent(requestToken);
      login(data.user, data.token);
      navigate('/parent', { replace: true });
    } catch (err) {
      setError(t(`errors.${err.reason}`, { defaultValue: err.message }));
      setBusy(false);
    }
  };

  const refuse = async () => {
    // Refuser l'accord supprime un compte : le geste se confirme, sur place, par une phrase qui le dit.
    if (!invitation && !confirming) {
      setConfirming(true);
      return;
    }
    setBusy(true);
    try {
      await refuseConsent(requestToken);
      setRefused(true);
    } catch (err) {
      setError(t(`errors.${err.reason}`, { defaultValue: err.message }));
    } finally {
      setBusy(false);
    }
  };

  return (
    <ParentDoor
      title={t(invitation ? 'door.consent.inviteTitle' : 'door.consent.title', { name })}
      subtitle={t(invitation ? 'door.consent.inviteSubtitle' : 'door.consent.subtitle')}
    >
      <form onSubmit={grant} className="flex flex-1 flex-col gap-3.5">
        <DoorCard eyebrow={t('door.consent.keepTitle')}><DoorList items={t('door.consent.keep', { returnObjects: true })} /></DoorCard>
        <DoorCard eyebrow={t('door.consent.neverTitle')}><DoorList never items={t('door.consent.never', { returnObjects: true })} /></DoorCard>
        {!invitation && <p className="text-[13px] text-slate-500">{t('door.consent.report')}</p>}
        <DoorError>{error}</DoorError>
        <DoorButton busy={busy}>{invitation ? t('door.consent.follow') : t('door.consent.grant', { name })}</DoorButton>
        <p className="text-center text-[12px] text-slate-500">
          <Trans
            t={t}
            i18nKey="door.consent.legal"
            components={{
              terms: <Link to="/cgu" className="underline underline-offset-2" />,
              privacy: <Link to="/confidentialite" className="underline underline-offset-2" />,
            }}
          />
        </p>
        {confirming && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-[13.5px] text-amber-900">{t('door.consent.refuseConfirm', { name })}</p>}
        <button type="button" onClick={refuse} disabled={busy} className="min-h-[44px] text-[13px] text-slate-500 underline underline-offset-4">
          {invitation ? t('door.consent.decline') : t('door.consent.refuse')}
        </button>
      </form>
    </ParentDoor>
  );
}
