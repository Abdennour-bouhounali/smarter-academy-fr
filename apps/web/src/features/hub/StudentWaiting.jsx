import { cloneElement } from 'react';
import { zHead } from './zeroBike';
import { skinRemembered } from './skinMemory';
import './studentWaiting.css';

const ZERO = zHead(0, 0, 0);

/**
 * What a student sees while a page of his space is on its way: the lesson's sky and Zéro bobbing over a road that
 * runs — never a white page, never the bar beside an empty white space (owner, 2026-12-10). `fill="main"` inside the
 * shell (beside the bar), the window otherwise. No sentence: a wait this short is not explained; a lesson's own long
 * load has its screen (`gameworld/WorldLoading`).
 */
export default function StudentWaiting({ fill = 'window' }) {
  return (
    <div className="sw-wait" data-fill={fill} data-student-waiting data-boot-wait="" aria-busy="true">
      <div>
        <svg
          className="sw-zero"
          viewBox="-52 -62 104 104"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: ZERO }}
        />
        <div className="sw-road" aria-hidden="true" />
      </div>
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
