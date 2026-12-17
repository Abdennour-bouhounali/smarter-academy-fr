import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { fx } from '../../sound/service';
import '../../features/hub/port.css';
import './gameRail.css';

/**
 * THE STUDENT'S RAIL (owner, 2026-12-09: « integrate the left navbar and gamify it »; founder, 2026-12-17: « keep the
 * structure of the left nav bar … but update the nav bar design », his choice « Bar: 2 ») — a line of round stops, one
 * per door, the one he is in green and larger. The teacher keeps the plain rail (`WorkspaceNav`).
 *
 * Same doors, same data (`data/studentNavigation.js` through `visibleDoors`), same width (`RAIL_WIDTH`, 96 px), same
 * hooks as the plain rail: `aside.sa-workspace-sidebar`, `data-workspace-rail`, `data-tour="workspace.nav"`,
 * `data-door`. Its colours and letters are the port's (`features/hub/port.css`), whatever the page beside it wears.
 *
 * Shown only what the app really knows (`chips`): the class on « Mes leçons », his level on « Moi », his lives on
 * « Je m'entraîne » (`features/hub/useRailChips`); the app awards no stars (docs/architecture/STUDENT_HUB.md).
 */
/** A short word pinned on a stop: plain text, or `{ show, say, tone }` when what is drawn is not what is read aloud. */
function Chip({ chip }) {
  if (!chip) return null;
  if (typeof chip === 'string') return <em>{chip}</em>;
  return (
    <em className={chip.tone ? `gr-${chip.tone}` : undefined}>
      <span aria-hidden="true">{chip.show}</span>
      <span className="sr-only">{chip.say}</span>
    </em>
  );
}

/**
 * @param {object[]} doors   the doors to draw (already filtered)
 * @param {string|null} lit  the id of the door the student is in
 * @param {Record<string, string|{ show: string, say: string, tone?: string }>} [chips]  a short word pinned on a stop, by door id
 * @param {React.ReactNode} children  the tools under the road (bell, page visit, account)
 */
export default function GameRail({ doors, lit, chips = {}, children }) {
  const { t } = useTranslation('nav');
  return (
    <aside
      className="sa-workspace-sidebar gr-rail hidden md:block"
      data-workspace-rail="student"
      data-rail-look="game"
      style={{ '--gr-n': doors.length }}
    >
      <span className="gr-logo">
        <img src="/brand/mark-color.svg" width="200" height="200" decoding="async" alt="Smarter Academy" />
      </span>
      <nav className="gr-stops" data-tour="workspace.nav">
        {doors.map((door) => (
          <Link
            key={door.id}
            to={door.hub ?? door.path}
            aria-current={door.id === lit ? 'page' : undefined}
            data-door={door.id}
            onClick={() => fx('press')}
            className={`gr-stop${door.id === lit ? ' gr-on' : ''}`}
          >
            <span className="gr-ico" aria-hidden="true">
              <door.icon size={25} strokeWidth={2} />
            </span>
            <Chip chip={chips[door.id]} />
            <b>{t(door.labelKey)}</b>
          </Link>
        ))}
      </nav>
      <div className="gr-tools">{children}</div>
    </aside>
  );
}
