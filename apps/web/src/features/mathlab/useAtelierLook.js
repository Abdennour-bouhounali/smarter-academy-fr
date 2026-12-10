import { useEffect } from 'react';
import { useHubScreen } from '../hub/HubStage';
import { WORKSPACE_BASE, useWorkspaceBase } from '../learning/learningViewer';

/**
 * Quel look prend cette page de l’atelier ? Le look « jeu » est celui de
 * l'ÉLÈVE, sur une fenêtre où le hub se montre (`useHubScreen` : au moins
 * 1100 × 560) — la barre de jeu est alors à côté. L'enseignant, qui ouvre les
 * mêmes pages dans son espace, garde la page claire tant que la propriétaire
 * n'a pas dit autre chose ; une fenêtre étroite (téléphone, tablette debout)
 * aussi, comme pour les autres écrans du hub (STUDENT_HUB.md §1).
 *
 * Tant qu'une page « jeu » de l’atelier est montée, `<body>` porte
 * `data-ml-look="game"` : une fenêtre de confirmation ou de renommage est
 * rendue HORS de la page (un portail dans `<body>`), et c'est par là que
 * `gameLook.css` l'habille. La page elle-même pose l'attribut sur sa racine
 * (`labLook.js › labLookAttrs`).
 *
 * @returns {'plain'|'game'}
 */
export function useAtelierLook() {
  const base = useWorkspaceBase();
  const wide = useHubScreen();
  const look = wide && base === WORKSPACE_BASE.student ? 'game' : 'plain';

  useEffect(() => {
    if (look !== 'game') return undefined;
    document.body.setAttribute('data-ml-look', 'game');

    return () => document.body.removeAttribute('data-ml-look');
  }, [look]);

  return look;
}
