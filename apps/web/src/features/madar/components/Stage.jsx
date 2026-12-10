import { useLayoutEffect, useRef, useState } from 'react';

/**
 * LA SCÈNE d'un écran de « Espace jeux » : une boîte de dessin d'au moins 1270 × 768 (la place d'un jeu à côté de la
 * barre, sur un écran de 1366 × 768), mise à l'échelle pour remplir exactement son parent — rien ne défile, à aucune
 * taille d'ordinateur. Une fenêtre plus large ou plus haute donne plus de place (la boîte s'agrandit dans ce sens), jamais
 * de bandes vides.
 *
 * Fenêtre étroite (un téléphone, < 760 px) : plus d'échelle, une colonne qui défile (`mg-stage--fluid`).
 *
 * `pass` : la scène laisse passer les gestes vers le jeu dessous (l'affichage d'une partie) ; ses enfants directs les
 * reprennent (`.mg-hud > *`).
 */
const W = 1270;
const H = 768;
const NARROW = 760;

export default function Stage({ children, className = '', pass = false, ...rest }) {
  const ref = useRef(null);
  const [box, setBox] = useState(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const measure = () => {
      const r = el.getBoundingClientRect();
      // Sous un parent transformé (le cadre des jeux), la boîte mesurée est déjà la bonne.
      const w = el.clientWidth || r.width;
      const h = el.clientHeight || r.height;
      if (w > 0 && h > 0) setBox((b) => (b && b.w === w && b.h === h ? b : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const fluid = box ? box.w < NARROW : false;
  const scale = box && !fluid ? Math.min(box.w / W, box.h / H) : 1;

  return (
    <div ref={ref} className={`absolute inset-0 ${pass ? 'pointer-events-none' : ''}`} {...rest}>
      {fluid ? (
        <div className={`mg-stage--fluid ${pass ? 'mg-hud' : ''} ${className}`}>{children}</div>
      ) : (
        <div
          className={`mg-stage ${pass ? 'mg-hud' : ''} ${className}`}
          style={box ? { width: box.w / scale, height: box.h / scale, transform: `scale(${scale})` } : { width: W, height: H, visibility: 'hidden' }}
        >
          {children}
        </div>
      )}
    </div>
  );
}
