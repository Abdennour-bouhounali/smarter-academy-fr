/**
 * THE HALL « Apprends à réfléchir » (`/espace/enigmes`) — the mockup's first screen: the strip of the method (S M A R T
 * and the eye), three places (the lessons of method, the ladder, the programme's challenges), Zéro telling a challenge's
 * three moments, and the cards he has won (a chip in the bar; the list opens over the screen).
 */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Art } from '../../hub/HubStage';
import { SpaceFrame, ZeroStanding, Pager } from './SpaceFrame';
import { cardSvg, eyeSvg, placeArt } from './spaceArt';
import { PHASES, PHASE_COLOR, hallCounts, pageOf } from './spaceModel';

const PLACES = [
  { id: 'methode', to: '/espace/enigmes/methode', count: 'countLessons', of: 'lessons' },
  { id: 'echelle', to: '/espace/enigmes/echelle', count: 'countStones', of: 'stones' },
  { id: 'programme', to: '/espace/enigmes/programme', count: 'countProblems', of: 'problems' },
];
const CARDS_PER_PAGE = 6;

/** A step's disc: its letter on its colour (the eye for « J'observe »). */
function PhaseDisc({ k, small = false }) {
  return (
    <span className={`tls-ph${small ? ' tls-sm' : ''}`} style={{ '--c': PHASE_COLOR[k] }} aria-hidden="true">
      {k === 'O' ? <Art html={eyeSvg(small ? 17 : 22)} style={{ display: 'contents' }} /> : k}
    </span>
  );
}

function CardsWindow({ cards, onClose, firstPage = 0 }) {
  const { t } = useTranslation('thinkingSpace');
  const [page, setPage] = useState(firstPage);
  const shown = pageOf(cards, page, CARDS_PER_PAGE);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="tls-veil" data-tl-cards-window>
      <div className="tls-window" role="dialog" aria-modal="true" aria-label={t('hall.cardsTitle')}>
        <h2 className="hb-toon">{t('hall.cardsTitle')}</h2>
        {cards.length === 0 ? (
          <p className="tls-none">{t('hall.cardsNone')}</p>
        ) : (
          <ul className="tls-cards">
            {shown.items.map((card) => (
              <li key={card.from} className="tls-mcard" data-tl-card={card.from}>
                <b>{card.title}</b>
                <p title={card.text}>{card.text}</p>
              </li>
            ))}
          </ul>
        )}
        <div className="tls-window-foot">
          <Pager page={shown.page} pages={shown.pages} onPage={setPage} />
          <button type="button" className="hb-sb hb-y" onClick={onClose} autoFocus>
            {t('hall.close')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Hall({ home, cardsShown = false, cardsPage = 0 }) {
  const { t } = useTranslation('thinkingSpace');
  const [cardsOpen, setCardsOpen] = useState(cardsShown);
  const counts = hallCounts(home);
  const cards = home?.cards ?? [];

  return (
    <SpaceFrame
      screen="enigmes"
      back="/espace/entrainement"
      data-tl-hall
      chips={
        <button type="button" className="hb-chip tls-chip-btn" onClick={() => setCardsOpen(true)} data-tl-cards={cards.length}>
          <Art html={cardSvg()} style={{ display: 'contents' }} />
          {t('hall.cards', { count: cards.length })}
        </button>
      }
    >
      <h1 className="hb-toon hb-pop tls-hall-title">
        {t('hall.titleA')} <span className="hb-bl">{t('hall.titleB')}</span>
      </h1>
      <p className="tls-hall-lead hb-pop" style={{ '--d': 80 }}>
        {t('hall.lead')}
      </p>
      <div className="tls-strip" data-tl-strip>
        {PHASES.map((k, i) => (
          <span key={k} className="tls-strip-step">
            {i > 0 && <i aria-hidden="true">›</i>}
            <PhaseDisc k={k} small />
            {t(`phases.${k}`)}
          </span>
        ))}
      </div>
      <div className="tls-grp" style={{ left: 209, width: 296, '--c': '#7a6ff0' }}>
        <b>{t('hall.groupLessons')}</b>
      </div>
      <div className="tls-grp" style={{ left: 535, width: 622, '--c': '#3b6cf6' }}>
        <b>{t('hall.groupChallenges')}</b>
        <small>{t('hall.groupChallengesNote')}</small>
      </div>
      {PLACES.map((place, i) => {
        const c = counts[place.of];
        return (
          <Link
            key={place.id}
            to={place.to}
            className="tls-tile hb-pop"
            style={{ left: 209 + i * 326, '--d': 200 + i * 90 }}
            data-tl-place={place.id}
          >
            <Art html={placeArt(place.id)} style={{ display: 'contents' }} />
            <h2>{t(`hall.places.${place.id}.name`)}</h2>
            <p>{t(`hall.places.${place.id}.line`)}</p>
            <span className="tls-n">{t(`hall.${place.count}`, { count: c.done, total: c.total })}</span>
            <span className="tls-go">{t('hall.enter')}</span>
          </Link>
        );
      })}
      <ZeroStanding className="tls-z-hall" />
      <div className="hb-bubble hb-left tls-say tls-say-hall hb-pop" style={{ '--d': 600 }}>
        {t('hall.zero')}
        <div className="tls-steps">
          {[1, 2, 3].map((n) => (
            <span key={n} className="tls-step">
              {n > 1 && <i aria-hidden="true">›</i>}
              <em>
                <b>{n}</b>
                {t(`hall.step${n}`)}
              </em>
            </span>
          ))}
        </div>
      </div>
      {cardsOpen && <CardsWindow cards={cards} firstPage={cardsPage} onClose={() => setCardsOpen(false)} />}
    </SpaceFrame>
  );
}
