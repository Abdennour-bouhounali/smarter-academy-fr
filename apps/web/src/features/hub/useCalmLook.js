import { useEffect, useState } from 'react';
import { calmLook } from './hubThemeId';

/** True while one of the four calm looks is worn, and kept in step when he picks another (hubThemeId.js › wearLook). */
export function useCalmLook() {
  const [calm, setCalm] = useState(calmLook);
  useEffect(() => {
    if (typeof MutationObserver === 'undefined') return undefined;
    const watch = new MutationObserver(() => setCalm(calmLook()));
    watch.observe(document.body, { attributes: true, attributeFilter: ['data-hub-theme'] });
    setCalm(calmLook());
    return () => watch.disconnect();
  }, []);
  return calm;
}
