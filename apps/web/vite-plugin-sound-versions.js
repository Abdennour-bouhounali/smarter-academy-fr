/**
 * `virtual:sound-versions` — { folder under public/sounds/ → short hash of its sounds } (docs/architecture/SOUND.md §10).
 * The browser keeps a sound for a year (public/sounds/.htaccess); its address carries its folder's version (`?v=…`,
 * src/sound/soundUrl.js), so a clip recorded again has a new address and is heard at the next visit.
 * One version per FOLDER: one per clip would weigh tens of KB in the entry bundle. The dev server caches nothing: {}.
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOUNDS = fileURLToPath(new URL('./public/sounds/', import.meta.url));

/** What the page downloads: the recordings, and a voice folder's timings and manifest. */
const SERVED = /\.(mp3|json)$/;

export function soundVersions(root = SOUNDS) {
  const out = {};
  const visit = (dir, rel) => {
    const entries = readdirSync(dir, { withFileTypes: true }).sort((a, b) => (a.name < b.name ? -1 : 1));
    const files = entries.filter((e) => e.isFile() && SERVED.test(e.name));
    if (files.length) {
      const h = createHash('sha256');
      for (const f of files) h.update(f.name).update('\0').update(readFileSync(join(dir, f.name)));
      out[rel] = h.digest('hex').slice(0, 8);
    }
    for (const e of entries) if (e.isDirectory()) visit(join(dir, e.name), rel ? `${rel}/${e.name}` : e.name);
  };
  visit(root, '');
  return out;
}

export default function soundVersionsPlugin() {
  const id = 'virtual:sound-versions';
  let build = false;
  return {
    name: 'sa-sound-versions',
    configResolved(config) {
      build = config.command === 'build';
    },
    resolveId: (source) => (source === id ? '\0' + id : null),
    load(source) {
      if (source !== '\0' + id) return null;
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(build ? soundVersions() : {}))})`;
    },
  };
}
