/**
 * The frame every screen of « Le labo des énigmes » stands in: the stage of the port (`features/hub/PortStage`,
 * 1258 × 712, scaled, nothing scrolls) and its head (the way back, the title). Also the ladder's data (`useLadder`) and
 * what shows while it comes.
 */
import { useCallback, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AuthContext } from '../../../context/AuthContext';
import { fetchLadder } from '../../../services/thinkingLabService';
import { PortHead } from '../../hub/PortKit';
import PortStage, { Draw, Scene } from '../../hub/PortStage';
import StudentWaiting from '../../hub/StudentWaiting';
import { harbour } from '../../hub/portArt';
import './portLab.css';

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

/** The way back each screen offers: its address and its word (a key of `back`). */
const BACK = {
  enigmes: ['/espace/entrainement', 'train'],
  'enigmes-niveau': ['/espace/enigmes/echelle', 'isles'],
};

/**
 * The stage and the head. `lit`: the second part of the title, in the port's blue; `right`: what sits at the head's
 * right end; `children`: the scene and what stands on it, or a function of the window in the stage's units (PortStage).
 */
export function SpaceFrame({ screen, title, lit = null, sub = null, right = null, children, ...marks }) {
  const { t } = useTranslation('thinkingSpace');
  const [to, word] = BACK[screen] ?? ['/espace/enigmes', 'lab'];
  const head = (
    <PortHead
      back={{ to, label: t(`back.${word}`) }}
      title={
        <>
          {title}
          {lit && <em className="pt-lit"> {lit}</em>}
        </>
      }
      sub={sub}
    >
      {right}
    </PortHead>
  );
  return (
    <PortStage screen={screen} {...marks}>
      {(view) => (
        <>
          {typeof children === 'function' ? children(view) : children}
          {head}
        </>
      )}
    </PortStage>
  );
}

/**
 * What a page shows of the ladder's data: the waiting screen while it comes, the empty port and « Réessayer » if it
 * fails, else `children(home)`.
 */
export function SpaceScreen({ ladder, screen, children }) {
  const { t } = useTranslation('thinkingSpace');
  if (ladder.error) {
    return (
      <SpaceFrame screen={screen} title={t('brand')}>
        <Scene aria-hidden="true">
          <Draw html={harbour()} />
        </Scene>
        <div className="pt-card pt-labfail" role="alert">
          <p>{t('error')}</p>
          <button type="button" className="pt-key pt-main" onClick={ladder.reload}>
            {t('retry')}
          </button>
        </div>
      </SpaceFrame>
    );
  }
  if (!ladder.home) return <StudentWaiting fill="main" />;
  return children(ladder.home);
}
