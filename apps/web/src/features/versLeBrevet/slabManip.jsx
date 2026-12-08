/**
 * A LESSON'S MANIPULATION ON THE FLAT BOARD, for a unit's « Vers le brevet » (owner, 2026-11-26: a twenty-second
 * manipulation per lesson): one round of the flat engine in a box (`gameworld/slabYard › SlabRound` — a gesture of the
 * slab yard, a lock of the vault), then « Encore » for the next. The board's robot line is hidden: what it says is
 * RELAYED to the revision's robot (`tell`; its face when the board frowns), so the page speaks with one voice, and its
 * board is taller. `win` gets the board's last sentence, quietly (the board has sounded the success). The board takes
 * the revision's look and sound. `rounds`: [{ play: () => <a round> }]. The board's engine is ONE per page (`oneAtATime`
 * in the unit's `brevet.js`).
 * (The same wrapper as the one written first inside « Vers le brevet — Développer et factoriser », `manips.jsx`; that
 * lesson still carries its own copy.)
 */
import { useEffect, useRef, useState } from 'react';
import { Key } from './parts';
import { fr } from './text';
import { SlabRound } from '../../lessons/common/gameworld/slabYard';
import './slabManip.css';

export function slabManip(rounds) {
  function SlabManip({ tell, win, theme, sound }) {
    const [k, setK] = useState(0);
    const [over, setOver] = useState(false);
    const box = useRef(null);
    const say = useRef(tell);
    say.current = tell;
    useEffect(() => {
      const root = box.current?.querySelector('.sy-root');
      if (root) root.dataset.theme = theme === 'dark' ? 'dark' : 'light';
    }, [theme, k]);
    useEffect(() => {
      const zero = box.current?.querySelector('#zero');
      const line = zero?.querySelector('#say');
      if (!line) return undefined;
      const relay = () => {
        // the success is told by `onDone`, with its points
        if (!line.textContent || zero.classList.contains('cheer')) return;
        say.current(fr(line.textContent), zero.classList.contains('sad') ? 'oops' : 'idle');
      };
      relay();
      const watch = new MutationObserver(relay);
      watch.observe(zero, { subtree: true, childList: true, characterData: true, attributes: true });
      return () => watch.disconnect();
    }, [k, sound]);
    // the next round's own sentence reaches the robot through the relay
    const next = () => {
      setK(k + 1);
      setOver(false);
    };
    return (
      <div className="vb-manip vb-slab" ref={box} data-vb-slab={k % rounds.length}>
        <SlabRound
          key={`${k}:${sound}`}
          id={k}
          round={rounds[k % rounds.length].play}
          theme={theme}
          sound={sound}
          className="vb-slab__box"
          onDone={({ msg }) => {
            setOver(true);
            win(fr(msg ?? ''), { quiet: true });
          }}
        />
        {over && (
          <Key kind="go" className="vb-key vb-key--go vb-slab__again" onClick={next}>
            Encore
          </Key>
        )}
      </div>
    );
  }
  return SlabManip;
}
