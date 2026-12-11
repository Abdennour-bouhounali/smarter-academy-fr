/**
 * « Les rails de Zéro » — what each event of the run SOUNDS like (pure: `audio` is engine/audio.js › createAudio, played
 * through src/sound/service.js like every effect).
 *
 * No footstep: the founder heard the strides as « annoying » (2026-12-10) — no sound on a stride at any speed, and no
 * tick in its place. The sim no longer emits a stride (sim.js), and nothing here would play one (sounds.test.js).
 */
export function playSounds(audio, e) {
  if (!audio) return;
  switch (e.type) {
    case 'steer': audio.whoosh(1.7); break;
    case 'jump':
      audio.jump();
      if (e.high) audio.whoosh(1.3);
      break;
    case 'faster': audio.whoosh(1.15); break;
    case 'guard': if (e.cause !== 'ignored') audio.bell(1.6); break;
    case 'slam':
    case 'roll': audio.whoosh(0.75); break;
    case 'land': audio.stomp(); break;
    case 'coin': audio.pick(e.n); break;
    case 'trick':
      if (e.kind === 'near') audio.near();
      if (e.combo >= 2) audio.multiplier(Math.min(4, e.combo));
      break;
    case 'bump': audio.bump(); break;
    case 'crash': audio.crash(); break;
    case 'power':
      audio.bolt(1);
      audio.sector();
      break;
    case 'powerEnd': audio.bell(0.8); break;
    case 'horn': audio.bell(0.6); break;
    case 'gate':
      if (e.ok) {
        audio.good();
        audio.multiplier(Math.min(4, e.mult));
      } else if (e.ignored) audio.bell(1.45); // Gaston's hand bell: he saw it
      else audio.bad();
      break;
    case 'milestone': audio.great(); break;
    default:
  }
}
