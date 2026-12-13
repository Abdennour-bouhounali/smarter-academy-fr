import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { usePayments } from '../context/PaymentsContext';
import { registrationStatus } from '../services/authService';
import { founder as FOUNDER } from '../config/founder';
import { zHead } from '../features/hub/zeroBike';
import './ParentsLanding.css';

/**
 * /parents — LA PREMIÈRE PAGE ÉCRITE POUR LE PARENT (carte de décision d'achat, ligne « Platform » : « one line on what
 * it does, your face, the price »). Elle arrive d'une vidéo ou d'un message, sur son TÉLÉPHONE, avec une minute :
 * la phrase, UN bouton (vers l'inscription, /register?type=parent), le courriel du dimanche tel qu'il est
 * (apps/api › ParentWeeklyReportNotification), trois étapes, qui est derrière (config/founder.js, vide par défaut :
 * aucun nom inventé), ce qu'elle peut attendre, le prix (aucun montant tant que les paiements sont fermés), ses questions.
 *
 * Inscriptions fermées (GET /registration) : le bouton ne mène pas à une impasse — la page le dit et propose /contact.
 * `?parrain=<code>` est gardé pour l'inscription dans `sessionStorage` › `sa:parrain` (lu par le parrainage).
 */
export const PARRAIN_KEY = 'sa:parrain';
const PARRAIN_CODE = /^[A-Za-z0-9_-]{1,40}$/;

export default function ParentsLanding() {
  const { paymentsOpen } = usePayments();
  const [params] = useSearchParams();
  // `null` tant que le serveur n'a pas répondu : ni bouton ni « fermé » sur une supposition.
  const [registrationOpen, setRegistrationOpen] = useState(null);

  useEffect(() => {
    let alive = true;
    registrationStatus().then((s) => alive && setRegistrationOpen(s.open));
    return () => {
      alive = false;
    };
  }, []);

  const parrain = params.get('parrain');
  useEffect(() => {
    if (!parrain || !PARRAIN_CODE.test(parrain)) return;
    try {
      window.sessionStorage.setItem(PARRAIN_KEY, parrain);
    } catch {
      // stockage refusé (navigation privée) : la page reste utilisable
    }
  }, [parrain]);

  return <ParentsLandingView registrationOpen={registrationOpen} paymentsOpen={paymentsOpen} founder={FOUNDER} />;
}

