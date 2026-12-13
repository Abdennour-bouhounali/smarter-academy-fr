/**
 * « Ma boussole » — its sounds, all through the one sound service (docs/architecture/SOUND.md): the app's own
 * recordings, the ones the validated mockup plays (no new recording). Nothing before his first gesture: the service
 * plays nothing until then, and the files are fetched at that gesture.
 */
import { fx, playSound, preload, whenGesture } from '../../../sound/service';

const WORLD = {
  jump: ['world/jump', 0.5],
  pick: ['world/pick', 0.55],
  bump: ['world/plank', 0.5],
  bell: ['ligne-express/bell', 0.5],
  whoosh: ['ligne-express/whoosh', 0.5],
};

/** The ride's effects (rideEngine `sfx`) and the page's own. */
export function createSounds() {
  whenGesture(() => preload([...Object.values(WORLD).map(([p]) => p), 'world/pick']));
  let starN = 0;
  const rec = (name, o = {}) => () => playSound(WORLD[name][0], { gain: WORLD[name][1], spread: 0.03, ...o });
  return {
    jump: rec('jump'),
    pick: rec('pick'),
    bump: rec('bump'),
    bell: rec('bell'),
    whoosh: rec('whoosh'),
    /** A star picked up: the same pick, a little higher each time (the mockup's run of notes). */
    star: () => {
      starN = (starN + 1) % 5;
      playSound(WORLD.pick[0], { gain: 0.32, rate: 1 + starN * 0.1 });
    },
    open: () => fx('open'),
    press: () => fx('press'),
    medal: () => fx('medal'),
    reward: () => fx('reward'),
    card: () => fx('card'),
    /** The feedback of an answer: right → the shared « right »; not this time → a soft place; « Pas sûr » → a press. */
    verdict: (kind) => fx(kind === 'right' ? 'right' : kind === 'wrong' ? 'place' : 'press'),
  };
}
