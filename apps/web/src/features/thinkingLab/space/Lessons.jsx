/**
 * « LES LEÇONS DE MÉTHODE » (`/espace/enigmes/methode`) — six buildings on the quay, one per step of SMART and the
 * observatory of « J'observe ». A building whose lesson exists is a link to it and says where he is; the one to enter now
 * has the flag and the green key, and Zéro's boat waits under it; the others are drawn shut, « Bientôt ».
 */
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fx } from '../../../sound/service';
import { Draw, Scene } from '../../hub/PortStage';
import { boat, cloud, harbour } from '../../hub/portArt';
import { useHat } from '../../hub/useHat';
import { SpaceFrame } from './SpaceFrame';
import { frontAt, stepBuilding } from './spaceArt';
import { doorsOf, nextDoor } from './spaceModel';

const LOOK = { soon: 'shut', paid: 'paid', done: 'done' };

export default function Lessons({ home }) {
  const { t } = useTranslation('thinkingSpace');
  const [hat] = useHat();
  const doors = doorsOf(home?.lessons);
  const next = nextDoor(doors);
  return (
    <SpaceFrame
      screen="enigmes-methode"
      title={t('lessons.title')}
      sub={t('lessons.lead')}
      right={<b className="pt-labcount">{t('hall.countLessons', { count: doors.filter((d) => d.state === 'done').length, total: doors.length })}</b>}
      data-tl-place="methode"
    >
      <Scene>
        <g aria-hidden="true">
          <Draw html={cloud(760, 120, 0.7) + harbour()} />
          <Draw className="pt-boat" style={{ transform: `translate(${frontAt(next ? doors.indexOf(next) : 5).c}px,676px)` }} html={boat(hat)} />
        </g>
        {doors.map((door, k) => {
          const { key, lesson, state } = door;
          const name = t(`phases.${key}`);
          const line = lesson?.tagline ?? t(`lessons.doors.${key}`);
          const where = t(`lessons.state.${state}`, { stage: Math.min((lesson?.stage ?? 0) + 1, lesson?.stages ?? 1), stages: lesson?.stages ?? 0 });
          const art = <Draw html={stepBuilding({ k, letter: key, name, line, state: where, look: door === next ? 'now' : (LOOK[state] ?? 'open') })} aria-hidden="true" />;
          const props = {
            'aria-label': `${lesson?.title && lesson.title !== name ? `${lesson.title}. ` : ''}${name}. ${line}. ${where}`,
            'data-tl-door': key,
            'data-tl-door-state': state,
          };
          return lesson ? (
            <Link key={key} to={`/espace/enigmes/methode/${lesson.id}`} className="pt-hot" onClick={() => fx('open')} {...props}>
              {art}
            </Link>
          ) : (
            <g key={key} role="img" {...props}>
              {art}
            </g>
          );
        })}
      </Scene>
    </SpaceFrame>
  );
}
