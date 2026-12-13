/**
 * « Ma boussole » — its sounds, all through the one sound service (docs/architecture/SOUND.md): the app's own
 * recordings (no new recording). Nothing before his first gesture: the service plays nothing until then, and the files
 * are fetched at that gesture.
 */
import { fx, playSound, preload, whenGesture } from '../../../sound/service';

/** name → [recording, gain, rate] */
const REC = {
  jump: ['world/jump', 0.5, 1],
  pick: ['world/pick', 0.55, 1],
  bump: ['world/plank', 0.5, 1],
  bell: ['ligne-express/bell', 0.5, 1],
  whoosh: ['ligne-express/whoosh', 0.55, 1],
  ramp: ['ligne-express/jump', 0.55, 0.85],
  cone: ['ligne-express/bump', 0.5, 1],
  splash: ['ligne-express/pour', 0.4, 1.5],
  flutter: ['world/paper', 0.45, 1.2],
  pop: ['ligne-express/tap', 0.6, 1.35],
  good: ['ligne-express/good', 0.45, 1],
  great: ['ligne-express/great', 0.45, 1],
};

/** The ride's effects (rideEngine `sfx`) and the page's own. */
export function createSounds() {
  whenGesture(() => preload(Object.values(REC).map(([p]) => p)));
  let starN = 0;
  const rec = (name) => () => playSound(REC[name][0], { gain: REC[name][1], rate: REC[name][2], spread: 0.03 });
  const out = Object.fromEntries(Object.keys(REC).map((k) => [k, rec(k)]));
  return {
    ...out,
    /** A star picked up: the same pick, a little higher each time (the mockup's run of notes). */
    star: () => {
      starN = (starN + 1) % 5;
      playSound(REC.pick[0], { gain: 0.32, rate: 1 + starN * 0.1 });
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
