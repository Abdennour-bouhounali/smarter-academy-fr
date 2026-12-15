/**
 * « LES LEÇONS DE MÉTHODE » (`/espace/enigmes/methode`) — the mockup's second screen: six doors, one per step of SMART
 * and the eye of « J'observe ». A door whose lesson exists is a link to it and says where he is (« Commencer »,
 * « Reprendre · étape 2 sur 6 », « Terminée »); the others are drawn closed, « Bientôt ».
 */
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Art } from '../../hub/HubStage';
import { SpaceFrame, SpaceHead, ZeroStanding } from './SpaceFrame';
import { eyeSvg } from './spaceArt';
import { doorsOf } from './spaceModel';

export default function Lessons({ home }) {
  const { t } = useTranslation('thinkingSpace');
  const doors = doorsOf(home?.lessons);
  return (
    <SpaceFrame screen="enigmes-methode" back="/espace/enigmes" data-tl-place="methode">
      <SpaceHead a={t('lessons.titleA')} b={t('lessons.titleB')} lead={t('lessons.lead')} />
      {doors.map((door, i) => {
        const { key, lesson, state } = door;
        const inner = (
          <>
            <span className="tls-door-top">
              {key === 'O' ? <Art as="b" html={eyeSvg(104)} /> : <b>{key}</b>}
            </span>
            <h3>{t(`phases.${key}`)}</h3>
            <h2>{lesson?.title ?? t(`lessons.doors.${key}.title`)}</h2>
            <p>{lesson?.tagline ?? t(`lessons.doors.${key}.line`)}</p>
            <span className="tls-st">
              {t(`lessons.state.${state}`, { stage: Math.min((lesson?.stage ?? 0) + 1, lesson?.stages ?? 1), stages: lesson?.stages ?? 0 })}
            </span>
          </>
        );
        const props = {
          className: `tls-door tls-${state} hb-pop`,
          style: { left: 40 + i * 216, '--c': door.color, '--d': i * 70 },
          'data-tl-door': key,
          'data-tl-door-state': state,
        };
        return lesson ? (
          <Link key={key} to={`/espace/enigmes/methode/${lesson.id}`} {...props}>
            {inner}
          </Link>
        ) : (
          <div key={key} {...props}>
            {inner}
          </div>
        );
      })}
      <ZeroStanding className="tls-z-lessons" />
      <div className="hb-bubble hb-left tls-say tls-say-lessons hb-pop" style={{ '--d': 500 }}>
        {t('lessons.zero')}
      </div>
    </SpaceFrame>
  );
}
