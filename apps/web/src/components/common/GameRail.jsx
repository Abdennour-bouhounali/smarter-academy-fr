import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { zHead } from '../../features/hub/zeroBike';
import { fx } from '../../sound/service';
import './gameRail.css';

/**
 * THE STUDENT'S RAIL AS A PART OF THE GAME (owner, 2026-12-09: « integrate the left navbar and gamify it », then, the
 * mockup `docs/reports/mockups/accueil-jeu.html` accepted, « this one still exists » of the plain white rail) — a road
 * with one STOP per door, each a small picture with its name, and Zéro standing at the stop the student is in. The
 * teacher keeps the plain rail (`WorkspaceNav`).
 *
 * Same doors, same data (`data/studentNavigation.js` through `visibleDoors`), same width (`RAIL_WIDTH`, 96 px), same
 * hooks as the plain rail: `aside.sa-workspace-sidebar`, `data-workspace-rail`, `data-tour="workspace.nav"`,
 * `data-door`. Drawn in code, in the colours of the lesson's title screen (gameRail.css). On a hub screen the rail has
 * no background of its own: the scene runs under it (hub.css › « the game bar lies on the scene »).
 *
 * Shown only what the app really knows (`chips`): the class on « Mes leçons », his level on « Moi », his lives on
 * « Je m'entraîne » (`features/hub/useRailChips`). The mockup's stars total is NOT here — the app awards no stars
 * (docs/architecture/STUDENT_HUB.md).
 */
const INK = '#3b6cf6';
const ZINK = '#16203d';

/** A stop's picture, by the door's id; a door with none shows its own icon. */
const ART = {
  today: `<rect width="100" height="100" fill="#ffe3d3"/><rect width="100" height="46" fill="#cfd9ff"/><g stroke="#f2b84b" stroke-width="5" stroke-linecap="round"><path d="M50 24v-10M27 35l-8-7M73 35l8-7M18 57h-9M82 57h9"/></g><circle cx="50" cy="60" r="21" fill="#ffd25e" stroke="${INK}" stroke-width="3.5"/><path d="M-4 104V74Q24 56 50 70T104 64V104Z" fill="#9ad5b0" stroke="${INK}" stroke-width="3.5"/>`,
  lessons: `<rect width="100" height="100" fill="#c3d1fd"/><path d="M14 58C8 34 38 22 58 28C82 22 96 44 88 62C84 82 52 86 34 80C22 78 16 70 14 58Z" fill="#fff1e0" stroke="${INK}" stroke-width="3.5"/><path d="M24 58C20 42 40 34 56 38C72 34 82 46 78 58C76 70 54 74 40 70C30 68 26 64 24 58Z" fill="#cfeedb"/><path d="M30 62Q44 46 56 58T74 54" fill="none" stroke="${INK}" stroke-width="2.6" stroke-dasharray="3 6" stroke-linecap="round"/><path d="M60 48V18" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/><path d="M60 19H82L76 27L82 35H60Z" fill="#e86fa3" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`,
  train: `<rect width="100" height="100" fill="#dff5e6"/><circle cx="46" cy="54" r="34" fill="#fff" stroke="${INK}" stroke-width="3.5"/><circle cx="46" cy="54" r="23" fill="#ff8fb1" stroke="${INK}" stroke-width="3"/><circle cx="46" cy="54" r="11" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M46 54L80 20" stroke="${ZINK}" stroke-width="5" stroke-linecap="round"/><path d="M72 16l14-4-4 14-9 1z" fill="#ffd25e" stroke="${ZINK}" stroke-width="3" stroke-linejoin="round"/>`,
};
const ZERO = `<svg viewBox="0 0 100 100"><g transform="translate(50,56)">${zHead(0, 0, 0)}</g></svg>`;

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
 * @param {{ initials: string }} identity
 * @param {Record<string, string|{ show: string, say: string, tone?: string }>} [chips]  a short word pinned on a stop, by door id
 * @param {React.ReactNode} children  the tools under the road (bell, page visit, account)
 */
export default function GameRail({ doors, lit, identity, chips = {}, children }) {
  const { t } = useTranslation('nav');
  const at = doors.findIndex((door) => door.id === lit);
  return (
    <aside
      className="sa-workspace-sidebar gr-rail hidden md:block"
      data-workspace-rail="student"
      data-rail-look="game"
      style={{ '--gr-n': doors.length, '--gr-at': Math.max(at, 0) }}
    >
      <span className="gr-road" aria-hidden="true" />
      <span className="gr-logo">
        <img src="/brand/mark-color.svg" width="200" height="200" decoding="async" alt="Smarter Academy" />
      </span>
      <nav className="gr-stops" data-tour="workspace.nav">
        {doors.map((door, k) => (
          <Link
            key={door.id}
            to={door.hub ?? door.path}
            aria-current={door.id === lit ? 'page' : undefined}
            data-door={door.id}
            onClick={() => fx('press')}
            className={`gr-stop${door.id === lit ? ' gr-on' : ''}${door.id === 'me' ? ' gr-me' : ''}`}
            style={{ '--k': k }}
          >
            {ART[door.id] ? (
              <span className="gr-pic" aria-hidden="true">
                <svg viewBox="0 0 100 100" dangerouslySetInnerHTML={{ __html: ART[door.id] }} />
              </span>
            ) : (
              <span className="gr-pic gr-plain" aria-hidden="true">
                {door.id === 'me' && identity.initials ? identity.initials.slice(0, 1) : <door.icon size={30} />}
              </span>
            )}
            {/* the door's plain line icon: hidden in today's look, the picture's place in the four others (hubThemes.css) */}
            <span className="gr-ico" aria-hidden="true">
              <door.icon size={26} strokeWidth={2.2} />
            </span>
            <Chip chip={chips[door.id]} />
            <b>{t(door.labelKey)}</b>
          </Link>
        ))}
        {at !== -1 && <span className="gr-zero" aria-hidden="true" dangerouslySetInnerHTML={{ __html: ZERO }} />}
      </nav>
      <div className="gr-tools">{children}</div>
    </aside>
  );
}
