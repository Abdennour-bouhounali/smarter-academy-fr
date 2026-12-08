/**
 * A stop's mission never leaves him in front of an empty mall (owner's report, 2026-12-03: « the robot does not move
 * with the arrow keys » at stop k3). From the moment a stop opens its mission the gallery is in mode 'machine': → is
 * not his. So the atelier must SHOW, or the stop must play its own machine instead — whatever went wrong:
 *   the module does not load (`load` rejects), or not in `ms` (a cold dev server, a stalled request);
 *   `mount` throws;
 *   the mounted tree throws later (`missionHost.jsx › MissionBoundary` calls the `fail` it was given).
 * `fallback(why)` is called at most once, and never once the stop is closed (`alive()` false). A module that arrives
 * after the time is up mounts nothing. Pure (no DOM): `missionGuard.test.js`.
 */
const MISSION_WAIT_MS = 10000;

export function openGuarded({ load, mount, fallback, alive, later, ms = MISSION_WAIT_MS }) {
  let phase = 'loading'; // → 'mounted' | 'failed'
  const fail = (why) => {
    if (phase === 'failed' || !alive()) return;
    phase = 'failed';
    fallback(why);
  };
  later(() => phase === 'loading' && fail('timeout'), ms);
  Promise.resolve()
    .then(load)
    .then((mod) => {
      if (phase !== 'loading' || !alive()) return;
      mount(mod, fail);
      phase = 'mounted';
    })
    .catch(() => fail('error'));
  return { fail, phase: () => phase };
}
