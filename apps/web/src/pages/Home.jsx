import Hero from '../components/hero/Hero';
import { lazy, Suspense, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import MethodTeaser from '../components/home/MethodTeaser';
import TrustRelevanceSection from '../components/home/TrustRelevanceSection';
import FreePremiumTeaser from '../components/home/FreePremiumTeaser';
import SmarterEverydaySection from '../components/home/SmarterEverydaySection';
import CtaBanner from '../components/common/CtaBanner';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { usePayments } from '../context/PaymentsContext';

// The banner reads the full catalogue (resume lesson): lazy, so the catalogue stays out of the entry
// chunk (BUNDLE_BOUNDARIES.md §3). It renders nothing for visitors and admins.
const StudentHomeBanner = lazy(() => import('../components/student/StudentHomeBanner'));

// Five sections, five jobs — Attention/Curiosity/Experience (Hero),
// Understanding (MethodTeaser), Trust/Relevance (TrustRelevanceSection),
// Desire (FreePremiumTeaser + SmarterEveryday), Action (CtaBanner).
// Nothing here repeats what another visitor page already owns: the full
// methodology lives on /methode, the mission on /about — Home experiences the
// idea, it doesn't re-explain it. While payments are closed there is no
// free/paid teaser: nothing is paid (FRANCE_REBUILD_PLAN.md §4ter).
export default function Home() {
  const { t } = useTranslation('marketing');
  const { user } = useContext(AuthContext);
  const { paymentsOpen } = usePayments();

  useDocumentMeta(t('home.metaTitle'), t('home.metaDescription'));

  return (
    <>
      <Hero />
      {/* The parent's way in: one visible link to the page written for her (/parents). */}
      <div className="relative z-10 px-4 py-4 text-center">
        <Link
          to="/parents"
          className="inline-flex min-h-[44px] flex-wrap items-center justify-center gap-x-2 rounded-full border border-[#DCD9F5] bg-white px-5 py-2 font-inter text-[15px] text-[#0B1B3F] shadow-sm transition hover:border-nav-accent focus:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
        >
          <b className="font-space">{t('home.parentLink')}</b>
          <span className="text-nav-accent underline underline-offset-4">{t('home.parentLinkMore')}</span>
        </Link>
      </div>
      {user?.role === 'student' && (
        <Suspense fallback={null}>
          <StudentHomeBanner />
        </Suspense>
      )}
      <MethodTeaser />
      <TrustRelevanceSection />
      {paymentsOpen && <FreePremiumTeaser />}
      <SmarterEverydaySection />
      <CtaBanner
        eyebrow={t('home.ctaEyebrow')}
        title={t('home.ctaTitle')}
        subtitle={t('home.ctaBody')}
        primaryLabel={t('home.ctaButton')}
        primaryTo="/register"
      />
    </>
  );
}
