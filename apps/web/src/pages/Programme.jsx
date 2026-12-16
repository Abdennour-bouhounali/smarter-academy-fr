import { useContext, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import units from 'virtual:site-programme';
import { AuthContext } from '../context/AuthContext';
import { pageOf } from '../features/free/links';
import { shotOf } from '../features/site/shots';

const LESSONS = units.flatMap((unit) => unit.lessons.map((lesson) => ({ ...lesson, unit })));
const COLOR = {
  nombres_calculs: '#A5B4FC',
  organisation_gestion_donnees_fonctions: '#8BE9F7',
  espace_geometrie: '#DDD6FE',
  grandeurs_mesures: '#FFD25E',
  algorithmique_programmation: '#A7EBC9',
};
/** Words a student types that are in no title of the chapter. */
const ALSO = {
  'programmer-avec-des-blocs': 'scratch algorithme code informatique',
  'developper-et-factoriser': 'identite remarquable calcul litteral distributivite',
  'thales-et-triangles-semblables': 'geometrie',
  trigonometrie: 'pythagore angle sohcahtoa',
  'grandeurs-et-volumes': 'sphere conversion km/h',
  'puissances-et-racines': 'pythagore dix',
};
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

/** The codes of the lessons that answer a search — all of them for an empty one. */
export function findLessons(typed) {
  const word = plain(typed.trim()).replace(/s$/, '');
  return new Set(
    LESSONS.filter(
      ({ unit, title, place, points }) =>
        !word ||
        plain(`${unit.title} ${ALSO[unit.code] ?? ''}`).includes(word) ||
        plain(`${title} ${place} ${points.join(' ')}`).includes(word),
    ).map((l) => l.code),
  );
}

/** /programme — the whole 3e without an account: searched, seen in one look (one square, one lesson), read point by point. */
export default function Programme() {
  const { t } = useTranslation('marketing');
  const { user } = useContext(AuthContext);
  const [typed, setTyped] = useState('');
  const [open, setOpen] = useState(() => new Set());
  const [named, setNamed] = useState(null);
  const list = useRef(null);
  const found = useMemo(() => findLessons(typed), [typed]);
  const toggle = (code, on) =>
    setOpen((was) => {
      if (was.has(code) === on) return was;
      const next = new Set(was);
      if (on) next.add(code);
      else next.delete(code);
      return next;
    });
  const go = (code) => {
    if (!found.has(code)) setTyped('');
    toggle(code, true);
    requestAnimationFrame(() => {
      const line = list.current?.querySelector(`[data-lesson="${code}"] summary`);
      line?.scrollIntoView({ block: 'center' });
      line?.focus({ preventScroll: true });
    });
  };
  const word = typed.trim();
  const said = word
    ? t(found.size ? 'programme.found' : 'programme.foundZero', { count: found.size, word })
    : t('programme.all', { chapters: units.length, count: LESSONS.length });

  return (
    <div className="vs vs-page">
      <section className="paper top-sec">
        <div className="wrap duo">
          <div>
            <h1 className="h-long">{t('programme.title')}</h1>
            <div className="find">
              <label className="sr" htmlFor="programme-search">
                {t('programme.search')}
              </label>
              <input
                id="programme-search"
                type="search"
                autoComplete="off"
                placeholder={t('programme.placeholder')}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
              />
            </div>
            <div className="sugg">
              {t('programme.words', { returnObjects: true }).map((w) => (
                <button key={w} type="button" onClick={() => setTyped(w)}>
                  {w}
                </button>
              ))}
            </div>
            <p className="lead gap" aria-live="polite">
              {said}
            </p>
          </div>
          <div>
            <div className="wall">
              {LESSONS.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  style={{ '--c': COLOR[l.unit.theme] }}
                  className={found.has(l.code) ? '' : 'dim'}
                  aria-label={l.title}
                  onPointerEnter={() => setNamed(l)}
                  onFocus={() => setNamed(l)}
                  onClick={() => go(l.code)}
                >
                  {l.unit.number}
                </button>
              ))}
            </div>
            <p className="wname small" aria-hidden="true">
              {named ? `${named.title} : ${named.place}` : t('programme.tile')}
            </p>
          </div>
        </div>
      </section>

      <section className="wrap chapters" ref={list}>
        <h2 className="sr">{t('programme.listTitle', { chapters: units.length })}</h2>
        {units.map((unit) => {
          const lessons = unit.lessons.filter((l) => found.has(l.code));
          if (!lessons.length) return null;
          return (
            <article className="chap" key={unit.code} style={{ '--c': COLOR[unit.theme] }}>
              <div className="no" aria-hidden="true">
                {unit.number}
              </div>
              <div>
                <h2>{unit.title}</h2>
                <p>{unit.subtitle}.</p>
                {pageOf(unit.code) && (
                  <Link className="lnk" to={pageOf(unit.code)}>
                    {t('programme.play')}
                  </Link>
                )}
              </div>
              <div className="ls">
                {lessons.map((l) => (
                  <details
                    key={l.code}
                    className="lesson"
                    data-lesson={l.code}
                    open={open.has(l.code)}
                    onToggle={(e) => toggle(l.code, e.currentTarget.open)}
                  >
                    <summary>
                      <h3>{l.title}</h3>
                      <span>{l.place}</span>
                    </summary>
                    <div className={`lopen ${shotOf(l.code) ? '' : 'noimg'}`}>
                      {shotOf(l.code) && (
                        <img src={shotOf(l.code)} width="1366" height="768" loading="lazy" alt={t('programme.alt')} />
                      )}
                      <div>
                        <ul>
                          {l.points.map((p) => (
                            <li key={p}>{p}</li>
                          ))}
                        </ul>
                        <Link className="btn" to={user ? '/courses' : '/register'}>
                          {t('programme.play')}
                        </Link>
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            </article>
          );
        })}
        {found.size === 0 && (
          <p className="lead none">
            {t('programme.none')} <Link to="/contact">{t('programme.ask')}</Link>.
          </p>
        )}
      </section>
    </div>
  );
}
