import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * The place of a scene that plays in the page. Its code comes when the place nears the screen; until then, and in the HTML
 * written at build time, its first picture (1232 × 498) holds the place.
 *
 * @param {{ load: () => Promise<{ default: Function }>, poster: string, alt: string }} o  `load` never changes
 */
export default function SceneBox({ load, poster, alt, ...more }) {
  const { t } = useTranslation('marketing');
  const box = useRef(null);
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  const [Scene, setScene] = useState(null);

  useEffect(() => {
    const eye = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '400px' });
    eye.observe(box.current);
    return () => eye.disconnect();
  }, []);

  useEffect(() => {
    if (!near || failed) return undefined;
    let here = true;
    load().then(
      (module) => here && setScene(() => module.default),
      () => here && setFailed(true),
    );
    return () => {
      here = false;
    };
  }, [near, failed, load]);

  return (
    <>
      <div className="stagebox" ref={box}>
        <img src={poster} width="1232" height="498" alt={alt} />
        {Scene && <Scene {...more} />}
      </div>
      <p className="small note" role="status">
        {failed ? (
          <>
            {t('method.failed')}{' '}
            <button type="button" className="link" onClick={() => setFailed(false)}>
              {t('method.retry')}
            </button>
          </>
        ) : (
          t('method.playNote')
        )}
      </p>
    </>
  );
}
