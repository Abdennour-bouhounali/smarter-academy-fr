/**
 * THE DECK'S SOUNDS — the shared recorded set of the interface (SOUND.md §4, public/sounds/fx/SOURCES.md), so a card
 * turned, a right answer or a round finished sounds as it does in the lessons, the lab and the games. Until 2026-12-10
 * they were notes made in the browser; the owner's rule (« real sound effects, not made by AI ») made them recordings.
 * On or off with the STUDENT's effects switch (the sound service): this page's key and the nav bar's say the same thing.
 */
import { fx } from '../../sound/service';

/** Each moment of the deck → one recording of the shared set, and how it is played. */
const DECK_SOUNDS = {
  flip: ['card', {}],
  tick: ['press', {}],
  known: ['right', {}],
  again: ['wrong', { gain: 0.35 }], // « pas encore »: the soft thump, quieter — never a buzzer
  ok: ['right', {}],
  no: ['wrong', {}],
  ride: ['place', { rate: 1.1 }],
  win: ['level', {}],
};

export function createDeckSound() {
  return {
    play(name) {
      const [file, o] = DECK_SOUNDS[name] ?? [];
      if (file) fx(file, o);
    },
    /** Nothing to close: the page's context is the sound service's. */
    close() {},
  };
}