/** La page elle-même, sans lecture du serveur : ses deux états (inscriptions ouvertes / fermées) se testent ici. */
export function ParentsLandingView({ registrationOpen, paymentsOpen, founder }) {
  const { t } = useTranslation('parents');
  useDocumentMeta(t('meta.title'), t('meta.description'));

  return (
    <div className="pl-page pt-16 font-inter text-[#0B1B3F]">
      <section className="pl-hero" aria-labelledby="pl-title">
        <HeroScenery />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-5 pb-14 pt-9 sm:px-8 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:gap-14 lg:pb-20 lg:pt-14">
          <div>
            <p className="inline-flex rounded-full bg-white/80 px-3 py-1 text-[12.5px] font-bold text-[#0B2A6F] ring-1 ring-[#DCD9F5]">
              {t('hero.eyebrow')}
            </p>
            <h1 id="pl-title" className="mt-4 text-balance font-space text-[31px] font-bold leading-[1.1] tracking-[-0.01em] sm:text-[44px] lg:text-[54px]">
              {t('hero.title')}
            </h1>
            <p className="mt-4 max-w-xl text-[16.5px] leading-relaxed text-[#3A4566] lg:text-[18px]">{t('hero.sub')}</p>
            <div className="mt-7 max-w-md">
              <MainAction registrationOpen={registrationOpen} t={t} />
            </div>
          </div>
          <SundayMail t={t} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20" aria-labelledby="pl-steps">
        <h2 id="pl-steps" className="font-space text-[26px] font-bold text-[#0B2A6F] lg:text-[32px]">{t('steps.title')}</h2>
        <ol className="mt-7 grid gap-4 md:grid-cols-3 md:gap-6">
          {['compass', 'plan', 'mail'].map((id, i) => (
            <li key={id} className="pl-card flex gap-4 p-5 md:flex-col md:p-6">
              <StepArt kind={id} />
              <div>
                <p className="text-[12px] font-extrabold text-nav-accent">{i + 1}</p>
                <h3 className="font-space text-[18px] font-bold leading-snug">{t(`steps.items.${id}.title`)}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[#4A5578]">{t(`steps.items.${id}.text`)}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-white/70" aria-labelledby="pl-founder">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-16">
          <FounderBlock founder={founder} t={t} />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14 sm:px-8 lg:py-20" aria-labelledby="pl-trust">
        <h2 id="pl-trust" className="font-space text-[26px] font-bold text-[#0B2A6F] lg:text-[32px]">{t('trust.title')}</h2>
        <ul className="mt-7 grid gap-4 sm:grid-cols-2 lg:gap-6">
          {['programme', 'class', 'private', 'consent'].map((id) => (
            <li key={id} className="pl-card grid grid-cols-[34px_1fr] gap-3 p-5">
              <span aria-hidden="true" className="grid h-[34px] w-[34px] place-items-center rounded-full bg-[#DDF5E6]">
                <svg viewBox="0 0 20 20" className="h-4 w-4"><path d="M4 10.5l4 4 8-9" fill="none" stroke="#15803D" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
              <div>
                <h3 className="font-space text-[17px] font-bold">{t(`trust.items.${id}.title`)}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[#4A5578]">{t(`trust.items.${id}.text`)}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="px-5 sm:px-8" aria-labelledby="pl-price">
        <div className="pl-price mx-auto max-w-3xl rounded-3xl px-6 py-10 text-center sm:px-10 lg:py-12">
          <h2 id="pl-price" className="text-[13px] font-extrabold uppercase tracking-[0.08em] text-[#5B6480]">{t('price.title')}</h2>
          <p className="mt-2 font-space text-[30px] font-bold leading-tight text-[#0B2A6F] lg:text-[38px]">{t('price.free')}</p>
          <p className="mx-auto mt-3 max-w-lg text-[15.5px] leading-relaxed text-[#3A4566]">
            {paymentsOpen ? t('price.openText') : t('price.closedText')}
          </p>
          <div className="mx-auto mt-7 max-w-md text-left">
            <MainAction registrationOpen={registrationOpen} t={t} compact />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-5 py-14 sm:px-8 lg:py-20" aria-labelledby="pl-faq">
        <h2 id="pl-faq" className="font-space text-[26px] font-bold text-[#0B2A6F] lg:text-[32px]">{t('faq.title')}</h2>
        <dl className="mt-6 divide-y divide-[#E1E4F2] border-y border-[#E1E4F2]">
          {['time', 'need', 'nothing', 'stop'].map((id) => (
            <div key={id} className="py-5">
              <dt className="font-space text-[17.5px] font-bold">{t(`faq.items.${id}.q`)}</dt>
              <dd className="mt-1.5 text-[15.5px] leading-relaxed text-[#4A5578]">{t(`faq.items.${id}.a`)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

/**
 * LE bouton de la page : vers la porte du parent. Inscriptions fermées : la phrase honnête et /contact, jamais un
 * bouton vers une porte qui refuserait. Tant que la réponse n'est pas là, une place de même taille.
 */
function MainAction({ registrationOpen, t, compact = false }) {
  if (registrationOpen === null) {
    return (
      <div className="pl-cta pl-cta--wait" aria-busy="true">
        <span className="sr-only">{t('hero.loading')}</span>
      </div>
    );
  }
  if (!registrationOpen) {
    return (
      <div className="pl-card p-5" data-parents-registration="closed">
        <p className="font-space text-[17px] font-bold leading-snug">{t('closed.title')}</p>
        <p className="mt-1.5 text-[15px] leading-relaxed text-[#4A5578]">{t('closed.text')}</p>
        <Link to="/contact" className="pl-cta mt-4">
          {t('closed.cta')}
        </Link>
      </div>
    );
  }
  return (
    <div data-parents-registration="open">
      <Link to="/register?type=parent" className="pl-cta">
        {t('hero.cta')}
      </Link>
      {!compact && <p className="mt-2.5 text-center text-[13.5px] text-[#5B6480] sm:text-left">{t('hero.ctaNote')}</p>}
    </div>
  );
}

/**
 * Le courriel du dimanche, dans l'ordre RÉEL de ParentWeeklyReportNotification::toMail (objet, la phrase, la semaine,
 * son travail, l'acquis, le brevet, le prochain point, une chose à lui dire, le bouton, l'arrêt, la signature).
 * Marqué « Exemple » : le prénom et les chiffres sont inventés.
 */
function SundayMail({ t }) {
  return (
    <figure className="relative mx-auto mt-10 w-full max-w-[380px] lg:mx-0 lg:mt-0 lg:justify-self-end">
      <ZeroPeek />
      <div className="pl-phone">
        <div className="pl-phone__screen">
          <div className="flex items-center justify-between border-b border-[#E1E4F2] bg-[#FAFAFE] px-4 py-3">
            <div className="min-w-0">
              <p className="truncate text-[14px] font-bold text-[#0B1B3F]">{t('mail.subject')}</p>
              <p className="text-[12px] text-[#5B6480]">
                {t('mail.from')} · {t('mail.when')}
              </p>
            </div>
            <span className="ml-3 shrink-0 rounded-md bg-[#FDEFD3] px-2 py-0.5 text-[11.5px] font-extrabold text-[#8A4B0B]">{t('mail.badge')}</span>
          </div>
          <div className="grid gap-3 px-4 py-4 text-[14px] leading-snug">
            <p className="text-[#5B6480]">{t('mail.greeting')}</p>
            <p className="font-space text-[19px] font-bold leading-tight">{t('mail.verdict')}</p>
            <p className="text-[12.5px] text-[#5B6480]">{t('mail.period')}</p>
            <p>
              <b>{t('mail.workLabel')}</b> {t('mail.work')}
            </p>
            <div>
              <p className="font-bold">{t('mail.acquiredLabel')}</p>
              <p>• {t('mail.acquired')}</p>
            </div>
            <p>
              <b>{t('mail.brevetLabel')}</b> {t('mail.brevet')}
            </p>
            <p>
              <b>{t('mail.nextLabel')}</b> {t('mail.next')}
            </p>
            <div className="rounded-xl bg-[#ECEBFE] px-3 py-2.5">
              <p className="font-bold">{t('mail.sayLabel')}</p>
              <p className="mt-0.5 font-semibold text-[#2B2F8F]">{t('mail.say')}</p>
            </div>
            <span aria-hidden="true" className="block rounded-xl bg-nav-accent py-2.5 text-center font-space text-[14px] font-bold text-white">
              {t('mail.button')}
            </span>
            <p className="text-[12px] text-[#6B7391]">{t('mail.stop')}</p>
            <p className="text-[13px] text-[#4A5578]">{t('mail.signature')}</p>
          </div>
        </div>
      </div>
      <figcaption className="mt-3 text-center text-[13px] text-[#4A5578]">{t('mail.caption')}</figcaption>
    </figure>
  );
}

/** Zéro, le robot de la plateforme (le dessin du hub, features/hub/zeroBike.js), qui regarde le courriel arriver. */
function ZeroPeek() {
  return (
    <svg
      className="pl-zero"
      viewBox="-52 -62 104 100"
      aria-hidden="true"
      focusable="false"
      // eslint-disable-next-line react/no-danger -- a drawing in code (zeroBike.js), no user text
      dangerouslySetInnerHTML={{ __html: zHead(0, 0, -6) }}
    />
  );
}

/** Le décor du haut : un soleil de fin d'après-midi, deux nuages, une ligne de collines pâles. */
function HeroScenery() {
  return (
    <svg className="pl-scenery" viewBox="0 0 1440 520" preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <circle cx="1180" cy="120" r="70" fill="#FFE1B8" opacity=".75" />
      <circle cx="1180" cy="120" r="110" fill="#FFE9CC" opacity=".35" />
      <g fill="#fff" opacity=".75">
        <ellipse cx="260" cy="110" rx="70" ry="20" />
        <circle cx="236" cy="98" r="22" />
        <circle cx="272" cy="88" r="28" />
        <ellipse cx="930" cy="70" rx="52" ry="15" />
        <circle cx="948" cy="60" r="20" />
      </g>
      <path d="M0 430C180 380 320 400 470 420S760 360 930 390 1240 440 1440 400V520H0Z" fill="#E9E4FA" opacity=".8" />
      <path d="M0 470C220 440 420 470 640 460S1080 430 1440 460V520H0Z" fill="#F6EEF7" />
    </svg>
  );
}

/** Le dessin de chaque étape : la boussole, la semaine aux trois séances, le courriel du dimanche. */
function StepArt({ kind }) {
  const ink = '#0B2A6F';
  const blue = '#3B5BDB';
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0 md:h-16 md:w-16" aria-hidden="true" focusable="false">
      <circle cx="32" cy="32" r="31" fill="#EEF0FF" />
      {kind === 'compass' && (
        <g>
          <circle cx="32" cy="32" r="17" fill="#fff" stroke={ink} strokeWidth="2.5" />
          <path d="M32 18l5 14-5 14-5-14z" fill={blue} />
          <path d="M32 32l5 0-5 14-5-14z" fill="#FFD25E" />
          <circle cx="32" cy="32" r="2.4" fill={ink} />
        </g>
      )}
      {kind === 'plan' && (
        <g>
          <rect x="14" y="17" width="36" height="31" rx="5" fill="#fff" stroke={ink} strokeWidth="2.5" />
          <path d="M14 25h36" stroke={ink} strokeWidth="2.5" />
          {[0, 1, 2, 3, 4, 5, 6].map((d) => (
            <circle key={d} cx={18.5 + d * 4.5} cy="36" r="1.9" fill={[1, 3, 5].includes(d) ? blue : '#C9CEE4'} />
          ))}
          <path d="M22 13v7M42 13v7" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {kind === 'mail' && (
        <g>
          <circle cx="46" cy="18" r="6" fill="#FFD25E" />
          <rect x="13" y="22" width="38" height="26" rx="4" fill="#fff" stroke={ink} strokeWidth="2.5" />
          <path d="M14 24l18 13 18-13" fill="none" stroke={blue} strokeWidth="2.5" strokeLinejoin="round" />
        </g>
      )}
    </svg>
  );
}

/**
 * « Qui est derrière ? » — config/founder.js. Vide : une phrase sur le professeur, SANS nom et SANS visage de
 * remplacement. Rempli : sa photo (si donnée), son nom, son rôle.
 */
function FounderBlock({ founder, t }) {
  const name = founder?.name?.trim();
  const role = founder?.role?.trim();
  const photo = founder?.photo?.trim();
  return (
    <div className="grid gap-5 md:grid-cols-[auto_1fr] md:items-center md:gap-8" data-founder={name ? 'named' : 'anonymous'}>
      {name && photo && (
        <img
          src={photo}
          alt={t('founder.photoAlt', { name })}
          width="120"
          height="120"
          loading="lazy"
          decoding="async"
          className="h-28 w-28 rounded-full object-cover ring-4 ring-white shadow-lg shadow-indigo-200/60 md:h-32 md:w-32"
        />
      )}
      <div>
        <h2 id="pl-founder" className="font-space text-[26px] font-bold text-[#0B2A6F] lg:text-[32px]">{t('founder.title')}</h2>
        {name ? (
          <p className="mt-3 text-[17px]">
            <b className="font-space text-[19px]">{name}</b>
            {role && <span className="text-[#4A5578]">, {role}</span>}
          </p>
        ) : (
          <p className="mt-3 max-w-2xl text-[17px] leading-relaxed">{t('founder.anonymous')}</p>
        )}
        <p className="mt-2 max-w-2xl text-[15.5px] leading-relaxed text-[#4A5578]">{t('founder.lessons')}</p>
      </div>
    </div>
  );
}
