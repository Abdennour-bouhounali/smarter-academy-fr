import { useEffect } from 'react';
import { rememberSkin } from './skinMemory';
import { cachedHubTheme } from './hubThemeId';
import './studentWaiting.css';

/**
 * Marks the page as the STUDENT's while its caller is mounted (`body[data-student-skin]`): the plain pages of his space
 * and the windows over them take the lesson's title-screen colours (studentSkin.css; STUDENT_HUB.md §2ter). On the body,
 * because a window is a portal there. Counted: two callers may overlap during a change of page.
 */
let holders = 0;
/** Takes the skin on `body`; returns what gives it back. The mark leaves with the last holder. */
export function holdSkin(body) {
  holders += 1;
  body.dataset.studentSkin = 'game';
  // his look (hubThemes.js): the device's copy at once, the server's answer replaces it if it differs
  const theme = cachedHubTheme();
  if (theme) body.dataset.hubTheme = theme;
  return () => {
    holders -= 1;
    if (holders === 0) {
      delete body.dataset.studentSkin;
      delete body.dataset.hubTheme;
    }
  };
}
export function useStudentSkin(on = true) {
  useEffect(() => {
    if (!on || typeof document === 'undefined') return undefined;
    rememberSkin();
    import('./studentSkin.css'); // the windows' and cards' dress: out of the first download
    import('./hubThemes.css'); // his look over them (generated: scripts/brand/build-hub-themes.mjs)
    return holdSkin(document.body);
  }, [on]);
}
