import { useContext, useEffect, useRef, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../context/AuthContext';
import { useDocumentMeta } from '../../hooks/useDocumentMeta';
import { fetchChildReadiness } from '../../services/familyService';
import { LOCALE } from '../../locale.js';
import ResultCard from '../../features/family/share/ResultCard';
import { cardFacts, displayUrl } from '../../features/family/share/cardModel';
import { cardPng } from '../../features/family/share/cardImage';
import { fetchReferral } from '../../features/family/share/referralService';
import { shareImage } from '../../features/family/share/shareActions';

const longDate = (iso) =>
  new Date(`${iso}T12:00:00Z`).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
const shortDate = (iso) => new Date(`${iso}T12:00:00Z`).toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', timeZone: 'UTC' });
const todayIso = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Paris' });

/**
 * /parent/carte — LA CARTE DE RÉSULTAT que le parent peut envoyer (WhatsApp, la famille, la sortie de l'école). Une
 * phrase dit ce qu'elle montre, la carte, UN bouton « Envoyer la carte ». Le PNG naît dans le navigateur et part par
 * la feuille de partage du téléphone (sinon il se télécharge) : la plateforme ne publie rien, aucune adresse publique
 * de la carte n'existe. Le résultat d'un enfant est celui de sa famille.
 */
export default function ParentCard() {
  const { t } = useTranslation('family');
  useDocumentMeta(t('share.meta'));
  const { token } = useContext(AuthContext);
  const { child, children, loadError } = useOutletContext();
  const childId = child?.id ?? null;
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState(null);
  const svgRef = useRef(null);

  useEffect(() => {
    if (childId === null) return undefined;
    let alive = true;
    Promise.all([fetchChildReadiness(token, childId), fetchReferral(token).catch(() => null)])
      .then(([r, referral]) => alive && setData({ childId, readiness: r.readiness, progress: r.readiness?.progress ?? r.progress ?? null, referral }))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [token, childId]);

  if (loadError || error) return <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">{loadError || error}</p>;
  if (children && !child) return <p className="rounded-2xl border border-[#E1E4F2] bg-white p-4 text-sm text-slate-600">{t('space.chapters.empty')}</p>;
  if (!data || data.childId !== childId) return <div className="h-64" />;

  const name = child.firstName;
  const facts = cardFacts({ ...data.readiness, progress: data.progress });
  const back = (
    <Link to="/parent/chapitres" className="text-center text-sm text-slate-500 underline underline-offset-2">
      {t('share.card.back')}
    </Link>
  );

  if (!facts.show) {
    return (
      <div className="flex flex-col gap-3.5 lg:mx-auto lg:max-w-lg" data-card-none>
        <h1 className="font-space text-[22px] font-bold leading-tight">{t('share.card.title', { name })}</h1>
        <p className="rounded-2xl border border-[#E1E4F2] bg-white p-4 text-[14.5px] text-slate-700">{t('share.card.notYet', { name })}</p>
        {back}
      </div>
    );
  }

  const today = todayIso();
  const link = data.referral?.url ? displayUrl(data.referral.url) : null;

  const send = async () => {
    if (!svgRef.current) return;
    setBusy(true);
    setStatus(null);
    try {
      const blob = await cardPng(svgRef.current);
      const fileName = `carte-${name.normalize('NFD').replace(/[^\w-]+/g, '').toLowerCase() || 'enfant'}.png`;
      setStatus(await shareImage(blob, fileName, t('share.card.shareText', { name, url: data.referral?.url ?? '' }).trim()));
    } catch {
      setStatus('failed');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-3.5 lg:mx-auto lg:max-w-md" data-parent-card>
      <h1 className="font-space text-[22px] font-bold leading-tight">{t('share.card.title', { name })}</h1>
      <p className="text-[14.5px] text-slate-700" data-card-sentence>
        {t(facts.mode === 'progress' ? 'share.card.sentenceProgress' : 'share.card.sentence', { name })}
      </p>
      <div className="overflow-hidden rounded-2xl shadow-lg shadow-indigo-200/60 ring-1 ring-[#E1E4F2]">
        <ResultCard
          ref={svgRef}
          name={name}
          facts={facts}
          dateText={shortDate(today)}
          sinceText={facts.since ? t('share.card.since', { date: shortDate(facts.since) }) : null}
          fullDate={longDate(today)}
          link={link}
          t={t}
        />
      </div>
      <button
        type="button"
        onClick={send}
        disabled={busy}
        className="min-h-[50px] w-full rounded-xl bg-nav-accent px-4 font-space text-[15px] font-bold text-white transition hover:bg-[#3350c4] focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:opacity-60"
        data-card-send
      >
        {busy ? t('share.card.preparing') : t('share.card.send')}
      </button>
      {status && status !== 'cancelled' && (
        <p role="status" className={`text-center text-[13px] font-semibold ${status === 'failed' ? 'text-slate-600' : 'text-emerald-700'}`} data-card-status={status}>
          {t(`share.card.status.${status}`)}
        </p>
      )}
      {back}
    </div>
  );
}
