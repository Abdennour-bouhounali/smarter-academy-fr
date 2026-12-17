import { cloneElement } from 'react';
import { zHead } from './zeroBike';
import { skinRemembered } from './skinMemory';
import './studentWaiting.css';

// Zéro in his boat: the hull first, so his chin rests behind the rail
const BOAT = `${zHead(0, 0, 0)}<path d="M-74 42H74L54 92H-54Z" fill="#ffb59b" stroke="#14384a" stroke-width="3.4" stroke-linejoin="round"/>`;

/**
 * What a student sees while a page of his space is on its way: the port's sea and Zéro bobbing in his boat (in the
 * port's look since 2026-12-17) — never a white page, never the bar beside an empty white space (owner, 2026-12-10). `fill="main"` inside the
 * shell (beside the bar), the window otherwise. No sentence: a wait this short is not explained; a lesson's own long
 * load has its screen (`gameworld/WorldLoading`).
 */
export default function StudentWaiting({ fill = 'window' }) {
  return (
    <div className="sw-wait" data-fill={fill} data-student-waiting data-boot-wait="" aria-busy="true">
      <svg className="sw-boat" viewBox="-80 -64 160 158" aria-hidden="true" dangerouslySetInnerHTML={{ __html: BOAT }} />
    </div>
  );
}

/**
 * The waiting screen of a boundary that does not know yet WHO waits (the router's, the route guard's): the student's
 * if this device last opened a student's space, the plain one given otherwise. Both carry `data-boot-wait`: at the
 * page's start the opening screen stays over them (index.html, scripts/brand/build-boot-splash.mjs).
 */
export function WaitingFor({ plain }) {
  return skinRemembered() ? <StudentWaiting /> : cloneElement(plain, { 'data-boot-wait': '' });
}
