/**
 * THE ADDRESS OF A SOUND (docs/architecture/SOUND.md §10). The browser keeps every file of `public/sounds/` for a year
 * (its .htaccess), so an address ALWAYS carries the version of its folder: build it here, never by hand.
 */
import VERSIONS from 'virtual:sound-versions';

const BASE = () => {
  try {
    return import.meta.env?.BASE_URL ?? '/';
  } catch {
    return '/';
  }
};
/** `path` under public/sounds/, with its version when its folder has one. PURE. */
export const versioned = (path, versions) => {
  const v = versions[path.slice(0, path.lastIndexOf('/'))];
  return v ? `${path}?v=${v}` : path;
};
/** Any file of public/sounds/: `soundFile('hub/voice/manifest.json')`. */
export const soundFile = (path) => `${BASE()}sounds/${versioned(path, VERSIONS)}`;
/** A recording, without its extension: `soundUrl('fx/press')`. */
export const soundUrl = (path) => soundFile(`${path}.mp3`);
