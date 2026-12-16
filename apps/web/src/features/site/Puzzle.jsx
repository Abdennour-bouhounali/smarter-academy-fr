import { useEffect, useRef } from 'react';

/**
 * The Pythagoras puzzle of the visitor pages (`puzzle.js` draws it; this file only gives it its place in React). Its code
 * arrives after the page: until then, and for a reader without JavaScript, its place holds `label`, a sentence of real text.
 *
 * - `play`   : the visitor moves the five pieces himself (the home page).
 * - `filled` : how many pieces are in the big square, 0 to 5 — on the sign-up pages each answer brings one in.
 * - `say`    : Zéro's sentence.
 */
export default function Puzzle({ label, play = false, filled = 0, say = '', onWin }) {
  const host = useRef(null);
  const api = useRef(null);
  const now = useRef({});
  now.current = { filled, say, onWin };

  useEffect(() => {
    let gone = false;
    import('./puzzle.js').then(
      ({ createPuzzle }) => {
        if (gone || !host.current) return;
        const { filled: pieces, say: word } = now.current;
        api.current = createPuzzle(host.current, { play, filled: pieces, word, onWin: () => now.current.onWin?.() });
      },
      () => {}, // no network: the sentence stays
    );
    return () => {
      gone = true;
      api.current?.destroy();
      api.current = null;
    };
  }, [play]);

  useEffect(() => {
    if (!play) api.current?.set(filled);
  }, [filled, play]);
  useEffect(() => {
    if (say) api.current?.say(say);
  }, [say]);

  // The drawing lives in a box React never writes into; the sentence is under it, for a reader of screens too.
  return (
    <div className="pz-box">
      <p className="pz-text">{label}</p>
      <div ref={host} />
    </div>
  );
}
