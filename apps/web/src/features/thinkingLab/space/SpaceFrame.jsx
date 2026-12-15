/**
 * The frame every screen of « Le labo des énigmes » stands in: the hub's stage (`features/hub/HubStage`, 1366 × 732,
 * scaled, nothing scrolls), the lesson's sky, the head bar (the way back, the lab's name), and the shared pieces —
 * a two-part title, Zéro standing, a pager. Also the ladder's data (`useLadder`) and what shows while it comes.
 */
import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../../context/AuthContext';
import { fetchLadder } from '../../../services/thinkingLabService';
import HubStage, { Art, Scene } from '../../hub/HubStage';
import StudentWaiting from '../../hub/StudentWaiting';
import { zeroStanding } from '../player/art';
import { flaskSvg, skyScene } from './spaceArt';
import '../../hub/hubPages.css';
import './space.css';

/** `GET /thinking-lab` for the student signed in: `{ home, error, reload }` (home null while it comes). */
export function useLadder() {
  const { token } = useContext(AuthContext);
  const [home, setHome] = useState(null);
  const [error, setError] = useState(null);
  const reload = useCallback(async () => {
    try {
      setError(null);
      setHome(await fetchLadder(token));
    } catch (e) {
      setError(e?.message || 'error');
    }
  }, [token]);
  useEffect(() => {
    if (token) reload();
  }, [token, reload]);
  return { home, error, reload };
}

/**
 * The stage, the sky and the head bar. `back`: where « Retour » goes (`backLabel`: another word for it); `chips`: what
 * sits at the bar's right end.
 */
export function SpaceFrame({ screen, scene, back, backLabel = null, chips = null, children, ...marks }) {
  const { t } = useTranslation('thinkingSpace');
  const html = useMemo(() => scene ?? skyScene(), [scene]);
  return (
    <HubStage screen={screen} {...marks}>
      <Scene html={html} />
      <div className="hb-hud tls-hud">
        {back && (
          <Link className="hb-btn" to={back} data-hub-back>
            {backLabel ?? t('back')}
          </Link>
        )}
        <span className="tls-logo">
          <Art as="i" html={flaskSvg()} />
          {t('brand')}
        </span>
        <span className="hb-sp" />
        {chips}
      </div>
      {children}
    </HubStage>
  );
}

/** A screen's title, its second part in brand blue, and its lead beside it (the mockup's head). */
export function SpaceHead({ a, b, lead }) {
  return (
    <div className="tls-head">
      <h1 className="hb-toon">
        {a} <span className="hb-bl">{b}</span>
      </h1>
      {lead && <p>{lead}</p>}
    </div>
  );
}

/** Zéro standing, pointing (the voiced challenge's drawing). */
export function ZeroStanding({ className = '', style }) {
  const html = useMemo(() => zeroStanding(), []);
  return <Art className={`tls-zero ${className}`} style={style} html={html} aria-hidden="true" />;
}

/** « ‹ 1 / 3 › » — the pages of a list too long for its place. Nothing when there is one page. */
export function Pager({ page, pages, onPage, className = '', style, label, prevLabel, nextLabel }) {
  const { t } = useTranslation('thinkingSpace');
  if (pages <= 1) return null;
  return (
    <div className={`tls-pager ${className}`} style={style} data-tl-pager>
      <button type="button" className="hb-sb" onClick={() => onPage(page - 1)} disabled={page <= 0} aria-label={prevLabel ?? t('prev')}>
        ‹
      </button>
      <span>{label ?? t('pageOf', { page: page + 1, pages })}</span>
      <button type="button" className="hb-sb" onClick={() => onPage(page + 1)} disabled={page >= pages - 1} aria-label={nextLabel ?? t('next')}>
        ›
      </button>
    </div>
  );
}

/**
 * What a page shows of the ladder's data: the waiting screen while it comes, the sky and « Réessayer » if it fails,
 * else `children(home)`.
 */
export function SpaceScreen({ ladder, screen, back, children }) {
  const { t } = useTranslation('thinkingSpace');
  if (ladder.error) {
    return (
      <SpaceFrame screen={screen} back={back}>
        <div className="hb-card tls-error" role="alert">
          <p>{t('error')}</p>
          <button type="button" className="hb-sb hb-y" onClick={ladder.reload}>
            {t('retry')}
          </button>
        </div>
      </SpaceFrame>
    );
  }
  if (!ladder.home) return <StudentWaiting fill="main" />;
  return children(ladder.home);
}
