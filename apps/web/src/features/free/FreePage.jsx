import { useLocation } from 'react-router-dom';
import { FreeNext, FreeTabs } from './FreeTabs';
import { PATHS } from './links';
import './free.css';

/**
 * The frame of a free page: the visitor site's look (site.css), the styles of these pages (free.css, under `.fr`), the row
 * of the free pages at the top and one proposal at the end. `step`: the step of a copy being sat (useCopy) — nothing then
 * leads away from it, until the mark.
 */
export default function FreePage({ children, className = '', step }) {
  const path = useLocation().pathname.replace(/\/+$/, '');
  const now = Object.keys(PATHS).find((key) => path === PATHS[key] || path.startsWith(`${PATHS[key]}/`));
  return (
    <div className={`vs vs-page fr ${className}`}>
      {now && (!step || step === 'note') && <FreeTabs now={now} exact={path === PATHS[now]} />}
      {children}
      {!step && <FreeNext now={now} />}
    </div>
  );
}
