import { zHead } from '../../hub/zeroBike';

// La tête de Zéro, telle que la barre de jeu la dessine (components/common/GameRail.jsx) : une chaîne SVG tracée en
// code, calculée une fois. `zeroBike.js` est le petit fichier du hub que l'écran de chargement lit déjà.
const HEAD = `<svg viewBox="0 0 100 100" focusable="false"><g transform="translate(50,58)">${zHead(0, 0, 4)}</g></svg>`;

/**
 * ZÉRO DIT UNE PHRASE — dans le look « jeu » de l’atelier, là où une phrase
 * guide l'élève (ce que fait la section ouverte, « choisis un outil », « rien
 * ne correspond »), c'est le robot qui la dit : sa tête, puis la phrase dans
 * une bulle (owner, 2026-12-09 : « the robot leads »).
 *
 * La phrase reste un vrai texte, dans l'élément demandé (`as`, un `<p>` par
 * défaut) et avec les attributs passés (`data-*`, `role`…) : un lecteur d'écran
 * et les parcours la trouvent comme avant ; la tête est décorative.
 */
export default function ZeroSays({ as: Tag = 'p', className = '', children, ...rest }) {
  return (
    <div className={`sa-ml-zero ${className}`.trim()}>
      <span className="sa-ml-zero__head" aria-hidden="true" dangerouslySetInnerHTML={{ __html: HEAD }} />
      <Tag className="sa-ml-zero__bubble" {...rest}>{children}</Tag>
    </div>
  );
}
