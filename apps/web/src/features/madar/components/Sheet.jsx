import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { seaStrip } from '../art/quay.js';
import FullKey from './FullKey';

/**
 * Une feuille de « Espace jeux » (pause, chute, bilan) : une carte crème au centre, sur un voile clair qui laisse voir
 * le jeu ; en haut, LE QUAI (`Quay`) : la mer, Zéro et ce qu'il dit. Le focus entre dans la
 * feuille ; Échap appelle `onEscape` s'il existe. `wide` : le bilan. `side` : la feuille se range à droite, quand ce
 * qu'il faut voir est au centre (la planète sous les déchets). La touche du plein écran
 * (`FullKey`) reste à la place qu'elle a pendant la partie.
 */
export default function Sheet({ labelledBy, onEscape, children, wide = false, side = false, ...rest }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  // Read when a key is pressed; as a dependency, a new `onEscape` at each render would move the focus again.
  const escape = useRef(onEscape);
  escape.current = onEscape;
  useEffect(() => {
    const first = ref.current?.querySelector('[data-autofocus]') ?? ref.current?.querySelector('button');
    first?.focus();
    const onKey = (e) => { if (e.key === 'Escape') escape.current?.(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="mg mg-veil" style={side ? { justifyContent: 'flex-end', paddingRight: 64 } : undefined}>
      {/* Sous le voile, les touches du jeu ne répondent plus : le plein écran garde la sienne ici. */}
      <FullKey className="!absolute left-[124px] top-3.5" />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        initial={reduce ? false : { y: 40, opacity: 0, scale: 0.96 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 320, damping: 26 }}
        className="mg-card mg-sheet relative"
        style={wide ? { maxWidth: 760 } : undefined}
        {...rest}
      >
        {children}
      </motion.div>
    </div>
  );
}

const SEA = { __html: seaStrip() };
/** Le haut d'une feuille : la mer, un voilier, Zéro (`zero`) et ses mots. `danger` : une chute. `tall` : un bilan, `hearts` : ses vies, en haut à droite. */
export function Quay({ zero, hearts = null, danger = false, tall = false, children }) {
  return (
    <div className={`mg-quay ${danger ? 'mg-quay--danger' : ''} ${tall ? 'mg-quay--tall' : ''}`}>
      <Sea />
      {zero}
      <div className="mg-quay__say">{children}</div>
      {hearts && <span className="mg-quay__lives">{hearts}</span>}
    </div>
  );
}
const Sea = () => <svg viewBox="0 0 760 172" aria-hidden="true" dangerouslySetInnerHTML={SEA} />;

export const primaryBtn = 'mg-btn mg-btn--go mg-btn--big mg-btn--wide';
export const secondaryBtn = 'mg-btn mg-btn--wide';
