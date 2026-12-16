import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import site from 'virtual:site-chapters';
import { usePayments } from '../context/PaymentsContext';
import { registrationStatus } from '../services/authService';
import { founder as FOUNDER } from '../config/founder';
import FounderQuote from '../features/site/FounderQuote';
import Questions from '../features/site/Questions';
import SundayMail from '../features/site/SundayMail';
import { PATHS } from '../features/free/links';
import { FIRST_WEEK, YEAR } from '../features/site/year';

/**
 * /parents — the page written for the parent (carte de décision d'achat, ligne « Platform »). She arrives from a video or a
 * message, on her PHONE, with one minute: the sentence, ONE button (to /register?type=parent), and the Sunday e-mail as it
 * is — she slides over the year and the e-mail changes. Then the steps, who is behind, what it costs, her questions.
 *
 * Registration closed (GET /registration): the button does not lead to a door that would refuse — the page says so and
 * offers /contact. `?parrain=<code>` is kept for the sign-up in `sessionStorage` › `sa:parrain`.
 */
export const PARRAIN_KEY = 'sa:parrain';
const PARRAIN_CODE = /^[A-Za-z0-9_-]{1,40}$/;

export default function ParentsLanding() {
  const { paymentsOpen } = usePayments();
  const [params] = useSearchParams();
  // `null` until the server has answered: neither a button nor « closed » on a guess.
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
      // storage refused (private browsing): the page stays usable
    }
  }, [parrain]);

  return <ParentsLandingView registrationOpen={registrationOpen} paymentsOpen={paymentsOpen} founder={FOUNDER} />;
}

/** The page itself, without reading the server: its states are tested here. */
export function ParentsLandingView({ registrationOpen, paymentsOpen, founder }) {
  const { t } = useTranslation('parents');
  const { week, choose } = useWeek();

  return (
    <div className="vs vs-page">
      <section className="paper top-sec">
        <div className="wrap">
          <div className="duo">
            <div>
              <h1 className="h-long">{t('hero.title')}</h1>
              <p className="lead gap">{t('hero.sub')}</p>
              <MainAction registrationOpen={registrationOpen} />
              <p className="small note">{t('hero.ctaNote')}</p>
            </div>
            <SundayMail week={week} />
          </div>
          <YearSlider week={week} onChoose={choose} />
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <h2 className="far">{t('steps.title')}</h2>
          <ol className="steps">
            {['accounts', 'compass', 'plan', 'mail'].map((id) => (
              <li key={id}>
                <span className="when">{t(`steps.items.${id}.when`)}</span>
                <h3>{t(`steps.items.${id}.title`)}</h3>
                <p>{t(`steps.items.${id}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec lilac">
        <div className="wrap">
          <FounderQuote
            founder={founder}
            quote={t('marketing:founder.parentsQuote')}
            anonymous={t('founder.anonymous')}
          />
          <p className="more">
            <Link className="lnk" to="/about">
              {t('founder.more')}
            </Link>
          </p>
        </div>
      </section>

      <section className="sec">
        <div className="wrap duo start">
          <div>
            <h2>{t('trust.programme.title')}</h2>
            <p className="lead gap">{t('trust.programme.text', { count: site.lessonCount })}</p>
            <Link className="lnk" to="/programme">
              {t('trust.programme.go')}
            </Link>
          </div>
          <div>
            <h2>{t('trust.private.title')}</h2>
            <p className="lead gap">{t('trust.private.text')}</p>
            <p>
              <b>{t('trust.private.consent')}</b>
            </p>
          </div>
        </div>
      </section>

      <section className="sec paper">
        <div className={paymentsOpen ? 'wrap' : 'wrap zeroeuro'}>
          {!paymentsOpen && <p className="n">0&nbsp;€</p>}
          <div>
            <h2 className="h-mid">{t(paymentsOpen ? 'price.openTitle' : 'price.closedTitle')}</h2>
            <p className="lead gap">{t(paymentsOpen ? 'price.openText' : 'price.closedText')}</p>
            <MainAction registrationOpen={registrationOpen} />
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap narrow">
          <h2 className="far">{t('faq.title')}</h2>
          <Questions
            openFirst
            items={['need', 'nothing', 'time', 'stop'].map((id) => ({
              id,
              q: t(`faq.items.${id}.q`),
              a: t(`faq.items.${id}.a`),
            }))}
          />
          <p className="gap">
            <Link className="lnk" to={PATHS.parents}>
              {t('faq.brevet')}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}

/**
 * The week shown. The page opens on an ordinary week; then, once, three Sundays go by on their own — one of them without
 * any work — so that the parent sees the e-mail change. Her first gesture stops it.
 */
function useWeek() {
  const [week, setWeek] = useState(FIRST_WEEK);
  const timer = useRef(0);
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    timer.current = window.setInterval(() => {
      setWeek((w) => {
        if (w >= FIRST_WEEK + 2) window.clearInterval(timer.current);
        return Math.min(w + 1, FIRST_WEEK + 3);
      });
    }, 1900);
    return () => window.clearInterval(timer.current);
  }, []);
  const choose = (w) => {
    window.clearInterval(timer.current);
    setWeek(w);
  };
  return { week, choose };
}

function YearSlider({ week, onChoose }) {
  const { t } = useTranslation('parents');
  const label = t('year.now', { day: YEAR[week].day, count: YEAR[week].daysLeft });
  return (
    <div className="year">
      <div className="top">
        <b>{label}</b>
        <span className="small">{t('year.hint')}</span>
      </div>
      <div className="cal">
        {YEAR.map(({ active, day }, i) => (
          <div key={day} className={`w ${i <= week ? 'past' : ''} ${i === week ? 'now' : ''}`} aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6].map((d) => (
              <i key={d} className={active.includes(d) ? 's' : ''} />
            ))}
          </div>
        ))}
        <input
          type="range"
          min="0"
          max={YEAR.length - 1}
          value={week}
          aria-label={t('year.aria')}
          aria-valuetext={label}
          onPointerDown={() => onChoose(week)}
          onChange={(e) => onChoose(Number(e.target.value))}
        />
      </div>
      <div className="months" aria-hidden="true">
        {YEAR.map(({ month, day }, i) => (
          <span key={day}>{month !== YEAR[i - 1]?.month && i < YEAR.length - 1 ? month : ''}</span>
        ))}
      </div>
    </div>
  );
}

/** THE button of the page: to the parent's door. Until the answer is there, a place of the same size. */
function MainAction({ registrationOpen }) {
  const { t } = useTranslation('parents');
  if (registrationOpen === null) {
    return (
      <span className="btn btn--wait" aria-busy="true">
        {t('hero.loading')}
      </span>
    );
  }
  if (!registrationOpen) {
    return (
      <div className="quarter" data-parents-registration="closed">
        <p>
          <b>{t('closed.title')}</b>
        </p>
        <p className="gap">{t('closed.text')}</p>
        <Link className="btn" to="/contact">
          {t('closed.cta')}
        </Link>
      </div>
    );
  }
  return (
    <div data-parents-registration="open">
      <Link className="btn" to="/register?type=parent">
        {t('hero.cta')}
      </Link>
    </div>
  );
}
