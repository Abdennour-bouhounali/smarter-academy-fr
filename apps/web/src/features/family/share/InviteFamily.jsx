import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../../context/AuthContext';
import { fetchReferral } from './referralService';
import { shareText } from './shareActions';
import { displayUrl } from './cardModel';
import { formatEur } from '../../../utils/money';

/**
 * « Inviter une famille » (dans « Compte ») : son lien personnel, UN bouton « Partager », le message tout prêt, et
 * « n famille(s) vous ont rejoint » seulement quand il y en a. Rien sur les familles venues (vie privée). Les montants sont
 * ceux que l'administrateur a réglés (« Offres » › « Parrainage ») ; parrainage fermé, aucun n'est promis.
 */
export default function InviteFamily() {
  const { t } = useTranslation('family');
  const { token } = useContext(AuthContext);
  const [referral, setReferral] = useState(null);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    let alive = true;
    fetchReferral(token)
      .then((d) => alive && setReferral(d))
      .catch(() => alive && setReferral(null));
    return () => {
      alive = false;
    };
  }, [token]);

  // Sans lien (serveur injoignable), le bloc se tait : il n'a rien à offrir.
  if (!referral?.url) return null;
  const message = t('share.invite.message', { url: referral.url });
  const { reward } = referral;
  const gifts = reward?.open ? ['friend', 'referrer'].filter((who) => reward[`${who}Cents`] > 0) : [];

  const share = async () => {
    setStatus(await shareText(message));
  };

  return (
    <section className="rounded-2xl border border-[#E1E4F2] bg-white p-4" data-invite-family>
      <h2 className="text-[10.5px] font-extrabold uppercase tracking-[0.09em] text-slate-500">{t('share.invite.title')}</h2>
      <p className="mt-1.5 text-[14.5px]">{t('share.invite.lead')}</p>
      {gifts.length > 0 && (
        <ul className="mt-2 space-y-1 text-[14px] font-semibold text-emerald-800" data-invite-reward>
          {gifts.map((who) => <li key={who}>{t(`share.invite.reward.${who}`, { amount: formatEur(reward[`${who}Cents`]) })}</li>)}
        </ul>
      )}
      <p className="mt-2.5 select-all rounded-xl bg-[#F1F0FD] px-3 py-2.5 text-[13.5px] font-semibold text-[#0B2A6F]" data-invite-link>
        {/* the line breaks before « ?parrain= », never inside the code */}
        {displayUrl(referral.url).split('?').map((part, i) => (i === 0 ? part : <span key={i}><wbr />?{part}</span>))}
      </p>
      <p className="mt-2.5 text-[12.5px] font-bold text-slate-500">{t('share.invite.messageLabel')}</p>
      <blockquote className="mt-1 border-l-[3px] border-[#C9CEE4] pl-3 text-[13.5px] italic text-slate-600" data-invite-message>
        {t('share.invite.message', { url: displayUrl(referral.url) })}
      </blockquote>
      <button
        type="button"
        onClick={share}
        className="mt-3.5 min-h-[48px] w-full rounded-xl bg-nav-accent px-4 font-space text-[15px] font-bold text-white transition hover:bg-[#3350c4] focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
        data-invite-share
      >
        {t('share.invite.button')}
      </button>
      {status && status !== 'cancelled' && (
        <p role="status" className="mt-2 text-center text-[13px] font-semibold text-emerald-700" data-invite-status={status}>
          {t(`share.invite.status.${status}`)}
        </p>
      )}
      {referral.count > 0 && (
        <p className="mt-2.5 text-center text-[13.5px] text-slate-600" data-invite-count={referral.count}>
          {t('share.invite.joined', { count: referral.count })}
        </p>
      )}
      {reward?.waitingCents > 0 && (
        <p className="mt-1 text-center text-[13.5px] font-semibold text-emerald-800" data-invite-waiting={reward.waitingCents}>
          {t('share.invite.reward.waiting', { amount: formatEur(reward.waitingCents) })}
        </p>
      )}
    </section>
  );
}
