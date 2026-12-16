import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import site from 'virtual:site-chapters';
import places from '../features/site/places.json';
import Puzzle from '../features/site/Puzzle';
import SundayMail from '../features/site/SundayMail';
import { FIRST_WEEK } from '../features/site/year';
import { strip } from '../features/site/shots';
import { usePayments } from '../context/PaymentsContext';

const count = site.lessonCount;

/**
 * THE HOME PAGE (VISITOR_SITE.md): the visitor does maths before he reads about it — the Pythagoras puzzle is the hero —,
 * then the real screens, « Contrôle demain ? », the parent's Sunday e-mail, and what it costs today.
 */
export default function Home() {
  const { t } = useTranslation('marketing');
  const { paymentsOpen } = usePayments();
  const [won, setWon] = useState(false);

  return (
    <div className="vs vs-page">
      <section className="hero paper">
        <div className="wrap">
          <div>
            <h1>
              <span>{t('home.title1')}</span> <span className="two">{t('home.title2')}</span>
            </h1>
            <div className="swap" aria-live="polite">
              {won ? (
                <p className="lead new" key="won">
                  {t('home.won', { count })}{' '}
                  <Link className="lnk" to="/methode">
                    {t('home.wonLink')}
                  </Link>
                </p>
              ) : (
                <p className="lead">{t('home.lead')}</p>
              )}
            </div>
            <div className="row">
              <Link className="btn" to="/register">
                {t('home.start')}
              </Link>
              <Link className="lnk" to="/parents">
                {t('home.parent')}
              </Link>
            </div>
            <p className="small">{t('home.note')}</p>
          </div>
          <Puzzle label={t('home.puzzle')} play onWin={() => setWon(true)} />
        </div>
      </section>

      <RealScreens />
      <TestTomorrow />

      <section className="sec">
        <div className="wrap duo">
          <div>
            <h2>{t('home.parents.title')}</h2>
            <p className="lead gap">{t('home.parents.lead')}</p>
            <Link className="btn btn--line" to="/parents">
              {t('home.parents.go')}
            </Link>
          </div>
          <SundayMail week={FIRST_WEEK} />
        </div>
      </section>

      <section className="sec paper">
        {paymentsOpen ? (
          <div className="wrap">
            <h2>{t('freePremium.title')}</h2>
            <p className="lead gap">{t('freePremium.body')}</p>
            <Link className="btn" to="/register">
              {t('freePremium.cta')}
            </Link>
          </div>
        ) : (
          <div className="wrap zeroeuro">
            <p className="n">0&nbsp;€</p>
            <div>
              <h2 className="h-mid">{t('home.free.title')}</h2>
              <p className="lead gap">{t('home.free.lead')}</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

function RealScreens() {
  const { t } = useTranslation('marketing');
  const row = useRef(null);
  const move = (way) =>
    row.current.scrollBy({ left: way * (row.current.firstElementChild.offsetWidth + 26), behavior: 'smooth' });
  return (
    <section className="sec">
      <div className="wrap sec-head">
        <h2>
          {t('home.strip.title1', { count })}
          <br />
          {t('home.strip.title2', { count })}
        </h2>
        <div>
          <p className="lead">{t('home.strip.lead')}</p>
          <div className="arrows">
            <button type="button" aria-label={t('home.strip.prev')} onClick={() => move(-1)}>
              <Chevron d="M14 3l-8 8 8 8" />
            </button>
            <button type="button" aria-label={t('home.strip.next')} onClick={() => move(1)}>
              <Chevron d="M8 3l8 8-8 8" />
            </button>
          </div>
        </div>
      </div>
      <div className="strip" ref={row} tabIndex={0} role="region" aria-label={t('home.strip.aria')}>
        {strip.map(({ code, src }) => (
          <figure className="shot" key={code}>
            <img
              src={src}
              width="1366"
              height="768"
              loading="lazy"
              alt={t('home.strip.alt', { place: places[code] })}
            />
            <figcaption className="q">
              <h3>{places[code]}</h3>
              <p>{t(`shots.${code}`)}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <p className="wrap after-strip">
        <Link className="lnk" to="/programme">
          {t('home.strip.all', { count })}
        </Link>
      </p>
    </section>
  );
}

const Chevron = ({ d }) => (
  <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
    <path d={d} fill="none" stroke="#0B2A6F" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function TestTomorrow() {
  const { t } = useTranslation('marketing');
  const [code, setCode] = useState(site.chapters[2].code);
  const chapter = site.chapters.find((c) => c.code === code);
  return (
    <section className="sec eve">
      <div className="wrap">
        <div>
          <h2>{t('home.eve.title')}</h2>
          <label htmlFor="eve-chapter">{t('home.eve.label')}</label>
          <select id="eve-chapter" value={code} onChange={(e) => setCode(e.target.value)}>
            {site.chapters.map((c) => (
              <option key={c.code} value={c.code}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
        <div className="quarter" aria-live="polite">
          <h3>{chapter.title}</h3>
          <ul>
            <li>
              <b>{t('home.eve.first')}</b>
              <span>{t('home.eve.firstText', { count: chapter.lessons })}</span>
            </li>
            <li>
              <b>{t('home.eve.then')}</b>
              <span>{t('home.eve.thenText')}</span>
            </li>
            <li>
              <b>{t('home.eve.last')}</b>
              <span>{t('home.eve.lastText')}</span>
            </li>
          </ul>
          <Link className="btn wide" to="/register">
            {t('home.eve.go')}
          </Link>
        </div>
      </div>
    </section>
  );
}
