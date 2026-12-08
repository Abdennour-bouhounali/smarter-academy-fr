/**
 * THE SCENE KIND `recipe` of « Le monde réglable » (GAME_WORLD.md « Le monde réglable » › `recipe`): the planting
 * slips of the shared garden's greenhouse — a programme of calculation is a slip played on the bench, from one closed
 * tray of x seedlings; two slips that leave the same bench always give the same number; one tray is enough to
 * refute. Registered here; its data and its words: `recipe.js`; its director: `director.js`; its drawing:
 * `RecipeScene.jsx` (the greenhouse is the kind `nursery`'s). It keeps its own table: no rail, the place is the whole
 * screen.
 */
import { createRoot } from 'react-dom/client';
import { registerScene } from '../scenes';
import { checkRecipe } from './recipe';
import RecipeScene from './RecipeScene';
import '../nursery/nursery.css';
import './recipe.css';

function mountRecipe(el, spec, ctx) {
  const S = checkRecipe(spec);
  const bridge = { solve: null, onKey: null, state: null };
  const box = document.createElement('div');
  box.className = 'mt-host';
  el.appendChild(box);
  const root = createRoot(box);
  root.render(<RecipeScene spec={S} ctx={ctx} bridge={bridge} />);
  return {
    dispose: () =>
      setTimeout(() => {
        root.unmount();
        box.remove();
      }, 0),
    solve: () => bridge.solve?.() ?? Promise.resolve(),
    onKey: (key, o) => bridge.onKey?.(key, o) ?? false,
    state: () => bridge.state?.() ?? null,
  };
}

registerScene('recipe', mountRecipe, { bookless: () => true, bleed: true });
