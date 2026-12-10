/**
 * « JE M'ENTRAÎNE » AS A PLACE (the hub's screen 6; owner, 2026-12-09, the accepted mockup) — a meadow with a STAND per
 * page of the door: the games and the atelier are the two big ones, the daily challenge and the riddles' lab small ones
 * beside them, under their fog with « Bientôt » while their feature is off (`config/features.js`). Zéro waits on his
 * bike. Only what the app knows is written on a stand; a number that has not arrived is not shown. Under the small
 * stands, a sign opens the « Résumé du chapitre » of the chapter he played last (owner, 2026-12-10; REVISION_PAGE.md §5).
 */
import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import MathLabel from '../../lessons/common/components/MathLabel';
import HubStage, { Art, Scene, Zero } from './HubStage';
import { fogSvg } from './hubArt';
import { heart, meadowScene, standArt } from './hubArtPages';
import './hubPages.css';

const T = {
  title: 'Je m’entraîne',
  lead: 'Des endroits pour jouer et chercher, en dehors des leçons.',
  enter: 'Entrer',
  soon: 'Bientôt',
  zero: 'Une partie, ou un tour à l’atelier ?',
  games: { name: 'Espace jeux', line: 'Des jeux de maths qui s’adaptent à toi, et des jeux d’adresse.' },
  atelier: { name: 'L’atelier', line: 'Des outils libres pour essayer, observer, représenter et formuler.' },
  challenge: { name: 'Défi du jour', line: 'Une question par jour.' },
  riddles: { name: 'Le labo des énigmes', line: 'Chercher sans se presser.' },
  lives: (n) => `${n} vie${n > 1 ? 's' : ''}`,
  gamesCount: (n) => `${n} jeu${n > 1 ? 'x' : ''}`,
  best: (score) => `Ton record : ${score}`,
  tools: (n) => `${n} outil${n > 1 ? 's' : ''}`,
  whiteboard: 'Tableau blanc',
  summary: 'Résumé du chapitre',
  summaryLine: 'Toutes les idées du chapitre, dans une rue.',
  zeroSum: 'Une partie, ou on révise le chapitre ?',
};
const BIG_LEFT = [44, 496];
const SMALL_LEFT = [948, 1144];

/**
 * @param {{ to: string, hearts?: number, count?: number, best?: string }|null} games   the games' stand (absent: no stand)
 * @param {{ to: string, tools?: number, whiteboard?: boolean }|null} atelier           the atelier's stand
 * @param {{ id: 'challenge'|'riddles', to: string|null }[]} extras  the small stands; `to: null` — not open yet
 * @param {{ to: string, title: string }|null} summary  the sign to the chapter's summary (absent: no chapter has one)
 */
export default function HubTrain({ games, atelier, extras = [], summary = null }) {
  const scene = useMemo(() => meadowScene(), []);
  const big = [
    games && {
      id: 'games',
      to: games.to,
      tags: [
        games.hearts != null && { cls: 'hb-c', html: heart(), text: T.lives(games.hearts) },
        games.count > 0 && { text: T.gamesCount(games.count) },
        games.best && { cls: 'hb-s', text: T.best(games.best) },
      ],
    },
    atelier && {
      id: 'atelier',
      to: atelier.to,
      tags: [atelier.tools > 0 && { cls: 'hb-q', text: T.tools(atelier.tools) }, atelier.whiteboard && { text: T.whiteboard }],
    },
  ].filter(Boolean);

  return (
    <HubStage screen="entraine">
      <Scene html={scene} />
      <div className="hb-hud">
        <h1 className="hb-toon">{T.title}</h1>
      </div>
      <p className="hb-lead hb-pop" style={{ '--d': 120 }}>
        {T.lead}
      </p>
      {big.map((stand, k) => (
        <Link
          key={stand.id}
          to={stand.to}
          className="hb-stand hb-pop"
          style={{ left: BIG_LEFT[k], '--d': 200 + k * 120 }}
          data-hub-stand={stand.id}
        >
          <svg viewBox="0 0 430 250" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: standArt(stand.id) }} />
          <span className="hb-body">
            <b>{T[stand.id].name}</b>
            <span className="hb-t">{T[stand.id].line}</span>
            <span className="hb-row">
              {stand.tags.filter(Boolean).map((tag) => (
                <span key={tag.text} className={`hb-tg${tag.cls ? ` ${tag.cls}` : ''}`}>
                  {tag.html && <Art html={tag.html} style={{ display: 'contents' }} />}
                  {tag.text}
                </span>
              ))}
            </span>
          </span>
          <span className="hb-enter">{T.enter}</span>
        </Link>
      ))}
      {extras.slice(0, 2).map((extra, k) => {
        const inner = (
          <>
            <svg viewBox="0 0 182 118" preserveAspectRatio="xMidYMid slice" aria-hidden="true" dangerouslySetInnerHTML={{ __html: standArt(extra.id) }} />
            {!extra.to && <Art html={fogSvg()} style={{ display: 'contents' }} />}
            {!extra.to && <span className="hb-rib">{T.soon}</span>}
            <span className="hb-body">
              <b>{T[extra.id].name}</b>
              <span className="hb-t">{T[extra.id].line}</span>
            </span>
          </>
        );
        const props = {
          className: `hb-stand hb-sm hb-pop${extra.to ? ' hb-open' : ''}`,
          style: { left: SMALL_LEFT[k], '--d': 440 + k * 80 },
          'data-hub-stand': extra.id,
        };
        return extra.to ? (
          <Link key={extra.id} to={extra.to} {...props}>
            {inner}
          </Link>
        ) : (
          <div key={extra.id} {...props} data-soon>
            {inner}
          </div>
        );
      })}
      {summary && (
        <Link to={summary.to} className="hb-sum-sign hb-pop" style={{ '--d': 600 }} data-hub-stand="summary">
          <small>{T.summary}</small>
          <b>
            <MathLabel>{summary.title}</MathLabel>
          </b>
          <span className="hb-t">{T.summaryLine}</span>
        </Link>
      )}
      <Zero className={`hb-z-ent${summary ? ' hb-z-sum' : ''}`} wave />
      <div className={`hb-bubble hb-b-ent hb-pop${summary ? ' hb-b-sum' : ''}`} style={{ '--d': 1300 }}>
        {summary ? T.zeroSum : T.zero}
      </div>
    </HubStage>
  );
}
