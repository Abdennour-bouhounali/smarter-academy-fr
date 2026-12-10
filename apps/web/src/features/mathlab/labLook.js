import { createContext, useContext } from 'react';

/**
 * LE LOOK de l’atelier — `plain` (la page claire d'origine : l'enseignant, une
 * fenêtre étroite, le calque ouvert dans une leçon) ou `game` (l'espace de
 * l'élève depuis le 2026-12-09 : le ciel de l'écran-titre des leçons, des cartes
 * blanches au bord bleu épais, des touches rondes — STUDENT_HUB.md §1bis).
 *
 * Le look se DÉCIDE en un seul endroit (`useAtelierLook`, appelé par les pages)
 * et se LIT ici : une pièce partagée (la barre des sections, la phrase de Zéro)
 * demande `useLabLook()` et ne sait rien de l'espace où elle est montée. Ce
 * fichier n'importe rien du hub : le calque de l’atelier, chargé avec
 * l'application, peut le lire sans rien alourdir.
 */
export const LabLookContext = createContext('plain');

/** `'plain'` ou `'game'`. Hors de toute page de l’atelier : `'plain'`. */
export function useLabLook() {
  return useContext(LabLookContext);
}

/** L'attribut que pose la racine d'une page de l’atelier — c'est sous lui que vit `gameLook.css`. */
export function labLookAttrs(look) {
  return look === 'game' ? { 'data-ml-look': 'game' } : {};
}
