/**
 * THE RIDE'S STYLES (owner, 2026-12-08: « use the same game of the road between stages used on the prototype … with
 * the animation that appears when starting a new stage »): the speed dial and its turbo meter, the speed streaks and
 * sparks, the trip bar, the red light's calculation, the things of the road (taken, hit, knocked, used), the dust, the
 * bursts and words, the shake, a pickup flying to the counter, the iris between scenes, the arrival sign. Moved WHOLE
 * from Ligne Express's stylesheet and written once for any world's prefix: `injectRideCss(P)` puts them in the page once
 * per prefix (Ligne Express `lx`, the kit2d worlds `k2`).
 */
const rideCss = (P) => `
[data-${P}-thing].is-taken {
  opacity: 0;
  transition: opacity 0.25s;
}
[data-${P}-thing].is-hit {
  opacity: 0.35;
}
.${P}-arrive {
  position: absolute;
  right: 120px;
  top: 250px;
  padding: 14px 26px;
  border-radius: 20px;
  background: #3b6cf6;
  color: #fff;
  font-size: 30px;
  font-weight: 900;
  box-shadow: 0 10px 0 #2a50c8;
  animation: ${P}-arrive 1.4s ease-out both;
}
.${P}-arrive span {
  margin-right: 10px;
}
@keyframes ${P}-arrive {
  from {
    transform: translateX(600px);
  }
  to {
    transform: none;
  }
}
.${P}-spark {
  position: absolute;
  width: 10px;
  height: 10px;
  border-radius: 3px;
  animation: ${P}-spark 0.85s ease-out forwards;
}
.${P}-spark.is-bad {
  border-radius: 50%;
}
@keyframes ${P}-spark {
  to {
    transform: translate(var(--dx), var(--dy)) rotate(320deg) scale(0.4);
    opacity: 0;
  }
}
.${P}-word {
  position: absolute;
  transform: translate(-50%, -50%);
  font-size: 34px;
  font-weight: 900;
  color: #2fbf71;
  text-shadow:
    0 3px 0 #fff,
    0 6px 16px rgba(22, 32, 61, 0.2);
  white-space: nowrap;
  animation: ${P}-word 1.1s ease-out forwards;
}
.${P}-word.is-bad {
  color: #e0607e;
}
@keyframes ${P}-word {
  0% {
    transform: translate(-50%, -30%) scale(0.5);
    opacity: 0;
  }
  20% {
    transform: translate(-50%, -60%) scale(1.15);
    opacity: 1;
  }
  100% {
    transform: translate(-50%, -160%) scale(1);
    opacity: 0;
  }
}
.${P}-shake {
  animation: ${P}-shake 0.4s;
}
@keyframes ${P}-shake {
  20% {
    translate: -8px 0;
  }
  40% {
    translate: 7px 0;
  }
  60% {
    translate: -5px 0;
  }
  80% {
    translate: 3px 0;
  }
}
.${P}-speed {
  position: absolute;
  z-index: 26;
  left: 16px;
  top: 68px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 8px;
  border-radius: 22px;
  background: rgba(22, 32, 61, 0.88);
  box-shadow: 0 12px 30px rgba(22, 32, 61, 0.25);
  transition: opacity 0.3s;
}
.${P}-frame:not(.has-lanes) .${P}-speed,
[data-${P}-scene='intro'] .${P}-speed {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
.${P}-speed__btn {
  width: 46px;
  height: 46px;
  border: 0;
  border-radius: 14px;
  background: #2c3a6b;
  color: #fff;
  font-size: 20px;
  cursor: pointer;
  box-shadow: 0 4px 0 #0d1530;
}
.${P}-speed__btn:active {
  transform: translateY(3px);
  box-shadow: 0 1px 0 #0d1530;
}
.${P}-speed__btn[data-${P}-faster] {
  background: linear-gradient(#ff9a5c, #ff7a59);
}
.${P}-speed__dial {
  position: relative;
  width: 104px;
  height: 64px;
  display: grid;
  place-items: center;
  color: #fff;
}
.${P}-speed__dial svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.${P}-speed__arc {
  fill: none;
  stroke: #3a4777;
  stroke-width: 8;
  stroke-linecap: round;
}
.${P}-speed__fill {
  fill: none;
  stroke: #6ff0ff;
  stroke-width: 8;
  stroke-linecap: round;
  stroke-dasharray: 0 100;
  transition: stroke 0.3s;
}
[data-${P}-gear='2'] .${P}-speed__fill,
[data-${P}-gear='3'] .${P}-speed__fill {
  stroke: #ffd25e;
}
[data-${P}-gear='4'] .${P}-speed__fill {
  stroke: #ff7a59;
}
.${P}-speed__dial b {
  margin-top: 14px;
  font-size: 22px;
  font-weight: 900;
  line-height: 1;
}
.${P}-speed__dial small {
  position: absolute;
  bottom: -2px;
  font-size: 12px;
  font-weight: 800;
  color: #9fb0d8;
}
.${P}-speed__dial i {
  position: absolute;
  top: -4px;
  right: -6px;
  padding: 1px 7px;
  border-radius: 999px;
  background: #ffd25e;
  color: #16203d;
  font-style: normal;
  font-size: 13px;
  font-weight: 900;
}
.${P}-streaks {
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;
  opacity: 0;
  transition: opacity 0.4s;
}
.${P}-frame.has-lanes:not([data-${P}-gear='0']) .${P}-streaks {
  opacity: 0.8;
}
.${P}-streaks i {
  position: absolute;
  left: 100%;
  width: 160px;
  height: 3px;
  border-radius: 3px;
  background: linear-gradient(90deg, transparent, #fff);
  animation: ${P}-streak 0.7s linear infinite;
}
[data-${P}-gear='3'] .${P}-streaks i,
[data-${P}-gear='4'] .${P}-streaks i {
  animation-duration: 0.42s;
  background: linear-gradient(90deg, transparent, #ffe9a8);
}
@keyframes ${P}-streak {
  to {
    transform: translateX(calc(-1 * var(--fw, 1366px) - 200px));
  }
}
.${P}-trail {
  fill: #ffd25e;
  animation: ${P}-trail 0.5s ease-out forwards;
}
@keyframes ${P}-trail {
  to {
    transform: translateX(-60px);
    opacity: 0;
  }
}
.${P}-trip {
  position: absolute;
  left: 50%;
  top: 146px;
  transform: translateX(-50%);
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.86);
  font-size: 20px;
  pointer-events: none;
}
.${P}-trip__bar {
  position: relative;
  width: 420px;
  height: 10px;
  border-radius: 6px;
  background: #dfe6ff;
}
.${P}-trip__bar i {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  border-radius: 6px;
  background: linear-gradient(90deg, #19a3a8, #3b6cf6);
}
.${P}-trip__bar b {
  position: absolute;
  top: -14px;
  transform: translateX(-50%) scaleX(-1);
  font-size: 22px;
}
/* decision 1: a red light on the ride, one bare calculation he types */
.${P}-calc {
  left: 50%;
  top: 196px;
  width: 600px;
  transform: translateX(-50%);
  z-index: 8;
}
.${P}-card .${P}-calc__q {
  margin: 10px 0 16px;
  font-size: 40px;
  font-weight: 900;
  color: #16203d;
}
.${P}-calc .${P}-btn {
  white-space: nowrap;
}
.${P}-calc .${P}-row {
  align-items: center;
  gap: 12px;
}
/* at the red light the bike stands still: no speed streaks */
.${P}-frame.has-calc .${P}-streaks {
  display: none;
}
[data-${P}-thing].is-knocked {
  opacity: 0;
  transition: opacity 0.35s;
}
[data-${P}-thing].is-used {
  opacity: 0.45;
}
.${P}-dust {
  fill: #fff;
  opacity: 0.85;
  transform-box: fill-box;
  transform-origin: center;
  animation: ${P}-dust 0.5s ease-out forwards;
}
@keyframes ${P}-dust {
  to {
    transform: translate(var(--dx, 0), -16px) scale(1.9);
    opacity: 0;
  }
}
/* effects: a pickup flies to the counter, paper rains, the iris, a badge */
.${P}-fly {
  position: absolute;
  font-size: 24px;
  font-style: normal;
  line-height: 1;
  transform: translate(-50%, -50%);
  animation: ${P}-fly 0.6s cubic-bezier(0.5, -0.2, 0.8, 0.7) forwards;
}
@keyframes ${P}-fly {
  to {
    translate: var(--tx) var(--ty);
    scale: 0.55;
    opacity: 0.5;
  }
}
@property --ir {
  syntax: '<length>';
  inherits: false;
  initial-value: 1800px;
}
.${P}-iris {
  position: absolute;
  inset: 0;
  z-index: 39;
  display: none;
  background: #3b6cf6;
  -webkit-mask: radial-gradient(
    circle at var(--ix, 50%) var(--iy, 50%),
    transparent var(--ir),
    #000 calc(var(--ir) + 2px)
  );
  mask: radial-gradient(circle at var(--ix, 50%) var(--iy, 50%), transparent var(--ir), #000 calc(var(--ir) + 2px));
}
.${P}-iris.is-on {
  display: block;
}
.${P}-iris.is-close {
  animation: ${P}-iris-close 0.44s ease-in forwards;
}
.${P}-iris.is-open {
  animation: ${P}-iris-open 0.55s ease-out forwards;
  /* the place is already his while the iris opens on it */
  pointer-events: none;
}
@keyframes ${P}-iris-close {
  from {
    --ir: 1800px;
  }
  to {
    --ir: 0px;
  }
}
@keyframes ${P}-iris-open {
  from {
    --ir: 0px;
  }
  to {
    --ir: 1800px;
  }
}
/* the turbo: its meter under the speed dial, the road when it fires */
.${P}-turbo {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(100% + 6px);
  display: flex;
  align-items: center;
  gap: 8px;
  height: 24px;
  padding: 0 12px;
  border-radius: 12px;
  background: rgba(22, 32, 61, 0.88);
  color: #ffd25e;
  font-size: 12px;
  font-weight: 900;
  letter-spacing: 1px;
}
.${P}-turbo span {
  flex: 1;
  height: 8px;
  border-radius: 4px;
  background: rgba(255, 255, 255, 0.2);
  overflow: hidden;
}
.${P}-turbo i {
  display: block;
  width: 0;
  height: 100%;
  border-radius: 4px;
  background: linear-gradient(90deg, #f2b84b, #e86fa3);
  transition: width 0.2s;
}
.${P}-frame.is-turbo .${P}-turbo i {
  background: linear-gradient(90deg, #6ff0ff, #7a6ff0);
  transition: none;
}
.${P}-frame.is-turbo .${P}-turbo b {
  animation: ${P}-pad 0.3s linear infinite;
}
.${P}-frame.is-turbo.has-lanes .${P}-streaks {
  opacity: 1;
}
.${P}-frame.is-turbo .${P}-streaks i {
  animation-duration: 0.3s;
  height: 4px;
  background: linear-gradient(90deg, transparent, #b9f6ff);
}
.${P}-arrive small {
  display: block;
  margin-top: 2px;
  font-size: 15px;
  font-weight: 800;
  opacity: 0.92;
}
/* the two tests: a platform run, then three answer parcels on balloons that travel with him */
[data-${P}-foe].is-taken {
  opacity: 0;
  transition: opacity 0.2s;
}
[data-${P}-foe].is-hit {
  opacity: 0.35;
}
.${P}-gates {
  position: absolute;
  inset: 0;
  z-index: 7;
  pointer-events: none;
}
.${P}-run-help {
  position: absolute;
  left: 50%;
  bottom: 6px;
  transform: translateX(-50%);
  margin: 0;
  padding: 4px 14px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.85);
  font-size: 13px;
  font-weight: 800;
  color: #3a4466;
  white-space: nowrap;
  pointer-events: none;
}
.${P}-run-help kbd {
  display: inline-block;
  min-width: 22px;
  padding: 0 6px;
  margin: 0 2px;
  border-radius: 6px;
  border: 2px solid #c7cfea;
  border-bottom-width: 3px;
  background: #fff;
  font-family: inherit;
  font-size: 12px;
}
/* the test's parcels fly in from the right and travel with him (owner, 2026-12-07): \`translate\`, set by the engine
   each frame, carries them along; \`transform\` is left to the float, the send-off and the fall */
.${P}-parcel {
  position: absolute;
  top: 196px;
  width: 250px;
  height: 248px;
  padding: 0;
  border: 0;
  background: none;
  font-family: inherit;
  color: #16203d;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-end;
  pointer-events: auto;
  cursor: pointer;
}
.${P}-parcel.is-ready {
  animation: ${P}-float 2.6s ease-in-out infinite;
}
.${P}-parcel:nth-child(2).is-ready {
  animation-delay: -0.9s;
}
.${P}-parcel:nth-child(3).is-ready {
  animation-delay: -1.7s;
}
@keyframes ${P}-float {
  50% {
    transform: translateY(-6px);
  }
}
.${P}-parcel.is-gone {
  transform: translateY(-560px);
  transition: transform 0.5s ease-in;
  animation: none;
}
.${P}-parcel__balloon {
  width: 70px;
  height: 104px;
  flex: none;
}
.${P}-parcel__box {
  position: relative;
  width: 100%;
  min-height: 70px;
  display: grid;
  place-items: center;
  padding: 10px 14px;
  border-radius: 14px;
  background: linear-gradient(#f3d3a8, #e9c08f);
  border: 3px solid #16203d;
  box-shadow: 0 6px 0 #b98d5c;
  font-size: 20px;
  font-weight: 900;
  line-height: 1.15;
  text-align: center;
}
.${P}-parcel__box::before {
  content: '';
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 10px;
  transform: translateX(-50%);
  background: rgba(22, 32, 61, 0.12);
}
.${P}-parcel__t {
  position: relative;
  padding: 3px 8px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.9);
}
.${P}-parcel__k {
  position: absolute;
  left: -12px;
  top: -12px;
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #16203d;
  color: #ffd25e;
  font-size: 15px;
}
.${P}-parcel:hover .${P}-parcel__box {
  border-color: #3b6cf6;
}
.${P}-parcel.is-caught {
  animation: none;
}
.${P}-parcel.is-right .${P}-parcel__box {
  background: #dfffe9;
  border-color: #2fbf71;
  box-shadow:
    0 6px 0 #1f9a59,
    0 0 26px rgba(47, 191, 113, 0.6);
  animation: ${P}-pop 0.4s;
}
.${P}-parcel.is-wrong .${P}-parcel__box {
  background: #ffe6ee;
  border-color: #e0607e;
  box-shadow: 0 6px 0 #b8405d;
}
.${P}-parcel.is-wrong .${P}-parcel__balloon {
  opacity: 0.4;
}
/* a wrong parcel: its balloon pops, it falls and stays behind on the road */
.${P}-parcel.is-dropped {
  animation: none;
  transform: translateY(540px) rotate(16deg);
  opacity: 0;
  pointer-events: none;
  transition:
    transform 1.1s cubic-bezier(0.55, 0, 0.9, 0.55),
    opacity 1.1s ease-in;
}
.${P}-parcel.is-dropped .${P}-parcel__balloon {
  opacity: 0;
  transform: scale(1.6);
  transition:
    opacity 0.18s,
    transform 0.18s;
}
`;

const added = new Set();
/** Puts the ride's styles for the prefix `P` in the page, once. */
export function injectRideCss(P) {
  if (typeof document === 'undefined' || added.has(P)) return;
  added.add(P);
  const s = document.createElement('style');
  s.dataset.rideCss = P;
  s.textContent = rideCss(P);
  document.head.appendChild(s);
}
