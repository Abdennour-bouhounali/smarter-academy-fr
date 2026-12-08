/**
 * « LE MONDE RÉGLABLE » — the engine the slab yard's shell mounts (`slabYard/SlabYard.jsx`, prop `mount`): the same
 * signature as the gallery's `mountGallery(host, lesson, opts)` and the same options (save, preview, demo, sound,
 * theme, onSave, onModule, onEvidence, onSound, onTheme, onExit, onNext). The frame is a React tree (`World.jsx`)
 * rendered in its OWN child of the host, so that a mount and the dispose of the one before it never share a root.
 */
import { createRoot } from 'react-dom/client';
import World from './World';

export function mountTunable(host, lesson, opts = {}) {
  const el = document.createElement('div');
  el.className = 'tw-root';
  host.appendChild(el);
  const root = createRoot(el);
  root.render(<World lesson={lesson} opts={opts} host={host} />);
  return {
    dispose() {
      // unmounted after the current render: the shell disposes from inside React's own cleanup
      setTimeout(() => {
        root.unmount();
        el.remove();
      }, 0);
    },
  };
}
