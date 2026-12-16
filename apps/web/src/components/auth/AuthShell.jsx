import { useTranslation } from 'react-i18next';
import Puzzle from '../../features/site/Puzzle';

/**
 * The frame of the doors of the platform — sign-in, sign-up, code, password, e-mail, class link — in the look of the
 * visitor's pages (VISITOR_SITE.md): the form on the reading side, the Pythagoras puzzle on the other. Each valid answer
 * brings a piece into the big square; five and it is full.
 *
 * - `filled` : how many pieces are in place, 0 to 5.
 * - `say`    : what Zéro says beside it.
 *
 * Labels, fields and messages are dressed by `.vs .auth .form` (site.css): the shared name fields keep their own classes,
 * which the profile pages use too.
 */
export default function AuthShell({ title, subtitle, children, footer, filled = 0, say = '' }) {
  const { t } = useTranslation('auth');
  return (
    <div className="vs vs-page">
      <div className="auth">
        <section className="form">
          <div>
            <h1>{title}</h1>
            {subtitle && <p className="lead">{subtitle}</p>}
            {children}
            {footer && <div className="after">{footer}</div>}
          </div>
        </section>
        <aside className="side paper">
          <div className="stick">
            <Puzzle label={t('shell.puzzle')} filled={filled} say={say} />
          </div>
        </aside>
      </div>
    </div>
  );
}

/** The submit button of the doors. */
export function AuthSubmit({ loading, children }) {
  return (
    <button type="submit" disabled={loading} className="btn wide">
      {children}
    </button>
  );
}

/** « ou » between Google and the form. */
export function AuthDivider() {
  const { t } = useTranslation('common');
  return <p className="or">{t('or')}</p>;
}
