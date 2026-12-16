import affine from './affine/poster.webp';
import litteral from './litteral/poster.webp';
import { pythagorePoster as pythagore } from '../../site/shots';
import thales from './thales/poster.webp';
import trigonometrie from './trigonometrie/poster.webp';

/** The scene of each chapter page: its code, loaded when it nears the screen, and its first picture (1232 × 498). */
export const SCENES = {
  thales: { poster: thales, load: () => import('./thales') },
  pythagore: { poster: pythagore, load: () => import('./pythagore') },
  trigonometrie: { poster: trigonometrie, load: () => import('./trigonometrie') },
  litteral: { poster: litteral, load: () => import('./litteral') },
  affine: { poster: affine, load: () => import('./affine') },
};
