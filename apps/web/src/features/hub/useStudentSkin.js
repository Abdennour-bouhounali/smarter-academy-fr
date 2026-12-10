import { useEffect } from 'react';
import { rememberSkin } from './skinMemory';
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
  return () => {
    holders -= 1;
    if (holders === 0) delete body.dataset.studentSkin;
  };
}
export function useStudentSkin(on = true) {
  useEffect(() => {
    if (!on || typeof document === 'undefined') return undefined;
    rememberSkin();
    import('./studentSkin.css'); // the windows' and cards' dress: out of the first download
    return holdSkin(document.body);
  }, [on]);
}
