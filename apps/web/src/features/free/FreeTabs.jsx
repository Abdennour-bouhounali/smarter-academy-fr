import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { PATHS } from './links';

/**
 * The row of the free pages, at the top of each of them: one touch from any page to any other. On a phone the row slides,
 * and opens on the page one is on.
 */
export function FreeTabs({ now, exact }) {
  const { t } = useTranslation('free');
  const row = useRef(null);
  useEffect(() => {
    const here = row.current.querySelector('[aria-current]');
    if (here) row.current.scrollLeft = here.offsetLeft - (row.current.clientWidth - here.offsetWidth) / 2;
  }, [now]);
  return (
    <nav className="tabs" aria-label={t('tabs.label')}>
      <div className="wrap" ref={row}>
        {Object.keys(PATHS).map((key) => (
          <Link key={key} to={PATHS[key]} aria-current={key === now ? (exact ? 'page' : 'true') : undefined}>
            {t(`tabs.${key}`)}
          </Link>
        ))}
      </div>
    </nav>
  );
}

const COLOR = {
  reference: 'var(--peri)',
  mock: 'var(--sun)',
  series: 'var(--cyan)',
  chapters: 'var(--lilac)',
  exercises: 'var(--peri)',
  tests: '#ffc9b3',
  formulas: '#a7ebc9',
  planning: 'var(--sun)',
  mark: 'var(--cyan)',
  parents: 'var(--lilac)',
};

/** Free pages as rows — the time it takes, the name, what one finds there. `only`: one page; all of them otherwise. */
export function FreeList({ only }) {
  const { t } = useTranslation('free');
  return (
    <ul className="take">
      {t('hub.items', { returnObjects: true })
        .filter((o) => !only || o.to === only)
        .map((o) => (
          <li key={o.to}>
            <Link to={PATHS[o.to]}>
              <b style={{ background: COLOR[o.to] }}>{o.tag}</b>
              <span>
                <strong>{o.title}</strong>
                {o.text}
              </span>
            </Link>
          </li>
        ))}
    </ul>
  );
}

/** What to open after a page: one proposal, never a second list. The parents' page ends on its own links. */
const NEXT = {
  reference: 'mock',
  mock: 'planning',
  series: 'mock',
  chapters: 'series',
  exercises: 'series',
  tests: 'mock',
  formulas: 'series',
  planning: 'exercises',
  mark: 'mock',
};

export function FreeNext({ now }) {
  const { t } = useTranslation('free');
  if (!NEXT[now]) return null;
  return (
    <section className="sec then">
      <div className="wrap narrow">
        <h2 className="h-mid">{t('tabs.next')}</h2>
        <FreeList only={NEXT[now]} />
      </div>
    </section>
  );
}
